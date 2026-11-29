import {curatedBeauty} from './beautyCatalog.ts'
import {beautyProductCards} from './beautyProductCards.ts'
import { isSelectionValid } from './draftState.ts'
import type { DraftSelection } from './draftState.ts'
import { outfitCatalog } from './outfitCatalog.ts'
import { toneIds, tones } from './tones.ts'
import { outfitReference } from './outfitReferences.ts'
import type { Outfit, Season, StyleReport, Swatch } from '../types/lookbook.ts'
export type Slot='상의'|'하의'|'아우터'|'신발'
export type WardrobeItem={id:string;slot:Slot;name:string;color:Swatch;shape:'knit'|'polo'|'tee'|'shirt'|'pants'|'sneakers'|'loafers'|'jacket'}
export const seasonOrder:Season[]=['spring','summer','autumn','winter']
const sw=(name:string,hex:string):Swatch=>({name,hex})
export const directions:Record<Season,{mood:string;use:string;tops:Swatch[];bottoms:Swatch[]}>={
 spring:{mood:'밝고 따뜻한 색, 가벼운 생기.',use:'피치·버터·리프 그린 상의에 크림과 카멜을 더해요.',tops:[sw('피치 코럴','#EBA18C'),sw('버터 옐로','#E8D793'),sw('리프 그린','#9DAE83')],bottoms:[sw('웜 크림','#EEE4D1'),sw('라이트 카멜','#C2AC8C'),sw('웜 크림','#EEE4D1')]},
 summer:{mood:'부드러운 채도, 은은한 대비.',use:'더스티 블루·모브 로즈·라벤더 상의에 쿨 그레이를 연결해요.',tops:[sw('더스티 블루','#91A6BD'),sw('모브 로즈','#BA919F'),sw('라벤더','#B0A8C9')],bottoms:[sw('쿨 그레이','#ACAFB8'),sw('오프 화이트','#E8E9EB'),sw('쿨 그레이','#ACAFB8')]},
 autumn:{mood:'깊은 흙빛, 차분한 질감.',use:'테라코타·올리브·머스터드에 초콜릿과 샌드를 조합해요.',tops:[sw('테라코타','#B47760'),sw('올리브','#85886A'),sw('머스터드','#B69A56')],bottoms:[sw('다크 초콜릿','#494039'),sw('샌드','#C2AD8C'),sw('다크 초콜릿','#494039')]},
 winter:{mood:'선명한 포인트, 또렷한 대비.',use:'코발트·베리·아이시 블루에 화이트와 차콜을 더해요.',tops:[sw('코발트','#4E68B8'),sw('딥 베리','#883454'),sw('아이시 블루','#C3D8E4')],bottoms:[sw('차콜','#41444D'),sw('퓨어 화이트','#F1F1F3'),sw('블랙','#252629')]},
}
const occasionNeutrals:Record<Season,Swatch>={spring:sw('샌드','#C2AD8C'),summer:sw('쿨 그레이','#ACAFB8'),autumn:sw('다크 초콜릿','#494039'),winter:sw('차콜','#41444D')}
const occasionWardrobe:WardrobeItem[]=seasonOrder.flatMap(s=>[
 {id:`${s}-top-3`,slot:'상의' as const,name:`${directions[s].tops[0].name} 코튼 티셔츠`,color:directions[s].tops[0],shape:'tee' as const},
 {id:`${s}-outer-3`,slot:'아우터' as const,name:`${occasionNeutrals[s].name} 테일러드 재킷`,color:occasionNeutrals[s],shape:'jacket' as const},
 {id:`${s}-top-4`,slot:'상의' as const,name:`${directions[s].tops[1].name} 긴팔 니트 폴로`,color:directions[s].tops[1],shape:'polo' as const},
 {id:`${s}-top-5`,slot:'상의' as const,name:`${directions[s].tops[2].name} 오버셔츠`,color:directions[s].tops[2],shape:'shirt' as const},
])
export const wardrobe:WardrobeItem[]=seasonOrder.flatMap<WardrobeItem>(s=>[...directions[s].tops.map((color,i)=>({id:`${s}-top-${i}`,slot:'상의' as const,name:`${color.name} ${['크루넥 니트','코튼 티셔츠','버튼다운 셔츠'][i]}`,color,shape:['knit','tee','shirt'][i] as WardrobeItem['shape']})),...directions[s].bottoms.map((color,i)=>({id:`${s}-bottom-${i}`,slot:'하의' as const,name:`${color.name} ${['스트레이트','릴랙스','테일러드'][i]} 팬츠`,color,shape:'pants' as const}))]).concat(occasionWardrobe,[
 {id:'white-sneakers',slot:'신발',name:'화이트 로우탑 스니커즈',color:sw('화이트','#EEEDE7'),shape:'sneakers'},
 {id:'brown-loafers',slot:'신발',name:'브라운 로퍼',color:sw('브라운','#614B3A'),shape:'loafers'},
 {id:'black-loafers',slot:'신발',name:'블랙 로퍼',color:sw('블랙','#252629'),shape:'loafers'},
 {id:'sand-jacket',slot:'아우터',name:'샌드 셔츠 재킷',color:sw('샌드','#C2AD8C'),shape:'jacket'},
 {id:'charcoal-jacket',slot:'아우터',name:'차콜 셔츠 재킷',color:sw('차콜','#41444D'),shape:'jacket'},
])
// Subtype clothing suggestions remain independent from photographed products.
for(const id of toneIds){
 const t=tones[id]
 t.colors.slice(0,3).forEach((color,i)=>wardrobe.push({id:`${id}-top-${i}`,slot:'상의',name:`${color.name} ${['니트','티셔츠','셔츠'][i]}`,color,shape:['knit','tee','shirt'][i] as WardrobeItem['shape']}))
 t.colors.slice(3).forEach((color,i)=>wardrobe.push({id:`${id}-bottom-${i}`,slot:'하의',name:`${color.name} 팬츠`,color,shape:'pants'}))
}
wardrobe.push(...outfitCatalog.flatMap(o=>o.items))
export const itemById=(id:string)=>wardrobe.find(x=>x.id===id)!
export const lookImage=(s:Season,row:number)=>row<3?`/images/curation/v1/${s}-${row}.webp`:`/images/curation/occasion-v1/${s}-${row}.jpg`
export const referenceLookImage=(s:Season,row:number,reference:'man'|'woman'|'unisex'='unisex')=>reference==='woman'||(reference==='unisex'&&row%2===1)?`/images/interactive-v1/woman-${s}-${row}.jpg`:lookImage(s,row)
export const styleNotes:Record<string,string>={'미니멀':'단정한 니트와 일자 팬츠, 간결한 선.','캐주얼':'편안한 티셔츠와 여유 있는 팬츠.','클래식':'셔츠와 테일러드 팬츠, 정돈된 인상.','스트리트':'넉넉한 실루엣과 포인트 아이템.','로맨틱':'부드러운 소재와 섬세한 디테일.','스포티':'활동하기 편한 소재와 가벼운 레이어.'}
export const styleRow=(style:string)=>style==='캐주얼'||style==='스트리트'||style==='스포티'?1:style==='클래식'||style==='로맨틱'?2:0
export const exactStyle=(style:string)=>['미니멀','캐주얼','클래식'].includes(style)
export const lookItemIds=(s:Season,row:number)=>row<3?[`${s}-top-${row}`,`${s}-bottom-${row}`,row<2?'white-sneakers':s==='spring'||s==='autumn'?'brown-loafers':'black-loafers']:[`${s}-top-${row}`,`${s}-bottom-${row===4?1:0}`,row===3?(s==='spring'||s==='autumn'?'brown-loafers':'black-loafers'):'white-sneakers',...(row===3?[`${s}-outer-3`]:[])]
/** Fixed, inspectable demo curation: each occasion has a different outfit set. */
export const occasionRows:Record<string,number[]>={'데일리':[0,1,2],'출근 / 등교':[2,0,3],'데이트':[4,3,0],'특별한 날':[3,2,4],'여행':[5,1,4]}
const occasionReasons:Record<string,string>={'데일리':'반복해 입기 좋은 기본 아이템을 중심으로 골랐어요.','출근 / 등교':'단정한 셔츠·니트·재킷으로 일상과 업무에 맞췄어요.','데이트':'편안함과 차려입는 분위기를 함께 고려한 조합이에요.','특별한 날':'재킷과 셔츠, 니트 폴로로 차려입는 분위기를 만들어요.','여행':'이동이 많은 날을 위해 편안한 팬츠와 스니커즈를 연결했어요.'}
export function curatedOutfits(s:Season,style:string,occasion:string,variant=0,reference:'man'|'woman'|'unisex'='unisex'):Outfit[]{
 const start=styleRow(style),family=[0,1,2,2,0,1]
 const rows=[...(occasionRows[occasion]??occasionRows['데일리'])].sort((a,b)=>style==='아직 모르겠어요'?0:Number(family[b]===start)-Number(family[a]===start))
 if(variant%2)[rows[1],rows[2]]=[rows[2],rows[1]]
 return rows.map(row=>{const ids=lookItemIds(s,row),items=ids.map(itemById);return {title:outfitReference(row,reference).title,subtitle:`${occasion} · 실제 착장 참고`,image:referenceLookImage(s,row,reference),itemIds:ids,previewKind:'reference',pieces:items.map(x=>({label:x.slot,value:x.name})),colors:items.map(x=>x.color),reason:`실제 착장 참고입니다. 컬러별 아이템은 사진 속 동일 상품이 아닌 별도 제안이에요. ${reference==='woman'&&style==='미니멀'?'스커트 대응 예시가 없어 팬츠 조합을 대안으로 제안해요. ':''}${occasionReasons[occasion]??occasionReasons['데일리']} ${items.map(x=>x.name).join(' · ')} 조합입니다.${exactStyle(style)||style==='아직 모르겠어요'?'':` ${style} 전용 사진은 준비되지 않아 공통 실루엣을 참고합니다.`}`}})
}
export type BeautyOption={id:string;name:string;color:Swatch;image:string;note:string}
const beauty=(part:string,names:string[],hexes:string[],notes:string[]):BeautyOption[]=>names.map((name,i)=>({id:`${part}-${i}`,name,color:sw(name,hexes[i]),image:`/images/curation/v1/${part==='blush'||part==='eye'?'face':part}-${i}.webp`,note:notes[i]}))
export const hairOptions=beauty('hair',['체스트넛 브라운','애쉬 브라운','딥 초콜릿','소프트 블랙'],['#8D614B','#81766D','#4D352C','#25262C'],['따뜻하고 부드러운 브라운.','차분한 회갈색 기운.','깊은 브라운과 부드러운 윤기.','또렷한 인상의 자연스러운 블랙.'])
export const lipOptions=beauty('lip',['피치 코럴','더스티 로즈','브릭 로즈','베리 로즈'],['#CF8A79','#B97C8B','#A75E50','#A34870'],['입술에 가볍게 얹는 따뜻한 코럴.','채도를 누른 차분한 로즈.','벽돌빛이 감도는 부드러운 로즈.','차가운 베리빛 포인트.'])
export const blushOptions=beauty('blush',['피치 블러셔','뮤트 로즈 블러셔','테라코타 블러셔','쿨 베리 블러셔'],['#D9A18A','#C2909D','#B77A60','#AD7190'],['은은한 피치 혈색.','부드러운 로즈 혈색.','따뜻한 흙빛 음영.','절제된 쿨 로즈 혈색.'])
export const eyeOptions=beauty('eye',['웜 베이지 섀도','토프 섀도','브론즈 브라운 섀도','스모크 그레이 섀도'],['#BA9D82','#938080','#8B6750','#777580'],['밝은 베이지 음영.','회갈색 토프 음영.','차분한 브론즈 브라운.','차가운 회색 음영.'])
// Real-reference choices retain independent IDs; old color choices remain readable.
hairOptions.push(...[
 {id:'hair-pinkage-bc4',name:'다크브라운 · BC4 모발 참고',color:sw('다크브라운','#352B25'),image:'/images/hair-reference-v1/pinkage-color-chart.png',note:'핑크에이지 가발 모발 BC4 · 염색 결과 아님'},
 {id:'hair-pinkage-cb1',name:'초코브라운 · CB1 모발 참고',color:sw('초코브라운','#62432F'),image:'/images/hair-reference-v1/pinkage-color-chart.png',note:'핑크에이지 가발 모발 CB1 · 염색 결과 아님'},
 {id:'hair-pinkage-bb2',name:'매트브라운 · BB2 모발 참고',color:sw('매트브라운','#77553A'),image:'/images/hair-reference-v1/pinkage-color-chart.png',note:'핑크에이지 가발 모발 BB2 · 염색 결과 아님'}
])
lipOptions.push({id:'lip-hera-422',name:'헤라 422 란제리',color:sw('422 란제리','#BB7C7D'),image:'/images/beauty-detail-v2/hera-detail-003.jpg',note:'헤라 센슈얼 누드 글로스 422 란제리 · 공식 입술 표현 사진'})
export const glassesOptions=[{id:'silver-round',image:'/images/curation/objects-v1/silver-round.jpg',name:'실버 메탈 · 보스턴',hex:'#B7B9BD'},{id:'brown-square',image:'/images/curation/objects-v1/brown-square.jpg',name:'브라운 아세테이트 · 스퀘어',hex:'#715446'},{id:'black-round',image:'/images/curation/objects-v1/black-round.jpg',name:'블랙 아세테이트 · 라운드',hex:'#252629'}]
export const accessoryOptions=[{id:'silver-watch',image:'/images/curation/objects-v1/silver-watch.jpg',name:'실버 메탈 시계',hex:'#B7B9BD'},{id:'gold-watch',image:'/images/curation/objects-v1/gold-watch.jpg',name:'샴페인 골드 시계',hex:'#BEA880'},{id:'brown-bag',image:'/images/curation/objects-v1/brown-bag.jpg',name:'브라운 가죽 크로스백',hex:'#715446'}]
for(const p of beautyProductCards.filter(p=>p.category>=2)){const option={id:'retail-'+p.id,image:p.image,name:p.brand+' '+p.name,hex:p.temperature==='warm'?'#BEA880':'#B7B9BD'};(p.category===2?glassesOptions:accessoryOptions).push(option)}
export type Placement={x:number;y:number;w:number;h:number}
export const hairProductOptions:BeautyOption[]=[]
export const baseOptions:BeautyOption[]=[]
export const browOptions:BeautyOption[]=[]
export type LookDraft={hairProduct?:string|null;base?:string|null;brow?:string|null;personalStyleId?:string;selection?:DraftSelection;placement?:Partial<Record<Slot,Placement>>;version:1;season:Season;itemIds:string[];hairColor:string|null;hairStyle:'straight'|'layered'|null;lip:string|null;blush:string|null;eye:string|null;glasses:string|null;accessory:string|null}
for(const p of curatedBeauty){if(p.slot==='accessory'){if(!accessoryOptions.some(o=>o.id===p.id))accessoryOptions.push({id:p.id,name:p.name,image:p.image,hex:p.hex});continue}const list=({hairProduct:hairProductOptions,base:baseOptions,brow:browOptions,hairColor:hairOptions,lip:lipOptions,blush:blushOptions,eye:eyeOptions} as const)[p.slot as 'hairProduct'|'base'|'brow'|'hairColor'|'lip'|'blush'|'eye'];if(list&&!list.some(o=>o.id===p.id))list.push({id:p.id,name:p.name,image:p.image,color:{name:p.shade,hex:p.hex},note:p.texture})}

