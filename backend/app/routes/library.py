import hashlib
import json
import re
import secrets
import sqlite3
import time
import uuid

from flask import Blueprint, current_app, g, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash

from ..content import ASSETS, ITEMS, InvalidInput, recommend, validate_conditions, validate_draft, valid_clothing_ids
from ..library_db import canonical, connection
from ..services.recommendation_dispatch import dispatch, DispatchError

library = Blueprint('library', __name__)


def identity():
    if hasattr(g, 'identity'):
        return g.identity
    db = connection()
    record = db.execute('SELECT * FROM auth_sessions WHERE id=? AND expires>?',
                        (session.get('sid', ''), int(time.time()))).fetchone()
    if record is None:
        record = dict(id=secrets.token_urlsafe(32), owner='g_' + uuid.uuid4().hex,
                      guest_owner=None, csrf=secrets.token_urlsafe(32), expires=int(time.time()) + 86400 * 14)
        with db:
            db.execute('INSERT INTO auth_sessions VALUES(:id,:owner,:guest_owner,:csrf,:expires)', record)
        session.clear()
        session['sid'] = record['id']
    g.identity = dict(record)
    return g.identity


def rotate_identity(owner):
    previous = identity()
    db = connection()
    record = dict(id=secrets.token_urlsafe(32), owner=owner,
                  guest_owner=previous['owner'] if previous['owner'].startswith('g_') else previous['guest_owner'],
                  csrf=secrets.token_urlsafe(32), expires=int(time.time()) + 86400 * 14)
    with db:
        db.execute('DELETE FROM auth_sessions WHERE id=?', (previous['id'],))
        db.execute('INSERT INTO auth_sessions VALUES(:id,:owner,:guest_owner,:csrf,:expires)', record)
    session.clear()
    session['sid'] = record['id']
    g.identity = record


@library.before_request
def protect_mutations():
    record = identity()
    if request.method not in {'GET', 'HEAD', 'OPTIONS'}:
        token = request.headers.get('X-CSRF-Token', '')
        if not secrets.compare_digest(token, record['csrf']):
            return jsonify(code='CSRF', message='세션이 갱신되었습니다. 다시 시도해 주세요.'), 403
        if request.content_length and request.content_length > 262144:
            return jsonify(code='TOO_LARGE', message='사진이 없는 메타데이터만 저장할 수 있습니다.'), 413


@library.errorhandler(InvalidInput)
def invalid_input(error):
    return jsonify(code='INVALID_INPUT', message=str(error)), 400


def body():
    value = request.get_json(silent=True)
    if not isinstance(value, dict):
        raise InvalidInput('입력 형식을 확인해 주세요.')
    return value


@library.get('/session')
def current_session():
    record = identity()
    user = connection().execute('SELECT username FROM users WHERE id=?', (record['owner'],)).fetchone()
    return jsonify(csrf=record['csrf'], username=user['username'] if user else None,
                   storage='server', guestImportAvailable=bool(record['guest_owner']))


def credentials(value):
    username = value.get('username', '')
    if not isinstance(username, str):
        raise InvalidInput('아이디를 확인해 주세요.')
    username = username.strip().lower()
    password = value.get('password', '')
    valid_id = bool(re.fullmatch(r'[a-z0-9_.-]{3,40}', username))
    valid_email = len(username) <= 254 and bool(re.fullmatch(r"[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+", username))
    if not (valid_id or valid_email):
        raise InvalidInput('이메일 주소 또는 영문·숫자와 _ . -로 만든 3~40자 아이디를 입력해 주세요.')
    if not isinstance(password, str) or not 4 <= len(password) <= 128:
        raise InvalidInput('비밀번호는 4~128자로 입력해 주세요.')
    return username, password


def throttle():
    db = connection()
    address = request.remote_addr or 'local'
    now = int(time.time())
    with db:
        db.execute('DELETE FROM login_attempts WHERE window_start<?', (now - 900,))
        row = db.execute('SELECT failures FROM login_attempts WHERE address=?', (address,)).fetchone()
        if row and row['failures'] >= 10:
            raise InvalidInput('시도가 많습니다. 15분 뒤 다시 시도해 주세요.')
        db.execute('INSERT INTO login_attempts VALUES(?,1,?) ON CONFLICT(address) DO UPDATE SET failures=failures+1', (address, now))


