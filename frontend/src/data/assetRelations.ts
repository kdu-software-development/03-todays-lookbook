import {koreanOutfitCredit} from './koreanOutfitReferences.ts'
import {itemReference} from './itemReferences.ts'
import {outfitCatalog} from './outfitCatalog.ts'
import {alternativesFor} from './retailProducts.ts'
export type Relationship='EXACT'|'SIMILAR'|'SEARCH'|'REFERENCE_ONLY'
/** A source photograph is not a merchant SKU, nor a garment image approved for provider transfer. */
export const assetRelations=outfitCatalog.map(candidate=>({
 candidateId:candidate.id,contentVersion:candidate.version,image:candidate.image,source:candidate.source,
 relationship:'REFERENCE_ONLY' as Relationship,
 displayRights:{register:candidate.id.startsWith('kr-edit-')?'frontend/public/images/taste-editorial-v1/sources.json':koreanOutfitCredit(candidate.id)?'frontend/public/images/korean-reference-v1/sources.json':'docs/assets/style-references-v1/provenance.json',license:candidate.id.startsWith('kr-edit-')?'UNVERIFIED_LOCAL_REFERENCE':koreanOutfitCredit(candidate.id)?.licenseUrl??'https://www.pexels.com/license/',use:'STYLE_REFERENCE'},
 review:{kind:'MANUAL_IMAGE_REVIEW',date:'2026-11-07',identityOrColorDiagnosis:false},
 items:candidate.items.map(item=>({itemId:item.id,slot:item.slot,name:item.name,
  displayCrop:itemReference(item.id)?.crop,cropMethod:'MANUAL_RECTANGLE_NOT_DETECTION',photographedComposition:'EXACT' as Relationship,merchantIdentity:'UNVERIFIED',
  alternatives:alternativesFor(item.id).map(product=>({productId:product.id,url:product.url,relationship:'SIMILAR' as Relationship,imageRights:product.imageRights,verifiedPrice:null})),
  fittingInput:null,providerTransferRights:'UNVERIFIED',
 })),
}))
export function fittingReady(itemIds:string[]){return itemIds.length>0&&itemIds.every(id=>assetRelations.some(asset=>asset.items.some(item=>item.itemId===id&&item.fittingInput!==null&&item.providerTransferRights==='APPROVED')))}
