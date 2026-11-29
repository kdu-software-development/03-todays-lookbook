import {LookPriceBadge} from './ShoppingPanel'
import {variedTasteOrder} from '../data/outfitDiversity'
import {outfitColorMatch} from '../data/colorMatching'
import {useState} from 'react'
import {tasteEditorialCatalog,tasteEditorialMood} from '../data/tasteEditorial'
import {outfitCatalog} from '../data/outfitCatalog'
import {attributeLabels,evidenceFor,observations} from '../data/preferenceEvidence'
import type {Attribute} from '../data/preferenceEvidence'
import type {ReportConditions} from '../types/lookbook'

type Preferences=Omit<ReportConditions,'season'>
export function withOutfitScope(value:Preferences,reference:NonNullable<Preferences['reference']>):Preferences{
 const evidence=evidenceFor(value)
 const inScope=(id:string)=>reference==='unisex'||outfitCatalog.find(outfit=>outfit.id===id)?.gender===reference
 const likedOutfits=evidence.selectedExampleIds.filter(inScope)
 return {...value,reference,likedOutfits,dislikedOutfits:(value.dislikedOutfits??[]).filter(inScope),preferenceEvidence:{...evidence,selectedExampleIds:likedOutfits,confirmed:evidence.confirmed.filter(item=>likedOutfits.includes(item.exampleId))}}
}
export function OutfitScopeChoice({value,onSelect}:{value:Preferences['reference'];onSelect:(reference:NonNullable<Preferences['reference']>)=>void}){
 return <div className="taste-reference-choice" role="group" aria-label="추천받을 의류 범위"><span>추천받을 의류 범위</span>{([['man','남성 스타일'],['woman','여성 스타일'],['unisex','모두 보기']] as const).map(([reference,label])=><button type="button" key={reference} aria-pressed={(value??'unisex')===reference} onClick={()=>onSelect(reference)}>{label}</button>)}</div>
}

