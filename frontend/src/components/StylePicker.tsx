import { toneFor,toneIds } from '../data/tones'
import type { ToneId } from '../data/tones'
import { toneOutfitFor } from '../data/toneReferences'
import { tasteReferences } from '../data/styleReferences'
import { useState,useRef,useEffect } from 'react'
import { styleNotes, styleRow, exactStyle } from '../data/curation'
import type { Season } from '../types/lookbook'
import { EditorialImage } from './EditorialImage'
const primary=['미니멀','캐주얼','클래식'],extra=['스트리트','로맨틱','스포티']
export function StylePicker({season,tone,value,onChange,reference='unisex'}:{tone?:ToneId;reference?:'man'|'woman'|'unisex';season:Season;value:string;onChange:(s:string)=>void}){
 const [more,setMore]=useState(extra.includes(value))
 const rail=useRef<HTMLDivElement>(null)
 useEffect(()=>{const element=rail.current;if(!element)return;const reveal=()=>{const selected=element.querySelector<HTMLButtonElement>('[aria-pressed=true]');if(selected&&element.scrollWidth>element.clientWidth)element.scrollTo({left:selected.getBoundingClientRect().left-element.getBoundingClientRect().left+element.scrollLeft,behavior:'instant'})};reveal();const observer=new ResizeObserver(reveal);observer.observe(element);return()=>observer.disconnect()},[value,reference,more])
 return <fieldset className="visual-style-picker"><legend>마음에 드는 조합 하나를 골라주세요.</legend><div ref={rail}>{[...primary,...(more?extra:[])].map((style,i)=>{const t=toneFor(tone);const siblings=toneIds.filter(id=>toneFor(id)?.season===season);const model=t?toneOutfitFor(siblings[(siblings.indexOf(t.id)+i)%4],reference,i):undefined;const referencePhoto=model?{image:model.image,title:model.caption,note:model.caption}:tasteReferences(reference).find(x=>x.style===style)??tasteReferences(reference)[styleRow(style)];return <button type="button" aria-pressed={value===style} onClick={()=>onChange(style)} key={style}><EditorialImage src={referencePhoto.image} alt={`${referencePhoto.title} · 실제 착장 스타일 참고`}/><strong>{tone?style:referencePhoto?.title??({'미니멀':'니트 + 일자 팬츠','캐주얼':'티셔츠 + 여유 있는 팬츠','클래식':'셔츠 + 슬랙스'} as Record<string,string>)[style]??style}</strong><span>{referencePhoto?.note??styleNotes[style]}</span>{!exactStyle(style)&&<small>공통 실루엣 참고</small>}</button>})}</div><button type="button" className="more-styles" onClick={()=>setMore(!more)}>{more?'기본 스타일만':'다른 스타일 보기'}</button><button type="button" className="more-styles" aria-pressed={value==='아직 모르겠어요'} onClick={()=>onChange('아직 모르겠어요')}>아직 모르겠어요</button>{reference==='woman'&&value==='미니멀'&&<p>스커트는 취향 참고입니다. 현재 추천에서는 팬츠 조합을 대안으로 제안해요.</p>}<p>실제 사진은 스타일 참고입니다. 맞춤 컬러·동일 상품·피팅 결과가 아닙니다.{value==='아직 모르겠어요'?' · 취향 우선순위 없이 상황에 맞춰 제안합니다.':''}</p></fieldset>
}
