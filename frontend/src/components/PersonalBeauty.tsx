import {useEffect,useRef,useState} from 'react'
import {analyzePersonalStyle,personalPhoto,personalRequest} from '../services/personalStyle'
import type {PersonalStyleResult,PersonalSuggestion} from '../services/personalStyle'
import type {ReportConditions} from '../types/lookbook'
import type {ColorProfile} from '../types/studio'
import type {LookDraft} from '../data/curation'
import {glassesOptions,accessoryOptions} from '../data/curation'
import {beautyVisualReferences} from '../data/beautyVisualReferences'
import {beautyProductCards,checkedBeautyPrices} from '../data/beautyProductCards'

function SuggestionCard({suggestion:s,selected,onChoose}:{suggestion:PersonalSuggestion;selected:boolean;onChoose:()=>void}){
 const [view,setView]=useState<'product'|'texture'>('product')
 const reference=beautyVisualReferences[s.optionId]
 const option=(s.slot==='glasses'?glassesOptions:s.slot==='accessory'?accessoryOptions:[]).find(o=>o.id===s.optionId)
 const retail=beautyProductCards.find(p=>'retail-'+p.id===s.optionId)
 const price=retail?checkedBeautyPrices[retail.id]:undefined
 const image=reference?(view==='texture'&&reference.texture?reference.texture:reference.image):option?.image
 const label=reference?.label??retail?.brand??'형태·소재 참고'
 return <article className={'beauty-visual-card'+(selected?' is-chosen':'')}>
  <div className={'beauty-visual-stage '+(reference?.hair?'hair-stage':s.slot==='glasses'?(retail?'frame-stage retail-frame-stage':'frame-stage'):'')}>
   {image?<img src={image} alt={reference?.hair?label+' 공식 제품 패키지':label+' '+(view==='texture'?'제형 사진':'제품 사진')} loading="lazy"/>:<div className="beauty-color-study" style={{background:s.hex}}><span>추천 컬러</span><strong>{s.colorName}</strong></div>}
   {selected&&<span className="beauty-selected-mark">✓ 선택한 제안</span>}
   {reference?.texture&&<div className="beauty-media-switch" aria-label="사진 보기"><button aria-pressed={view==='product'} onClick={()=>setView('product')}>제품</button><button aria-pressed={view==='texture'} onClick={()=>setView('texture')}>질감</button></div>}
   
  </div>
  <div className="beauty-visual-copy">
   <p className="beauty-reference-label">{reference?.kind==='family'?'브랜드 색감 참고':retail||reference?.kind==='product'?'실제 제품':option?'형태·소재 참고':'컬러 가이드'}</p>
   <h4>{retail?.name??s.title}</h4>
   <div className="beauty-color-line"><i style={{background:s.hex}}/><span>{retail?.color??(s.colorName===s.title?'추천 컬러':s.colorName)}</span></div>
   {(reference||retail)&&<a className="beauty-source" href={reference?.url??retail?.url} target="_blank" rel="noreferrer">{label} ↗</a>}
   {(reference||retail)&&<small className="beauty-family-note">{reference?.kind==='family'?'추천 색 계열을 이해하는 참고 사진이에요. 동일 색상·발색을 뜻하지 않아요.':'선택한 제품의 사진이에요. 내 얼굴에 적용한 결과는 아니에요.'}</small>}
   <div className="beauty-advice-detail"><h5>추천 이유와 연출 방법</h5><p>{s.reason}</p><p>{s.application}</p></div>{price&&<p className="product-price">{price.krw.toLocaleString('ko-KR')}원<small>{price.basis} · {price.checkedAt} 확인 · {price.availability}</small></p>}
   <button className="beauty-pick" aria-pressed={selected} onClick={onChoose}>{selected?'✓ 조합에 담았어요':'이 스타일 담기'}<span aria-hidden="true">{selected?'':'＋'}</span></button>
  </div>
 </article>
}