@library.post('/account/register')
def register():
    throttle()
    username, password = credentials(body())
    owner = 'u_' + uuid.uuid4().hex
    recovery = secrets.token_urlsafe(24)
    try:
        with connection() as db:
            db.execute('INSERT INTO users VALUES(?,?,?,?)',
                       (owner, username, generate_password_hash(password), generate_password_hash(recovery)))
    except sqlite3.IntegrityError:
        raise InvalidInput('사용할 수 없는 아이디입니다.')
    rotate_identity(owner)
    with connection() as db:
        db.execute('DELETE FROM login_attempts WHERE address=?',(request.remote_addr or 'local',))
    return jsonify(username=username, recoveryCode=recovery), 201


@library.post('/account/login')
def login():
    throttle()
    username, password = credentials(body())
    user = connection().execute('SELECT * FROM users WHERE username=?', (username,)).fetchone()
    # Always perform a hash operation on the failed path as well.
    if user is None:
        generate_password_hash(password)
        raise InvalidInput('아이디 또는 비밀번호를 확인해 주세요.')
    if not check_password_hash(user['password_hash'], password):
        raise InvalidInput('아이디 또는 비밀번호를 확인해 주세요.')
    rotate_identity(user['id'])
    with connection() as db:
        db.execute('DELETE FROM login_attempts WHERE address=?',(request.remote_addr or 'local',))
    return jsonify(username=username)


@library.post('/account/recover')
def recover():
    throttle()
    value = body()
    username, password = credentials(value)
    code = value.get('recoveryCode')
    user = connection().execute('SELECT * FROM users WHERE username=?', (username,)).fetchone()
    if not isinstance(code, str) or len(code) > 128 or user is None or not check_password_hash(user['recovery_hash'], code):
        raise InvalidInput('아이디와 복구 코드를 확인해 주세요.')
    next_code = secrets.token_urlsafe(24)
    with connection() as db:
        db.execute('UPDATE users SET password_hash=?,recovery_hash=? WHERE id=?',
                   (generate_password_hash(password), generate_password_hash(next_code), user['id']))
        db.execute('DELETE FROM auth_sessions WHERE owner=?', (user['id'],))
    rotate_identity(user['id'])
    return jsonify(username=username, recoveryCode=next_code)


@library.post('/account/logout')
def logout():
    with connection() as db:
        db.execute('DELETE FROM auth_sessions WHERE id=?', (identity()['id'],))
    session.clear()
    return jsonify(ok=True)


@library.delete('/account')
def delete_account():
    owner = identity()['owner']
    user = connection().execute('SELECT * FROM users WHERE id=?', (owner,)).fetchone()
    password = body().get('password')
    if user is None or not isinstance(password, str) or not check_password_hash(user['password_hash'], password):
        raise InvalidInput('계정 비밀번호를 확인해 주세요.')
    with connection() as db:
        for table in ('personal_style_runs', 'preferences', 'recommendation_runs', 'saved_looks', 'auth_sessions'):
            db.execute(f'DELETE FROM {table} WHERE owner=?', (owner,))
        db.execute('DELETE FROM users WHERE id=?', (owner,))
    session.clear()
    return jsonify(ok=True)


@library.get('/preferences')
def get_preferences():
    row = connection().execute('SELECT revision,payload FROM preferences WHERE owner=?', (identity()['owner'],)).fetchone()
    return jsonify(revision=row['revision'] if row else 0, value=json.loads(row['payload']) if row else None)


@library.put('/preferences')
def put_preferences():
    value = body()
    conditions = validate_conditions(value.get('value'))
    from ..services.personal_style import verify_profile
    verify_profile(identity()['owner'], conditions.get('colorProfile'))
    expected = value.get('revision')
    if type(expected) is not int or expected < 0:
        raise InvalidInput('저장 버전을 확인해 주세요.')
    db = connection()
    owner = identity()['owner']
    with db:
        db.execute('BEGIN IMMEDIATE')
        row = db.execute('SELECT revision FROM preferences WHERE owner=?', (owner,)).fetchone()
        current = row['revision'] if row else 0
        if current != expected:
            return jsonify(code='REVISION_CONFLICT', message='다른 화면에서 조건이 변경됐습니다. 서버 조건을 다시 불러와 주세요.'), 409
        db.execute('INSERT INTO preferences VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET revision=excluded.revision,payload=excluded.payload',
                   (owner, current + 1, canonical(conditions)))
    return jsonify(revision=current + 1)


