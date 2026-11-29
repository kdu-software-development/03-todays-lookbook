"""Versioned reference content and deterministic, explainable candidate ranking."""
import json
import math
import re
from .commerce import candidate_prices, exact_candidate_prices
from pathlib import Path


CONTENT = json.loads((Path(__file__).parent / 'data' / 'content.json').read_text(encoding='utf-8'))
CANDIDATES = CONTENT['candidates']
WEARING_SEASONS = json.loads((Path(__file__).parent / 'data' / 'wearing-seasons.json').read_text(encoding='utf-8'))
ITEMS = {item['id']: item for item in CONTENT['wardrobe']}
ASSETS = set(CONTENT['assets']) | {item['image'] for item in CANDIDATES}
SEASONS = {'spring', 'summer', 'autumn', 'winter'}
STYLES = {'미니멀', '캐주얼', '클래식', '스트리트', '로맨틱', '스포티', '아직 모르겠어요'}
OCCASIONS = {'데일리', '출근 / 등교', '데이트', '특별한 날', '여행'}
for season in SEASONS:
    ASSETS.update(f'/images/curation/v1/{season}-{row}.webp' for row in range(3))
    ASSETS.update(f'/images/curation/occasion-v1/{season}-{row}.jpg' for row in range(3, 6))
    ASSETS.update(f'/images/interactive-v1/woman-{season}-{row}.jpg' for row in range(6))
ASSETS.update(f'/images/studio/creator-atlas-v1.png#cell-{column}-{row}' for column in range(3) for row in range(2))


class InvalidInput(ValueError):
    pass


def valid_clothing_ids(ids):
    if not isinstance(ids, list) or len(ids)>8 or any(not isinstance(i,str) or i not in ITEMS for i in ids) or len(set(ids))!=len(ids):
        return False
    for slot in {ITEMS[i]['slot'] for i in ids}:
        group={i for i in ids if ITEMS[i]['slot']==slot}
        if len(group)>1 and not any(group <= {i['id'] for i in c['items'] if i['slot']==slot} for c in CANDIDATES):
            return False
    return True


