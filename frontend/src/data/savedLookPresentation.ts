import type {StyleReport} from '../types/lookbook'
import {outfitCatalog} from './outfitCatalog'
/** Saved choices are metadata. Their cover remains the original reference photograph. */
export function savedLookOutfit(report:StyleReport){
 const outfit=report.outfits[report.selectedOutfit??0]
 const candidate=outfitCatalog.find(o=>o.id===outfit.candidateId)
 return {...outfit,title:outfit.title==='나의 조합'?(candidate?.title??outfit.referenceCaption??outfit.title):outfit.title,previewKind:'reference' as const}
}
