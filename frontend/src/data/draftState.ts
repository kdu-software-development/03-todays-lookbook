import {itemById} from './curation.ts'
import type {LookDraft,Slot} from './curation.ts'
export const editSlots=['상의','하의','아우터','신발','hairColor','hairProduct','base','brow','hairStyle','lip','blush','eye','glasses','accessory'] as const
export type EditSlot=typeof editSlots[number]
export type SelectionState={origin:'RECOMMENDATION'|'USER';locked:boolean;value:string|null}
export type DraftSelection={version:1;revision:number;slots:Partial<Record<EditSlot,SelectionState>>}
const clothing=(slot:EditSlot):slot is Slot=>['상의','하의','아우터','신발'].includes(slot)
export function slotValue(draft:LookDraft,slot:EditSlot):string|null{
 return clothing(slot)?draft.itemIds.find(id=>itemById(id).slot===slot)??null:draft[slot]??null
}
export function selectionState(draft:LookDraft,slot:EditSlot):SelectionState{
 return {origin:draft.selection?.slots[slot]?.origin??'RECOMMENDATION',locked:draft.selection?.slots[slot]?.locked??false,value:slotValue(draft,slot)}
}
export function isSelectionValid(draft:LookDraft){
 const selection=draft.selection
 if(selection===undefined)return true
 return !!selection&&selection.version===1&&Number.isSafeInteger(selection.revision)&&selection.revision>=0&&!!selection.slots&&typeof selection.slots==='object'&&Object.entries(selection.slots).every(([key,state])=>editSlots.includes(key as EditSlot)&&!!state&&Object.keys(state).sort().join(',')==='locked,origin,value'&&['RECOMMENDATION','USER'].includes(state.origin)&&typeof state.locked==='boolean'&&state.value===slotValue(draft,key as EditSlot))
}
function write(draft:LookDraft,slot:EditSlot,value:string|null):LookDraft{
 if(clothing(slot)){
  const rest=draft.itemIds.filter(id=>itemById(id).slot!==slot)
  return {...draft,itemIds:['상의','하의','아우터','신발'].flatMap(s=>[...rest,...(value?[value]:[])].filter(id=>itemById(id).slot===s))}
 }
 return {...draft,[slot]:value}
}
export function editValue(draft:LookDraft,slot:EditSlot,value:string|null):LookDraft{
 if(slotValue(draft,slot)===value)return draft
 const next=write(draft,slot,value)
 return {...next,selection:{version:1,revision:(draft.selection?.revision??0)+1,slots:{...draft.selection?.slots,[slot]:{...selectionState(draft,slot),value,origin:'USER'}}}}
}
export function toggleLock(draft:LookDraft,slot:EditSlot):LookDraft{
 const state=selectionState(draft,slot)
 return {...draft,selection:{version:1,revision:(draft.selection?.revision??0)+1,slots:{...draft.selection?.slots,[slot]:{...state,locked:!state.locked}}}}
}
export function delegateSlot(draft:LookDraft,slot:EditSlot):LookDraft{
 return {...draft,selection:{version:1,revision:(draft.selection?.revision??0)+1,slots:{...draft.selection?.slots,[slot]:{origin:'RECOMMENDATION',locked:false,value:slotValue(draft,slot)}}}}
}
export function markUserChanges(previous:LookDraft,next:LookDraft):LookDraft{
 const changed=editSlots.filter(slot=>slotValue(previous,slot)!==slotValue(next,slot))
 if(!changed.length)return next
 const slots={...next.selection?.slots}
 for(const slot of changed)slots[slot]={...selectionState(previous,slot),origin:'USER',value:slotValue(next,slot)}
 return {...next,selection:{version:1,revision:(previous.selection?.revision??0)+1,slots}}
}
/** Suggestions may update automatic values only. Explicit exclusions (USER/null) are protected too. */
export function mergeSuggestion(current:LookDraft,suggestion:LookDraft):LookDraft{
 let next={...current,season:suggestion.season}
 for(const slot of editSlots){const state=selectionState(current,slot);if(!state.locked&&state.origin==='RECOMMENDATION'){if(clothing(slot)){next={...next,itemIds:[...next.itemIds.filter(id=>itemById(id).slot!==slot),...suggestion.itemIds.filter(id=>itemById(id).slot===slot)]}}else next=write(next,slot,slotValue(suggestion,slot))}}
 const slots=Object.fromEntries(editSlots.map(slot=>[slot,{...selectionState(current,slot),value:slotValue(next,slot)}]))
 return {...next,selection:{version:1,revision:(current.selection?.revision??0)+1,slots}}
}
export function protectedCount(draft:LookDraft){return editSlots.filter(slot=>{const s=selectionState(draft,slot);return s.locked||s.origin==='USER'}).length}
export function budgetConflict(draft:LookDraft,budget:number,prices:Record<string,number|null>={}){
 const locked=draft.itemIds.filter(id=>selectionState(draft,itemById(id).slot).locked)
 const verified=locked.flatMap(id=>typeof prices[id]==='number'&&prices[id]!>=0?[prices[id]!]:[])
 const total=verified.reduce((a,b)=>a+b,0)
 return {total,exceeded:total>budget,unknown:verified.length<locked.length}
}
