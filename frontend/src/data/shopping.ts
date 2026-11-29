import {exactSummary} from './exactShopping.ts'
import {suitsWearingSeason} from './wearingSeasons.ts'
import {outfitIdentity} from './outfitDiversity.ts'
import catalog from '../../../backend/app/data/shopping.json' with {type:'json'}
export const shoppingCatalog=catalog
export type ShoppingProduct=typeof catalog.products[number]
export function productOffers(itemId:string){return catalog.products.filter(p=>p.itemIds.includes(itemId))}
export function offerFresh(now=Date.now()){return Date.parse(catalog.checkedAt)<=now&&now<Date.parse(catalog.validUntil)}
export function shoppingSummary(ids:string[],budget:string='any',now=Date.now()){
 const rows=[...new Set(ids)].map(itemId=>{const product=productOffers(itemId).filter(p=>p.listed&&offerFresh(now)).sort((a,b)=>a.amount-b.amount)[0];return {itemId,product,amount:product?.amount??null}})
 const covered=rows.filter(r=>r.amount!==null).length,subtotal=rows.reduce((sum,r)=>sum+(r.amount??0),0),complete=rows.length>0&&covered===rows.length
 return {rows,covered,subtotal,total:complete?subtotal:null,count:rows.length,status:complete?'COMPLETE':covered?'PARTIAL':'UNVERIFIED',withinBudget:complete&&budget!=='any'?subtotal<=Number(budget):null,checkedAt:catalog.checkedAt,validUntil:catalog.validUntil}
}
export const won=(amount:number)=>amount.toLocaleString('ko-KR')+'원'

/** Availability is about purchasable alternatives, independent of the taste photos. */
export function budgetAvailability(candidates:import('./outfitCatalog.ts').Candidate[],conditions:{productMatch?:'EXACT_STYLE';wearingSeason?:import('../types/lookbook.ts').Season;reference?:string;excludeSkirt?:boolean;dislikedOutfits?:string[];likedOutfits?:string[]},budget:string){
 const liked=candidates.filter(c=>conditions.likedOutfits?.includes(c.id))
 const totals=candidates.filter(c=>suitsWearingSeason(c.id,conditions.wearingSeason)&&(!conditions.reference||conditions.reference==='unisex'||c.gender===conditions.reference)&&!(conditions.excludeSkirt&&c.skirt)&&!conditions.dislikedOutfits?.includes(c.id)&&!liked.some(l=>l.id===c.id||l.title===c.title||outfitIdentity(l)===outfitIdentity(c)||l.image.split('#')[0]===c.image.split('#')[0])).map(c=>(conditions.productMatch==='EXACT_STYLE'?exactSummary:shoppingSummary)(c.items.map(item=>item.id),budget).total).filter((total):total is number=>total!==null)
 return {count:totals.filter(total=>budget==='any'||total<=Number(budget)).length,minimum:totals.length?Math.min(...totals):null}
}
