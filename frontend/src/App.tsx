import {wearingSeasonKeys,wearingSeasonLabels} from './data/wearingSeasons'
import {SavedItems} from './components/SavedItems'
import {AccountDialog} from './components/AccountDialog'
import {LookbookDashboard} from './components/LookbookDashboard'
import {SavedLookView} from './components/SavedLookView'
import {entryDraft,reportForChoice,draftForRegeneration} from './data/wardrobePreview'
import type {SummaryField} from './components/SelectionSummary'
import {mergeSuggestion,protectedCount} from './data/draftState'
import {initialDraft} from './data/curation'
import {editorScope,readEditorRecovery,writeEditorRecovery} from './services/editorRecovery'
import { LibraryAccount } from './components/LibraryAccount'
import { serverLibrary } from './services/serverLibrary'
import type { LibrarySession } from './services/serverLibrary'
import { directStudio } from './services/directStudio'
import { hasSavedDraft } from './data/wardrobePreview'
import { draftReport } from './data/curation'
import type { LookDraft } from './data/curation'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ReportConditions, Route, Season, StyleReport } from './types/lookbook'
import type { ColorProfile, TryOnContext, TryOnInput, TryOnReceipt, TryOnResult } from './types/studio'
import { seasons, occasions } from './data/mock'
import { loadPreferences, loadProfile, loadReports } from './services/storage'

