import type {Season} from '../types/lookbook'
export const beautySeasonNotes:Record<Season,string[]>={
 spring:['가벼운 레이어와 자연스러운 윤기로 밝은 봄옷에 연결해요.','얇은 베이스에 맑은 립·치크를 한 겹씩 더해요.','가벼운 셔츠·카디건과 가는 테로 무게를 맞춰요.','목선이 보이는 옷에는 짧고 가벼운 포인트를 더해요.'],
 summer:['목 주변을 가볍게 정돈하고 무거운 오일 사용은 줄여요.','얇게 밀착한 베이스와 적은 양의 색조로 산뜻하게 연출해요.','얇고 가벼운 프레임으로 여름옷의 가벼움을 이어가요.','반팔·민소매에는 작은 체인과 귀걸이로 포인트를 줘요.'],
 autumn:['차분한 결과 윤기로 니트·재킷의 질감을 연결해요.','내 컬러의 로즈·코럴 계열을 차분한 질감으로 연출해요.','니트·재킷과 테의 두께를 맞추되 내 컬러의 금속색을 유지해요.','니트 위에는 길이감 있는 체인으로 포인트를 보여줘요.'],
 winter:['코트·머플러에 눌리지 않게 얼굴 주변 결을 정돈해요.','보습한 피부에 립 한 곳을 강조해 두꺼운 겨울옷과 균형을 맞춰요.','패딩·코트의 부피에 맞춰 테의 크기를 비교해요.','두꺼운 옷 위에서 보이는 길이를 고르고 머플러 걸림을 확인해요.']
}
export function beautyPlan(season:Season,wearingSeason:Season|undefined,category:number){
 const i=({spring:0,summer:1,autumn:2,winter:3} as const)[season]
 return {warm:season==='spring'||season==='autumn',index:i,note:wearingSeason?beautySeasonNotes[wearingSeason][category]:'입을 계절을 고르면 옷의 두께와 연출 방법도 함께 맞춰요.',ids:category===0?[`hair-${i}`]:category===1?[`lip-${i}`,`blush-${i}`,`eye-${i}`]:category===2?[season==='spring'||season==='autumn'?'retail-gold-frame':'retail-silver-frame']:[]}
}
