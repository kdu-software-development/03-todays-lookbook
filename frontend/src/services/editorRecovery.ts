import {isReport} from './storage.ts'
import {isLookDraft} from '../data/curation.ts'
import type {TryOnContext} from '../types/studio.ts'
const key='todays-lookbook.editor-recovery.v1'
export async function editorScope(csrf:string){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(csrf));return Array.from(new Uint8Array(bytes)).map(b=>b.toString(16).padStart(2,'0')).join('')}
export function readEditorRecovery(scope:string):{context:TryOnContext|null;error:string}{
 try{const raw=sessionStorage.getItem(key);if(!raw)return {context:null,error:''};const saved=JSON.parse(raw);if(saved.version!==1)throw new Error();if(saved.scope!==scope)return {context:null,error:''};const c=saved.context;if(!c||!isReport(c.report)||!Number.isInteger(c.outfitIndex)||!c.report.outfits[c.outfitIndex]||!['clothes','hair','makeup','glasses'].includes(c.kind)||(c.draft!==undefined&&!isLookDraft(c.draft)))throw new Error();return {context:c,error:''}}
 catch{return {context:null,error:'이전 편집본을 읽지 못했습니다. 기존 복구 데이터는 보존했습니다.'}}
}
export function writeEditorRecovery(scope:string,context:TryOnContext){
 const previous=readEditorRecovery(scope);if(previous.error)throw new Error(previous.error)
 if(!isReport(context.report)||(context.draft&&!isLookDraft(context.draft)))throw new Error('편집 조합을 확인해 주세요.')
 const value=JSON.stringify({version:1,scope,context})
 if(value.length>180000||value.includes('blob:')||value.includes('data:image'))throw new Error('편집 복구에는 사진을 저장하지 않습니다.')
 sessionStorage.setItem(key,value)
}
