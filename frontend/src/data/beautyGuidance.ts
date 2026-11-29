import {mensBeautyReferences,mensHairMethod} from './mensBeautyReferences.ts'
import { tones } from './tones.ts'
import type { ToneId } from './tones.ts'
import { toneModels } from './toneReferences.ts'
export type BeautyPerson='man'|'woman'
const womenFrameReferences={
 'summer-cool':toneModels['spring-light'].glasses,
 'summer-true':toneModels['spring-bright'].glasses,
 'autumn-warm':toneModels['spring-true'].glasses,
 'winter-cool':toneModels['summer-light'].glasses,
} as const
const temperature={spring:'노란 기가 있는 크림·피치·브라운을 연결하는 웜 팔레트',summer:'블루·로즈에 회색 기를 섞어 연결하는 쿨 팔레트',autumn:'카멜·올리브·갈색으로 연결하는 웜 팔레트',winter:'블루·베리와 블랙·화이트를 연결하는 쿨 팔레트'}
const emphasis:Record<string,string>={light:'밝은 색의 비중을 높여 무거운 명암 대비를 줄여요.',soft:'회색 기가 있는 낮은 채도를 이어 색끼리의 대비를 부드럽게 해요.',bright:'깨끗한 뉴트럴에 선명한 포인트 하나를 두면 탁한 색을 겹칠 때보다 색의 구분이 또렷해져요.',deep:'짙은 기본색에 밝은 포인트를 작게 두어 깊이와 대비를 만들어요.',warm:'골드·카멜 계열을 연결하면 제안한 웜 팔레트의 온도가 일관돼요.',cool:'실버·애쉬·로즈 계열을 연결하면 제안한 쿨 팔레트의 온도가 일관돼요.',true:'같은 계열의 중간 밝기와 채도를 중심으로 균형을 잡아요.'}
export function paletteReason(id:ToneId){const t=tones[id];return `${t.label}의 스타일링 기준은 ${temperature[t.season]}예요. ${emphasis[id.split('-')[1]]}`}
export function beautyGuidance(id:ToneId,person:BeautyPerson,category:number){
 const t=tones[id],warm=t.season==='spring'||t.season==='autumn',soft=id.endsWith('soft')||id.endsWith('light')
 let reference=(person==='woman'?toneModels:mensBeautyReferences)[id][(['hair','makeup','glasses','accessory'] as const)[category]]
 if(person==='woman'&&category===2&&id in womenFrameReferences)reference=womenFrameReferences[id as keyof typeof womenFrameReferences]
 const shape=person==='man'?reference.caption:(soft?'부드러운 레이어·느슨한 곡선':'정돈한 가르마·선명한 라인')
 const color=category===0?t.hair:category===1?(person==='man'?`${t.makeup} · 낮은 강도로`:t.makeup):category===2?t.glasses:t.accessory
 const title=category===0?shape:category===1?(person==='man'?'얇은 베이스 + 브로우 그루밍':'피부 표현 + 립·치크 포인트'):category===2?'프레임의 형태와 무게':'금속·소재의 작은 포인트'
 const how=category===0?(person==='man'?`${mensHairMethod(id)} 염색 컬러는 사진과 별도 제안이에요.`:'커트의 길이보다 얼굴 주변 결의 부드러움을 먼저 정해요. 정확한 염색제·레벨은 사진만으로 알 수 없어요.'):category===1?(person==='man'?'피부색을 바꾸기보다 필요한 부위만 얇게 정돈하고, 눈썹 빈 곳과 입술 혈색을 가볍게 보완하는 출발안이에요.':'립·치크·아이 중 한 곳을 먼저 정하고 나머지는 낮은 강도로 연결하는 출발안이에요.'):category===2?'프레임을 고를 때 색뿐 아니라 얼굴에서 차지하는 두께와 크기도 함께 비교해 보세요.':'금속색을 한 계열로 맞추고 포인트의 크기로 강도를 조절해 보세요.'
 const categoryReason=[
  `${t.label}: ${t.description} ${warm?'헤어에도 브라운·골드 계열의 온기를 연결하는 제안이에요.':'헤어에 애쉬·쿨 브라운 계열을 두어 제안 팔레트의 차가운 기운을 연결해요.'} ${soft?'헤어와 옷의 밝기 차이는 크게 벌리지 않는 출발안이에요.':'윤기와 헤어 라인으로 옷의 대비 강도와 균형을 잡아 보세요.'}`,
  `${t.label}: ${t.description} ${person==='man'?'눈썹과 헤어의 갈색 계열을 맞추고 립은 낮은 강도로 연결하는 제안이에요.':'립·치크를 같은 색 계열로 이어 옷의 포인트와 경쟁하지 않게 제안해요.'} 베이스 호수는 컬러 타입이 아니라 실제 피부색에 맞춰야 해요.`,
  `${t.label}: ${warm?'브라운·앰버의 따뜻한 기운':'실버·그레이의 차가운 기운'}을 옷 팔레트와 연결해요. ${soft?'가늘거나 투명한 테는 낮은 대비를 유지하는 출발안이에요.':'짙은 테는 눈매 주변의 대비를 더하는 선택이에요.'}`,
  `${t.label}: ${warm?'골드·코퍼':'실버·건메탈'} 계열로 금속의 온도를 연결하는 제안이에요. ${soft?'작고 무광인 포인트로 반짝임의 대비를 낮춰요.':'광택이나 크기로 옷의 포인트와 균형을 맞춰요.'}`,
 ][category]
 return {reference,title,color,reason:categoryReason,how,photoNote:person==='man'?category===0?'사진은 커트·질감 참고예요. 염색 컬러는 별도 제안입니다.':category===1?'사진은 피부·눈썹 표현 참고예요. 제안한 색조를 적용한 결과는 아닙니다.':category===2?'사진은 테의 형태 참고예요. 제안색과 사진 속 실제 색은 다를 수 있어요.':'소품 사진은 공용 소재·디테일 참고이며, 같은 판매 상품이 아닙니다.':'사진에서 보이는 스타일과 아래 컬러 제안을 구분해 주세요. 모델의 퍼스널 컬러·사용 제품을 진단한 결과가 아닙니다.'}
}
