import { toneFor } from '../data/tones'
import { useEffect, useRef } from 'react'
import type { ReportConditions } from '../types/lookbook'
import { budgets, seasons } from '../data/mock'
import { colorSourceLabel } from '../services/stylePresentation'
export default function RecommendationStage({conditions,onCancel}:{conditions:ReportConditions;onCancel:()=>void}) {
  const root=useRef<HTMLDivElement>(null)
  useEffect(()=>{root.current?.scrollIntoView({block:'start',behavior:'instant'})},[])
  return <div ref={root} className="report-workspace recommendation-stage" data-stage="preparing-lookbook">
    <header className="report-heading"><div><p className="eyebrow">THE PERSONAL EDIT</p><h1 role="status" aria-label="오늘의 룩북을 준비하고 있어요."><span className="motion-title-wide">오늘의 룩북을 준비하고 있어요.</span><span className="motion-title-compact">룩북을 준비해요.</span></h1><p>선택한 조건으로 예시 착장을 준비합니다.</p></div><button className="report-save" onClick={onCancel}>준비 중단</button></header>
    <div className="report-conditions"><span>{toneFor(conditions.colorProfile?.tone)?.label??seasons[conditions.season].label}<small className="color-origin">{colorSourceLabel(conditions.colorProfile?.source)}</small></span><span>{conditions.style}</span><span>{conditions.occasion}</span><span>{budgets[conditions.budget]}</span></div>
    <div className="report-demo"><span className="tiny-tag">예시 룩북 · DEMO</span>추천은 준비된 착장 예시입니다.</div>
    <section className="report-outfits" aria-label="추천 착장 준비" aria-busy="true"><div className="outfit-switch draft-choice" aria-hidden="true"><span/><span/><span/></div><div className="outfit-rail draft-outfits">{[0,1,2].map(i=><article className="report-look" key={i} aria-label={`착장 ${i+1} 자리 표시`}><div className="look-image-button draft-photo"><span className="draft-page-edge"/><span className="draft-photo-caption">LOOKBOOK / 0{i+1}</span></div><div className="draft-lines" aria-hidden="true"><span/><span/></div></article>)}</div></section>
  </div>
}
