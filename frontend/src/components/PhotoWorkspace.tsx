import { EditorialProcessing } from './EditorialProcessing'
import { EditorialImage } from './EditorialImage'
import { creatorShot } from '../data/creator'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode, DragEvent } from 'react'
import type { PhotoAsset } from '../types/studio'
import type { SessionPhoto } from '../hooks/useSessionPhoto'
import { Icon } from './ui'
export function AssetImage({asset,alt,className=''}:{asset:PhotoAsset;alt:string;className?:string}) {
  if(asset.url.includes('/studio/creator-atlas-v1.png'))return <div className={`asset-image creator-photo ${className}`}><EditorialImage src={creatorShot(asset.side==='after'?1:0,asset.purpose==='face'?1:0)} alt={alt} fit="contain"/></div>
  return <div className={`asset-image ${asset.side?'paired-asset':''} ${asset.url.includes('creator-atlas')?'creator-paired':''} ${className}`}><img src={asset.url} alt={alt} className={asset.side==='after'?'pair-after':asset.side==='before'?'pair-before':''} draggable={false} /></div>
}
export function PhotoWorkspace({photo,phase='IDLE',status='',onBeforeChange,compact=false,editTitle='THE LOOK EDIT',simple=false,overlay,onItemDrop,displayAsset,displayLabel}:{displayAsset?:PhotoAsset;displayLabel?:string;overlay?:ReactNode;onItemDrop?:(id:string)=>void;photo:SessionPhoto;phase?:string;status?:string;onBeforeChange:()=>void;compact?:boolean;editTitle?:string;simple?:boolean}) {
  const upload=useRef<HTMLInputElement>(null),camera=useRef<HTMLInputElement>(null)
  const [expanded,setExpanded]=useState(false)
  const active=phase==='PROCESSING'||phase==='RENDERING'
  function pick(file?:File){if(file){onBeforeChange();void photo.pick(file)}}
  return <div className={`photo-workspace ${compact?'compact-photo':''} ${simple?'simple-photo':''}`} data-phase={phase}>
    <input className="visually-hidden" tabIndex={-1} ref={upload} type="file" accept="image/jpeg,image/png,image/webp" aria-label="사진 파일 선택" onChange={e=>{pick(e.currentTarget.files?.[0]);e.currentTarget.value=''}} />
    <input className="visually-hidden" tabIndex={-1} ref={camera} type="file" capture="user" accept="image/jpeg,image/png,image/webp" aria-label="카메라 사진 선택" onChange={e=>{pick(e.currentTarget.files?.[0]);e.currentTarget.value=''}} />
    <div tabIndex={0} aria-label="사진 작업 영역 · 파일 드롭 또는 이미지 붙여넣기" onPaste={e=>{const file=e.clipboardData.files[0];if(file){e.preventDefault();pick(file)}}} onDragOver={(e:DragEvent)=>{e.preventDefault();e.dataTransfer.dropEffect='copy'}} onDrop={(e:DragEvent)=>{e.preventDefault();if(e.dataTransfer.files[0])pick(e.dataTransfer.files[0]);else{const id=e.dataTransfer.getData('application/x-lookbook-item');if(id)onItemDrop?.(id)}}} className={`photo-canvas ${active?'is-editing':''}`}>
      {photo.asset ? <AssetImage asset={displayAsset??photo.asset} alt={displayLabel??(photo.asset.source==='DEMO'?'출처가 기록된 시연용 참고 사진. 내 사진의 분석·합성 결과가 아닙니다.':'현재 세션에서 선택한 내 사진')} /> : <button className="studio-upload-target" aria-label={simple?'사진 선택하기':undefined} onClick={()=>upload.current?.click()}><Icon name="camera" width="34" height="34"/><strong>{simple?'사진 선택하기':'사진 한 장에서 시작해요.'}</strong>{!simple&&<span>자연광 · 정면 · 필터 없이</span>}<small>JPG / PNG / WebP · 최대 10MB</small><small>파일 드롭 · 영역 선택 후 Ctrl+V</small>{!simple&&<span className="upload-target-label">사진 선택<Icon name="plus" width="16" height="16"/></span>}</button>}
      {photo.asset&&overlay}
      {photo.asset && <>{(!simple||photo.asset.source==='DEMO')&&<span className="photo-source-label acrylic">{displayLabel??(simple?'시연용 참고 사진':photo.asset.source==='DEMO'?'예시 인물 · DEMO':'내 사진 · 이 세션에만')}</span>}<div className="photo-tools"><button className="icon-button acrylic" aria-label="사진 확대" onClick={()=>setExpanded(true)}><Icon name="plus"/></button>{!simple&&<button className="icon-button acrylic" aria-label="사진 삭제" onClick={()=>{onBeforeChange();photo.clear()}}><Icon name="trash"/></button>}</div></>}
      {active&&<EditorialProcessing variant={simple?'color':'look'} title={editTitle} message={status||'다음 스타일 컷을 준비하고 있어요. · 데모'}/>}
      {photo.validating&&!active&&<div className="photo-job-status acrylic" role="status">사진을 준비하고 있어요.</div>}
    </div>
    <div className="studio-photo-actions">{(!simple||photo.asset)&&<button onClick={()=>upload.current?.click()}><Icon name="upload" width="17" height="17"/>{photo.asset?'사진 변경':'사진 선택'}</button>}{simple&&photo.asset&&<button onClick={()=>{onBeforeChange();photo.clear()}}>삭제</button>}<button onClick={()=>camera.current?.click()}><Icon name="camera" width="17" height="17"/>촬영</button></div>
    {photo.error && <p className="inline-error" role="alert">{photo.error}</p>}
    {expanded&&photo.asset&&<PhotoZoom asset={photo.asset} onClose={()=>setExpanded(false)} />}
  </div>
}
function PhotoZoom({asset,onClose}:{asset:PhotoAsset;onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const dialog=ref.current;dialog?.showModal();return ()=>dialog?.close()},[])
  return <dialog ref={ref} className="photo-zoom-dialog" aria-label="사진 확대 보기" onCancel={onClose}><button className="icon-button acrylic" aria-label="확대 닫기" onClick={onClose}><Icon name="close"/></button><AssetImage asset={asset} alt="사진 전체 확대 미리보기"/></dialog>
}

