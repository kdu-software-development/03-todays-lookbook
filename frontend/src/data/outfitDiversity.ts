import type {Candidate} from './outfitCatalog.ts'

/** A product detail page can contain several photographs of the same outfit. */
export function outfitIdentity(o:Candidate){
 const product=o.source.match(/[?&](?:pno|goodsNo|product_no)=([^&]+)/)?.[1]
 return product?`${new URL(o.source).hostname}:${product}`:o.image.split('#')[0]
}
export function outfitFamily(o:Candidate){
 const name=o.items.filter(i=>i.slot==='상의'||i.slot==='아우터').map(i=>i.name).join(' ')
 return ['후디','패딩','카디건','재킷','코트','셔츠','니트','티'].find(word=>name.includes(word))??o.items[0]?.shape??o.title
}
/** Interleave silhouettes within the existing color ranking, without dropping references. */
export function variedTasteOrder(looks:Candidate[]){
 const remaining=[...looks],result:Candidate[]=[]
 while(remaining.length){
  const recent=result.slice(-2)
  let index=remaining.findIndex(o=>recent.every(p=>outfitFamily(p)!==outfitFamily(o)&&outfitIdentity(p)!==outfitIdentity(o)&&p.source!==o.source))
  if(index<0)index=remaining.findIndex(o=>!recent.some(p=>outfitIdentity(p)===outfitIdentity(o)))
  result.push(remaining.splice(Math.max(0,index),1)[0])
 }
 return result
}
