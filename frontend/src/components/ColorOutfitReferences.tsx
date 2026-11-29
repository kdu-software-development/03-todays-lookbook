import {koreanColorReferences} from '../data/koreanOutfitReferences'
import type {ToneId} from '../data/tones'
import type {Season} from '../types/lookbook'
export function ColorOutfitReferences({season,tone,reference,excludeImage}:{season:Season;tone?:ToneId;reference?:'man'|'woman'|'unisex';excludeImage?:string}){
 const examples=koreanColorReferences(tone,season,reference,excludeImage)
 return <section className="color-real-references" aria-label="실제 착장 색 조합 참고"><header><h2>이 팔레트, 옷으로 보면.</h2><p>상의·하의가 함께 보이는 실제 화보 참고예요. 업로드한 사진의 인물이나 합성 결과가 아닙니다.</p></header><div className="color-real-rail">{examples.map(item=><figure key={item.image}><img src={item.image} alt={item.title+' · 별도 착장 화보 참고'} style={{objectPosition:item.position}}/><figcaption><strong>{item.title}</strong><div className="color-look-pieces" aria-label="사진 속 의류와 색">{item.pieces.map(piece=><span key={piece.name}><i aria-hidden="true" style={{background:piece.hex}}/>{piece.name}</span>)}</div><span>{item.note}</span><p>{item.usage}</p><a href={item.source} target="_blank" rel="noreferrer">{item.person} 원문 ↗</a></figcaption></figure>)}</div>{!examples.length&&<p>현재 사진과 중복되지 않는 착장 참고를 준비하고 있어요. 취향 단계에서 다른 룩을 비교할 수 있습니다.</p>}</section>
}
