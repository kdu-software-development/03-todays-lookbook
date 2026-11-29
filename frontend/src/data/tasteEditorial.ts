import {celebrityLooks,celebrityObservations} from './celebrityLooks.ts'
import type {Candidate} from './outfitCatalog.ts'
import type {WardrobeItem} from './curation.ts'
const men='https://www.29cm.co.kr/content/brand-event/2026/09/01/4th?cache=true'
const women='https://www.29cm.co.kr/content/29edition/2026/08/overdueflair?cache=true'
const rows=[
 {id:'kr-edit-clean',file:'0-1.jpg',gender:'man',mood:'깔끔한 데일리',title:'블랙 재킷 + 셔츠 + 진청 데님',styles:['미니멀','클래식'],fit:'셔츠를 넣어 입은 데님 실루엣',color:'블랙과 연한 블루, 진청',items:[['outer','아우터','블랙 집업 재킷','#242627','jacket'],['top','상의','라이트 블루 셔츠','#BECBD0','shirt'],['bottom','하의','진청 와이드 데님','#252A38','pants']]},
 {id:'kr-edit-soft',file:'1-16.jpg',gender:'woman',mood:'부드러운 포인트',title:'버터 카디건 + 스트라이프 팬츠',styles:['로맨틱','미니멀'],fit:'짧은 카디건과 긴 와이드 팬츠',color:'버터 옐로와 그레이',items:[['top','상의','버터 옐로 카디건','#D9CD89','knit'],['bottom','하의','그레이 스트라이프 팬츠','#6F6C72','pants']]},
 {id:'kr-edit-casual',file:'0-4.jpg',gender:'man',mood:'편안한 캐주얼',title:'네이비 후디 + 그레이 티 + 연청 데님',styles:['캐주얼','스포티'],fit:'여유 있는 후디와 데님',color:'네이비와 그레이, 연청',items:[['outer','아우터','네이비 집업 후디','#41475F','jacket'],['top','상의','그레이 티셔츠','#AEB1B1','tee'],['bottom','하의','연청 데님 팬츠','#B6C5CB','pants']]},
 {id:'kr-edit-check',file:'1-12.jpg',gender:'woman',mood:'체크와 컬러 포인트',title:'체크 셔츠 + 블루 이너 + 와이드 데님',styles:['캐주얼','스트리트'],fit:'넉넉한 셔츠와 와이드 데님',color:'차콜 체크와 선명한 블루',items:[['outer','아우터','차콜 체크 셔츠','#555357','shirt'],['top','상의','블루 이너','#1A94B4','tee'],['bottom','하의','진청 와이드 데님','#242732','pants']]},
 {id:'kr-edit-natural',file:'0-2.jpg',gender:'man',mood:'내추럴 레이어',title:'브라운 재킷 + 헨리넥 + 데님',styles:['캐주얼','클래식'],fit:'열어 입은 재킷과 여유 있는 데님',color:'브라운과 아이보리, 블루',items:[['outer','아우터','브라운 재킷','#625955','jacket'],['top','상의','아이보리 헨리넥','#D8D7CD','knit'],['bottom','하의','블루 데님 팬츠','#738EA7','pants']]},
 {id:'kr-edit-vintage',file:'1-13.jpg',gender:'woman',mood:'빈티지 무드',title:'브라운 재킷 + 옐로 니트 + 스트라이프 팬츠',styles:['클래식','로맨틱'],fit:'짧은 재킷과 긴 스트라이프 팬츠',color:'브라운과 버터 옐로',items:[['outer','아우터','브라운 집업 재킷','#5B4641','jacket'],['top','상의','버터 옐로 니트','#D9CD89','knit'],['bottom','하의','그레이 스트라이프 팬츠','#6F6C72','pants']]},
] as const
export const tasteEditorialCatalog:Candidate[]=rows.map(r=>({id:r.id,version:1,gender:r.gender,title:r.title,styles:[...r.styles],occasions:['데일리','데이트','출근 / 등교','여행'],skirt:false,image:'/images/taste-editorial-v1/'+r.file,source:r.gender==='man'?men:women,items:r.items.map(([suffix,slot,name,hex,shape])=>({id:r.id+'-'+suffix,slot,name,color:{name,hex},shape} as WardrobeItem))}))
tasteEditorialCatalog.push(...celebrityLooks)
export const tasteEditorialObservations=Object.fromEntries(rows.map(r=>[r.id,{fit:{value:r.fit,label:r.fit},color:{value:r.color,label:r.color},mood:{value:r.mood,label:r.mood}}]))
export function tasteEditorialMood(id:string){return rows.find(r=>r.id===id)?.mood}
// Normalized rectangles manually reviewed against the six source photographs.
export const tasteEditorialFrames:Record<string,[number,number]>=JSON.parse('{"kr-edit-clean":[1728,2593],"kr-edit-soft":[963,1445],"kr-edit-casual":[1408,2111],"kr-edit-check":[949,1424],"kr-edit-natural":[2798,2798],"kr-edit-vintage":[1066,1600]}')
export function tasteEditorialCrop(id:string,slot:string){const frame=tasteEditorialFrames[id];if(!frame)return undefined;const [width,height]=frame;const rect=slot==='하의'?[.22,.49,.49,.4]:slot==='아우터'?[.25,.18,.5,.32]:[.32,.21,.36,.29];return {width,height,crop:[rect[0]*width,rect[1]*height,rect[2]*width,rect[3]*height] as [number,number,number,number]}}

Object.assign(tasteEditorialObservations,celebrityObservations)

