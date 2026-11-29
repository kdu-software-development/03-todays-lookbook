import catalog from '../../../backend/app/data/exact-shopping.json' with {type:'json'}
export const exactProducts=catalog.products
export async function loadClothingPrices(){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),5000)
 try{
  const response=await fetch('/api/clothing/catalog',{signal:controller.signal,cache:'no-store'})
  if(!response.ok)return
  const data=await response.json() as typeof catalog
  if(!Array.isArray(data.products)||!data.products.every(p=>typeof p.id==='string'&&Array.isArray(p.itemIds)&&Number.isFinite(p.amount)&&p.amount>0&&typeof p.checkedAt==='string'&&typeof p.validUntil==='string'))return
  exactProducts.splice(0,exactProducts.length,...data.products)
 }catch{/* The bundled dated snapshot remains available if the server is offline. */}
 finally{clearTimeout(timer)}
}
export function exactOffers(id:string){return exactProducts.filter(p=>p.itemIds.includes(id))}
type ProductImage={image:string;sourceUrl:string;productUrl:string;sku:string;color:string;colorMatched:boolean;kind:string}
export function productPhoto(itemId:string):ProductImage|undefined{
 for(const offer of exactOffers(itemId)){
  const image=(offer as typeof offer & {itemImages?:Record<string,ProductImage>}).itemImages?.[itemId]
  if(image?.sku===offer.sku&&image.productUrl===offer.url&&image.image.startsWith('/images/clothing-products-v1/'))return image
 }
}
export function exactSummary(ids:string[],budget='any',now=Date.now()){
 const rows=[...new Set(ids)].map(itemId=>{const product=exactOffers(itemId).find(p=>p.listed&&Date.parse(p.checkedAt)<=now&&now<Date.parse(p.validUntil));return {itemId,product}})
 const covered=rows.filter(r=>r.product).length,subtotal=rows.reduce((n,r)=>n+(r.product?.amount??0),0),complete=rows.length>0&&covered===rows.length
 const recorded=rows.map(row=>exactOffers(row.itemId).filter(p=>Date.parse(p.checkedAt)<=now&&p.amount>0).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0])
 const recordedCount=recorded.filter(Boolean).length,recordedSubtotal=recorded.reduce((sum,p)=>sum+(p?.amount??0),0)
 return {rows,covered,subtotal,total:complete?subtotal:null,withinBudget:complete&&budget!=='any'?subtotal<=Number(budget):null,recordedCount,recordedSubtotal,recordedTotal:rows.length>0&&recordedCount===rows.length?recordedSubtotal:null}
}

export function exactOfferFresh(p:{checkedAt:string;validUntil:string}){const now=Date.now();return Date.parse(p.checkedAt)<=now&&now<Date.parse(p.validUntil)}
