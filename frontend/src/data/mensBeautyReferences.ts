import {toneIds} from './tones.ts'
import type {ToneId} from './tones.ts'
import {toneModels} from './toneReferences.ts'
import type {ModelReference} from './toneReferences.ts'

// Existing licensed photos, manually checked on 2026-11-10. These are NOT dyed/made-up results.
const hairPhotos:Record<number,string>={
  10679231:'짧은 트위스트와 밝은 브라운 결',10695751:'굵은 컬과 윗머리 볼륨',
  16587280:'옆으로 흐르는 앞머리와 가르마',21424446:'짧은 컬과 정돈한 헤어 라인',
  37381695:'짧고 균일한 버즈컷',5534275:'아주 짧은 버즈컷과 측면 라인',1208015:'세운 윗머리와 짧은 옆머리',
}
const framePhotos:Record<number,string>={
  10679231:'각진 틴트 선글라스',10695751:'얇은 실버 톤 라운드 프레임',16587280:'가느다란 메탈 라운드 프레임',
  15037535:'얇은 테의 라운드 안경',16883874:'두께 있는 짙은 스퀘어 프레임',37381695:'또렷한 블랙 프레임',1208015:'가벼운 메탈 프레임',
}
const hairMethods:Record<number,string>={
  10679231:'트위스트의 굵기와 방향, 옆머리 길이를 먼저 정해 보세요.',10695751:'컬의 크기와 윗머리 볼륨을 정하고 옆선은 가볍게 정돈해 보세요.',
  16587280:'가르마 위치와 앞머리 길이를 정하고, 옆으로 흐르는 결을 살려 보세요.',21424446:'짧은 컬을 살리면서 헤어 라인과 수염의 경계를 정돈해 보세요.',
  37381695:'전체 길이를 짧고 균일하게 맞추고 헤어 라인을 정돈하는 방향이에요.',5534275:'아주 짧은 윗머리와 측면 길이를 부드럽게 연결하는 방향이에요.',1208015:'앞머리의 높이를 정하고 짧은 옆머리와 연결해 보세요.',
}
function photo(id:number,caption:string,note:string):ModelReference{return {image:`/images/real-models-v1/${id}.jpg`,source:`https://www.pexels.com/photo/${id}/`,caption,note}}
// Four different references within each season. Some photographed styles are reused across seasons.
const hair=[16587280,10679231,10695751,21424446,16587280,1208015,37381695,10695751,10679231,21424446,10695751,5534275,37381695,16587280,21424446,1208015]
const makeup=[16587280,10679231,10695751,21424446,16587280,37381695,21424446,10695751,10679231,21424446,10695751,5534275,37381695,16587280,21424446,10695751]
const frames=[16587280,10679231,16883874,37381695,1208015,10695751,15037535,16587280,15037535,16883874,10679231,37381695,37381695,10695751,16883874,1208015]
const accessoryPhotos:Partial<Record<ToneId,[number,string]>>={
  'summer-true':[21424446,'단정한 실버 톤 체인'],'summer-soft':[5534275,'가는 체인과 어두운 시계의 레이어'],
  'winter-deep':[10695751,'시계와 반지의 작은 메탈 포인트'],
}
export const mensBeautyReferences=Object.fromEntries(toneIds.map((id,index)=>[id,{
  hair:photo(hair[index],hairPhotos[hair[index]],'사진에서 확인한 커트·질감 참고. 제안한 염색색의 적용 결과는 아님'),
  makeup:photo(makeup[index],'피부결·눈썹·그루밍 표현 참고','사진의 실제 메이크업 여부와 사용 제품은 미확인'),
  glasses:photo(frames[index],framePhotos[frames[index]],'사진에서 확인한 프레임 형태 참고. 판매 상품과 컬러 옵션은 미확인'),
  accessory:accessoryPhotos[id]?photo(...accessoryPhotos[id]!,'실제 촬영된 소품 디테일 참고. 동일 판매 상품은 미확인'):{...toneModels[id].accessory,note:'남녀 공용으로 참고하는 금속·주얼리 소재 사진'},
}])) as Record<ToneId,Record<'hair'|'makeup'|'glasses'|'accessory',ModelReference>>
export function mensHairMethod(id:ToneId){return hairMethods[hair[toneIds.indexOf(id)]]}
