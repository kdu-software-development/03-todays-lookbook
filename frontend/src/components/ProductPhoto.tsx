import {useState} from 'react'
import {exactOffers,productPhoto} from '../data/exactShopping'
import type {WardrobeItem} from '../data/curation'
import {GarmentPhoto} from './GarmentPhoto'

export function ProductPhoto({item}:{item:WardrobeItem}){
 const photo=productPhoto(item.id)
 const [failed,setFailed]=useState<string>()
 if(photo&&failed!==photo.image)return <span className="merchant-product-photo"><img src={photo.image} alt={`${item.name} · 공식 상품 사진${photo.colorMatched?' · '+photo.color:''}`} loading="lazy" onError={()=>setFailed(photo.image)}/><small>{photo.colorMatched?'동일 상품 · 선택 색상':'동일 상품 · 대표 색상'}</small></span>
 if(exactOffers(item.id).length)return <span className="merchant-photo-missing">상품 사진 준비 중</span>
 return <GarmentPhoto item={item}/>
}
