import {demoPerson} from '../services/demoPerson'
import {SelectionSummary} from './SelectionSummary'
import type {SummaryField} from './SelectionSummary'
import {markUserChanges,mergeSuggestion,budgetConflict} from '../data/draftState'
import { referencePerson } from '../data/itemReferences'
import { WardrobeEditor } from './WardrobeEditor'
import { usePreparedFace } from '../hooks/usePreparedFace'
import { wearItem } from '../data/wardrobePreview'
import { initialDraft, recommendedDraft, draftKey } from '../data/curation'
import type { LookDraft } from '../data/curation'
import { OutfitVisual } from './CurationVisual'
import { EditorialProcessing } from './EditorialProcessing'
import { useLayoutEffect, useRef, useState } from 'react'
import type { SessionPhoto } from '../hooks/useSessionPhoto'
import type { useStudioJob } from '../hooks/useStudioJob'
import type { Capability, DemoScenario, TryOnContext, TryOnInput, TryOnKind, TryOnReceipt, TryOnResult } from '../types/studio'
import type { StyleReport } from '../types/lookbook'
import { demoScenarios, tryOnDemo } from '../services/studioDemo'
import { AssetImage, PhotoWorkspace } from './PhotoWorkspace'
import { Icon, PrimaryButton } from './ui'

