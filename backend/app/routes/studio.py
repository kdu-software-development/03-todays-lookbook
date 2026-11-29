"""Fail-closed integration boundary. No provider client, upload or paid task is created."""
import os
from flask import Blueprint, jsonify, request
from ..services.recommendation_dispatch import gemini_ready
from ..services.personal_style import personal_ready

studio = Blueprint('studio', __name__)


def readiness(feature):
    if feature == 'recommendation' and gemini_ready():
        return dict(feature=feature, realAvailable=True, reason='READY',
                    message='Gemini가 등록된 후보의 순서를 제안합니다. 사진은 전송하지 않습니다.', accountUnitsVerified=False)
    key_name = 'GEMINI_API_KEY' if feature == 'recommendation' else 'PERFECT_CORP_API_KEY'
    if not os.getenv(key_name, '').strip():
        code, message = 'API_NOT_CONFIGURED', '실제 서비스 키와 계정 설정이 확인되지 않았습니다.'
    elif os.getenv('ENABLE_PAID_GENERATION', 'false').lower() != 'true':
        code, message = 'PAID_CALLS_DISABLED', '실제 과금 호출이 비활성화되어 있습니다.'
    elif not os.getenv('GENERATION_UNITS_LIMIT', '').isdigit() or int(os.getenv('GENERATION_UNITS_LIMIT', '0')) <= 0:
        code, message = 'USAGE_CAP_NOT_APPROVED', '승인된 서버 사용량 상한이 없습니다.'
    else:
        code, message = 'REAL_ADAPTER_NOT_IMPLEMENTED', '실제 공급자 연결·입력 검증·요청 소유권·사용량 예약 구현이 필요합니다.'
    return dict(feature=feature, realAvailable=False, reason=code, message=message, accountUnitsVerified=False)


@studio.get('/capabilities')
def capabilities():
    ready = gemini_ready()
    personal = personal_ready()
    return jsonify(mode='MIXED' if ready or personal else 'DEMO', paidCallsEnabled=ready or personal, photoTransmissionEnabled=personal,
                   personalStyle=dict(configured=personal,requiresExplicitConsent=True,photoStored=False),
                   capabilities=[readiness('recommendation'), readiness('clothes'), readiness('makeup'), readiness('hair')])


def metadata_body(allowed):
    if request.content_length and request.content_length > 16384:
        return None, (jsonify(status='UNAVAILABLE', code='METADATA_TOO_LARGE', message='사진이나 대용량 본문을 받지 않는 경로입니다.'), 413)
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or set(data) - allowed:
        return None, (jsonify(status='UNAVAILABLE', code='INVALID_METADATA', message='허용된 메타데이터만 입력해 주세요.'), 400)
    return data, None


@studio.post('/try-on/jobs')
def create_job():
    data, error = metadata_body({'mode', 'inputId', 'kind', 'idempotencyKey', 'option'})
    if error:
        return error
    if data.get('mode') != 'REAL' or data.get('kind') not in ('clothes', 'hair', 'makeup', 'glasses') or not isinstance(data.get('idempotencyKey'), str) or not 8 <= len(data['idempotencyKey']) <= 128:
        return jsonify(status='UNAVAILABLE', code='INVALID_METADATA', message='작업 종류와 요청 식별자를 확인해 주세요.'), 400
    state = readiness(data['kind'])
    return jsonify(status='UNAVAILABLE', code=state['reason'], message=state['message'], jobCreated=False, providerRequestSent=False, unitsConsumed=0), 503


@studio.get('/try-on/jobs/<job_id>')
def get_job(job_id):
    return jsonify(status='UNAVAILABLE', code='JOB_NOT_FOUND', message='생성된 실제 작업이 없습니다.'), 404


@studio.post('/style/recommendations')
def recommend():
    data, error = metadata_body({'season', 'style', 'occasion', 'budget'})
    if error:
        return error
    if data.get('season') not in ('spring', 'summer', 'autumn', 'winter') or data.get('style') not in ('미니멀', '캐주얼', '스트리트', '클래식', '로맨틱', '스포티') or data.get('occasion') not in ('데일리', '출근 / 등교', '데이트', '특별한 날', '여행') or data.get('budget') not in ('any', '50000', '100000', '200000', '300000'):
        return jsonify(status='UNAVAILABLE', code='INVALID_CONDITIONS', message='허용된 스타일 조건을 선택해 주세요.'), 400
    return jsonify(status='UNAVAILABLE', code='SESSION_ROUTE_REQUIRED',
                   message='세션과 요청 식별자를 사용하는 /api/library/recommendations 경로로 요청해 주세요.',
                   providerRequestSent=False), 503
