import { editValue } from './draftState.ts'
import type { StyleReport } from '../types/lookbook.ts'
import { draftKey,itemById,initialDraft,draftReport } from './curation.ts'
import type { LookDraft,Slot,Placement } from './curation.ts'
export const defaultPlacement:Record<Slot,Placement>={'상의':{x:.25,y:.18,w:.5,h:.34},'하의':{x:.32,y:.48,w:.36,h:.43},'아우터':{x:.22,y:.17,w:.56,h:.38},'신발':{x:.32,y:.87,w:.36,h:.1}}
export function wearItem(draft:LookDraft,id:string):LookDraft{
 const item=itemById(id);if(!item)return draft
 return editValue(draft,item.slot,id)
}
export function entryDraft(report:StyleReport,index:number,explicit?:LookDraft,cached?:LookDraft):LookDraft {
 return structuredClone(explicit??cached??initialDraft(report,index))
}
export function undress(draft:LookDraft,slot:Slot):LookDraft{return editValue(draft,slot,null)}
export function movePlacement(p:Placement,x:number,y:number):Placement{return {...p,x:Math.max(0,Math.min(1-p.w,x)),y:Math.max(0,Math.min(1-p.h,y))}}

/** A bookmarked original also saves the unchanged editor state for that outfit. */
export function hasSavedDraft(reports:StyleReport[],base:StyleReport,draft:LookDraft){
 const parents=[base.id,base.originId,base.parentReportId].filter(Boolean)
 const index=base.selectedOutfit??0
 return reports.some(r=>{
  if((r.selectedOutfit??0)!==index)return false
  const related=r.id===base.id||parents.includes(r.parentReportId)||parents.includes(r.originId??r.id)
  if(!related)return false
  return draftKey(r.draft??initialDraft(r,index))===draftKey(draft)
 })
}

/** The preview, quote, and saved snapshot must read the same selected item IDs. */
export function draftOutfit(report:StyleReport,index:number,draft:LookDraft){
 const outfit=report.outfits[index],items=draft.itemIds.map(itemById)
 return {...outfit,itemIds:[...draft.itemIds],pieces:items.map(item=>({label:item.slot,value:item.name})),colors:items.map(item=>item.color)}
}
export function reportForChoice(report:StyleReport,index:number,draft?:LookDraft){
 return draft&&draftKey(draft)!==draftKey(initialDraft(report,index))?draftReport(report,index,draft):report
}
export function selectGarment(draft:LookDraft,id:string):LookDraft{
 const item=itemById(id)
 if(!item)return draft
 const next=wearItem(draft,id)
 return {...next,selection:{version:1,revision:(next.selection?.revision??0)+1,slots:{...next.selection?.slots,[item.slot]:{origin:'USER',locked:true,value:id}}}}
}

/** A new photo/taste flow must not inherit a different report's selected products. */
export function draftForRegeneration(route:string,report:StyleReport|null,editor:{report:StyleReport;draft?:LookDraft}|null){
 return route==='report'&&report&&editor?.report.id===report.id&&editor.draft?structuredClone(editor.draft):null
}
