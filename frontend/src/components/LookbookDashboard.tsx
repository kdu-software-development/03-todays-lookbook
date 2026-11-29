import {tones} from '../data/tones'
import type {StyleReport} from '../types/lookbook'
import type {ColorProfile} from '../types/studio'
import {seasons} from '../data/mock'
import {itemById} from '../data/curation'
export function LookbookDashboard({reports,profile,username,ready,onStart}:{reports:StyleReport[];profile:ColorProfile|null;username?:string|null;ready:boolean;onStart:()=>void;onOpen:(report:StyleReport)=>void;onAccount:()=>void}){
 const items=new Set(reports.flatMap(r=>r.draft?.itemIds??r.outfits[r.selectedOutfit??0]?.itemIds??[]).filter(id=>!!itemById(id)))
 const ownProfile=ready&&profile?.season&&(profile.source==='USER'||(profile.source==='REAL'&&profile.analysisId))?profile:null
 const palette=ownProfile?.colors??[]
 const colorLabel=ownProfile?.tone?tones[ownProfile.tone]?.label:ownProfile?.season?seasons[ownProfile.season].label:null
 return <div className="wardrobe-dashboard">
  <header className="wardrobe-welcome"><div><p className="wardrobe-eyebrow">MY STYLE SPACE</p><h1>{username?`${username}님의 룩북`:'나의 룩북'}</h1><p>좋아하는 착장을 모으고, 오늘의 스타일을 이어가세요.</p></div><button className="primary-button" onClick={onStart}>새로운 스타일 찾기 <span aria-hidden="true">↗</span></button></header>
  <div className="wardrobe-overview"><section className="wardrobe-palette"><p className="wardrobe-eyebrow">MY COLOR</p><h2>{!ready?'컬러를 불러오는 중…':colorLabel??'아직 등록한 컬러가 없어요'}</h2><p>{ownProfile?ownProfile.source==='REAL'?'사진 분석으로 살펴본 컬러예요. 조명에 따라 달라질 수 있어요.':'직접 선택해 둔 컬러예요.':'스타일 찾기에서 내 컬러를 확인하면 여기에 모입니다.'}</p>{palette.length>0?<div className="wardrobe-swatches">{palette.slice(0,6).map(c=><i key={c.hex+c.name} title={c.name} style={{background:c.hex}}/>)}</div>:<button className="wardrobe-text-button" onClick={onStart}>컬러부터 시작하기 ↗</button>}</section><a className="wardrobe-metric" href="#saved-collection" onClick={e=>{e.preventDefault();document.getElementById('saved-collection')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}}><span>저장한 착장</span><strong>{ready?reports.length:'—'}</strong><small>내가 고른 룩 살펴보기 →</small></a><section className="wardrobe-metric"><span>모아 둔 의류</span><strong>{ready?items.size:'—'}</strong><small>저장한 착장 속 의류 · 중복 제외</small></section></div>
  {!reports.length&&<section className="wardrobe-first-look"><span aria-hidden="true">＋</span><h3>{ready?'아직 저장한 착장이 없어요.':'룩북을 불러오고 있어요.'}</h3><p>스타일 찾기에서 마음에 드는 코디를 찜하면 여기에 모입니다.</p><button onClick={onStart}>첫 번째 룩 찾아보기 →</button></section>}

 </div>
}