export function initialDraft(report:StyleReport,index:number):LookDraft{if(report.draft&&index===(report.selectedOutfit??0))return structuredClone(report.draft);const i=seasonOrder.indexOf(report.season);return {version:1,season:report.season,itemIds:report.outfits[index].itemIds??lookItemIds(report.season,index),hairColor:hairOptions[i].id,hairStyle:'straight',lip:lipOptions[i].id,blush:blushOptions[i].id,eye:eyeOptions[i].id,glasses:report.season==='spring'||report.season==='autumn'?'retail-gold-frame':'retail-silver-frame',accessory:null,...(report.serverRunId?{hairColor:null,hairStyle:null,lip:null,blush:null,eye:null,glasses:null}:{})}}
function canonicalSelection(value:unknown):unknown{if(Array.isArray(value))return value.map(canonicalSelection);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,v])=>[key,canonicalSelection(v)]));return value}
export const draftKey=(d:LookDraft)=>JSON.stringify(canonicalSelection({...d,selection:d.selection?{...d.selection,revision:0}:undefined}))
export function isLookDraft(v:unknown):v is LookDraft{if(!v||typeof v!=='object')return false;const x=v as LookDraft;if(x.version!==1||!seasonOrder.includes(x.season)||!Array.isArray(x.itemIds)||x.itemIds.length>8||!x.itemIds.every(id=>wardrobe.some(a=>a.id===id)))return false;if(new Set(x.itemIds).size!==x.itemIds.length)return false;const slots=x.itemIds.map(id=>itemById(id).slot);for(const slot of new Set(slots)){const group=x.itemIds.filter(id=>itemById(id).slot===slot);if(group.length>1&&!outfitCatalog.some(c=>group.every(id=>c.items.some(i=>i.id===id&&i.slot===slot))))return false;}if(x.personalStyleId!==undefined&&(typeof x.personalStyleId!=='string'||x.personalStyleId.length>80))return false;if(x.placement!==undefined&&(!x.placement||typeof x.placement!=='object'||Object.entries(x.placement).some(([k,p])=>!['상의','하의','아우터','신발'].includes(k)||!p||Object.keys(p).sort().join(',')!=='h,w,x,y'||![p.x,p.y,p.w,p.h].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1)||p.w<.03||p.h<.03)))return false;return isSelectionValid(x)&&[[x.hairProduct??null,hairProductOptions],[x.base??null,baseOptions],[x.brow??null,browOptions],[x.hairColor,hairOptions],[x.lip,lipOptions],[x.blush,blushOptions],[x.eye,eyeOptions],[x.glasses,glassesOptions],[x.accessory,accessoryOptions]].every(([value,list])=>value===null||(list as {id:string}[]).some(o=>o.id===value))&&(x.hairStyle===null||['straight','layered'].includes(x.hairStyle))}
export function draftReport(report:StyleReport,index:number,draft:LookDraft):StyleReport{if(!isLookDraft(draft))throw new Error('조합을 확인해 주세요.');const items=draft.itemIds.map(itemById);const id=crypto.randomUUID();return {...report,id,originId:id,parentReportId:report.originId??report.id,tryOn:undefined,draft:structuredClone(draft),selectedOutfit:index,details:report.details.map((detail,i)=>{const selected=i===0?[hairOptions.find(x=>x.id===draft.hairColor)]:i===1?[lipOptions.find(x=>x.id===draft.lip),blushOptions.find(x=>x.id===draft.blush),eyeOptions.find(x=>x.id===draft.eye)]:[];if(i<2)return {...detail,colors:selected.flatMap(x=>x?[x.color]:[]),description:'직접 편집한 참고 선택입니다. 사진 적용 결과가 아닙니다.',items:i===0?[{label:'헤어 컬러',value:selected[0]?.name??'제외'},{label:'헤어스타일',value:draft.hairStyle==='straight'?'내추럴 스트레이트':draft.hairStyle==='layered'?'부드러운 레이어드':'제외'}]:selected.map((x,j)=>({label:['립','블러셔','아이섀도'][j],value:x?.name??'제외'}))};const chosen=(i===2?glassesOptions:accessoryOptions).find(x=>x.id===(i===2?draft.glasses:draft.accessory));return {...detail,colors:chosen?[{name:chosen.name,hex:chosen.hex}]:[],items:[{label:detail.title,value:chosen?.name??'제외'}],description:chosen?.id.startsWith('retail-')?'선택한 실제 제품 참고 · 인물 착용 합성 아님':'이전 버전의 색·형태 참고 선택 · 판매 상품 아님'}}),outfits:report.outfits.map((o,i)=>i===index?{...o,title:'나의 조합',previewKind:'composition',itemIds:[...draft.itemIds],pieces:items.map(x=>({label:x.slot,value:x.name})),colors:items.map(x=>x.color),reason:'직접 편집한 데모 아이템 조합입니다. 인물 사진에 적용된 결과가 아닙니다.'}:o)}}

export function recommendedDraft(report:StyleReport,index:number){if(report.outfits[index].candidateId){const candidate=outfitCatalog.find(o=>o.id===report.outfits[index].candidateId);if(candidate){const ids=[...new Set(candidate.items.map(x=>x.id))];return initialDraft({...report,draft:undefined,outfits:report.outfits.map((o,i)=>i===index?{...o,itemIds:ids}:o)},index)}}const match=report.outfits[index].image.match(/-([0-5])\.(?:webp|jpg)$/);const row=report.outfits[index].referenceRow??(match?Number(match[1]):index);const source={...report,draft:undefined,outfits:report.outfits.map((o,i)=>i===index?{...o,itemIds:report.colorProfile?.tone?[`${report.colorProfile.tone}-top-${index%3}`,`${report.colorProfile.tone}-bottom-${index%2}`,index===2?'black-loafers':'white-sneakers']:lookItemIds(report.season,row)}:o)};return initialDraft(source,index)}
