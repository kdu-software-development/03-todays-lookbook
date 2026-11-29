import { useId } from 'react'
import type { WardrobeItem } from '../data/curation'
import { garmentFrames } from '../data/garmentFrames'
import { itemReference } from '../data/itemReferences'
export function GarmentPhoto({item}:{item:WardrobeItem}){
 const key=useId(),hex=item.color.hex,frame=garmentFrames[item.shape]??{width:600,height:600};const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
 const reference=itemReference(item.id)
 if(reference){const [x,y,w,h]=reference.crop;return <span className="item-photo-reference"><svg viewBox={`${x} ${y} ${w} ${h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={reference.label}><defs><clipPath id={key}><rect x={x} y={y} width={w} height={h}/></clipPath></defs><image href={reference.image} width={reference.sourceWidth} height={reference.sourceHeight} clipPath={`url(#${key})`}/></svg><small>착장 사진 부분</small></span>}
 const matrix=rgb.map(v=>`${.2126*v} ${.7152*v} ${.0722*v} 0 ${v*.15}`).join(' ')+' 0 0 0 1 0'
 return <svg viewBox={`0 0 ${frame.width} ${frame.height}`} role="img" aria-label={`${item.name} 색·형태 데모. 실제 상품 사진 아님`}><defs><filter id={key} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={matrix}/></filter></defs><image href={`/images/interactive-v1/garment-${item.shape}.png`} width={frame.width} height={frame.height} preserveAspectRatio="xMidYMid meet" filter={`url(#${key})`}/></svg>
}