@library.post('/recommendations')
def recommendations():
    value = body()
    if set(value) - {'conditions', 'requestKey', 'engine'}:
        raise InvalidInput('추천에는 사진 없는 선택 조건만 보낼 수 있습니다.')
    conditions = validate_conditions(value.get('conditions'))
    from ..services.personal_style import verify_profile
    verify_profile(identity()['owner'], conditions.get('colorProfile'))
    request_key = value.get('requestKey')
    if not isinstance(request_key, str) or not 8 <= len(request_key) <= 128:
        raise InvalidInput('추천 요청 식별자를 확인해 주세요.')
    engine = value.get('engine', 'GEMINI' if current_app.config.get('GEMINI_RECOMMENDATIONS_ENABLED') else 'RULE_BASED')
    try:
        result, status = dispatch(conditions, identity()['owner'], request_key, engine)
        return jsonify(result), status
    except DispatchError as error:
        if 'engine' not in value and engine == 'GEMINI' and error.code == 'GEMINI_TEMPORARILY_UNAVAILABLE':
            fallback_key = 'rule-fallback:' + hashlib.sha256(request_key.encode()).hexdigest()
            result, status = dispatch(conditions, identity()['owner'], fallback_key, 'RULE_BASED')
            return jsonify(result), status
        return jsonify(code=error.code, message=error.message), error.status


@library.get('/recommendations/<run_id>')
def recommendation(run_id):
    row = connection().execute('SELECT payload FROM recommendation_runs WHERE id=? AND owner=?', (run_id, identity()['owner'])).fetchone()
    if row is None:
        return jsonify(message='추천 기록을 찾을 수 없습니다.'), 404
    return jsonify(json.loads(row['payload']))


