import {ShoppingPanel} from './ShoppingPanel'
import {useEffect,useState} from 'react'
import {personalRequest} from '../services/personalStyle'
import type {PersonalStyleResult} from '../services/personalStyle'
import {savedLookOutfit} from '../data/savedLookPresentation'
import type {StyleReport} from '../types/lookbook'
import {OutfitVisual} from './CurationVisual'
import {SavedItems} from './SavedItems'
export function SavedLookView({report,onEdit}:{report:StyleReport;onEdit:()=>void}){
 const [advice,setAdvice]=useState<PersonalStyleResult|null>(null)
 useEffect(()=>{const abort=new AbortController();if(report.draft?.personalStyleId)void personalRequest<PersonalStyleResult>('personal-style/'+encodeURIComponent(report.draft.personalStyleId),undefined,abort.signal).then(setAdvice).catch(()=>{});return()=>abort.abort()},[report.draft?.personalStyleId])
 const outfit=savedLookOutfit(report)
 return <article className="studio-lookbook"><header className="studio-page-heading"><a className="studio-back" href="#/lookbook">← 나의 룩북</a><p className="eyebrow">MY SAVED LOOK</p><h1>{outfit.title}</h1><p>{report.style} · {report.occasion} · 저장 당시 조건</p></header><div className="tryon-workbench"><figure className="combination-reference"><OutfitVisual outfit={outfit} alt={`${outfit.title} 저장한 착장 원본`}/><figcaption>저장한 원본 착장 · 아래 선택 정보와 함께 보관됩니다.</figcaption></figure><section><h2>이 룩에 담은 아이템</h2><p>저장한 의류 구성과 함께 고른 뷰티·소품입니다.</p><SavedItems report={report}/><ShoppingPanel itemIds={report.draft?.itemIds??outfit.itemIds??[]} budget={report.budget} source={outfit.referenceSource}/>{advice&&<details className="saved-personal-advice"><summary>함께 저장한 추천 이유 보기 ＋</summary>{advice.analysis.suggestions.filter(s=>report.draft?.[s.slot]===s.optionId).map(s=><div key={s.slot+s.optionId}><h4>{s.title}</h4><p>{s.reason}</p><p>{s.application}</p></div>)}<small>{advice.analysis.limitations}</small></details>}<button className="primary-button" onClick={onEdit}>이 조합 편집하기 →</button><p>원본 사진과 편집한 아이템 조합은 별도로 보관합니다.</p></section></div></article>
}
