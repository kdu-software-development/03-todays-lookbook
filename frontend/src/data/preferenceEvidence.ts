import {tasteEditorialObservations} from './tasteEditorial.ts'
import {koreanObservations} from './koreanOutfitReferences.ts'
import type { ReportConditions } from '../types/lookbook.ts'
export type Attribute = 'fit'|'color'|'mood'
export type PreferenceEvidence = {version:1;selectedExampleIds:string[];confirmed:{exampleId:string;attribute:Attribute}[]}
// Manual editorial observations of the source photograph, never inferred identity or face analysis.
export const observations:Record<string,Record<Attribute,{value:string;label:string}>>={
 'white-relaxed':{fit:{value:'relaxed',label:'여유 있는 실루엣'},color:{value:'light-neutral',label:'밝은 뉴트럴 조합'},mood:{value:'relaxed',label:'가벼운 일상 분위기'}},
 'grey-knit-denim':{fit:{value:'knit-slim-denim',label:'여유 있는 니트와 슬림 데님'},color:{value:'muted-denim',label:'그레이와 연한 데님'},mood:{value:'relaxed',label:'편안한 니트 조합'}},
 'beige-tailored':{fit:{value:'tailored',label:'체크 재킷과 넓은 하의'},color:{value:'warm-neutral',label:'베이지 뉴트럴 조합'},mood:{value:'tailored',label:'단정한 레이어'}},
 'blue-shirt-skirt':{fit:{value:'layered',label:'셔츠와 스커트 레이어'},color:{value:'blue-denim',label:'블루와 화이트 조합'},mood:{value:'relaxed',label:'가벼운 셔츠 스타일'}},
 'tee-denim':{fit:{value:'relaxed',label:'여유 있는 티셔츠'},color:{value:'light-denim',label:'밝은 상의와 데님'},mood:{value:'relaxed',label:'편안한 일상 조합'}},
 'navy-tailored':{fit:{value:'tailored',label:'재킷 중심 실루엣'},color:{value:'dark-neutral',label:'네이비와 화이트 대비'},mood:{value:'tailored',label:'단정한 레이어'}},
}
Object.assign(observations,koreanObservations,tasteEditorialObservations)
export const attributeLabels:Record<Attribute,string>={fit:'핏이 좋아요',color:'색 조합이 좋아요',mood:'전체 분위기가 좋아요'}
export function evidenceFor(value:Pick<ReportConditions,'likedOutfits'|'preferenceEvidence'>):PreferenceEvidence{
 const selectedExampleIds=[...(value.likedOutfits??[])]
 return {version:1,selectedExampleIds,confirmed:(value.preferenceEvidence?.confirmed??[]).filter(c=>selectedExampleIds.includes(c.exampleId))}
}
export function isPreferenceEvidence(value:unknown,selected:unknown):value is PreferenceEvidence{
 if(!value||typeof value!=='object')return false
 const x=value as PreferenceEvidence
 return x.version===1&&Array.isArray(x.selectedExampleIds)&&x.selectedExampleIds.length<=3&&new Set(x.selectedExampleIds).size===x.selectedExampleIds.length&&Array.isArray(selected)&&JSON.stringify([...x.selectedExampleIds].sort())===JSON.stringify([...selected].sort())&&Array.isArray(x.confirmed)&&x.confirmed.length<=18&&x.confirmed.every(c=>!!c&&x.selectedExampleIds.includes(c.exampleId)&&!!observations[c.exampleId]?.[c.attribute])&&new Set(x.confirmed.map(c=>c.exampleId+':'+c.attribute)).size===x.confirmed.length
}
