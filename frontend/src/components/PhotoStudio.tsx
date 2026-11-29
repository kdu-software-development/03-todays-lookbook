import { OutfitScopeChoice, withOutfitScope } from './CatalogPreferences'
import { StyleProgress } from './StyleProgress'
import {colorDemoCases} from '../data/colorDemoCases'
import { paletteReason } from '../data/beautyGuidance'
import PreferenceScenes from './PreferenceScenes'
import { toneFor, toneIds, tones } from '../data/tones'
import { ColorOutfitReferences } from './ColorOutfitReferences'
import { directions } from '../data/curation'
import ColorPhotoEdit from './ColorPhotoEdit'
import RecommendationStage from './RecommendationStage'
import { useState,useEffect,useRef } from 'react'
import type { SessionPhoto } from '../hooks/useSessionPhoto'
import type { ColorProfile } from '../types/studio'
import type { ReportConditions, Season } from '../types/lookbook'
import { seasonKeys, seasons } from '../data/mock'
import { colorSourceLabel, initialStyleStep } from '../services/stylePresentation'
import { PrimaryButton } from './ui'

type Props={photo:SessionPhoto;profile:ColorProfile|null;preferences:Omit<ReportConditions,'season'>;onPreferences:(next:Omit<ReportConditions,'season'>)=>void;onProfile:(profile:ColorProfile)=>void;onRecommend:(conditions?:ReportConditions)=>void;recommending:boolean;error:string;pendingConditions:ReportConditions|null;onCancelRecommendation:()=>void}
export default function PhotoStudio({photo,profile,preferences,onPreferences,onProfile,onRecommend,recommending,error,pendingConditions,onCancelRecommendation}:Props) {
  const [step,setStep]=useState<'photo'|'color'|'conditions'>(()=>initialStyleStep(profile))
  const [editing,setEditing]=useState(false)
  const [manualValue,setManualValue]=useState('')
  const [analyzing,setAnalyzing]=useState(false)
  const scopeOverride=useRef<{assetId:string|undefined;scope:NonNullable<ReportConditions['reference']>}|null>(null)
  function chooseScope(scope:NonNullable<ReportConditions['reference']>){
    scopeOverride.current={assetId:photo.asset?.id,scope}
    onPreferences(withOutfitScope(preferences,scope))
  }
  const heading=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{heading.current?.focus({preventScroll:true});heading.current?.parentElement?.scrollIntoView({block:'start',behavior:'instant'})},[step,editing,photo.asset?.id])
  function skipColor(){onProfile({season:null,colors:[],description:'컬러 미설정',source:'USER',updatedAt:new Date().toISOString()});onPreferences({...preferences,catalogVersion:1,skipColor:true});setEditing(false);setStep('conditions')}
  function editColor(){setManualValue(profile?.source==='DEMO'?'':profile?.tone??profile?.season??'');setEditing(true);setStep('color')}
  function setSeason(value:string){
    onPreferences({...preferences,catalogVersion:1,skipColor:false})
    setManualValue(value)
    if(!value){onProfile({season:null,colors:[],description:'컬러를 아직 정하지 않았어요.',source:'USER',updatedAt:new Date().toISOString()});return}
    const tone=toneFor(value);onProfile(tone?{season:tone.season,tone:tone.id,colors:tone.colors,description:tone.description,source:'USER',updatedAt:new Date().toISOString()}:{...seasons[value as Season],source:'USER',updatedAt:new Date().toISOString()});setEditing(false);setStep('color')
  }
  function ready(next:ColorProfile,reference?:'man'|'woman'|'unisex'){const example=colorDemoCases.find(c=>c.id===photo.asset?.id.split(':')[0]);const override=scopeOverride.current;const scope=override&&override.assetId===photo.asset?.id?override.scope:example?.person??reference??'unisex';onPreferences({...withOutfitScope(preferences,scope),catalogVersion:1,skipColor:false});onProfile(next);setEditing(!next.season);setManualValue(next.season??'');setStep('color')}
  const colorContent=<>      <section className="workflow-color" aria-label="컬러 확인">
        {!editing?<><div className="workflow-color-brief"><div className="workflow-color-copy"><div className="workflow-color-title"><h2>{profile?.season?toneFor(profile.tone)?.label??seasons[profile.season].label:preferences.skipColor?'컬러 없이 스타일 찾기':'컬러를 판단하기 어려워요'}</h2><button onClick={editColor}>수정</button></div><p className="color-provenance">{preferences.skipColor?'취향과 상황으로 추천해요.':colorSourceLabel(profile?.source)}</p></div></div><p className="workflow-color-note">{profile?.season?(toneFor(profile.tone)?.description??directions[profile.season].mood):profile?.description||'컬러를 직접 선택하거나 사진으로 다시 시작해 주세요.'}</p></>:<div className="workflow-color-editor"><label>나의 컬러<select aria-label="나의 컬러 유형" value={manualValue} onChange={e=>setSeason(e.target.value)}><option value="">아직 모르겠어요</option>{seasonKeys.map(k=><optgroup key={k} label={seasons[k].label}><option value={k}>{seasons[k].label} · 세부 톤 미정</option>{toneIds.filter(id=>tones[id].season===k).map(id=><option key={id} value={id}>{tones[id].label}</option>)}</optgroup>)}</select></label><p>16타입의 스타일 참고 팔레트입니다. 선택한 값은 직접 설정으로 저장돼요.</p></div>}
        {!editing&&profile?.season&&<div className="named-colors profile-colors">{profile.colors.map((c,index)=><span key={c.name} style={{animationDelay:`${index*75}ms`}}><i style={{background:c.hex}}/>{c.name}</span>)}</div>}
        <div className="profile-tools">{!editing&&profile?.season&&<details className="workflow-color-details"><summary>컬러 상세</summary><p>{profile.description}</p>{profile.tone&&<p>{paletteReason(profile.tone)}</p>}<ul>{profile.colors.map(c=><li key={c.hex}>{c.name}<code>{c.hex}</code></li>)}</ul></details>}
        {(editing||(!profile?.season&&!preferences.skipColor))&&<button className="workflow-reanalyze" onClick={skipColor}>컬러 없이 추천받기</button>}<button className="workflow-reanalyze" onClick={()=>setStep('photo')}>사진으로 시작</button></div>
      </section>
      {step==='color'&&!editing&&profile?.season&&<>{profile.tone&&<div className="palette-reason"><strong>왜 이 색감인가요?</strong><p>{paletteReason(profile.tone)}</p><small>선택한 타입의 스타일링 가이드입니다. {profile.source==='REAL'?'사진 조명과 보정의 영향을 받는 AI 추정입니다. 대면 드레이핑 진단이 아닙니다.':'실제 피부·얼굴 분석 결과가 아닙니다.'}</small></div>}<OutfitScopeChoice value={preferences.reference} onSelect={chooseScope}/><ColorOutfitReferences excludeImage={colorDemoCases.find(c=>c.id===photo.asset?.id.split(':')[0])?.image??photo.asset?.url} season={profile.season} tone={profile.tone} reference={preferences.reference}/><div className="color-confirm-action"><p>{profile.source==='DEMO'?'준비된 샘플 컬러입니다. 등록한 사진의 분석 결과가 아닙니다.':'컬러 활용 참고 · 사진 속 동일 상품을 추천하는 것은 아닙니다.'}</p><PrimaryButton onClick={()=>{onPreferences({...preferences,catalogVersion:1,skipColor:false});setStep('conditions')}}>이 컬러로 스타일 고르기</PrimaryButton></div></>}