def validate_conditions(value):
    if not isinstance(value, dict):
        raise InvalidInput('선택 조건을 확인해 주세요.')
    allowed = {'season', 'style', 'occasion', 'budget', 'reference', 'colorProfile',
               'catalogVersion', 'skipColor', 'likedOutfits', 'dislikedOutfits',
               'excludeSkirt', 'strictBudget', 'preferenceEvidence', 'wearingSeason', 'productMatch'}
    if set(value) - allowed or any(not isinstance(value.get(key), str) for key in ('season', 'style', 'occasion', 'budget')):
        raise InvalidInput('선택 조건 형식이 올바르지 않습니다.')
    if value.get('season') not in SEASONS or value.get('style') not in STYLES or value.get('occasion') not in OCCASIONS:
        raise InvalidInput('지원하는 컬러·취향·상황을 선택해 주세요.')
    if not isinstance(value.get('reference', 'unisex'), str) or value.get('budget') not in {'any', '50000', '100000', '200000', '300000'} or value.get('reference', 'unisex') not in {'unisex', 'man', 'woman'}:
        raise InvalidInput('예산과 참고 범위를 확인해 주세요.')
    if 'productMatch' in value and value['productMatch'] != 'EXACT_STYLE':
        raise InvalidInput('상품 확인 기준을 확인해 주세요.')
    if 'wearingSeason' in value and (not isinstance(value['wearingSeason'], str) or value['wearingSeason'] not in SEASONS):
        raise InvalidInput('입을 계절을 확인해 주세요.')
    if value.get('catalogVersion', 1) != CONTENT['version']:
        raise InvalidInput('후보 목록 버전을 새로 불러와 주세요.')
    for key in ('skipColor', 'excludeSkirt', 'strictBudget'):
        if key in value and not isinstance(value[key], bool):
            raise InvalidInput('선택 조건 형식이 올바르지 않습니다.')
    ids = {item['id'] for item in CANDIDATES}
    for key in ('likedOutfits', 'dislikedOutfits'):
        selections = value.get(key, [])
        if not isinstance(selections, list) or len(selections) > 100 or any(not isinstance(i, str) or i not in ids for i in selections):
            raise InvalidInput('취향 후보를 확인해 주세요.')
    if set(value.get('likedOutfits', [])) & set(value.get('dislikedOutfits', [])):
        raise InvalidInput('같은 착장을 선호와 비선호로 함께 선택할 수 없습니다.')
    evidence = value.get('preferenceEvidence')
    if evidence is not None:
        if not isinstance(evidence, dict) or set(evidence) != {'version', 'selectedExampleIds', 'confirmed'} or evidence.get('version') != 1:
            raise InvalidInput('선택 근거 형식을 확인해 주세요.')
        selected = evidence.get('selectedExampleIds')
        if not isinstance(selected, list) or len(selected) > 3 or any(not isinstance(i, str) for i in selected) or len(set(selected)) != len(selected) or set(selected) != set(value.get('likedOutfits', [])):
            raise InvalidInput('선택한 예시와 취향 근거가 일치하지 않습니다.')
        confirmations = evidence.get('confirmed')
        if not isinstance(confirmations, list) or len(confirmations) > 18:
            raise InvalidInput('직접 확인한 취향을 확인해 주세요.')
        seen = set()
        for confirmed in confirmations:
            if not isinstance(confirmed, dict) or set(confirmed) != {'exampleId', 'attribute'} or not isinstance(confirmed.get('exampleId'), str) or not isinstance(confirmed.get('attribute'), str):
                raise InvalidInput('직접 확인한 취향 형식을 확인해 주세요.')
            key = (confirmed['exampleId'], confirmed['attribute'])
            if key in seen or key[0] not in selected or key[1] not in CONTENT.get('observations', {}).get(key[0], {}):
                raise InvalidInput('고른 사진에서 확인한 특징만 사용할 수 있습니다.')
            seen.add(key)
    profile = value.get('colorProfile')
    if profile is not None:
        if not isinstance(profile, dict) or not isinstance(profile.get('source'), str) or profile.get('source') not in {'USER', 'DEMO', 'REAL'}:
            raise InvalidInput('직접 설정 또는 데모 프로필을 확인해 주세요.')
        if set(profile) - {'season', 'tone', 'colors', 'description', 'source', 'updatedAt', 'label', 'english', 'analysisId'}:
            raise InvalidInput('사진을 포함하지 않은 컬러 정보만 저장할 수 있습니다.')
        if profile.get('season') is not None and profile.get('season') != value['season']:
            raise InvalidInput('컬러 계열과 프로필이 일치하지 않습니다.')
        tone = profile.get('tone')
        if tone is not None and (not isinstance(tone, str) or tone not in CONTENT['tones'] or CONTENT['tones'][tone]['season'] != value['season']):
            raise InvalidInput('세부 톤과 계열을 확인해 주세요.')
        if profile.get('source') == 'REAL' and (not isinstance(profile.get('analysisId'), str) or len(profile['analysisId']) > 80):
            raise InvalidInput('실제 사진 분석 기록을 확인해 주세요.')
        colors = profile.get('colors', [])
        if not isinstance(colors, list) or len(colors) > 16 or any(
            not isinstance(color, dict) or set(color) != {'name', 'hex'} or
            not isinstance(color.get('name'), str) or not 1 <= len(color['name']) <= 80 or
            not isinstance(color.get('hex'), str) or not re.fullmatch(r'#[0-9a-fA-F]{6}', color['hex'])
            for color in colors
        ):
            raise InvalidInput('팔레트 형식을 확인해 주세요.')
        for key in ('description', 'updatedAt', 'label', 'english'):
            if key in profile and (not isinstance(profile[key], str) or len(profile[key]) > 1000):
                raise InvalidInput('컬러 설명 형식을 확인해 주세요.')
        if len(json.dumps(profile)) > 8000:
            raise InvalidInput('컬러 프로필이 너무 큽니다.')
    return value


def rgb(hex_value):
    return tuple(int(hex_value[i:i+2], 16) for i in (1, 3, 5))


def color_affinity(candidate, conditions):
    profile = conditions.get('colorProfile') or {}
    tone = CONTENT['tones'].get(profile.get('tone'))
    colors = profile.get('colors') or (tone or {}).get('colors') or [c for t in CONTENT['tones'].values() if t['season'] == conditions['season'] for c in t['colors']]
    if conditions.get('skipColor') or not colors:
        return 0.0
    # Manually described garment colors; not a measurement or diagnosis of the model.
    palette = [rgb(color['hex']) for color in colors]
    weighted = []
    for item in candidate['items']:
        distance = min(math.dist(rgb(item['color']['hex']), reference) for reference in palette)
        weight = 3 if item['slot'] == '상의' else 2 if item['slot'] == '아우터' else 1
        weighted.append((max(0, 1 - distance / 442), weight))
    return round(sum(score * weight for score, weight in weighted) / sum(weight for _, weight in weighted), 4)



