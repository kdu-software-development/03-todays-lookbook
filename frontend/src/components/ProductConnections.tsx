import {exactOffers} from '../data/exactShopping'
import type { Outfit } from '../types/lookbook'
import { outfitCatalog } from '../data/outfitCatalog'
import { wardrobe } from '../data/curation'
import { itemReference } from '../data/itemReferences'
import {ItemPurchaseLinks} from './ShoppingPanel'
import { productSearchUrl,searchProviders } from '../services/shopping'
import { ProductPhoto } from './ProductPhoto'
export function ProductConnections({outfit,onEdit}:{outfit:Outfit;onEdit:(piece:{label:string;value:string;itemId?:string})=>void}){
 return <div className="connected-pieces">{outfit.pieces.map((piece,index)=>{
  const item=wardrobe.find(i=>outfit.itemIds?.includes(i.id)&&i.name===piece.value&&i.slot===piece.label)??outfitCatalog.find(o=>o.id===outfit.candidateId)?.items.find(i=>i.name===piece.value&&i.slot===piece.label)
  const reference=item&&itemReference(item.id)
  return <article className="connected-piece" key={item?.id??`${piece.label}-${index}`}>
   <div className="connected-piece-photo">{item?<ProductPhoto key={item.id} item={item}/>:<span>이전 버전 구성 · 사진 미확인</span>}</div>
   <div className="connected-piece-content"><span className="relationship-label">{item&&exactOffers(item.id).length?'공식 원본 · 동일 품번 확인':'착장 참고 · 동일 상품 확인 중'}</span><small>{piece.label} · {reference?'원본 착장 속 구성':'편집용 제안'}</small><h3>{piece.value}</h3>{reference&&<a href={reference.source} target="_blank" rel="noreferrer">원본 착장 사진 ↗</a>}
    {item&&<ItemPurchaseLinks itemId={item.id}/>}
    {item&&exactOffers(item.id).length>0&&<details className="additional-product-search"><summary>동일 품번으로 다른 판매처 검색</summary><div>{searchProviders.map(provider=><a key={provider.name} href={productSearchUrl(provider,exactOffers(item!.id)[0].brand+' '+exactOffers(item!.id)[0].name)} target="_blank" rel="noreferrer">{provider.name} 검색 ↗</a>)}</div></details>}
    <button className="piece-tryon" onClick={()=>onEdit({...piece,itemId:item?.id})}>{item&&exactOffers(item.id).length?'이 상품 선택하고 편집 →':'이 옷 구성으로 편집 →'}</button>
   </div></article>
 })}</div>
}