export function PersonalBeauty({profile,conditions,candidateId,category,onChoose,adviceId,choices}:{choices?:Partial<LookDraft>;adviceId?:string;profile?:ColorProfile;conditions:ReportConditions;candidateId?:string;category:number;onChoose:(v:Partial<LookDraft>)=>void}){
 const [result,setResult]=useState<PersonalStyleResult|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[consent,setConsent]=useState(false)
 const [status,setStatus]=useState<{available:boolean;remaining:number}|null>(null)
 const controller=useRef<AbortController|null>(null),key=useRef(crypto.randomUUID())
 useEffect(()=>{const abort=new AbortController();void personalRequest<{available:boolean;remaining:number}>('personal-style-status',undefined,abort.signal).then(setStatus).catch(()=>{});if(adviceId||profile?.analysisId)void personalRequest<PersonalStyleResult>('personal-style/'+encodeURIComponent(adviceId??profile!.analysisId!),undefined,abort.signal).then(setResult).catch(()=>{});return()=>{abort.abort();controller.current?.abort()}},[profile?.analysisId,adviceId])
 async function request(){
  if(busy||!consent)return
  const photo=profile?.analysisId?null:personalPhoto()
  if(!photo&&!profile?.analysisId){setError('개인 추천에는 내 사진 분석이 필요합니다. 스타일 찾기에서 사진을 먼저 선택해 주세요.');return}
  controller.current?.abort();const abort=new AbortController();controller.current=abort;setBusy(true);setError('')
  try{const next=await analyzePersonalStyle({photo,analysisId:profile?.analysisId,conditions,candidateId,signal:abort.signal,requestKey:key.current});setResult(next);key.current=crypto.randomUUID();setStatus(s=>s?{...s,remaining:Math.max(0,s.remaining-1)}:s)}catch(e){if(!abort.signal.aborted)setError(e instanceof Error?e.message:'분석을 완료하지 못했습니다.')}finally{key.current=crypto.randomUUID();if(!abort.signal.aborted){setBusy(false);void personalRequest<{available:boolean;remaining:number}>('personal-style-status').then(setStatus).catch(()=>{})}}
 }
 const [makeupPart,setMakeupPart]=useState<'lip'|'blush'|'eye'>('lip')
 const slots=category===0?['hairColor']:category===1?[makeupPart]:category===2?['glasses']:['accessory']
 const suggestions=result?.analysis.suggestions.filter(s=>slots.includes(s.slot))??[]
 const contextMatches=result?.candidateId===candidateId&&!!candidateId
 return <section className="personal-beauty" aria-label="Gemini 개인 스타일 추천" aria-busy={busy}>
  <div className="personal-beauty-heading"><span>YOUR BEAUTY EDIT</span><h3>{category===0?'헤어, 색감부터 비교해요.':category===1?'오늘의 룩에 더할 컬러.':category===2?'얼굴 가까이, 프레임의 차이.':'룩을 마무리할 작은 포인트.'}</h3><p>{result?(contextMatches?'내 사진 분석과 선택한 착장을 반영한 제안이에요.':'내 사진 분석으로 고른 제안이에요. 현재 착장은 아직 반영 전이에요.'):'사진 특징과 선택한 컬러·취향을 함께 반영합니다.'}</p></div>
  {result&&<>
   <details className="beauty-analysis-detail"><summary>내 추천 기준 보기 <span>＋</span></summary><p>{result.analysis.observations}</p><small>{result.analysis.limitations}</small></details>
   {category===1&&<div className="beauty-part-tabs" aria-label="메이크업 부위">{(['lip','blush','eye'] as const).map(part=><button key={part} aria-pressed={makeupPart===part} onClick={()=>setMakeupPart(part)}>{({lip:'립',blush:'치크',eye:'아이'})[part]}{choices?.[part]&&<i aria-label="선택 있음"/>}</button>)}</div>}
   <div className="personal-suggestion-grid">{suggestions.map(s=><SuggestionCard key={s.slot+s.optionId} suggestion={s} selected={choices?.[s.slot]===s.optionId} onChoose={()=>onChoose({[s.slot]:s.optionId,personalStyleId:result.id})}/>)}</div>
   {!suggestions.length&&<p>이 사진·착장에 맞는 등록 후보를 찾지 못했습니다. 공통 상품으로 대신 추천하지 않습니다.</p>}
  </>}
  <details className="beauty-refresh" open={result?undefined:true}><summary>{result?'착장·취향을 반영해 다시 추천받기':'사진으로 개인 추천 시작하기'} <span>＋</span></summary>
  <div className="personal-request"><p>{profile?.analysisId?'사진을 다시 보내지 않고 분석된 특징과 선택한 착장·컬러·취향을 Google Gemini에 보냅니다.':'선택한 사진을 작게 줄여 Google Gemini에 보내 분석합니다. 사진 원본은 룩북 서버에 저장하지 않습니다.'}</p><label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{profile?.analysisId?'분석 특징과 선택 조건 전송에 동의':'사진과 선택 조건 전송에 동의'}</label><button className="primary-button" disabled={!consent||busy||status?.available===false||status?.remaining===0} onClick={()=>void request()}>{busy?'Gemini가 개인 스타일을 분석하고 있어요…':error?'새 요청으로 다시 시도':result?'이 착장에 맞춰 다시 추천':'Gemini 개인 추천 받기'}</button>{status&&<small>{status.available?`추가 호출 가능 ${status.remaining}회 · 실행할 때만 API 호출`:'Gemini 개인 추천 연결이 꺼져 있습니다.'}</small>}{error&&<p role="alert">{error}</p>}</div>
 </details></section>
}
