import {exactSummary} from './exactShopping.ts'
import {suitsWearingSeason} from './wearingSeasons.ts'
import {shoppingSummary} from './shopping.ts'
import {outfitIdentity,outfitFamily} from './outfitDiversity.ts'
import {outfitColorMatch} from './colorMatching.ts'
import {tasteEditorialCatalog} from './tasteEditorial.ts'
import {koreanOutfitCatalog} from './koreanOutfitReferences.ts'
import type { WardrobeItem } from './curation'
import type { ReportConditions, Outfit } from '../types/lookbook'
export type Candidate = {id:string;version:1|2;gender:'man'|'woman';styles:string[];occasions:string[];skirt:boolean;image:string;source:string;title:string;items:WardrobeItem[]}
function item(id:string,slot:WardrobeItem['slot'],name:string,hex:string,shape:WardrobeItem['shape']):WardrobeItem{return {id,slot,name,color:{name,hex},shape}}
const top=(id:string,name:string,hex:string,shape:WardrobeItem['shape']='tee')=>item(id,'상의',name,hex,shape)
const bottom=(id:string,name:string,hex:string)=>item(id,'하의',name,hex,'pants')
const outer=(id:string,name:string,hex:string)=>item(id,'아우터',name,hex,'jacket')
export const outfitCatalog:Candidate[]=[
 {id:'white-relaxed',version:1,gender:'man',styles:['미니멀','캐주얼'],occasions:['데일리','데이트','여행'],skirt:false,image:'/images/style-references-v1/man-white.jpg',source:'https://www.pexels.com/photo/9759713/',title:'화이트 티 + 밝은 팬츠',items:[top('ref-white-top','화이트 티셔츠','#EEEDE7'),bottom('ref-white-pants','밝은 팬츠','#DBD5C8')]},
 {id:'grey-knit-denim',version:2,gender:'man',styles:['캐주얼','스포티'],occasions:['데일리','여행','데이트'],skirt:false,image:'/images/style-references-v1/man-knit.jpg',source:'https://www.pexels.com/photo/9097433/',title:'배색 니트 + 연한 데님',items:[top('ref-grey-knit','그레이 배색 니트','#A6A5A3','knit'),bottom('ref-light-denim','연한 슬림 데님 팬츠','#A2B2BB'),item('ref-white-blue-sneakers','신발','화이트·블루 스니커즈','#E1E3DF','sneakers')]},
 {id:'beige-tailored',version:2,gender:'man',styles:['클래식','미니멀'],occasions:['출근 / 등교','특별한 날','데이트'],skirt:false,image:'/images/style-references-v1/man-tailored.jpg',source:'https://www.pexels.com/photo/35209603/',title:'체크 재킷 + 차콜 팬츠',items:[outer('ref-beige-jacket','베이지 계열 체크 재킷','#9B927E'),bottom('ref-tailored-pants','차콜 와이드 팬츠','#37363E'),top('ref-tailored-shirt','화이트 티셔츠 이너','#E5E2E2')]},
 {id:'blue-shirt-skirt',version:1,gender:'woman',styles:['캐주얼','미니멀'],occasions:['데일리','데이트','여행'],skirt:true,image:'/images/style-references-v1/woman-cardigan.jpg',source:'https://www.pexels.com/photo/20865302/',title:'블루 셔츠 + 데님 스커트',items:[top('ref-blue-shirt','밝은 블루 셔츠','#B6CDDD','shirt'),top('ref-white-inner','화이트 니트 이너','#F0ECE5','knit'),bottom('ref-denim-skirt','데님 스커트','#728899')]},
 {id:'tee-denim',version:2,gender:'woman',styles:['캐주얼','스트리트'],occasions:['데일리','출근 / 등교','여행'],skirt:false,image:'/images/style-references-v1/woman-denim.jpg',source:'https://www.pexels.com/photo/14823052/',title:'프린트 티 + 디스트레스 데님',items:[top('ref-relaxed-tee','프린트 오버핏 티셔츠','#E3E0D9'),bottom('ref-denim-pants','디스트레스 데님 팬츠','#728899'),item('ref-woman-white-sneakers','신발','화이트 플랫폼 스니커즈','#E8E5DE','sneakers')]},
 {id:'navy-tailored',version:1,gender:'woman',styles:['클래식','미니멀'],occasions:['출근 / 등교','특별한 날','데이트'],skirt:false,image:'/images/style-references-v1/woman-tailored.jpg',source:'https://www.pexels.com/photo/18709016/',title:'네이비 재킷 + 화이트 이너',items:[outer('ref-navy-jacket','네이비 재킷','#252E40'),top('ref-tailored-inner','화이트 이너','#EEEDE7'),bottom('ref-navy-pants','짙은 슬랙스','#30343D')]},
]
outfitCatalog.push(...koreanOutfitCatalog,...tasteEditorialCatalog)
export function catalogOutfits(c:ReportConditions):Outfit[]{
 const liked=outfitCatalog.filter(o=>c.likedOutfits?.includes(o.id))
 const disliked=outfitCatalog.filter(o=>c.dislikedOutfits?.includes(o.id))
 const korean=(c.likedOutfits?.some(id=>id.startsWith('kr-'))??false)||!(c.likedOutfits?.some(id=>!id.startsWith('kr-'))??false)
 const editorial=!c.likedOutfits?.length||c.likedOutfits.some(id=>id.startsWith('kr-edit-'))
 const rank=()=>outfitCatalog.filter(o=>editorial?o.id.startsWith('kr-edit-'):(o.id.startsWith('kr-')===korean&&!o.id.startsWith('kr-edit-'))).filter(o=>suitsWearingSeason(o.id,c.wearingSeason)&&!(c.excludeSkirt&&o.skirt)&&!c.dislikedOutfits?.includes(o.id)&&(!editorial||!liked.some(l=>l.id===o.id||l.title===o.title||outfitIdentity(l)===outfitIdentity(o)||l.image.split('#')[0]===o.image.split('#')[0]))&&(c.reference==='unisex'||!c.reference||c.reference===o.gender)).filter(o=>!c.strictBudget||c.budget==='any'||(c.productMatch==='EXACT_STYLE'?exactSummary:shoppingSummary)(o.items.map(x=>x.id),c.budget).withinBudget===true).map(o=>{
  const style=o.styles.includes(c.style)?2:0
  const preference=liked.filter(x=>x.styles.some(s=>o.styles.includes(s))).length-disliked.filter(x=>x.styles.some(s=>o.styles.includes(s))).length
  const priced=c.productMatch==='EXACT_STYLE'&&exactSummary(o.items.map(i=>i.id),c.budget).total!==null
  return {o,priced,score:(priced?10000:0)+8*outfitColorMatch(o,c).score+(o.occasions.includes(c.occasion)?4:0)+style+preference}
 }).sort((a,b)=>b.score-a.score||a.o.id.localeCompare(b.o.id))
 const ranked=rank().filter(row=>c.productMatch!=='EXACT_STYLE'||row.priced)
 if(!ranked.length)throw new Error('확인된 전체 가격으로 선택한 예산·제외 조건을 만족하는 착장이 없습니다. 예산이나 가격 확인 조건을 수정해 주세요.')
 const chosen:typeof ranked=[]
 let remaining=[...ranked]
 while(remaining.length&&chosen.length<3){
  const pool=c.productMatch==='EXACT_STYLE'&&remaining.some(row=>row.priced)?remaining.filter(row=>row.priced):remaining
  const distinct=pool.filter(row=>!chosen.some(p=>outfitFamily(p.o)===outfitFamily(row.o)))
  const pick=(distinct.length?distinct:pool)[0]
  chosen.push(pick)
  remaining=remaining.filter(row=>outfitIdentity(row.o)!==outfitIdentity(pick.o)&&row.o.image.split('#')[0]!==pick.o.image.split('#')[0])
 }
 return chosen.map(({o})=>({candidateId:o.id,contentVersion:o.version,title:o.title,subtitle:c.productMatch==='EXACT_STYLE'?'동일 상품 · 전체 의류 가격 확인':'실제 착장 구성 · 가격 미확인',image:o.image,referenceSource:o.source,referenceCaption:o.title,previewKind:'reference',itemIds:o.items.map(x=>x.id),pieces:o.items.map(x=>({label:x.slot,value:x.name})),colors:o.items.map(x=>x.color),reason:[outfitColorMatch(o,c).reason,o.occasions.includes(c.occasion)?`${c.occasion} 후보로 등록된 착장입니다.`:'선택한 상황의 직접 후보가 부족해 다른 상황의 대안을 제안해요.',c.likedOutfits?.includes(o.id)?'좋아한 착장입니다.':o.styles.includes(c.style)?`선택한 ${c.style} 취향과 연결됩니다.`:'취향을 넓혀보는 대안입니다.',c.excludeSkirt?'스커트를 제외했습니다.':'', c.productMatch==='EXACT_STYLE'?'등록된 구성 의류의 동일 상품과 전체 가격이 연결된 코디입니다.':'사진의 구성 설명이며 확인된 판매 상품과 가격은 아직 연결되지 않았습니다.'].filter(Boolean).join(' ')}))
}
