import rows from '../../../backend/app/data/curated-beauty.json' with {type:'json'}
import type {Season} from '../types/lookbook.ts'
import {beautyPolicy,hairCareKinds,hairStylingKinds} from './beautyRecommendationPolicy.ts'
export type BeautyProduct={id:string;goodsNo:string;slot:'hairColor'|'hairProduct'|'base'|'brow'|'lip'|'blush'|'eye'|'accessory';brand:string;line:string;name:string;shade:string;image:string;imageScope:string;url:string;amount:number;priceScope?:string;priceNote:string;seasons:string[];chroma:string;depth:string;hex:string;texture:string;checkedAt:string;store:string;reference:'man'|'woman'|'unisex';kind?:string;colorMode?:string;styles?:string[];recommendable?:boolean}
export const curatedBeauty=rows as BeautyProduct[]
export type BeautyContext={wearingSeason?:Season;style?:string;outfitNames?:string[];variant?:number;makeupMode?:'colour'|'base';reference?:'man'|'woman'|'unisex'}
export function beautyMood(context:BeautyContext){
 const text=[context.style,...(context.outfitNames??[])].join(' ')
 return /스트리트|힙합|후디|후드|그래픽|카고|스포티/.test(text)?'street':/클래식|테일러|블라우스|로맨틱|원피스/.test(text)?'polished':'natural'
}
export function beautyMatchReason(slot:string,context:BeautyContext){
 const mood=beautyMood(context)
 const reasons=slot==='hairColor'?{street:'머리색은 차분하게 두고 옷의 그래픽과 실루엣을 살려요.',polished:'헤어의 명도를 정돈해 셔츠·재킷의 단정한 인상과 연결해요.',natural:'과한 색 대비보다 자연스러운 브라운·애쉬 계열로 연결해요.'}:slot==='accessory'?{street:'귀 가까이 붙는 링으로 스트리트 룩에 간결한 금속 포인트를 더해요.',polished:'정돈된 링 형태로 옷의 선을 유지하고 장식을 과하게 겹치지 않아요.',natural:'작은 링 하나로 포인트를 주고 나머지 장식은 가볍게 맞춰요.'}:slot==='lip'?{street:'립 한 곳에 색을 두고 치크와 눈은 옅게 연출해요.',polished:'립의 색을 얇게 쌓아 단정한 착장에 생기를 더해요.',natural:'입술에 한 겹만 얹어 편안한 착장에 자연스럽게 연결해요.'}:slot==='blush'?{street:'립과 경쟁하지 않도록 치크는 소량만 넓게 펴 발라요.',polished:'경계를 부드럽게 풀어 립과 같은 색조 흐름을 만들어요.',natural:'혈색을 더하는 정도로 옅게 사용해요.'}:{street:'눈은 음영을 얇게 두어 립 포인트와 균형을 맞춰요.',polished:'팔레트의 밝은 베이스와 중간 음영 위주로 사용해요.',natural:'진한 색을 모두 쓰기보다 베이스 한두 색으로 가볍게 연출해요.'}
 return reasons[mood]+(context.wearingSeason==='summer'?' 여름에는 얇고 가볍게 연출해요.':context.wearingSeason==='winter'?' 겨울에는 코트·머플러와 겹치는 장식을 줄여요.':'')
}
export function selectBeautyProducts(season:Season,tone:string|undefined,category:number,context:BeautyContext={}){
 const policy=beautyPolicy(season,tone)
 season=policy.season
 const reference=context.reference??'woman',mood=beautyMood(context)
 const slots=category===0?['hairColor','hairProduct']:category===3?['accessory']:reference==='man'?['base','lip','brow']:context.makeupMode==='base'?['base','brow']:['lip','blush','eye']
 const light=policy.light,deep=policy.depth==='deep',soft=policy.soft
 return slots.flatMap(slot=>{
  const eligible=curatedBeauty.filter(p=>p.recommendable!==false&&p.slot===slot&&(p.reference==='unisex'||p.reference===reference||reference==='unisex')&&(p.colorMode==='neutral'||p.seasons.includes(season))&&(p.colorMode==='neutral'||((!soft||p.chroma!=='bright')&&(!light||p.depth!=='deep')))&&!(slot==='accessory'&&['summer','winter'].includes(season)&&/골드/.test(p.shade)&&!/실버/.test(p.shade)))
  const score=(p:BeautyProduct)=>{
   const neutral=p.colorMode==='neutral'
   let points=(!neutral&&light&&p.depth==='light'?5:0)+(!neutral&&deep&&p.depth==='deep'?5:0)+(!neutral&&soft&&p.chroma==='soft'?3:0)+(p.depth==='medium'?1:0)
   if(!neutral&&p.chroma===policy.chroma)points+=2
   points+=p.styles?.includes(mood)?4:0
   if(slot==='hairProduct'){
    if(reference==='man'&&p.reference==='man')points+=5
    if(reference==='woman'&&['oil','milk'].includes(p.kind??''))points+=5
    if(mood==='street'&&p.kind==='wax')points+=5
    if(mood==='polished'&&p.kind==='pomade')points+=5
    if(mood==='natural'&&['curl','milk'].includes(p.kind??''))points+=4
    if(context.wearingSeason==='summer'&&p.kind==='milk')points+=2
    if(context.wearingSeason==='winter'&&p.kind==='oil')points+=2
   }
   if(slot==='base'&&p.line.includes(mood==='polished'?'파운데이션':'로션'))points+=4
   if(slot==='accessory'){
    if(p.colorMode==='palette')points+=4
    if(mood==='street'&&p.kind==='cap')points+=14
    if(reference==='man'&&p.kind==='bracelet')points+=3
    if(mood==='polished'&&p.kind==='pearl')points+=4
    if(p.id.includes(mood==='street'?'twin':'flow'))points+=3
   }
   if(slot==='lip'&&mood==='street'&&p.depth!=='light')points+=4
   if(slot==='lip'&&mood==='natural'&&p.depth==='light')points+=3
   if(slot==='lip'&&context.wearingSeason==='summer'&&p.depth==='light')points+=2
   if(slot==='blush'&&mood==='street'&&p.depth==='light')points+=4
   return points
  }
  eligible.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id))
  const variant=Math.max(0,Math.floor(context.variant??0))
  // Alternatives retain a comparable fit. Do not cycle into poor matches or
  // wrap back to the same products after exhausting the reviewed candidates.
  const unique=eligible.filter((p,i)=>eligible.findIndex(q=>q.goodsNo===p.goodsNo)===i)
  const suitable=unique.filter(p=>score(p)>=(unique.length?score(unique[0])-5:0))
  if(slot==='hairProduct'){
   const roles=[hairStylingKinds,hairCareKinds]
   return roles.flatMap(kinds=>{
    const pool=unique.filter(p=>kinds.includes(p.kind??''))
    const ranked=pool.filter(p=>score(p)>=(pool.length?score(pool[0])-5:0))
    return ranked.slice(variant,variant+1)
   })
  }
  if(slot==='accessory'){
   const diverse=suitable.filter((p,i)=>suitable.slice(0,i).filter(q=>q.kind===p.kind).length<(p.kind==='earring'?1:2))
   return diverse.slice(variant*3,variant*3+3)
  }
  return suitable.slice(variant,variant+1)
 })
}
export function beautyProductReason(p:BeautyProduct,season:Season,tone:string|undefined,context:BeautyContext={}){
 const policy=beautyPolicy(season,tone)
 if(p.slot==='hairProduct'){
  const purpose:Record<string,string>={wax:'매트한 고정과 형태 정돈',pomade:'윤기 있는 결 정돈',curl:'컬과 볼륨 정돈',spray:'스타일 고정',milk:'가벼운 모발 끝 정돈',oil:'모발 끝 윤기 정돈'}
  return `${purpose[p.kind??'']??'모발 관리'}용입니다. 염색색 매칭과 구분해 취향·착장에 맞춘 보조 제품으로 골랐어요.`
 }
 if(p.slot==='base')return '피부 표현을 정돈하는 제품입니다. 베이스 호수는 퍼스널컬러 계절로 정하지 않고 실제 피부 밝기와 발색으로 선택하세요.'
 if(p.slot==='brow')return '눈썹 결을 정돈하는 후보입니다. 피부 계절보다 현재 모발색과 눈썹색을 먼저 비교하세요.'
 if(p.colorMode==='neutral')return '색상 적합성이 확인된 컬러 추천이 아닌 기능·형태 후보입니다. 구입 전 실제 옵션 색상을 비교하세요.'
 const depth:Record<string,string>={light:'밝은',medium:'중간 밝기의',deep:'깊은'}
 const chroma=p.chroma==='soft'?'차분한 채도':'선명한 채도'
 const purpose=p.slot==='hairColor'?'헤어 컬러':p.slot==='accessory'?'소품 색상':'메이크업 색조'
 const paletteLabel=({spring:'봄',summer:'여름',autumn:'가을',winter:'겨울'})[policy.season]
 return `${paletteLabel} 컬러 범위에서 ${p.shade}의 ${depth[p.depth]??''} 색감과 ${chroma}를 ${purpose} 기준으로 비교했어요. ${beautyMatchReason(p.slot,context)}`
}
