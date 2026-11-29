import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { SessionPhoto } from '../hooks/useSessionPhoto'
import type { ColorProfile, DemoScenario } from '../types/studio'
import { useStudioJob } from '../hooks/useStudioJob'
import { analyzeColorDemo, demoScenarios } from '../services/studioDemo'
import { PhotoWorkspace } from './PhotoWorkspace'
import {analyzePersonalStyle,personalRequest} from '../services/personalStyle'
import type {ReportConditions} from '../types/lookbook'
export default function ColorPhotoEdit({photo,onResult,onInvalidate,onBusy,resultContent,preferences}:{preferences?:Omit<ReportConditions,'season'>;photo:SessionPhoto;onResult:(profile:ColorProfile,reference?:'man'|'woman'|'unisex')=>void;onInvalidate:()=>void;onBusy:(busy:boolean)=>void;resultContent?:ReactNode}) {
  const [realBusy,setRealBusy]=useState(false),[realError,setRealError]=useState('')
  const [status,setStatus]=useState<{available:boolean;remaining:number}|null>(null)
  const realController=useRef<AbortController|null>(null),realKey=useRef(crypto.randomUUID())
  useEffect(()=>{const abort=new AbortController();void personalRequest<{available:boolean;remaining:number}>('personal-style-status',undefined,abort.signal).then(setStatus).catch(()=>{});return()=>abort.abort()},[])
  useEffect(()=>()=>realController.current?.abort(),[photo.asset?.id])
  async function analyzeReal(){
    if(!photo.asset||realBusy)return
    const abort=new AbortController();realController.current=abort;setRealBusy(true);setRealError('');onBusy(true)
    try{
      const conditions:ReportConditions={...preferences,season:preferences?.colorProfile?.season??'summer',style:preferences?.style??'아직 모르겠어요',occasion:preferences?.occasion??'데일리',budget:preferences?.budget??'any',reference:'unisex',skipColor:true,colorProfile:undefined,likedOutfits:[],dislikedOutfits:[],preferenceEvidence:undefined}
      const result=await analyzePersonalStyle({photo:photo.asset,conditions,signal:abort.signal,requestKey:realKey.current})
      if(abort.signal.aborted)return
      if(!result.analysis.faceVisible||!result.profile.season){setRealError('사진에서 얼굴과 컬러를 확인하기 어렵습니다. 밝은 곳에서 한 사람의 얼굴이 보이는 사진으로 다시 시작해 주세요.');return}
      onResult(result.profile,result.analysis.styleReference??'unisex')
    }catch(error){if(!abort.signal.aborted)setRealError(error instanceof Error?error.message:'Gemini 분석에 실패했습니다.')}
    finally{realKey.current=crypto.randomUUID();if(!abort.signal.aborted){setRealBusy(false);onBusy(false);void personalRequest<{available:boolean;remaining:number}>('personal-style-status').then(setStatus).catch(()=>{})}}
  }
  const [scenario,setScenario]=useState<DemoScenario>('success')
  const handled=useRef('')
  const workspace=useRef<HTMLDivElement>(null)
  const job=useStudioJob<{assetId:string;scenario:DemoScenario},ColorProfile>()
  useEffect(()=>onBusy(job.busy||realBusy),[job.busy,realBusy,onBusy])
  useEffect(()=>()=>onBusy(false),[onBusy])
  async function analyze(){
    if(!photo.asset||photo.validating||job.busy)return
    if(innerWidth<=700)workspace.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    const ok=await job.run(photo.asset.id,{assetId:photo.asset.id,scenario},analyzeColorDemo,scenario==='timeout'?3300:12000)
    const next=job.read().result
    if(ok&&next&&handled.current!==next.id){handled.current=next.id;onResult(next.value);setScenario('success')}
  }
  function beforeChange(){job.cancel();realController.current?.abort();setRealError('');setRealBusy(false);realKey.current=crypto.randomUUID();onInvalidate()}
  return <div ref={workspace} className={`color-photo-edit ${resultContent?'color-page-complete':''}`} data-phase={job.phase} data-has-photo={!!photo.asset}>

    <PhotoWorkspace photo={photo} phase={job.phase} status="컬러 프로필을 준비하고 있어요." editTitle="" simple onBeforeChange={beforeChange}/>
    {resultContent?<div className="color-page-result">{resultContent}</div>:<div className="analysis-actions">
      <span className="analysis-kicker">YOUR COLOR, YOUR STYLE</span>
      <h2 key={photo.asset?'selected':'empty'}>{photo.asset?<>이 사진에서,<br/>스타일의 시작.</>:<>사진 한 장,<br/>나를 닮은 스타일.</>}</h2>
      <p className="analysis-lead">{photo.asset?'컬러를 확인하고, 마음에 드는 룩을 골라보세요.':'얼굴이 잘 보이는 사진으로 시작해 보세요.'}</p>
      {!photo.asset&&<p className="capture-hint">자연광 · 정면 · 필터 없이</p>}
      {photo.asset&&<div className="personal-analysis-start"><button className="primary-button" disabled={photo.validating||realBusy||status?.available===false||status?.remaining===0} onClick={()=>void analyzeReal()}>{realBusy?'나의 스타일을 찾고 있어요…':'나의 스타일 발견하기 ↗'}</button><p className="personal-analysis-note">버튼을 누르면 사진을 Google Gemini에 전송해 컬러와 스타일을 살펴봅니다. 사진 원본은 룩북 서버에 저장하지 않습니다.</p>{status&&<small>{status.available?`호출 가능 ${status.remaining}회 · 사진 원본은 룩북 서버에 저장하지 않아요.`:'Gemini 사진 분석 연결이 비활성화되어 있습니다.'}</small>}{realError&&<p role="alert">{realError}</p>}</div>}
      {job.error&&<p className="color-edit-error" role="alert">{job.error} 사진은 유지됩니다. 다시 시도해 주세요.</p>}
      <details className="color-edit-help"><summary>사진 처리·데모 안내</summary><p>나의 스타일 발견하기 버튼을 누르면 선택한 사진을 Google Gemini에 전송합니다. 룩북 서버는 사진 원본을 저장하지 않고 분석 결과만 저장합니다. 새로고침하면 선택한 사진은 사라집니다.</p><details className="studio-demo-controls"><summary>API 없이 데모 확인</summary><label>분석 데모 상태<select value={scenario} onChange={e=>setScenario(e.target.value as DemoScenario)}>{Object.entries(demoScenarios).map(([key,label])=><option key={key} value={key}>{label} · DEMO</option>)}</select></label><button disabled={!photo.asset||photo.validating||job.busy||realBusy} onClick={()=>void analyze()}>컬러 시연 결과 확인</button><p>준비된 참고 팔레트를 표시합니다. 실제 분석이 아니며 사진은 전송하지 않습니다.</p></details></details>
    </div>}
  </div>
}
