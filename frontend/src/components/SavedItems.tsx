import type {StyleReport} from '../types/lookbook'
import {itemById,hairProductOptions,baseOptions,browOptions,hairOptions,lipOptions,blushOptions,eyeOptions,glassesOptions,accessoryOptions} from '../data/curation'
import {beautyVisualReferences} from '../data/beautyVisualReferences'
import {itemReference} from '../data/itemReferences'
import {GarmentPhoto} from './GarmentPhoto'
export function SavedItems({report,compact=false}:{report:StyleReport;compact?:boolean}){
 const outfit=report.outfits[report.selectedOutfit??0]
 const items=(report.draft?.itemIds??outfit.itemIds??[]).map(itemById).filter(Boolean)
 const collections=[['hairProduct','헤어 제품',hairProductOptions],['base','베이스',baseOptions],['brow','브로우',browOptions],['hairColor','헤어',hairOptions],['lip','립',lipOptions],['blush','치크',blushOptions],['eye','아이',eyeOptions],['glasses','안경',glassesOptions],['accessory','소품',accessoryOptions]] as const
 const beauty=collections.flatMap(([slot,label,options])=>{const option=options.find(o=>o.id===report.draft?.[slot]);return option?[{slot,label,option,reference:beautyVisualReferences[option.id]}]:[]})
 return <div className={'saved-items'+(compact?' is-compact':'')}>
  <div className="saved-garment-grid" aria-label="저장한 옷 구성">{items.map(item=><figure key={item.id}><div>{(()=>{const ref=itemReference(item.id);return ref&&ref.crop[2]===ref.sourceWidth&&ref.crop[3]===ref.sourceHeight?<div className="saved-uncropped-item"><i style={{background:item.color.hex}}/><span>원본 착장에서 확인</span></div>:<GarmentPhoto item={item}/>})()}</div><figcaption><small>{item.slot}</small><strong>{item.name}</strong></figcaption></figure>)}</div>
  {!items.length&&<div className="saved-piece-labels">{outfit.pieces.map(p=><span key={p.label}>{p.label} · {p.value}</span>)}</div>}
  {compact&&(beauty.length>0||report.draft?.hairStyle)&&<div className="saved-beauty-chips" aria-label="함께 저장한 뷰티와 소품">{beauty.map(({slot,label,option})=><span key={slot}>{label} · {option.name}</span>)}{report.draft?.hairStyle&&<span>헤어스타일 · {report.draft.hairStyle==='straight'?'내추럴 라인':'가벼운 레이어'}</span>}</div>}
  {!compact&&<>{report.draft?.hairStyle&&<p>헤어스타일 · {report.draft.hairStyle==='straight'?'내추럴 라인':'가벼운 레이어'}</p>}{items.length>0&&<p className="saved-item-note">의류 이미지는 원본 착장의 부분 보기 또는 색·형태 참고입니다.</p>}{beauty.length>0&&<section className="saved-beauty-section"><h3>함께 고른 디테일 <span>{beauty.length}</span></h3><div className="saved-beauty-grid">{beauty.map(({slot,label,option,reference})=><figure key={slot}><div>{reference||option.id.startsWith('shop-')||slot==='glasses'||slot==='accessory'?<img src={reference?.image??option.image} alt={option.name+' 참고 사진'} loading="lazy"/>:<i style={{background:'color' in option?option.color.hex:option.hex}}/>}</div><figcaption><small>{label}</small><strong>{option.name}</strong>{reference?.kind==='family'&&<small>브랜드 색감 참고</small>}</figcaption></figure>)}</div></section>}</>}
 </div>
}