import { recommendStyleServer, resolveRecommendationProfile } from './services/recommendation'
import type { RecommendationInput } from './services/recommendation'
import { useSessionPhoto } from './hooks/useSessionPhoto'
import { useStudioJob } from './hooks/useStudioJob'
import { AppHeader, ConfirmDelete, EmptyState, ErrorState, FloatingNavigation, Icon, LookbookCard, PrimaryButton, SelectionChip } from './components/ui'
const StyleReportView=lazy(()=>import('./components/StyleReportView').catch(()=>({default:()=> <ErrorState message="추천 화면을 불러오지 못했어요. 새로고침하면 사진은 다시 선택해야 하지만 편집 복구 정보는 유지됩니다." onRetry={()=>location.reload()}/>})))
import StudioHome from './components/StudioHome'
import PhotoStudio from './components/PhotoStudio'
const TryOnStudio=lazy(()=>import('./components/CombinationStudio').catch(()=>({default:()=> <ErrorState message="편집 화면을 불러오지 못했어요. 조합 복구 정보를 유지하고 다시 열 수 있습니다." onRetry={()=>location.reload()}/>})))
const year=new Date().getFullYear()
const routes:Route[]=['home','analysis','color','styling','report','lookbook','tryon']
function currentRoute():Route{const value=location.hash.replace(/^#\/?/,'')||'home';return routes.includes(value as Route)?value as Route:'home'}
function go(route:Route){location.hash=route==='home'?'/':`/${route}`}
function legacyProfile(season:Season):ColorProfile{return {season,colors:seasons[season].colors,description:seasons[season].description,source:'DEMO',updatedAt:new Date().toISOString()}}
export default function App(){
  const [profileState]=useState(loadProfile)
  const [storage]=useState(loadReports)
  const [savedPreferences]=useState(loadPreferences)
  const [styleEntry,setStyleEntry]=useState(0)
  const [route,setRoute]=useState<Route>(currentRoute)
  const [profile,setProfile]=useState<ColorProfile|null>(()=>profileState.profile?(profileState.profile.colorProfile??legacyProfile(profileState.profile.season)):null)
  const [preferences,setPreferences]=useState<Omit<ReportConditions,'season'>>(()=>(savedPreferences.preferences??{style:profileState.profile?.style??'아직 모르겠어요',occasion:profileState.profile?.occasion??'데일리',budget:profileState.profile?.budget??'200000',reference:profileState.profile?.reference??'unisex'}))
  const [reports,setReports]=useState<StyleReport[]>([])
  const [serverSession,setServerSession]=useState<LibrarySession|null>(null)
  const [serverReady,setServerReady]=useState(false)
  const identityEpoch=useRef(0)
  const pendingSaves=useRef(new Set<string>())
  const [report,setReport]=useState<StyleReport|null>(null)
  const editorDrafts=useRef(new Map<string,LookDraft>())
  const recoveryScope=useRef('')
  const recentEditor=useRef<TryOnContext|null>(null)
  const [tryOnContext,setTryOnContext]=useState<TryOnContext|null>(()=>currentRoute()==='tryon'?directStudio(profile,preferences):null)
  const [storageError,setStorageError]=useState(storage.error||profileState.error||savedPreferences.error)
  const [forceError,setForceError]=useState(false)
  const [wearingFilter,setWearingFilter]=useState<string>('all')
  const [occasionFilter,setOccasionFilter]=useState('all')
  const [conditionRequest,setConditionRequest]=useState<SummaryField|null>(null)
  const [deleting,setDeleting]=useState<StyleReport|null>(null)
  const [accountOpen,setAccountOpen]=useState(false)

  const [toast,setToast]=useState('')
  const face=useSessionPhoto('face'),body=useSessionPhoto('body')
  const recommendation=useStudioJob<RecommendationInput,StyleReport>()
  const tryOn=useStudioJob<TryOnInput,TryOnResult>()
  const main=useRef<HTMLElement>(null),handled=useRef('')
  const pendingReportTop=useRef(false)
  const reportPosition=useRef({main:0,window:0,restore:false})
  const cancelRecommendation=recommendation.cancel,cancelTryOn=tryOn.cancel;
  useEffect(()=>{
    if(!serverSession||!serverReady)return
    let active=true
    void editorScope(serverSession.csrf).then(scope=>{
      if(!active)return
      recoveryScope.current=scope
      const recovered=readEditorRecovery(scope)
      if(recovered.error)setStorageError(recovered.error)
      if(recovered.context){const c=recovered.context;if(c.draft)editorDrafts.current.set(`${c.report.id}:${c.outfitIndex}`,c.draft);recentEditor.current=c;if(currentRoute()==='tryon')setTryOnContext(c);if(currentRoute()==='report')setReport({...c.report,selectedOutfit:c.outfitIndex})}
    }).catch(()=>{if(active)setStorageError('편집 복구 정보를 연결하지 못했습니다. 현재 조합은 화면에서 유지됩니다.')})
    return()=>{active=false}
  },[serverSession,serverReady])
  function rememberEditor(context:TryOnContext){
    recentEditor.current=context
    if(context.draft)editorDrafts.current.set(`${context.report.id}:${context.outfitIndex}`,structuredClone(context.draft))
    if(recoveryScope.current)try{writeEditorRecovery(recoveryScope.current,context)}catch(error){setStorageError(error instanceof Error?error.message:'현재 편집본의 복구 저장을 확인해 주세요.')}
  }
  useEffect(()=>{const onHash=()=>{cancelRecommendation();cancelTryOn();if(currentRoute()==='tryon')setTryOnContext(previous=>previous??directStudio(profile,preferences));setRoute(currentRoute());main.current?.scrollTo(0,0);window.scrollTo(0,0)};window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[cancelRecommendation,cancelTryOn,profile,preferences])
  useEffect(()=>{main.current?.focus({preventScroll:true});document.title=`${{home:'에디토리얼',analysis:'스타일 스튜디오',color:'컬러 프로필',styling:'스타일 스튜디오',report:'스타일 리포트',lookbook:'나의 룩북',tryon:'아이템 조합 편집'}[route]} | LOOKBOOK.`;if(route==='report'&&reportPosition.current.restore){const position=reportPosition.current;requestAnimationFrame(()=>{main.current?.scrollTo(0,position.main);window.scrollTo(0,position.window)});position.restore=false}},[route])
  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),4000);return()=>clearTimeout(timer)},[toast])
  async function reloadLibrary() {
    const epoch = identityEpoch.current
    try {
      const library = await serverLibrary.load()
      if (epoch !== identityEpoch.current) return
      setServerSession(library.session)
      setReports(library.reports)
      if (library.conditions) {
        const conditions = library.conditions
        setProfile(conditions.skipColor ? null : conditions.colorProfile ?? legacyProfile(conditions.season))
        setPreferences(conditions)
      } else {
        setProfile(null)
        setPreferences({style:'아직 모르겠어요',occasion:'데일리',budget:'200000',reference:'unisex'})
      }
      setStorageError('')
      setServerReady(true)
    } catch (error) {
      if (epoch === identityEpoch.current) setStorageError(error instanceof Error ? error.message : '서버 저장을 불러오지 못했어요.')
    }
  }
  useEffect(() => {
    let active = true
    void serverLibrary.load().then(library => {
      if (!active) return
      setServerSession(library.session)
      setReports(library.reports)
      if (library.conditions) {
        setProfile(library.conditions.skipColor?null:library.conditions.colorProfile??legacyProfile(library.conditions.season))
        setPreferences(currentRoute()==='analysis'?{...library.conditions,likedOutfits:[],dislikedOutfits:[],preferenceEvidence:{version:1,selectedExampleIds:[],confirmed:[]}}:library.conditions)
      } else {
        setProfile(null)
        setPreferences({style:'아직 모르겠어요',occasion:'데일리',budget:'200000',reference:'unisex'})
      }
      setStorageError('')
      setServerReady(true)
    }).catch(error => {
      if (active) setStorageError(error instanceof Error?error.message:'서버 저장을 불러오지 못했어요.')
    })
    return () => { active = false }
  }, [])

  async function changeIdentity() {
    setServerReady(false)
    identityEpoch.current += 1
    editorDrafts.current.clear()
    recoveryScope.current=''
    recentEditor.current=null
    recommendation.cancel()
    tryOn.cancel()
    face.clear()
    body.clear()
    setReport(null)
    setTryOnContext(null)
    setReports([])
    await reloadLibrary()
    go('lookbook')
  }

  function remember(next:ColorProfile|null,prefs=preferences) {
    if (!serverReady) {
      setStorageError('서버 저장 연결을 확인해 주세요. 입력은 현재 화면에 유지됩니다.')
      return
    }
    const epoch = identityEpoch.current
    const conditions:ReportConditions = {
      ...prefs, season:next?.season??'summer', skipColor:!next?.season,
      ...(next?.season?{colorProfile:next}:{colorProfile:undefined}),
    }
    void serverLibrary.savePreferences(conditions).then(() => {
      if (epoch === identityEpoch.current) setStorageError('')
    }).catch(error => {
      if (epoch === identityEpoch.current) setStorageError(error instanceof Error?error.message:'조건을 저장하지 못했어요.')
    })
  }
  function changeProfile(next:ColorProfile){recommendation.cancel();setProfile(next);remember(next)}
  function changePreferences(next:Omit<ReportConditions,'season'>){recommendation.cancel();setPreferences(next);remember(profile,next)}
  async function generate(changed?:ReportConditions){
    if(recommendation.busy)return
    void import('./components/StyleReportView').catch(()=>{})
    const nextProfile=resolveRecommendationProfile(profile,changed)
    if(!nextProfile?.season&&!preferences.skipColor&&!changed?.skipColor)return
    const prefs=changed?{...changed}:preferences
    const conditions:ReportConditions={...prefs,productMatch:'EXACT_STYLE',strictBudget:prefs.budget!=='any'&&prefs.strictBudget!==false,catalogVersion:1,season:nextProfile?.season??'summer',colorProfile:nextProfile??undefined}
    setProfile(nextProfile);setPreferences(prefs);remember(nextProfile,prefs)
    const input:RecommendationInput={conditions,variant:(report?(report.variant??0):-1)+1,fail:forceError};setForceError(false)
    const preserved=draftForRegeneration(route,report,recentEditor.current)
    const ok=await recommendation.run(JSON.stringify(input),input,recommendStyleServer)
    const result=recommendation.read().result
    if(ok&&result&&handled.current!==result.id){handled.current=result.id;if(preserved&&protectedCount(preserved)){result.value.outfits.forEach((_,index)=>editorDrafts.current.set(`${result.value.id}:${index}`,mergeSuggestion(preserved,initialDraft(result.value,index))));}rememberEditor({report:result.value,outfitIndex:0,kind:'clothes',draft:editorDrafts.current.get(`${result.value.id}:0`)});pendingReportTop.current=true;reportPosition.current.restore=false;setReport(result.value);if(route!=='report')go('report');else setToast('선택 조건의 예시 조합을 다시 정리했어요.')}
  }
  function isSaved(index:number,target=report,draft?:LookDraft){if(!target)return false;if(draft)return hasSavedDraft(reports,{...target,selectedOutfit:index},draft);const origin=target.originId??target.id;return reports.some(r=>(r.originId??r.id)===origin&&(r.selectedOutfit??0)===index)}
  const pendingChoices=useRef(new Set<string>())
  async function saveChoice(index:number,draft?:LookDraft){
    if(!report||isSaved(index,report,draft))return false
    const key=JSON.stringify([report.originId??report.id,index,draft])
    if(pendingChoices.current.has(key))return false
    pendingChoices.current.add(key)
    try{return await saveReport(index,undefined,reportForChoice(report,index,draft))}
    finally{pendingChoices.current.delete(key)}
  }
  async function saveReport(index=0,receipt?:TryOnReceipt,target=report) {
    if (!target || (!receipt && isSaved(index,target))) return false
    const origin = target.originId??target.id
    const id = `${origin}:look-${index}${receipt?`:demo-${receipt.jobId}`:''}`
    if (pendingSaves.current.has(id)) return false
    const saved:StyleReport = {...target,id,originId:origin,selectedOutfit:index,...(receipt?{tryOn:receipt}:{})}
    const epoch = identityEpoch.current
    pendingSaves.current.add(id)
    try {
      await serverLibrary.save(saved)
      if (epoch !== identityEpoch.current) return false
      setReports(previous => previous.some(r=>r.id===id)?previous:[saved,...previous])
      setStorageError('')
      setToast('선택한 코디와 당시 조건을 서버에 저장했어요.')
      go('lookbook')
      return true
    } catch (error) {
      if (epoch === identityEpoch.current) setStorageError(error instanceof Error?error.message:'룩북을 저장하지 못했어요.')
      return false
    } finally {
      pendingSaves.current.delete(id)
    }
  }
  function openReport(item:StyleReport){if(item.directEntry){setReport(item);go('report');return}setReport(item);const next=item.recommendationConditions?.skipColor?null:item.colorProfile??legacyProfile(item.season);setProfile(next);const prefs={...item.recommendationConditions,style:item.style,occasion:item.occasion,budget:item.budget??'any' as const,reference:item.reference??'unisex' as const};setPreferences(prefs);remember(next,prefs);go('report')}
  function openTryOn(index:number,piece?:{label:string;value:string},kind:TryOnContext['kind']='clothes',target=report,draft?:LookDraft){if(!target)return;setReport({...target,selectedOutfit:index});recommendation.cancel();tryOn.cancel();reportPosition.current={main:main.current?.scrollTop??0,window:window.scrollY,restore:true};const next={report:{...target,selectedOutfit:index},outfitIndex:index,piece,kind,draft:entryDraft(target,index,draft,editorDrafts.current.get(`${target.id}:${index}`))};setTryOnContext(next);rememberEditor(next);go('tryon')}
  async function deleteReport() {
    if (!deleting) return
    const id = deleting.id
    const epoch = identityEpoch.current
    try {
      await serverLibrary.remove(id)
      if (epoch !== identityEpoch.current) return
      setReports(previous=>previous.filter(r=>r.id!==id))
      setStorageError('')
      setToast('서버 룩북 항목을 삭제했어요.')
    } catch (error) {
      if (epoch === identityEpoch.current) setStorageError(error instanceof Error?error.message:'삭제하지 못했어요.')
    } finally {
      setDeleting(null)
    }
  }
  function startStyle(){cancelRecommendation();cancelTryOn();const next={...preferences,likedOutfits:[],dislikedOutfits:[],preferenceEvidence:{version:1 as const,selectedExampleIds:[],confirmed:[]}};setPreferences(next);remember(profile,next);setStyleEntry(v=>v+1);go('analysis')}
  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();main.current?.focus()}}>본문으로 이동</a>
    <AppHeader route={route} onStartStyle={startStyle} onAccount={()=>setAccountOpen(true)} username={serverSession?.username}/>
    <AccountDialog open={accountOpen} onClose={()=>setAccountOpen(false)}><LibraryAccount session={serverSession} localReports={storage.reports} onRefresh={()=>reloadLibrary()} onIdentityChange={changeIdentity} onDone={()=>{setAccountOpen(false);go('lookbook')}}/></AccountDialog>
    {!serverReady&&<p role="alert" className="server-library-error">{storageError||'서버 룩북을 연결하고 있어요.'}</p>}
    <main inert={!serverReady} ref={main} id="main-content" tabIndex={-1} className={route==='home'?'home-page':`content-page ${route}-page`}>
      {route==='home'&&<StudioHome hasProfile={!!profile?.season} onStart={startStyle}/>}
      {['analysis','color','styling'].includes(route)&&<PhotoStudio key={`style-${styleEntry}`} photo={face} profile={profile} preferences={preferences} onPreferences={changePreferences} onProfile={changeProfile} onRecommend={conditions=>void generate(conditions)} recommending={recommendation.busy} error={recommendation.error||storageError} pendingConditions={recommendation.input?.conditions??null} onCancelRecommendation={recommendation.cancel}/ >}
      {route==='report'&&(report&&reports.some(r=>r.id===report.id)?<SavedLookView report={report} onEdit={()=>openTryOn(report.selectedOutfit??0,undefined,'clothes',report)}/>:report?<Suspense fallback={<p role="status">추천 착장을 여는 중…</p>}><StyleReportView onReady={()=>{if(!pendingReportTop.current)return;pendingReportTop.current=false;main.current?.scrollTo({top:0,behavior:'instant'});window.scrollTo({top:0,behavior:'instant'})}} requestedCondition={conditionRequest} onConditionOpened={()=>setConditionRequest(null)} activePreferences={preferences} getDraft={index=>editorDrafts.current.get(`${report.id}:${index}`)} onDraftChange={(index,draft)=>rememberEditor({report,outfitIndex:index,kind:'clothes',draft})} key={report.id} activeSeason={profile?.season} activeProfileVersion={profile?.updatedAt} report={report} busy={recommendation.busy} pendingConditions={recommendation.input?.conditions??null} error={recommendation.error} storageError={storageError} forceError={forceError} onForceError={setForceError} isSaved={(index,draft)=>isSaved(index,report,draft)} onSave={saveChoice} onGenerate={conditions=>{if(report.directEntry){go('analysis');return}void generate(conditions)}} onCancel={recommendation.cancel} onTryOn={(index,piece,kind,draft)=>openTryOn(index,piece,kind,report,draft)}/></Suspense>:<EmptyState title="리포트를 이어서 열어보세요." description="저장한 룩북에서 상세를 열거나, 컬러 프로필로 새로운 스타일을 찾아보세요."><PrimaryButton onClick={()=>go(reports.length?'lookbook':profile?.season?'styling':'analysis')}>스타일 이어가기</PrimaryButton></EmptyState>)}
      {route==='tryon'&&(tryOnContext?<Suspense fallback={<p role="status" className="studio-loading">스튜디오를 여는 중…</p>}><TryOnStudio key={`${tryOnContext.report.id}-${tryOnContext.outfitIndex}`} context={tryOnContext} onDraftChange={draft=>{const next={...tryOnContext,draft};setTryOnContext(next);rememberEditor(next)}} isDraftSaved={draft=>hasSavedDraft(reports,tryOnContext.report,draft)} onSaveDraft={draft=>saveReport(tryOnContext.outfitIndex,undefined,draftReport(tryOnContext.report,tryOnContext.outfitIndex,draft))} onBack={()=>{if(tryOnContext.report.directEntry){go('home');return}setReport(tryOnContext.report);go('report')}} saveMessage={toast} saveError={storageError}/></Suspense>:<EmptyState title="적용할 스타일을 먼저 골라주세요." description="리포트의 코디 또는 비슷한 제품 탐색에서 아이템 조합 편집으로 이어집니다."><PrimaryButton onClick={()=>go(reports.length?'lookbook':'analysis')}>스타일 선택하기</PrimaryButton></EmptyState>)}
      {route==='lookbook'&&<div className="studio-lookbook lookbook-profile"><LookbookDashboard reports={reports} profile={profile} username={serverSession?.username} ready={serverReady} onStart={startStyle} onOpen={openReport} onAccount={()=>setAccountOpen(true)}/>{reports.length>0&&<div className="lookbook-toolbar" id="saved-collection"><span>저장한 룩 · {reports.length}개</span></div>}{storageError&&<ErrorState message={storageError}/>}{reports.length?<><div className="lookbook-filter-row"><nav className="lookbook-season-filters acrylic" aria-label="입을 계절로 모아보기"><SelectionChip selected={wearingFilter==='all'} onClick={()=>setWearingFilter('all')}>모든 계절</SelectionChip>{wearingSeasonKeys.map(k=><SelectionChip key={k} selected={wearingFilter===k} onClick={()=>setWearingFilter(k)}>{wearingSeasonLabels[k]} 룩</SelectionChip>)}</nav><details className="lookbook-style-dropdown"><summary>스타일 분류</summary><div className="lookbook-style-menu" role="group" aria-label="입을 상황별 룩 분류"><button type="button" aria-pressed={occasionFilter==='all'} onClick={e=>{setOccasionFilter('all');e.currentTarget.closest('details')?.removeAttribute('open')}}>모든 상황 <span>{reports.filter(r=>wearingFilter==='all'||r.recommendationConditions?.wearingSeason===wearingFilter).length}</span></button>{occasions.map(occasion=><button type="button" key={occasion} aria-pressed={occasionFilter===occasion} onClick={e=>{setOccasionFilter(occasion);e.currentTarget.closest('details')?.removeAttribute('open')}}>{occasion} <span>{reports.filter(r=>r.occasion===occasion&&(wearingFilter==='all'||r.recommendationConditions?.wearingSeason===wearingFilter)).length}</span></button>)}</div></details></div><div className="lookbook-grid">{[...reports].sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)).filter(r=>(wearingFilter==='all'||r.recommendationConditions?.wearingSeason===wearingFilter)&&(occasionFilter==='all'||r.occasion===occasionFilter)).map(item=><div className="archive-item" key={item.id}><LookbookCard report={item} color={seasons[item.season]} onOpen={()=>openReport(item)} onDelete={()=>setDeleting(item)}/><SavedItems report={item} compact/>{item.tryOn&&<p className="archive-tryon-mark">이전 버전 데모 참조 포함</p>}<div className="archive-actions">{!item.directEntry&&<button onClick={()=>{const next=item.recommendationConditions?.skipColor?null:item.colorProfile??legacyProfile(item.season);setProfile(next);const prefs={...item.recommendationConditions,style:item.style,occasion:item.occasion,budget:item.budget??'any' as const,reference:item.reference??'unisex' as const};setPreferences(prefs);remember(next,prefs);go('styling')}}>같은 조건으로 추천</button>}<button onClick={()=>openTryOn(item.selectedOutfit??0,undefined,'clothes',item)}>조합 편집<Icon name="arrow" width="14" height="14"/></button></div></div>)}</div>{reports.filter(r=>(wearingFilter==='all'||r.recommendationConditions?.wearingSeason===wearingFilter)&&(occasionFilter==='all'||r.occasion===occasionFilter)).length===0&&<EmptyState title="선택한 분류에 저장한 룩이 없어요." description="계절이나 스타일 분류를 바꿔 다른 룩북을 살펴보세요."><button className="secondary-button" onClick={()=>{setWearingFilter('all');setOccasionFilter('all')}}>모든 룩 보기</button></EmptyState>}<p className="storage-note">선택한 착장·아이템 조합·추천 조건을 서버에 저장합니다. 사진 합성 기능은 제공하지 않습니다.</p></>:null}</div>}
      <footer className="site-footer"><span>© {year} TODAY’S LOOKBOOK</span></footer>
    </main>
    <div className="mobile-dock"><FloatingNavigation route={route} count={reports.length} onStartStyle={startStyle}/></div>
    {toast&&route!=='tryon'&&<div className="toast acrylic" role="status"><Icon name="check"/>{toast}</div>}
    {deleting&&<ConfirmDelete title={`${deleting.style} · ${deleting.occasion}`} onCancel={()=>setDeleting(null)} onDelete={deleteReport}/>}
  </div>
}