</>
  return <><div className={`style-workflow cinematic-workflow ${step==='color'&&!editing?'color-reveal':''}`} data-step={step} hidden={recommending}>
    <header className="workflow-heading"><StyleProgress current={({photo:0,color:1,conditions:2} as const)[step]}/>{step!=='conditions'&&<h1 key={`${step}-${editing}`} ref={heading} tabIndex={-1}>{editing?'나의 컬러를 골라주세요.':step==='photo'?'내 사진으로 시작해요.':step==='color'?'이 색감이, 스타일이 되도록.':'어떤 룩에 마음이 가나요?'}</h1>}</header>
    <div className="workflow-photo" hidden={step==='conditions'||editing||(step==='color'&&!photo.asset)}>
      <ColorPhotoEdit preferences={preferences} photo={photo} resultContent={step==='color'&&!editing?colorContent:undefined} onResult={ready} onInvalidate={()=>{setStep('photo');setEditing(false)}} onBusy={setAnalyzing}/>
      <div className="workflow-secondary" hidden={step!=='photo'}><button onClick={editColor} disabled={analyzing}>알고 있는 컬러 사용</button><button disabled={analyzing} onClick={skipColor}>컬러 없이 계속</button>{profile?.season&&<button onClick={()=>{onPreferences({...preferences,skipColor:false});setEditing(false);setStep('conditions')}} disabled={analyzing}>{profile.source==='DEMO'?'저장한 데모 컬러로 계속':'저장한 컬러로 계속'}</button>}</div>
    </div>
    {(editing||(step==='color'&&!photo.asset))&&<div className="workflow-conditions color-confirmation">{colorContent}</div>}
    {step==='conditions'&&<div className="workflow-conditions">
      {step==='conditions'&&!editing&&<PreferenceScenes value={{...preferences,colorProfile:profile?.season?profile:undefined}} onChange={next=>{if(next.reference&&next.reference!==preferences.reference)scopeOverride.current={assetId:photo.asset?.id,scope:next.reference};onPreferences(next)}} onBack={()=>{setEditing(false);setStep(profile?.season?'color':'photo')}} onRecommend={next=>onRecommend({...next,season:profile?.season??'summer',colorProfile:profile?.season?profile:undefined})} disabled={(!profile?.season&&!preferences.skipColor)||recommending||analyzing} error={error}/>}
    </div>}
  </div>{recommending&&pendingConditions&&<RecommendationStage conditions={pendingConditions} onCancel={onCancelRecommendation}/>}</>
}
