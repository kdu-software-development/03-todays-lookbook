import { styleReferences } from './styleReferences.ts'
import { colorReferences } from './colorReferences.ts'
export function outfitReference(row:number,reference:'man'|'woman'|'unisex'='unisex') {
 const gender=reference==='unisex'?(row%2?'woman':'man'):reference
 const pool=gender==='man'?[...styleReferences.man,colorReferences.autumn[0],colorReferences.summer[0],styleReferences.man[2]]:[...styleReferences.woman,colorReferences.autumn[1],styleReferences.woman[1],styleReferences.woman[0]]
 return pool[row%pool.length]
}
/** Display legacy recommendations with real references without rewriting saved data. */
export function realOutfitReference(image:string) {
 const match=image.match(/\/images\/(?:interactive-v1\/woman-|curation\/(?:v1|occasion-v1)\/)(?:spring|summer|autumn|winter)-([0-5])\.(?:jpg|webp)$/)
 return match?outfitReference(Number(match[1]),image.includes('/woman-')?'woman':'man'):null
}