def outfit_identity(candidate):
    product = re.search(r'[?&](?:pno|goodsNo|product_no)=([^&]+)', candidate['source'])
    return candidate['source'].split('/')[2] + ':' + product.group(1) if product else candidate['image'].split('#')[0]


def outfit_family(candidate):
    name = ' '.join(i['name'] for i in candidate['items'] if i['slot'] in {'상의', '아우터'})
    return next((word for word in ['후디', '패딩', '카디건', '재킷', '코트', '셔츠', '니트', '티'] if word in name), candidate['items'][0]['shape'])


def recommend(conditions):
    validate_conditions(conditions)
    price_for = exact_candidate_prices if conditions.get('productMatch') == 'EXACT_STYLE' else candidate_prices
    liked_ids = set(conditions.get('likedOutfits', []))
    disliked_ids = set(conditions.get('dislikedOutfits', []))
    liked_titles = {item['title'] for item in CANDIDATES if item['id'] in liked_ids}
    liked_photos = {outfit_identity(item) for item in CANDIDATES if item['id'] in liked_ids}
    liked_images = {item['image'].split('#')[0] for item in CANDIDATES if item['id'] in liked_ids}
    liked_styles = {style for item in CANDIDATES if item['id'] in liked_ids for style in item['styles']}
    confirmed = conditions.get('preferenceEvidence', {}).get('confirmed', [])
    observations = CONTENT.get('observations', {})
    ranked = []
    excluded = []
    korean = any(item.startswith('kr-') for item in liked_ids) or not any(not item.startswith('kr-') for item in liked_ids)
    editorial = not liked_ids or any(item.startswith('kr-edit-') for item in liked_ids)
    for candidate in CANDIDATES:
        if editorial:
            if not candidate['id'].startswith('kr-edit-'):
                continue
        elif candidate['id'].startswith('kr-') != korean or candidate['id'].startswith('kr-edit-'):
            continue
        reason = None
        if candidate['id'] in disliked_ids or (editorial and (candidate['id'] in liked_ids or candidate['title'] in liked_titles or outfit_identity(candidate) in liked_photos or candidate['image'].split('#')[0] in liked_images)):
            reason = 'DISLIKED'
        elif conditions.get('wearingSeason') and conditions['wearingSeason'] not in WEARING_SEASONS.get(candidate['id'], []):
            reason = 'WEARING_SEASON'
        elif conditions.get('excludeSkirt') and candidate['skirt']:
            reason = 'EXCLUDED_SKIRT'
        elif conditions.get('reference', 'unisex') not in {'unisex', candidate['gender']}:
            reason = 'REFERENCE_SCOPE'
        if not reason and conditions.get('strictBudget') and conditions['budget'] != 'any':
            price = price_for(candidate, conditions['budget'])
            if price['total'] is None:
                reason = 'PRICE_UNVERIFIED'
            elif not price['withinBudget']:
                reason = 'OVER_BUDGET'
        if not reason and conditions['budget'] != 'any' and conditions.get('productMatch') == 'EXACT_STYLE' and price_for(candidate, conditions['budget'])['total'] is None:
            reason = 'PRICE_UNVERIFIED'
        if reason:
            excluded.append({'candidateId': candidate['id'], 'reason': reason})
            continue
        factors = {
            'occasion': 4 if conditions['occasion'] in candidate['occasions'] else 0,
            'style': 2 if conditions['style'] in candidate['styles'] else 0,
            'liked': 3 if candidate['id'] in liked_ids else 0,
            'relatedTaste': len(liked_styles & set(candidate['styles'])),
            'paletteReference': 8 * color_affinity(candidate, conditions),
            'confirmedPreference': 2 * sum(observations[c['exampleId']][c['attribute']]['value'] == observations[candidate['id']][c['attribute']]['value'] for c in confirmed),
        }
        ranked.append((sum(factors.values()), candidate['id'], candidate, factors))
    ranked.sort(key=lambda row: (-row[0], row[1]))
    if not ranked and conditions.get('strictBudget') and conditions['budget'] != 'any':
        raise InvalidInput('선택한 예산과 조건에 맞고 의류 상품값이 모두 확인된 코디가 없습니다. 예산이나 입을 계절·추천 범위를 조정해 주세요.')
    if not ranked and conditions['budget'] != 'any' and conditions.get('productMatch') == 'EXACT_STYLE':
        raise InvalidInput('선택한 조건에서 구성 의류의 상품과 가격이 모두 연결된 코디가 없습니다. 입을 계절·추천 범위를 조정해 주세요.')
    if not ranked:
        raise InvalidInput('선택한 제외 조건에 맞는 착장이 없습니다. 참고 범위나 제외 조건을 수정해 주세요.')
    outfits = []
    trace = []
    # Fill distinct roles with distinct candidates. Never duplicate an image to reach three.
    chosen = [ranked[0]]
    remaining = ranked[1:]
    while remaining and len(chosen) < 3:
        identities = {outfit_identity(row[2]) for row in chosen}
        families = {outfit_family(row[2]) for row in chosen}
        images = {row[2]['image'].split('#')[0] for row in chosen}
        remaining = [row for row in remaining if outfit_identity(row[2]) not in identities and row[2]['image'].split('#')[0] not in images]
        if not remaining:
            break
        distinct = [row for row in remaining if outfit_family(row[2]) not in families]
        pick = max(distinct or remaining, key=lambda row: row[0])
        chosen.append(pick)
        remaining = [row for row in remaining if row[1] != pick[1]]
    roles = ['선택에 가까운 룩', '상황을 위한 다른 조합', '취향을 넓히는 대안']
    for position, (_, _, candidate, factors) in enumerate(chosen):
        items = candidate['items']
        seen = set()
        item_ids = []
        for item in items:
            if item['id'] not in seen:
                item_ids.append(item['id'])
                seen.add(item['id'])
        explanations = [f"{conditions['occasion']}에 등록된 착장입니다." if factors['occasion'] else '선택한 상황의 후보가 부족해 다른 상황의 대안으로 제안합니다.']
        if factors['liked']:
            explanations.append('직접 선택한 예시 착장입니다. 선호 이유는 추가로 확인하지 않았다면 단정하지 않습니다.')
        elif factors['relatedTaste']:
            explanations.append('선택한 예시의 검수된 스타일 특징을 참고했습니다. 확정 취향을 뜻하지 않습니다.')
        confirmed_matches = [c for c in confirmed if observations[c['exampleId']][c['attribute']]['value'] == observations[candidate['id']][c['attribute']]['value']]
        if confirmed_matches:
            labels = {'fit': '핏', 'color': '색 조합', 'mood': '분위기'}
            explanations.append('직접 좋다고 확인한 ' + '·'.join(dict.fromkeys(labels[c['attribute']] for c in confirmed_matches)) + ' 특징을 반영했습니다.')
        if conditions.get('excludeSkirt'):
            explanations.append('스커트를 제외했습니다.')
        if factors['paletteReference']:
            profile = conditions.get('colorProfile') or {}
            tone = CONTENT['tones'].get(profile.get('tone'))
            palette = profile.get('colors') or (tone or {}).get('colors') or [c for t in CONTENT['tones'].values() if t['season'] == conditions['season'] for c in t['colors']]
            primary = next((i for i in items if i['slot'] == '상의'), items[0])
            nearest = min(palette, key=lambda c: math.dist(rgb(primary['color']['hex']), rgb(c['hex'])))
            explanations.append(f"{primary['name']}의 등록 색을 팔레트의 {nearest['name']}과 비교하고, 다른 의류 색도 함께 반영했습니다. 사진 조명에 따라 달라지는 색 활용 참고입니다.")
        shopping = price_for(candidate, conditions['budget'])
        if conditions.get('productMatch') == 'EXACT_STYLE':
            explanations.append('원본 공식몰에서 동일 품번과 표시 가격을 확인한 의류입니다. 색상·사이즈 재고·배송비는 판매처에서 확인하세요.' if shopping['total'] is not None else '동일 품번이 확인되지 않은 의류가 있어 전체 가격과 예산 충족 여부는 미확인입니다.')
        else:
            explanations.append('대체 의류 상품값 합계가 확인된 코디입니다. 사진 속 동일 상품이 아니며 배송비와 뷰티·소품은 별도입니다.' if shopping['total'] is not None else '전체 의류 상품값이 확인되지 않아 예산 충족 여부는 미확인입니다.')
        outfits.append(dict(recommendationRole=roles[position], evidence=dict(selectedExampleIds=sorted(liked_ids), confirmedAttributes=sorted({c['attribute'] for c in confirmed_matches}), observedAttributes=[a['label'] for a in observations[candidate['id']].values()], occasionMatch=bool(factors['occasion']), paletteCompared=bool(factors['paletteReference']), priceStatus=shopping['status']), candidateId=candidate['id'], contentVersion=candidate['version'], title=candidate['title'],
                            subtitle=('동일 품번 의류값 ' if conditions.get('productMatch') == 'EXACT_STYLE' else '대체 의류 상품값 ') + format(shopping['total'], ',') + '원' if shopping['total'] is not None else '실제 착장 구성 · 전체 가격 미확인', shopping=shopping, image=candidate['image'],
                            referenceSource=candidate['source'], referenceCaption=candidate['title'],
                            previewKind='reference', itemIds=item_ids,
                            pieces=[dict(label=item['slot'], value=item['name']) for item in items],
                            colors=[item['color'] for item in items], reason=' '.join(explanations)))
        trace.append(dict(candidateId=candidate['id'], factors=factors))
    return dict(outfits=outfits, trace=trace, excluded=excluded, policyVersion='rules-2-evidence',
                engineSource='RULE_BASED', contentVersion=CONTENT['version'], providerRequestSent=False)