export function CatalogPreferences({value,onChange,hideBudget=false}:{value:Preferences;onChange:(v:Preferences)=>void;hideBudget?:boolean}){
 const [page,setPage]=useState(0)
 const inScope=(gender:string)=>!value.reference||value.reference==='unisex'||gender===value.reference
 const rawEvidence=evidenceFor(value)
 const evidence={...rawEvidence,selectedExampleIds:rawEvidence.selectedExampleIds.filter(id=>inScope(outfitCatalog.find(o=>o.id===id)?.gender??''))}
 const hasColor=!!value.colorProfile&&!value.skipColor
 const visibleLooks=variedTasteOrder(tasteEditorialCatalog.filter(o=>inScope(o.gender)).map(o=>({o,score:hasColor?outfitColorMatch(o,{...value,season:value.colorProfile?.season??'summer'}).score:0})).sort((a,b)=>b.score-a.score).map(x=>x.o))
 const pageSize=3
 const pageCount=Math.max(1,Math.ceil(visibleLooks.length/pageSize))
 const currentPage=Math.min(page,pageCount-1)
 const pageLooks=visibleLooks.slice(currentPage*pageSize,(currentPage+1)*pageSize)
 const picked=outfitCatalog.filter(o=>evidence.selectedExampleIds.includes(o.id)&&inScope(o.gender))
 function choose(id:string){
  const previous=(value.likedOutfits??[]).filter(id=>inScope(outfitCatalog.find(o=>o.id===id)?.gender??''))
  const likedOutfits=previous.includes(id)?previous.filter(x=>x!==id):[...previous,id]
  if(likedOutfits.length>3&&likedOutfits.length>previous.length)return
  onChange({...value,catalogVersion:1,likedOutfits,dislikedOutfits:(value.dislikedOutfits??[]).filter(x=>x!==id),preferenceEvidence:{version:1,selectedExampleIds:likedOutfits,confirmed:evidence.confirmed.filter(c=>likedOutfits.includes(c.exampleId))}})
 }
 function confirm(exampleId:string,attribute:Attribute){const exists=evidence.confirmed.some(c=>c.exampleId===exampleId&&c.attribute===attribute);onChange({...value,preferenceEvidence:{...evidence,confirmed:exists?evidence.confirmed.filter(c=>!(c.exampleId===exampleId&&c.attribute===attribute)):[...evidence.confirmed,{exampleId,attribute}]}})}
 return <fieldset className="catalog-preferences taste-look-picker"><legend>어떤 조합을 입고 싶나요?</legend><OutfitScopeChoice value={value.reference} onSelect={reference=>{setPage(0);onChange(withOutfitScope(value,reference))}}/><p className="taste-purpose">{hasColor?'내 컬러와 의류 색이 가까운 룩부터 보여드려요. 마음에 드는 분위기를 골라주세요.':'다양한 착장을 옆으로 넘겨보고, 입고 싶은 분위기를 골라주세요.'}</p><div className="taste-selection-status" role="status"><span>입고 싶은 분위기를 골라주세요 · 최대 3개</span><strong>{evidence.selectedExampleIds.length} / 3</strong></div><div className="taste-carousel-controls" aria-label="착장 탐색"><button type="button" aria-label="이전 착장 보기" disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>← 이전</button><span role="status">{visibleLooks.length}개 룩 · {currentPage+1} / {pageCount}</span><button type="button" aria-label="다음 착장 보기" disabled={currentPage===pageCount-1} onClick={()=>setPage(currentPage+1)}>다음 →</button></div><div className="taste-look-grid" key={`${value.reference}-${currentPage}`}>{pageLooks.map(o=>{const selected=evidence.selectedExampleIds.includes(o.id);return <article key={o.id} className={`taste-look-card ${selected?'is-picked':''}`}><button type="button" className="taste-look-photo" aria-label={`${o.title} 선택`} aria-pressed={selected} disabled={!selected&&evidence.selectedExampleIds.length>=3} onClick={()=>choose(o.id)}><img src={o.image} alt={o.title} loading="lazy" width="1000" height="1500"/><span className="taste-look-check" aria-hidden="true">{selected?'✓':'+'}</span><span className="taste-look-photo-caption">{selected?'내 취향에 담았어요':'이런 느낌, 좋아요'}</span></button><div className="taste-look-caption"><strong>{tasteEditorialMood(o.id)}</strong><p>{o.title}</p><div>{o.styles.map(style=><span key={style}>{style}</span>)}</div></div>{selected&&<details className="preference-why"><summary>어떤 점이 좋았나요? <small>선택 사항</small></summary><p>{Object.values(observations[o.id]).map(a=>a.label).join(' · ')}</p><div role="group" aria-label={`${o.title} 선호 이유`}>{(['fit','color','mood'] as Attribute[]).map(attribute=><button type="button" key={attribute} aria-pressed={evidence.confirmed.some(c=>c.exampleId===o.id&&c.attribute===attribute)} onClick={()=>confirm(o.id,attribute)}>{attributeLabels[attribute]}</button>)}</div><small>선호하는 이유를 단정하지 않아요. 직접 고른 부분만 추천에 반영합니다.</small></details>}{!hideBudget&&<LookPriceBadge itemIds={o.items.map(item=>item.id)} budget={value.budget}/>}<a className="taste-look-source" href={o.source} target="_blank" rel="noreferrer">착장 출처 ↗</a></article>})}</div>{picked.length>0&&<section className="taste-picked-tray" aria-label="마음에 든 룩"><strong>마음에 든 룩</strong><button type="button" onClick={()=>onChange({...value,likedOutfits:[],dislikedOutfits:[],preferenceEvidence:{version:1,selectedExampleIds:[],confirmed:[]}})}>다시 고르기</button><div>{picked.map(o=><button key={o.id} type="button" aria-label={`${o.title} 선택 해제`} onClick={()=>choose(o.id)}><img src={o.image} alt=""/><span>{tasteEditorialMood(o.id)??o.title}</span><i aria-hidden="true">×</i></button>)}</div><small>사진을 골랐다는 사실을 반영해요. 핏·색 선호는 직접 확인한 경우에만 확정합니다.</small></section>}<div className="preference-tools"><button type="button" onClick={()=>onChange({...value,style:'아직 모르겠어요',likedOutfits:[],dislikedOutfits:[],preferenceEvidence:{version:1,selectedExampleIds:[],confirmed:[]}})}>아직 모르겠어요</button></div><details className="preference-exclusions"><summary>입고 싶지 않은 옷 설정</summary><label><input type="checkbox" checked={value.excludeSkirt??false} onChange={e=>onChange({...value,catalogVersion:1,excludeSkirt:e.target.checked})}/>스커트 제외</label>{(value.dislikedOutfits??[]).map(id=><button type="button" key={id} onClick={()=>onChange({...value,dislikedOutfits:value.dislikedOutfits?.filter(x=>x!==id)})}>{outfitCatalog.find(o=>o.id===id)?.title} 제외 해제</button>)}</details>{!hideBudget&&<><label><input type="checkbox" checked={value.strictBudget??true} onChange={e=>onChange({...value,strictBudget:e.target.checked})}/>확인된 가격으로 예산을 지키는 착장만</label><small>대체 의류 상품값 합계 기준 · 배송비·뷰티·소품 별도. 미확인 항목이 있는 착장은 제외합니다.</small></>}</fieldset>
}
