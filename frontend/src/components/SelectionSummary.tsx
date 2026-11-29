import {wearingSeasonLabels} from '../data/wearingSeasons'
import {budgets,seasons} from '../data/mock'
import {toneFor} from '../data/tones'
import {colorSourceLabel} from '../services/stylePresentation'
import type {ReportConditions} from '../types/lookbook'
export type SummaryField='color'|'taste'|'wearingSeason'|'occasion'|'budget'
export function SelectionSummary({conditions,label,onEdit}:{conditions:ReportConditions;label:string;onEdit?:(field:SummaryField)=>void}){
 const profile=conditions.colorProfile
 const parts:[SummaryField,string][]=[['color',conditions.skipColor?'컬러 미설정':`${toneFor(profile?.tone)?.label??seasons[conditions.season].label} · ${colorSourceLabel(profile?.source)}`],['taste',`선택한 룩 ${conditions.likedOutfits?.length??0}개`],['occasion',conditions.occasion],['budget',`의류 상품값 ${budgets[conditions.budget]}`]]
 if(conditions.wearingSeason)parts.splice(2,0,['wearingSeason',`${wearingSeasonLabels[conditions.wearingSeason]}에 입을 룩`])
 return <nav className="selection-summary" aria-label={label}><small>{label}</small><div>{parts.map(([key,text])=>onEdit?<button type="button" key={key} onClick={()=>onEdit(key)} aria-label={`${text} 수정`}>{text}<span aria-hidden="true">↗</span></button>:<span key={key}>{text}</span>)}</div></nav>
}