EDIT_SLOTS = ['상의', '하의', '아우터', '신발'] + list(CONTENT['beauty'])

def validate_draft(draft):
    if not isinstance(draft, dict) or draft.get('version') != 1 or draft.get('season') not in SEASONS:
        raise InvalidInput('편집 조합 형식을 확인해 주세요.')
    allowed = {'version', 'season', 'itemIds', 'placement', 'selection', 'personalStyleId'} | set(CONTENT['beauty'])
    if set(draft) - allowed:
        raise InvalidInput('편집 조합에는 허용된 선택 정보만 저장할 수 있습니다.')
    if draft.get('personalStyleId') is not None and (not isinstance(draft['personalStyleId'], str) or len(draft['personalStyleId']) > 80):
        raise InvalidInput('개인 추천 기록을 확인해 주세요.')
    ids = draft.get('itemIds')
    if not valid_clothing_ids(ids):
        raise InvalidInput('편집 아이템을 확인해 주세요.')
    values = {slot: None for slot in EDIT_SLOTS}
    for item_id in ids:
        slot = ITEMS[item_id]['slot']
        if values[slot] is None:
            values[slot] = item_id
    for slot, options in CONTENT['beauty'].items():
        value = draft.get(slot)
        if value is not None and (not isinstance(value, str) or value not in options):
            raise InvalidInput('뷰티 선택을 확인해 주세요.')
        values[slot] = value
    selection = draft.get('selection')
    if selection is not None:
        if not isinstance(selection, dict) or set(selection) != {'version', 'revision', 'slots'} or selection.get('version') != 1 or type(selection.get('revision')) is not int or selection['revision'] < 0:
            raise InvalidInput('편집 선택 버전을 확인해 주세요.')
        states = selection.get('slots')
        if not isinstance(states, dict) or set(states) - set(EDIT_SLOTS):
            raise InvalidInput('유지할 편집 부위를 확인해 주세요.')
        for slot, state in states.items():
            if not isinstance(state, dict) or set(state) != {'origin', 'locked', 'value'} or not isinstance(state.get('origin'), str) or state['origin'] not in {'USER', 'RECOMMENDATION'} or type(state.get('locked')) is not bool or state.get('value') != values[slot]:
                raise InvalidInput('유지 상태와 실제 선택한 아이템이 일치하지 않습니다.')
    placement = draft.get('placement', {})
    if not isinstance(placement, dict) or set(placement) - {'상의', '하의', '아우터', '신발'}:
        raise InvalidInput('미리보기 위치를 확인해 주세요.')
    for value in placement.values():
        if not isinstance(value, dict) or set(value) != {'x', 'y', 'w', 'h'} or any(type(n) not in {int, float} or not math.isfinite(n) or not 0 <= n <= 1 for n in value.values()) or value['w'] < .03 or value['h'] < .03:
            raise InvalidInput('미리보기 위치 형식을 확인해 주세요.')
    return draft
