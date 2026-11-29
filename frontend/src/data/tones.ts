import type { Season, Swatch } from '../types/lookbook'
export const toneIds=['spring-light','spring-warm','spring-true','spring-bright','summer-light','summer-cool','summer-true','summer-soft','autumn-soft','autumn-true','autumn-warm','autumn-deep','winter-deep','winter-cool','winter-true','winter-bright'] as const
export type ToneId=typeof toneIds[number]
export type Tone={id:ToneId;season:Season;label:string;description:string;colors:Swatch[];hair:string;makeup:string;glasses:string;accessory:string}
const rows:[string,string,string,string,string,string,string][]=[
 ['봄 라이트','밝고 가벼운 웜 파스텔.','피치:#F4B9A1,버터:#F4E5A7,애플:#B7D99A,아이보리:#FFF1D9,라이트 베이지:#DAC3A6','밝은 허니 브라운','맑은 피치 립과 얇은 베이지 음영','연한 샴페인·투명 베이지 프레임','작은 옐로 골드와 아이보리'],
 ['봄 웜','노란 기가 도는 따뜻하고 맑은 색.','살몬:#EE927B,옐로:#EBCB59,리프:#93AE54,크림:#F2DEB3,카멜:#BC8D51','골든 브라운','따뜻한 코럴 립과 골드 베이지 음영','꿀빛 브라운 프레임','옐로 골드 포인트'],
 ['봄 트루','따뜻하고 생기 있는 중간 밝기의 색.','코럴:#EF866F,애플 그린:#9AC65B,웜 아쿠아:#78C8B5,크림:#F8E8CB,탄:#BE9369','맑은 체스트넛 브라운','코럴 레드 립과 피치 치크','맑은 카라멜 프레임','매끈한 골드와 가벼운 체인'],
 ['봄 브라이트','선명한 웜 포인트와 깨끗한 대비.','팝 코럴:#F45E59,라임:#BADD43,터쿼이즈:#32BDB2,웜 화이트:#FFF6E9,에스프레소:#49362D','윤기 있는 다크 브라운','선명한 코럴 레드 포인트','선명한 앰버·컬러 프레임','반짝이는 골드 포인트'],
 ['여름 라이트','차가운 파스텔을 밝고 부드럽게.','페일 블루:#B8D4E8,라이트 핑크:#EBC6D6,라일락:#D0C7E3,펄 화이트:#F4F3F6,라이트 그레이:#C6CBD1','밝은 베이지·애쉬 브라운','연한 로즈 립과 얇은 핑크 치크','가느다란 실버·투명 프레임','작은 실버와 진주'],
 ['여름 쿨','차가운 로즈·블루를 차분하게.','쿨 로즈:#C28FAE,블루:#8EAED1,라벤더:#B1A3CB,쿨 화이트:#EDEEF3,블루 그레이:#8B9BAF','쿨 애쉬 브라운','쿨 로즈 립과 토프 음영','쿨 실버 메탈 프레임','맑은 실버와 작은 크리스털'],
 ['여름 트루','차분한 채도의 균형 잡힌 쿨 컬러.','더스티 블루:#91A6BD,모브:#BA919F,라벤더:#B0A8C9,소프트 화이트:#E8E9EB,쿨 그레이:#ACAFB8','차분한 애쉬 브라운','더스티 로즈와 모브 음영','뮤트 그레이 프레임','차분한 실버 체인'],
 ['여름 소프트','회색 기가 감도는 낮은 대비.','스모키 로즈:#AD8F9A,그레이 블루:#879DA9,세이지:#9CAEA8,미스트:#DBDCDD,토프:#9F9297','뮤트 모카 브라운','부드러운 모브 립과 토프 음영','투명한 그레이 브라운 프레임','무광 실버와 작은 소품'],
 ['가을 소프트','따뜻한 저채도와 부드러운 연결.','더스티 피치:#C9A18B,세이지:#A4AA87,로즈 베이지:#BD9990,오트:#D8C8AF,머시룸:#A49482','소프트 밀크 브라운','로즈 베이지 립과 부드러운 브라운','연한 토터스·베이지 프레임','브러시드 골드'],
 ['가을 트루','차분한 흙빛과 깊은 질감.','테라코타:#B47760,올리브:#85886A,머스터드:#B69A56,샌드:#C2AD8C,초콜릿:#655044','따뜻한 초콜릿 브라운','브릭 로즈 립과 브론즈 음영','브라운 아세테이트 프레임','앤티크 골드와 브라운 가죽'],
 ['가을 웜','붉은 갈색과 황금빛의 온기.','러스트:#B6653D,골든 올리브:#949346,오커:#C0913D,카멜:#B58A5F,다크 브라운:#634737','코퍼·체스트넛 브라운','테라코타 립과 따뜻한 브론즈','짙은 앰버·호박색 프레임','따뜻한 골드와 코퍼'],
 ['가을 딥','깊은 웜 컬러와 짙은 뉴트럴.','딥 틸:#315D54,버건디 브라운:#743F3C,딥 올리브:#51573C,카키:#8C8060,에스프레소:#3C2F29','딥 초콜릿 브라운','깊은 브릭 립과 다크 브라운 음영','다크 토터스 프레임','깊은 골드와 다크 가죽'],
 ['겨울 딥','깊고 차가운 색의 선명한 대비.','딥 베리:#692C52,딥 네이비:#24354F,파인:#23534F,아이스 그레이:#CED2DA,소프트 블랙:#20232A','쿨 다크 브라운','딥 베리 립과 차콜 음영','짙은 차콜·블랙 프레임','건메탈과 짙은 실버'],
 ['겨울 쿨','차가운 블루·핑크의 또렷함.','쿨 레드:#BF3357,로열 블루:#4564B6,쿨 퍼플:#77509B,아이스 블루:#D4E8F0,차콜:#3D414B','쿨 블랙·블루 블랙','쿨 레드 립과 스모키 그레이','차가운 실버 메탈 프레임','하이 폴리시 실버'],
 ['겨울 트루','블랙·화이트와 주얼 컬러.','루비:#A91D49,사파이어:#294E9C,에메랄드:#19716B,화이트:#F8F8FA,블랙:#191B21','또렷한 내추럴 블랙','루비 레드 립과 또렷한 아이라인','블랙 아세테이트 프레임','실버와 선명한 크리스털'],
 ['겨울 브라이트','가장 깨끗하고 선명한 포인트.','푸시아:#D72B83,코발트:#2554D9,아이스 민트:#BEEDE2,브라이트 화이트:#FFFFFF,잉크:#171C2C','윤기 있는 제트 블랙','선명한 푸시아·체리 립','깨끗한 블랙·투명 프레임','빛나는 실버와 컬러 포인트'],
]
export const tones=Object.fromEntries(toneIds.map((id,i)=>{const [label,description,palette,hair,makeup,glasses,accessory]=rows[i];return [id,{id,season:id.split('-')[0] as Season,label,description,hair,makeup,glasses,accessory,colors:palette.split(',').map(c=>{const [name,hex]=c.split(':');return {name,hex}})}]})) as Record<ToneId,Tone>
export function toneFor(id:unknown){return typeof id==='string'&&toneIds.includes(id as ToneId)?tones[id as ToneId]:undefined}