def validate_look(value):
    from ..services.personal_style import verify_profile
    if isinstance(value, dict):
        verify_profile(identity()['owner'], value.get('colorProfile'))
    if not isinstance(value, dict) or value.get('version') != 1 or value.get('source') != 'mock':
        raise InvalidInput('저장할 룩의 형식을 확인해 주세요.')
    if not isinstance(value.get('id'), str) or not 1 <= len(value['id']) <= 160:
        raise InvalidInput('룩 식별자를 확인해 주세요.')
    validate_conditions({key: value[key] for key in ('season', 'style', 'occasion', 'budget', 'reference', 'colorProfile') if key in value} | {'budget': value.get('budget', 'any')})
    if not isinstance(value.get('createdAt'), str) or len(value['createdAt']) > 40:
        raise InvalidInput('저장 시각을 확인해 주세요.')
    if value.get('recommendationConditions') is not None:
        validate_conditions(value['recommendationConditions'])
    outfits = value.get('outfits')
    if not isinstance(outfits, list) or not 1 <= len(outfits) <= 3:
        raise InvalidInput('착장 구성을 확인해 주세요.')
    index = value.get('selectedOutfit', 0)
    if type(index) is not int or not 0 <= index < len(outfits):
        raise InvalidInput('선택한 착장을 확인해 주세요.')
    for outfit in outfits:
        if not isinstance(outfit, dict) or not isinstance(outfit.get('image'), str) or outfit.get('image') not in ASSETS:
            raise InvalidInput('등록된 참고 사진만 저장할 수 있습니다.')
        if any(not isinstance(outfit.get(key), str) for key in ('title', 'subtitle', 'reason')) or not isinstance(outfit.get('pieces'), list):
            raise InvalidInput('착장 설명 형식을 확인해 주세요.')
        if any(not isinstance(piece, dict) or not isinstance(piece.get('label'), str) or not isinstance(piece.get('value'), str) for piece in outfit['pieces']):
            raise InvalidInput('아이템 설명 형식을 확인해 주세요.')
        ids = outfit.get('itemIds', [])
        if not valid_clothing_ids(ids):
            raise InvalidInput('등록된 아이템을 확인해 주세요.')
    if value.get('serverRunId') or value.get('engineSource') in ('RULE_BASED', 'REAL_PROVIDER'):
        run = connection().execute('SELECT payload FROM recommendation_runs WHERE id=? AND owner=?',
                                   (value.get('serverRunId', ''), identity()['owner'])).fetchone()
        if run is None:
            raise InvalidInput('이 세션의 추천 기록을 먼저 확인해 주세요.')
        original = json.loads(run['payload'])
        if value.get('engineSource') != original.get('engineSource'):
            raise InvalidInput('추천 출처를 변경할 수 없습니다.')
        if value.get('recommendationConditions') != original['conditions']:
            raise InvalidInput('추천 당시 조건을 변경할 수 없습니다.')
        expected = original['outfits']
        if len(expected) != len(outfits):
            raise InvalidInput('추천 원본의 착장 구성을 보존해 주세요.')
        for index, outfit in enumerate(outfits):
            if outfit.get('candidateId') != expected[index]['candidateId'] or outfit.get('image') != expected[index]['image']:
                raise InvalidInput('추천 원본 사진과 착장 연결을 확인해 주세요.')
            if outfit.get('previewKind') != 'composition' and outfit.get('itemIds') != expected[index]['itemIds']:
                raise InvalidInput('편집한 조합은 별도의 편집 상태로 저장해 주세요.')
            if outfit.get('previewKind') != 'composition' and any(outfit.get(key) != expected[index].get(key) for key in ('pieces', 'colors', 'referenceSource', 'reason', 'evidence', 'recommendationRole', 'shopping')):
                raise InvalidInput('사진 구성과 추천 이유는 원본 스냅샷을 유지해 주세요.')
            if outfit.get('previewKind') == 'composition':
                ids = outfit['itemIds']
                outfit['pieces'] = [dict(label=ITEMS[i]['slot'], value=ITEMS[i]['name']) for i in ids]
                outfit['colors'] = [ITEMS[i]['color'] for i in ids]
    if value.get('draft') is not None:
        draft = validate_draft(value['draft'])
        if draft.get('personalStyleId'):
            from ..services.personal_style import owned_analysis
            owned_analysis(identity()['owner'], draft['personalStyleId'])
        selected = outfits[value.get('selectedOutfit', 0)]
        if draft['season'] != value['season'] or selected.get('previewKind') != 'composition' or draft['itemIds'] != selected.get('itemIds'):
            raise InvalidInput('편집 조합과 저장 착장이 일치하지 않습니다.')
    # Reject image payloads and unbounded metadata anywhere in a snapshot.
    payload = canonical(value)
    if len(payload) > 120000 or 'data:image' in payload or 'blob:' in payload:
        raise InvalidInput('사진 파일은 룩북 메타데이터에 저장할 수 없습니다.')
    return payload


@library.get('/looks')
def looks():
    rows = connection().execute('SELECT payload FROM saved_looks WHERE owner=? ORDER BY created_at DESC,id', (identity()['owner'],)).fetchall()
    return jsonify(reports=[json.loads(row['payload']) for row in rows])


@library.put('/looks/<path:look_id>')
def save_look(look_id):
    value = body()
    if value.get('id') != look_id:
        raise InvalidInput('룩 식별자가 일치하지 않습니다.')
    payload = validate_look(value)
    owner = identity()['owner']
    with connection() as db:
        db.execute('BEGIN IMMEDIATE')
        row = db.execute('SELECT payload FROM saved_looks WHERE owner=? AND id=?', (owner, look_id)).fetchone()
        if row and row['payload'] != payload:
            return jsonify(code='SNAPSHOT_CONFLICT', message='저장한 룩은 새 조합으로 저장해 주세요.'), 409
        if not row:
            if db.execute('SELECT count(*) FROM saved_looks WHERE owner=?', (owner,)).fetchone()[0] >= 50:
                raise InvalidInput('서버 룩북은 최대 50개까지 저장할 수 있습니다.')
            db.execute('INSERT INTO saved_looks(owner,id,payload) VALUES(?,?,?)', (owner, look_id, payload))
    return jsonify(ok=True)


@library.delete('/looks/<path:look_id>')
def delete_look(look_id):
    with connection() as db:
        cursor = db.execute('DELETE FROM saved_looks WHERE owner=? AND id=?', (identity()['owner'], look_id))
        if cursor.rowcount == 0:
            return jsonify(message='룩북을 찾을 수 없습니다.'), 404
    return jsonify(ok=True)