type Job=ReturnType<typeof useStudioJob<TryOnInput,TryOnResult>>
type Props={context:TryOnContext;face:SessionPhoto;body:SessionPhoto;job:Job;capability:Capability|null;onBack:()=>void;onSave:(report:StyleReport,index:number,receipt:TryOnReceipt)=>void;onSavedDemo:()=>void;saveMessage:string;saveError:string;onSaveDraft:(draft:LookDraft)=>boolean|Promise<boolean>;isDraftSaved:(draft:LookDraft)=>boolean;onDraftChange:(draft:LookDraft)=>void;onEditConditions:(field:SummaryField)=>void}
const kinds:Record<TryOnKind,string>={clothes:'의류',hair:'헤어',makeup:'메이크업',glasses:'안경'}
export default function TryOnStudio({context,face,body,job,capability,onBack,onSave,onSavedDemo,saveMessage,saveError,onSaveDraft,isDraftSaved,onDraftChange,onEditConditions}:Props) {
  const canvas=useRef<HTMLElement>(null)
  const [draft,setDraft]=useState<LookDraft>(()=>context.draft??initialDraft(context.report,context.outfitIndex))

  const [history,setHistory]=useState<LookDraft[]>([])
  const [preview,setPreview]=useState(true)
  const [candidatePreview,setCandidatePreview]=useState(context.outfitIndex)
  function changeDraft(next:LookDraft,user=true){if(draftKey(next)===draftKey(draft))return;job.cancel();setHistory(h=>[...h.slice(-29),structuredClone(draft)]);const updated=user?markUserChanges(draft,next):next;setDraft(updated);onDraftChange(updated);setPreview(true)}
  function wear(id:string){changeDraft(wearItem(draft,id));setKind('clothes');if(innerWidth<=700)canvas.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
  const [kind,setKind]=useState<TryOnKind>(context.kind)
  const [mode,setMode]=useState<'DEMO'|'REAL'>('DEMO')
  const [scenario,setScenario]=useState<DemoScenario>('success')
  const [view,setView]=useState<'input'|'result'|'compare'>('input')
  const photo=kind==='clothes'?body:face
  const facePreview=usePreparedFace(photo.asset,kind,draft,preview&&mode==='DEMO'&&(draft.selection?.slots[kind==='hair'?'hairColor':'lip']?.origin==='USER'))
  const outfit=context.report.outfits[context.outfitIndex]
  const result=job.result?.value
  const shownResult=useRef<string|null>(null)
  useLayoutEffect(()=>{if(job.phase==='SUCCEEDED'&&job.result&&shownResult.current!==job.result.id){shownResult.current=job.result.id;setView('result')}},[job.phase,job.result])
  const prepared=result&&result.expiresAt===null
  const conflict=budgetConflict(draft,Number(context.report.budget==='any'?Infinity:context.report.budget??Infinity))
  const resultContextMatches=result?.context.reportId===(context.report.originId??context.report.id)&&result?.context.outfitIndex===context.outfitIndex
  const sourceMatches=result?.inputId===photo.asset?.id
  const supported=kind==='clothes'
  const unavailable=mode==='REAL'||!supported||photo.asset?.source==='USER'
  const phaseText=job.phase==='RENDERING'?'결과 이미지 표시 준비':job.phase==='PROCESSING'?'다음 스타일 컷을 준비하고 있어요. · 데모':''
  async function apply(){
    if(!photo.asset||job.busy||photo.validating)return
    setView('input')
    if(innerWidth<=700)canvas.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    const input:TryOnInput={input:photo.asset,report:context.report,mode,scenario,context:{reportId:context.report.originId??context.report.id,outfitIndex:context.outfitIndex,outfitTitle:outfit.title,itemLabel:'코발트 니트 + 스톤 팬츠 (고정 데모)',kind,option:'cobalt-stone-demo',draftKey:draftKey(draft)}}
    const ok=await job.run(JSON.stringify([input.input.id,input.context,scenario,mode]),input,tryOnDemo,scenario==='timeout'?3300:12000)
    if(ok)setScenario('success')
  }
  function beforePhotoChange(){job.cancel();setView('input');setPreview(true)}
  function changeKind(next:TryOnKind){job.cancel();if(next!=='clothes'&&body.asset?.source==='DEMO'&&face.asset?.source!=='USER')face.useDemo(demoPerson(body.asset.id));setKind(next);setView('input')}
  function save(){
    const last=job.result
    if(!last||last.value.source!=='DEMO'||!prepared)return
    const receipt:TryOnReceipt={jobId:last.id,source:'DEMO',inputRef:'studio-demo-before',resultRef:'studio-demo-after',kind:'clothes',option:last.value.context.option,outfitIndex:last.value.context.outfitIndex,createdAt:last.value.createdAt}
    onSave(last.input.report,last.value.context.outfitIndex,receipt)
  }
  return <div className="tryon-studio wardrobe-mode" data-phase={job.phase} data-job-id={job.id??''}>
    <header className="studio-page-heading"><button className="studio-back" onClick={onBack}><Icon name="back" width="15" height="15"/>{context.report.directEntry?'홈으로 돌아가기':'리포트로 돌아가기'}</button><p className="eyebrow">THE VIRTUAL STUDIO</p><div><h1>입어보기, 나다운 가능성.</h1><span className="mode-badge">{mode==='DEMO'?'DEMO':'UNAVAILABLE'}</span></div><p>사진과 옷을 골라 나만의 조합을 만들어보세요. 실제 사진 합성은 아직 연결되지 않았어요.</p></header>
    <p className="draft-application-status" role="status">{result?.context.draftKey===draftKey(draft)?'준비된 고정 데모 참조 · 편집 조합 합성 아님':`${draft.itemIds.length}개 아이템 선택 · 아직 내 사진에 적용되지 않았어요.`}</p><SelectionSummary label={context.report.directEntry?'직접 편집 조건':'추천 당시 조건'} conditions={{...context.report.recommendationConditions,season:context.report.season,style:context.report.style,occasion:context.report.occasion,budget:context.report.budget??'any',colorProfile:context.report.colorProfile,skipColor:context.report.directEntry?!context.report.colorProfile:context.report.recommendationConditions?.skipColor}} onEdit={context.report.directEntry?undefined:onEditConditions}/><div className="tryon-workbench"><div className="tryon-editor-area"><div className="draft-suggestion"><label>다른 추천 살펴보기<select value={candidatePreview} onChange={e=>setCandidatePreview(Number(e.target.value))}>{context.report.outfits.map((look,index)=><option key={index} value={index}>{look.title}</option>)}</select></label><p>미리보기는 현재 조합을 바꾸지 않습니다.</p><details><summary>이 제안 사진 보기</summary><OutfitVisual outfit={context.report.outfits[candidatePreview]} alt="다른 추천의 원본 착장 참고. 현재 편집 조합의 적용 결과가 아닙니다."/></details><button type="button" onClick={()=>changeDraft(mergeSuggestion(draft,recommendedDraft(context.report,candidatePreview)),false)}>유지·직접 선택을 보존하고 제안 반영</button></div>{conflict.exceeded&&<p role="alert">유지한 아이템의 확인된 가격만으로 예산을 초과합니다. 유지 설정이나 예산을 직접 변경해 주세요.</p>}{conflict.unknown&&<p className="budget-unverified">유지한 아이템 가격 미확인 · 예산 충족 여부를 계산하지 않습니다.</p>}{!outfit.itemIds&&<p className="prior-profile-note">이전 버전 사진에는 편집용 아이템 정보가 없어 검수된 새 컬러 조합으로 시작합니다. 원본은 그대로 보존합니다.</p>}<WardrobeEditor untyped={!!context.report.recommendationConditions?.skipColor||(!!context.report.directEntry&&!context.report.colorProfile)} tone={context.report.colorProfile?.tone} person={photo.asset?.source==='DEMO'?(photo.asset.id.includes('woman')?'woman':'man'):referencePerson(outfit.candidateId)??(context.report.reference==='woman'?'woman':'man')} initialCategory={context.kind} draft={draft} onChange={changeDraft} onWear={wear} onCategory={changeKind} canUndo={history.length>0} onUndo={()=>{const previous=history.at(-1);if(previous){job.cancel();setDraft(previous);onDraftChange(previous);setHistory(h=>h.slice(0,-1));setPreview(true);setView('input')}}} onReset={()=>changeDraft(recommendedDraft(context.report,context.outfitIndex),false)} saved={isDraftSaved(draft)} onSave={()=>{if(!isDraftSaved(draft))onSaveDraft(draft)}}/></div><section ref={canvas} className="tryon-canvas-area" aria-label="가상 적용 사진 작업 공간">{!photo.asset&&draft.selection&&<p className="photo-recovery-note">편집 조합은 유지됐어요. 사진은 저장하지 않으므로 다시 선택해 주세요.</p>}
      {(kind!=='clothes'||prepared)&&<div className="tryon-view-controls" role="group" aria-label="사진 비교 보기"><button aria-pressed={view==='input'&&!preview} onClick={()=>{setView('input');setPreview(false)}}>원본</button><button aria-pressed={view==='input'&&preview} onClick={()=>{setView('input');setPreview(true)}}>미리보기</button>{prepared&&<><button aria-pressed={view==='result'} onClick={()=>setView('result')}>결과</button><button disabled={!prepared} aria-pressed={view==='compare'} onClick={()=>setView('compare')}>나란히 비교</button></>}</div>}
      {view==='input'||!prepared?<PhotoWorkspace displayAsset={facePreview.asset} displayLabel={facePreview.asset?'준비된 동일 인물 컬러 예시 · DEMO':undefined}  onItemDrop={wear} photo={photo} phase={job.phase} status={phaseText} onBeforeChange={beforePhotoChange}/>:view==='result'?<div className="tryon-result-photo completed-tryon" key={job.result?.id}><AssetImage asset={result!.after} alt="동일 예시 인물의 준비된 의류 스타일 결과. 실제 내 사진 합성 결과가 아닙니다."/><span className="photo-source-label acrylic">의류 결과 예시 · DEMO</span>{job.busy&&<EditorialProcessing title="THE LOOK EDIT" message={phaseText}/>}</div>:<div className="tryon-comparison"><figure><AssetImage asset={result!.before} alt="비교 원본: 동일한 예시 인물"/><figcaption>원본 · 예시 인물</figcaption></figure><figure><AssetImage asset={result!.after} alt="비교 결과: 동일한 예시 인물의 의류 스타일 예시"/><figcaption>결과 · 준비된 데모</figcaption></figure></div>}
      <div className="apply-combination-boundary"><button className="secondary-button" disabled>내 사진에 이 조합 적용 · 준비 중</button><small>조합은 저장할 수 있어요. 실제 합성은 아직 연결되지 않았습니다.</small></div>
      {kind==='clothes'&&<p className="face-preview-note">옷은 옆 조합 보드에서 확인해 주세요. 몸에 맞는 합성이 없어 사진 위에 겹쳐 표시하지 않습니다.</p>}
      {kind!=='clothes'&&<p className="face-preview-note" role="status">{facePreview.message}</p>}
      {prepared&&view!=='input'&&<div className="result-binding"><span className="mode-badge">{result!.source}</span><p>{!resultContextMatches&&<strong>이전 선택의 고정 데모 결과 · </strong>}{result!.context.outfitTitle} / {result!.context.itemLabel}<small>{sourceMatches?'이 예시 인물로 준비한 결과입니다.':'이전 예시 인물의 결과입니다. 현재 선택한 내 사진과 비교하지 않습니다.'}</small></p></div>}
      {view==='compare'&&prepared&&<p className="comparison-note">두 예시 이미지의 세부 정렬이 달라 슬라이더 대신 나란히 비교합니다.</p>}
      {result&&!prepared&&<div className="studio-job-error" role="status">결과가 만료되어 이미지를 표시하지 않습니다. 새 데모를 준비해 주세요.</div>}
    </section><aside className="tryon-options"><details className="prepared-demo"><summary>준비된 고정 데모·상태 확인</summary>
      <details className="original-look"><summary>추천 원본 보기</summary>      <div className="studio-control-heading"><span>SELECTED LOOK</span><span>0{context.outfitIndex+1}</span></div><div className={`tryon-target ${job.busy?'target-processing':''}`}><OutfitVisual outfit={outfit} alt="선택 코디의 착장 참고 이미지. 실제 상품 이미지가 아닙니다."/><div><span>코디 0{context.outfitIndex+1} · {context.report.style}</span><h2>{context.piece?.value??outfit.title}</h2><p>{context.piece?`${context.piece.label}와 비슷한 제품 탐색에서 연결됨`:'리포트에서 선택한 착장'}</p></div>{job.busy&&<span className="edit-target-outline" aria-hidden="true"/>}</div>
</details>
      <div className="tryon-kind-tabs" role="group" aria-label="가상 체험 카테고리">{Object.entries(kinds).map(([key,label])=><button key={key} aria-pressed={kind===key} onClick={()=>changeKind(key as TryOnKind)}>{label}</button>)}</div>
      <div className="tryon-mode-picker" role="group" aria-label="체험 방식"><button aria-pressed={mode==='DEMO'} onClick={()=>{job.cancel();setMode('DEMO')}}>예시 인물 데모</button><button aria-pressed={mode==='REAL'} onClick={()=>{job.cancel();setMode('REAL')}}>내 사진 실제 적용<span>준비 중</span></button></div>
      {mode==='DEMO'&&supported?<div className="tryon-preset"><p className="eyebrow">PREPARED STYLE / 01</p><h3>코발트 니트 + 스톤 팬츠</h3><p>현재 데모는 미리 준비한 동일 인물의 의류 예시를 보여줘요. 선택한 코디·상품을 합성한 결과는 아닙니다.</p></div>:<div className="unavailable-panel" role="status"><span className="mode-badge">UNAVAILABLE</span><h3>{mode==='REAL'?'실제 적용은 아직 잠겨 있어요':`${kinds[kind]} 추천과 가상 적용은 달라요`}</h3><p>{mode==='REAL'?(capability?.message??'API·계정 잔액·사용량 승인이 확인되지 않았습니다.'):'추천 정보는 리포트에서 확인할 수 있습니다. 이 체험 기능은 아직 연결되지 않았어요.'}</p><small>키·사진·실제 생성 요청을 외부로 보내지 않습니다.</small></div>}
      {mode==='DEMO'&&photo.asset?.source==='USER'&&<p className="studio-privacy-note">내 사진은 로컬에서만 확인합니다. 다른 인물의 데모 결과로 바꾸지 않아요. 아래에서 예시 인물을 명시적으로 선택할 수 있습니다.</p>}
      {!photo.asset&&<p className="studio-privacy-note">{kind==='clothes'?'얼굴 사진과 의류 체험용 사진은 달라요. 상체·전신 사진은 이 단계에서만 선택해 주세요.':'같은 세션의 얼굴 사진은 다시 선택하지 않아도 됩니다.'} 새 세션에서는 사진을 다시 선택해야 합니다.</p>}
      {mode==='DEMO'&&supported&&photo.asset?.id!=='studio-demo-before'&&<button className="secondary-button demo-person-button" onClick={()=>{beforePhotoChange();photo.useDemo('prepared')}}>예시 인물로 데모 시작<Icon name="arrow" width="16" height="16"/></button>}
      <div className="usage-estimate"><span>예상 사용량</span><strong>{mode==='DEMO'?'0 유닛 · 데모':'미확인 · 실제 호출 차단'}</strong></div>
      <div className="tryon-primary-action"><PrimaryButton disabled={!photo.asset||photo.validating||job.busy||unavailable} onClick={()=>void apply()}>{job.busy?'고정 데모 준비 중':'준비된 의류 데모 보기'}</PrimaryButton>{job.busy&&<button className="text-button" onClick={job.cancel}>대기 중단</button>}<p>편집한 조합을 적용하는 버튼이 아닙니다. 선택만으로 사진을 전송하거나 생성 요청을 보내지 않습니다.</p></div>
      {job.error&&<div className="studio-job-error" role="alert"><strong>{job.phase==='TIMED_OUT'?'대기 시간 초과':job.phase==='EXPIRED'?'결과 만료':job.phase==='UNAVAILABLE'?'기능 사용 불가':'데모 적용 실패'}</strong><p>{job.error}</p><button className="text-button" onClick={()=>{setScenario('success');job.cancel()}}>입력 유지하고 다시 준비</button></div>}
      {prepared&&<p className="draft-result-distinction">고정 의류 데모 결과 · {job.result?.value.context.draftKey!==draftKey(draft)?'결과 확인 후 편집 내용이 바뀌었어요. 현재 조합은 적용되지 않았습니다.':'위 편집 조합의 합성 결과가 아닙니다.'}</p>}{prepared&&<div className="tryon-result-actions"><button className="secondary-button" onClick={save}><Icon name="bookmark" width="17" height="17"/>고정 데모 참조와 원본 코디 저장</button><button className="text-button" onClick={onSavedDemo}>저장한 룩북 보기<Icon name="arrow" width="15" height="15"/></button><p>개인 사진과 생성 이미지는 저장하지 않고, 데모 참조와 선택 조건만 저장합니다.</p></div>}
      {saveError&&<p className="inline-error" role="alert">{saveError}</p>}{saveMessage&&!saveError&&<p className="inline-success" role="status">{saveMessage}</p>}
      <details className="studio-demo-controls"><summary>데모 상태 살펴보기</summary><label>체험 데모 상태<select value={scenario} onChange={e=>setScenario(e.target.value as DemoScenario)}>{Object.entries(demoScenarios).map(([key,label])=><option key={key} value={key}>{label} · DEMO</option>)}</select></label><p>잔액·만료·시간 초과는 UI 테스트 시나리오이며 실제 계정 상태가 아닙니다.</p></details>
    </details></aside></div><p className="studio-bottom-note">이미지 예시는 실제 의류의 사이즈·핏·색 재현을 보증하지 않습니다. 사진 전송과 과금 생성은 현재 비활성화되어 있습니다.</p>
  </div>
}

