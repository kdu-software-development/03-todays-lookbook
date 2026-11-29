"""Durable, bounded Gemini dispatch; no network while holding a DB transaction."""
import hashlib
import json
import os
import re
import uuid
from flask import current_app
from ..content import InvalidInput, recommend
from ..library_db import canonical, connection
from .gemini_recommendation import recommend_with_gemini, RecommendationProviderError


def gemini_ready():
    config = current_app.config
    limit = str(config.get('GEMINI_REQUEST_LIMIT', '0'))
    return (config.get('GEMINI_RECOMMENDATIONS_ENABLED') is True
            and bool(os.getenv('GEMINI_API_KEY', '').strip())
            and bool(re.fullmatch(r'gemini-[a-zA-Z0-9.-]{1,80}', config.get('GEMINI_MODEL', '')))
            and limit.isdigit() and 0 < int(limit) <= 1000)


class DispatchError(RuntimeError):
    def __init__(self, code, message, status):
        self.code, self.message, self.status = code, message, status


def dispatch(conditions, owner, request_key, engine):
    if engine not in ('RULE_BASED', 'GEMINI'):
        raise InvalidInput('지원하는 추천 방식을 선택해 주세요.')
    fingerprint = conditions if engine == 'RULE_BASED' else dict(
        conditions=conditions, engine=engine, model=current_app.config.get('GEMINI_MODEL'))
    digest = hashlib.sha256(canonical(fingerprint).encode()).hexdigest()
    db = connection()
    with db:
        db.execute('BEGIN IMMEDIATE')
        previous = db.execute('SELECT input_hash,payload FROM recommendation_runs WHERE owner=? AND request_key=?',
                              (owner, request_key)).fetchone()
        if previous:
            if previous['input_hash'] != digest:
                raise DispatchError('REQUEST_CONFLICT', '같은 요청 식별자에 다른 조건이 들어왔습니다.', 409)
            return json.loads(previous['payload']), 200
        previous = db.execute('SELECT input_hash,status FROM provider_requests WHERE owner=? AND request_key=?',
                              (owner, request_key)).fetchone()
        if previous:
            code = 'REQUEST_CONFLICT' if previous['input_hash'] != digest else (
                'REQUEST_PENDING' if previous['status'] == 'PENDING' else 'PREVIOUS_REQUEST_FAILED')
            raise DispatchError(code, '이 요청은 이미 접수됐습니다. 다시 호출하지 않습니다. 이전 결과를 유지합니다.', 409)
        if engine == 'RULE_BASED':
            result = dict(recommend(conditions), id=str(uuid.uuid4()), conditions=conditions)
            db.execute('INSERT INTO recommendation_runs(id,owner,request_key,input_hash,payload) VALUES(?,?,?,?,?)',
                       (result['id'], owner, request_key, digest, canonical(result)))
            return result, 201
        if not gemini_ready():
            raise DispatchError('GEMINI_DISABLED', 'Gemini 추천의 키·모델·승인된 요청 상한을 확인해 주세요.', 503)
        # Lifetime process-independent ceiling. Failed/uncertain attempts remain
        # counted; restart, new browser/owner or a new request key cannot reset it.
        count = db.execute('SELECT COUNT(*) FROM provider_requests').fetchone()[0]
        if count >= int(current_app.config['GEMINI_REQUEST_LIMIT']):
            raise DispatchError('GEMINI_LIMIT_REACHED', '설정한 Gemini 요청 상한에 도달했습니다. 이전 결과는 유지됩니다.', 429)
        # Validate candidate constraints before reserving a provider attempt.
        recommend(conditions)
        db.execute('INSERT INTO provider_requests(owner,request_key,input_hash,status) VALUES(?,?,?,?)',
                   (owner, request_key, digest, 'PENDING'))
    try:
        result = dict(recommend_with_gemini(conditions, model=current_app.config['GEMINI_MODEL'], authorized=True),
                      id=str(uuid.uuid4()), conditions=conditions)
        with db:
            db.execute('INSERT INTO recommendation_runs(id,owner,request_key,input_hash,payload) VALUES(?,?,?,?,?)',
                       (result['id'], owner, request_key, digest, canonical(result)))
            db.execute("UPDATE provider_requests SET status='SUCCEEDED' WHERE owner=? AND request_key=?",
                       (owner, request_key))
        return result, 201
    except RecommendationProviderError as error:
        messages = {
            'GEMINI_INPUT_REJECTED':'Gemini가 입력 형식을 거절했습니다.',
            'GEMINI_AUTH_FAILED':'Gemini 키 인증에 실패했습니다.',
            'GEMINI_PERMISSION_DENIED':'이 키의 Gemini 접근 권한을 확인해 주세요.',
            'GEMINI_MODEL_UNAVAILABLE':'계정에서 사용할 수 있는 Gemini 모델을 확인해 주세요.',
            'GEMINI_QUOTA_EXCEEDED':'Gemini 할당량 또는 호출 한도에 도달했습니다.',
            'GEMINI_TEMPORARILY_UNAVAILABLE':'Gemini 서비스가 일시적으로 응답하지 않습니다.',
            'GEMINI_RECOMMENDATION_FAILED':'Gemini 응답을 확인하지 못했습니다.'}
        code = str(error) if str(error) in messages else 'GEMINI_RECOMMENDATION_FAILED'
        with db:
            db.execute("UPDATE provider_requests SET status='FAILED',error_code=? WHERE owner=? AND request_key=?",
                       (code, owner, request_key))
        raise DispatchError(code, messages[code]+' 이전 결과를 유지합니다. 자동 재시도하지 않습니다.', 502) from None
