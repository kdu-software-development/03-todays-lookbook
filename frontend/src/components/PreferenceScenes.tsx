import {exactProducts} from '../data/exactShopping'
import {wearingSeasonKeys,wearingSeasonLabels} from '../data/wearingSeasons'
import {tasteEditorialCatalog} from '../data/tasteEditorial'
import {budgetAvailability,won} from '../data/shopping'
import {useEffect,useRef,useState} from 'react'
import {budgets,budgetKeys,occasions,styles} from '../data/mock'
import {CatalogPreferences} from './CatalogPreferences'
import {SelectionSummary} from './SelectionSummary'
import type {ReportConditions} from '../types/lookbook'

type Preferences=Omit<ReportConditions,'season'>
type Scene='taste'|'wearingSeason'|'occasion'|'budget'
const scenes:Scene[]=['taste','wearingSeason','occasion','budget']
const questions={wearingSeason:'어느 계절에 입을 룩인가요?',taste:'어떤 룩에 마음이 가나요?',occasion:'이 룩, 어디에 입고 갈까요?',budget:'이번 룩에 얼마까지 생각하세요?'}
const occasionNotes:Record<string,string>={'데일리':'편안하게 보내는 보통의 하루','출근 / 등교':'일상에 어울리는 단정한 차림','데이트':'조금 더 신경 쓰고 싶은 날','특별한 날':'기억에 남을 하루를 위해','여행':'새로운 곳에서도 나답게'}
export default function PreferenceScenes({value,onChange,onBack,onRecommend,disabled,error}:{value:Preferences;onChange:(v:Preferences)=>void;onBack:()=>void;onRecommend:(v:Preferences)=>void;disabled:boolean;error:string}){
  const [scene,setScene]=useState<Scene>('taste')
  const [phase,setPhase]=useState<'entering'|'checked'|'leaving'>('entering')
  const [answer,setAnswer]=useState('')
  const [budgetMessage,setBudgetMessage]=useState('')
  const [visited,setVisited]=useState({wearingSeason:false,occasion:false,budget:false})
  const timer=useRef<number|undefined>(undefined),inFlight=useRef(false)
  const title=useRef<HTMLHeadingElement>(null),root=useRef<HTMLElement>(null)
  useEffect(()=>()=>window.clearTimeout(timer.current),[])
  useEffect(()=>{title.current?.focus({preventScroll:true});root.current?.scrollIntoView({block:'start',behavior:'instant'})},[scene])
  function clear(){window.clearTimeout(timer.current);inFlight.current=false;setAnswer('');setBudgetMessage('');setPhase('entering')}
  function open(next:Scene){clear();setScene(next)}
  function advance(next:Scene,after?:()=>void){
    if(inFlight.current||disabled)return
    inFlight.current=true;setPhase('checked')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current=window.setTimeout(()=>{setPhase('leaving');timer.current=window.setTimeout(()=>{inFlight.current=false;setAnswer('');setScene(next);setPhase('entering');after?.()},reduced?0:240)},reduced?0:280)
  }
  function chooseSeason(wearingSeason:Preferences['wearingSeason']){if(inFlight.current||disabled)return;setVisited(v=>({...v,wearingSeason:true}));setAnswer(wearingSeason!);onChange({...value,wearingSeason});advance('occasion')}
  function chooseOccasion(occasion:string){if(inFlight.current||disabled)return;setVisited(v=>({...v,occasion:true}));setAnswer(occasion);onChange({...value,occasion});advance('budget')}
  function chooseBudget(budget:Preferences['budget']){if(inFlight.current||disabled)return;setBudgetMessage('');if(budget!=='any'&&prices[budget].count===0){setAnswer(budget);onChange({...value,budget,strictBudget:true,productMatch:'EXACT_STYLE'});setBudgetMessage(prices.any.minimum!==null?`현재 조건에서 가격이 연결된 다른 코디는 ${won(prices.any.minimum)}부터예요. 예산을 바꾸거나 이전 질문에서 계절·의류 범위를 조정해 주세요.`:'이 조건에는 아직 가격이 연결된 다른 코디가 없어요. 이전 질문에서 계절·의류 범위를 조정하거나 예산 제한 없이 참고 룩을 볼 수 있어요.');return;}const next:Preferences={...value,budget,strictBudget:budget!=='any',productMatch:'EXACT_STYLE'};setVisited(v=>({...v,budget:true}));setAnswer(budget);onChange(next);advance('budget',()=>onRecommend(next))}
  const index=scenes.indexOf(scene),busy=phase!=='entering'
  const prices=Object.fromEntries(budgetKeys.map(budget=>[budget,budgetAvailability(tasteEditorialCatalog,{...value,productMatch:'EXACT_STYLE'},budget)]))
  return <section ref={root} className="question-workspace" aria-label="내 스타일 준비">
    <div className="question-stage-position"><span>{String(index+1).padStart(2,'0')} / 04</span><span>{['취향','입을 계절','입을 상황','착장 예산'][index]}</span></div>
    <div key={scene} className={`question-scene is-${phase}`} aria-busy={busy}>
      <header><h1 ref={title} tabIndex={-1}>{questions[scene]}</h1><p>{scene==='taste'?'내 옷장에 들이고 싶은 룩을 골라보세요. 여러 개 골라도 좋아요.':scene==='wearingSeason'?'퍼스널컬러와 별개로, 실제 입을 계절을 골라주세요.':scene==='occasion'?'선택하면 예산으로 넘어가요.':'선택한 조건으로 룩북을 준비할게요.'}</p></header>
      {scene==='taste'?<>
        <CatalogPreferences value={value} onChange={next=>{if(!inFlight.current)onChange(next)}} hideBudget/>
        <details className="question-extra"><summary>추천받을 의류 범위·스타일 설정</summary><label>추천받을 의류 범위<select value={value.reference??'unisex'} onChange={e=>onChange({...value,reference:e.target.value as Preferences['reference']})}><option value="unisex">제한 없이</option><option value="man">남성 의류</option><option value="woman">여성 의류</option></select></label><label>스타일 이름<select value={value.style} onChange={e=>onChange({...value,style:e.target.value})}><option>아직 모르겠어요</option>{styles.map(s=><option key={s}>{s}</option>)}</select></label></details>
        <button type="button" className="primary-button question-continue" disabled={disabled||busy} onClick={()=>advance('wearingSeason')}>{busy?'선택했어요':'이 취향으로 계속'}<span aria-hidden="true">{busy?'✓':'→'}</span></button>
      </>:<>
        <div className="question-answers" role="group" aria-label={scene==='wearingSeason'?'입을 계절 선택':scene==='occasion'?'입을 상황 선택':'착장 예산 선택'}>
          {(scene==='wearingSeason'?wearingSeasonKeys:scene==='occasion'?occasions:budgetKeys).map(option=>{
            const selected=answer===option,previous=visited[scene]&&(scene==='wearingSeason'?value.wearingSeason:scene==='occasion'?value.occasion:value.budget)===option
            return <button key={option} type="button" className={`question-answer ${selected?'is-checked':''}`} disabled={busy||disabled} data-current={previous} aria-pressed={selected||previous} onClick={()=>scene==='wearingSeason'?chooseSeason(option as Preferences['wearingSeason']):scene==='occasion'?chooseOccasion(option):chooseBudget(option as Preferences['budget'])}>
              <span><strong>{scene==='wearingSeason'?wearingSeasonLabels[option as keyof typeof wearingSeasonLabels]:scene==='occasion'?option:budgets[option as Preferences['budget']]}</strong><small>{scene==='wearingSeason'?({spring:'가벼운 셔츠와 카디건, 산뜻한 레이어드',summer:'반팔과 얇은 셔츠, 시원한 옷차림',autumn:'니트와 재킷, 차분하게 겹쳐 입기',winter:'패딩과 코트, 보온감 있는 옷차림'}[option as keyof typeof wearingSeasonLabels]):scene==='occasion'?occasionNotes[option]:option==='any'?'금액보다 마음에 드는 조합부터':prices[option].count>0?`동일 품번·가격 확인 코디 ${prices[option].count}개`:prices.any.minimum!==null?`현재 조건은 ${won(prices.any.minimum)}부터 · 눌러서 안내 보기`:'가격 연결 후보 없음 · 눌러서 안내 보기'}</small></span>
              <span className="question-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg></span>
            </button>
          })}
        </div>
        {scene==='budget'&&<><p className="question-price-note">예산은 판매처에서 조사한 당시 표시 가격을 기준으로 계산합니다. 실제 구매 전 현재 가격을 확인해 주세요. 미확인 의류가 있으면 예산 이내로 표시하지 않습니다. 색상·사이즈 재고·배송비·뷰티·소품은 별도 확인해 주세요.</p><p className="question-price-note">{prices.any.minimum!==null?`현재 연결된 구매 조합은 ${won(prices.any.minimum)}부터 · ${exactProducts.map(p=>p.checkedAt).sort().at(-1)?.slice(0,10)} 가격 확인`:'판매처 가격을 다시 확인해야 합니다. 예산 제한 없이 스타일 참고는 계속할 수 있어요.'}</p></>}

      </>}
      <p className="question-confirmation" role="status">{busy?(scene==='taste'?'취향을 골랐어요.':scene==='wearingSeason'?`${wearingSeasonLabels[value.wearingSeason??'spring']}에 입을 룩을 골랐어요.`:scene==='occasion'?`${value.occasion}, 선택했어요.`:`${budgets[value.budget]}, 선택했어요.`):''}</p>
      {budgetMessage&&scene==='budget'&&<p className="inline-error" role="status">{budgetMessage}</p>}
      {error&&<p className="inline-error" role="alert">{error} 조건을 바꿔 다시 선택해 주세요.</p>}
    </div>
    <footer className="question-footer"><button type="button" onClick={()=>{clear();if(scene==='taste')onBack();else setScene(scenes[index-1])}}>← {scene==='taste'?'컬러로 돌아가기':'이전 질문'}</button><details><summary>선택한 내용</summary><SelectionSummary label="지금 고른 조건" conditions={{...value,season:value.colorProfile?.season??'summer'}} onEdit={field=>{if(field==='color'){clear();onBack()}else open(field==='taste'?'taste':field==='wearingSeason'?'wearingSeason':field==='occasion'?'occasion':'budget')}}/></details></footer>
  </section>
}
