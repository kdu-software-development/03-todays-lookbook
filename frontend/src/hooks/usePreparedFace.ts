import { useEffect,useState } from 'react'
import type { PhotoAsset,TryOnKind } from '../types/studio'
import type { LookDraft } from '../data/curation'
export function usePreparedFace(photo:PhotoAsset|null,kind:TryOnKind,draft:LookDraft,enabled:boolean){
 const person=photo?.source==='DEMO'?photo.id.match(/^selfie-(man|woman)-face$/)?.[1]:undefined
 const part=kind==='hair'?'hair':kind==='makeup'?'lip':null
 const chosen=part==='hair'?draft.hairColor:part==='lip'?draft.lip:null
 const index=chosen?.match(/-(\d)$/)?.[1]
 const url=enabled&&person&&part&&index?`/images/interactive-v1/face-${person}-${part}-${index}.jpg`:null
 const [ready,setReady]=useState<{url:string;ok:boolean}|null>(null)
 useEffect(()=>{if(!url)return;let cancelled=false;const image=new Image();image.src=url;image.decode().then(()=>{if(!cancelled)setReady({url,ok:true})}).catch(()=>{if(!cancelled)setReady({url,ok:false})});return()=>{cancelled=true}},[url])
 const asset=url&&ready?.url===url&&ready.ok&&photo?{...photo,id:photo.id+'-'+part+'-'+index,url,kind:'generated' as const}:undefined
 const message=kind==='glasses'?'안경 사진은 형태 참고입니다. 얼굴에 실제 합성하지 않습니다.':!person?'내 사진은 그대로 유지합니다. 헤어·립의 동일 인물 예시는 남녀 예시 셀카에서 확인할 수 있어요.':!chosen?'이 항목은 조합에서 제외했어요.':ready?.url===url&&!ready.ok?'예시 사진을 불러오지 못했어요. 원본과 선택은 유지됩니다.':asset?kind==='hair'?'준비된 헤어 컬러 컷 · 같은 예시 인물. 저장한 전체 조합의 합성 결과가 아닙니다.':'준비된 립 컬러 컷 · 블러셔·아이섀도·헤어 선택은 이 사진에 함께 적용되지 않습니다.':!enabled?'원본 셀카입니다.':'준비된 동일 인물 컬러 예시를 불러오는 중이에요.'
 return {asset,message}
}