@library.post('/import')
def import_looks():
    value = body()
    reports = value.get('reports')
    if not isinstance(reports, list) or len(reports) > 50:
        raise InvalidInput('가져올 룩북을 선택해 주세요.')
    checked = [(report, validate_look(report)) for report in reports]
    owner = identity()['owner']
    with connection() as db:
        db.execute('BEGIN IMMEDIATE')
        for report, payload in checked:
            row = db.execute('SELECT payload FROM saved_looks WHERE owner=? AND id=?', (owner, report['id'])).fetchone()
            if row and row['payload'] != payload:
                raise InvalidInput('동일 식별자의 다른 저장본이 있습니다. 원본은 보존했습니다.')
            db.execute('INSERT OR IGNORE INTO saved_looks(owner,id,payload) VALUES(?,?,?)', (owner, report['id'], payload))
        if db.execute('SELECT count(*) FROM saved_looks WHERE owner=?', (owner,)).fetchone()[0] > 50:
            raise InvalidInput('가져온 룩북을 포함해 최대 50개까지 저장할 수 있습니다.')
    return jsonify(ok=True, imported=len(checked))


@library.get('/guest-looks')
def guest_looks():
    owner = identity()['guest_owner']
    rows = connection().execute('SELECT payload FROM saved_looks WHERE owner=?', (owner,)).fetchall() if owner else []
    return jsonify(reports=[json.loads(row['payload']) for row in rows])


@library.post('/import-guest')
def import_guest():
    record = identity()
    ids = body().get('ids')
    if not record['owner'].startswith('u_') or not record['guest_owner'] or not isinstance(ids, list) or len(ids) > 50 or any(not isinstance(i, str) for i in ids):
        raise InvalidInput('이 세션의 게스트 룩북을 선택해 주세요.')
    owner = record['owner']
    with connection() as db:
        db.execute('BEGIN IMMEDIATE')
        imported = 0
        for look_id in dict.fromkeys(ids):
            row = db.execute('SELECT payload FROM saved_looks WHERE owner=? AND id=?', (record['guest_owner'], look_id)).fetchone()
            if row is None:
                raise InvalidInput('가져올 게스트 룩북을 찾을 수 없습니다.')
            if db.execute('SELECT 1 FROM saved_looks WHERE owner=? AND id=?', (owner, look_id)).fetchone():
                continue
            report = json.loads(row['payload'])
            if report.get('serverRunId'):
                run = db.execute('SELECT payload FROM recommendation_runs WHERE owner=? AND id=?', (record['guest_owner'], report['serverRunId'])).fetchone()
                if run is None:
                    raise InvalidInput('원본 추천 기록을 확인할 수 없습니다.')
                result = json.loads(run['payload'])
                result['id'] = str(uuid.uuid4())
                report['serverRunId'] = result['id']
                db.execute('INSERT INTO recommendation_runs(id,owner,request_key,input_hash,payload) VALUES(?,?,?,?,?)',
                           (result['id'], owner, 'import-' + result['id'], hashlib.sha256(canonical(result['conditions']).encode()).hexdigest(), canonical(result)))
            payload = validate_look(report)
            db.execute('INSERT INTO saved_looks(owner,id,payload) VALUES(?,?,?)', (owner, look_id, payload))
            imported += 1
        if db.execute('SELECT count(*) FROM saved_looks WHERE owner=?', (owner,)).fetchone()[0] > 50:
            raise InvalidInput('최대 50개까지 가져올 수 있습니다.')
    return jsonify(imported=imported)


@library.post('/personal-style')
def personal_style():
    from ..services.personal_style import generate_personal_style
    try:
        return jsonify(generate_personal_style(body(), identity()['owner'])), 201
    except DispatchError as error:
        return jsonify(code=error.code, message=error.message), error.status


@library.get('/personal-style/<run_id>')
def personal_style_result(run_id):
    from ..services.personal_style import owned_analysis
    return jsonify(owned_analysis(identity()['owner'], run_id))


@library.get('/personal-style-status')
def personal_style_status():
    from ..services.personal_style import personal_ready
    used=connection().execute('SELECT COUNT(*) FROM provider_requests').fetchone()[0]
    limit=int(current_app.config.get('GEMINI_REQUEST_LIMIT',0))
    return jsonify(available=personal_ready(),remaining=max(0,limit-used),provider='GEMINI',model=current_app.config.get('GEMINI_MODEL',''))
