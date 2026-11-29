import {curatedBeauty} from '../data/beautyCatalog'
import {won} from '../data/shopping'
import {exactSummary} from '../data/exactShopping'
import {ShoppingPanel} from './ShoppingPanel'
import {referencePerson} from '../data/itemReferences'
import {checkedBeautyPrices} from '../data/beautyProductCards'
import {useState} from 'react'
import type {TryOnContext} from '../types/studio'
import type {LookDraft} from '../data/curation'
import {initialDraft,draftKey,itemById} from '../data/curation'
import {markUserChanges} from '../data/draftState'
import {OutfitVisual} from './CurationVisual'
import {BeautyChoices} from './BeautyChoices'

export default function CombinationStudio({context,onBack,onDraftChange,onSaveDraft,isDraftSaved,saveMessage,saveError}:{context:TryOnContext;onBack:()=>void;onDraftChange:(draft:LookDraft)=>void;onSaveDraft:(draft:LookDraft)=>boolean|Promise<boolean>;isDraftSaved:(draft:LookDraft)=>boolean;saveMessage:string;saveError:string}){
 const [draft,setDraft]=useState(()=>context.draft??initialDraft(context.report,context.outfitIndex))
 const [history,setHistory]=useState<LookDraft[]>([])
 const [saving,setSaving]=useState(false)
 const [category,setCategory]=useState<number|null>(context.kind==='hair'?0:context.kind==='makeup'?1:context.kind==='glasses'?2:null)
 const outfit=context.report.outfits[context.outfitIndex]
 const pricedSelections=[draft.hairProduct,draft.base,draft.brow,draft.hairColor,draft.lip,draft.blush,draft.eye,draft.accessory].flatMap(id=>{const product=curatedBeauty.find(p=>p.id===id);return product?[{krw:product.amount}]:[]}).concat([draft.glasses,draft.accessory].flatMap(id=>id?.startsWith('retail-')&&checkedBeautyPrices[id.slice(7)]?[checkedBeautyPrices[id.slice(7)]]:[]))
 const clothingPrice=exactSummary(draft.itemIds,context.report.budget)
 const knownSubtotal=pricedSelections.reduce((sum,p)=>sum+p.krw,0)
 function change(next:LookDraft){if(draftKey(next)===draftKey(draft))return;setHistory(h=>[...h.slice(-29),structuredClone(draft)]);const updated=markUserChanges(draft,next);setDraft(updated);onDraftChange(updated)}
 async function save(){if(saving)return;setSaving(true);try{await onSaveDraft(draft)}finally{setSaving(false)}}
 return <div className="tryon-studio combination-studio"><header className="studio-page-heading"><button className="studio-back" onClick={onBack}>← 착장으로 돌아가기</button><p className="eyebrow">YOUR OUTFIT EDIT</p><h1>이 룩, 나의 룩북으로.</h1><p>착장 구성을 확인하고, 함께 참고할 뷰티·소품을 골라 저장하세요.</p></header><div className="tryon-workbench"><div><figure className="combination-reference"><OutfitVisual outfit={{...outfit,previewKind:'reference'}} alt={`${outfit.title} 원본 착장 참고`}/><figcaption>선택한 착장 원본 · 사진 속 상품의 구매 가능 여부는 별도 확인이 필요합니다.</figcaption></figure></div><div aria-busy={saving}><section className="outfit-finish"><h2>{outfit.title}</h2><p>사진 속 착장 구성</p><ul className="outfit-piece-list">{draft.itemIds.map(id=>{const item=itemById(id);return <li key={id}><span>{item.slot}</span><strong>{item.name}</strong></li>})}</ul><section className="outfit-price-summary" aria-label="확인된 상품 가격"><strong>{pricedSelections.length?`선택 상품 ${pricedSelections.length}개 표시가 합계 · ${knownSubtotal.toLocaleString('ko-KR')}원 (옵션별 변동)`:'가격 정보'}</strong><p>{clothingPrice.total!==null?`동일 품번 의류 합계 ${won(clothingPrice.total)} · 배송비·뷰티·소품 별도`:clothingPrice.covered?`확인된 의류 ${won(clothingPrice.subtotal)} + 가격 미확인 항목`:'연결된 판매 상품이 없어 의류 합계를 계산할 수 없어요.'}</p></section><ShoppingPanel itemIds={draft.itemIds} budget={context.report.budget} source={outfit.referenceSource}/><div className="wardrobe-tabs" role="group" aria-label="룩에 더할 스타일">{['헤어','메이크업','안경','액세서리'].map((label,i)=><button key={label} aria-pressed={category===i} onClick={()=>setCategory(category===i?null:i)}>{label}</button>)}</div>{category!==null&&<BeautyChoices profile={context.report.colorProfile} conditions={context.report.recommendationConditions} candidateId={outfit.candidateId} category={category} season={draft.season} person={referencePerson(outfit.candidateId)??(context.report.reference==='man'?'man':'woman')} tone={context.report.colorProfile?.tone} untyped={!!context.report.recommendationConditions?.skipColor} choices={draft} onChoose={next=>change({...draft,...next})}/>}{isDraftSaved(draft)&&<section className="save-next-step" aria-label="저장 후 다음 단계"><div><strong>룩북에 담았어요.</strong><p>착장 사진과 선택한 뷰티·소품을 함께 확인할 수 있어요.</p></div><a className="primary-button" href="#/lookbook">나의 룩북 보기 →</a><button className="text-button" onClick={onBack}>다른 착장 고르기</button></section>}<div className="wardrobe-actions"><button disabled={!history.length} onClick={()=>{const previous=history.at(-1);if(previous){setHistory(h=>h.slice(0,-1));setDraft(previous);onDraftChange(previous)}}}>되돌리기</button><button className="primary-button" disabled={saving||isDraftSaved(draft)} onClick={()=>void save()}>{saving?'저장 중':isDraftSaved(draft)?'룩북에 저장됨':'이 룩 저장하기'}</button></div></section>{saveError&&<p role="alert">{saveError}</p>}{saveMessage&&!saveError&&<p role="status">{saveMessage}</p>}</div></div></div>
}
