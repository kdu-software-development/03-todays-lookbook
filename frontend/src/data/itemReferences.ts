import {celebrityFrames} from './celebrityFrames.ts'
import {tasteEditorialCrop} from './tasteEditorial.ts'
import { outfitCatalog } from './outfitCatalog.ts'
// Pixel rectangles manually reviewed against the original photo. Not AI segmentation.
const crops:Record<string,[number,number,number,number]>={
 'ref-white-top':[210,385,440,645],'ref-white-pants':[235,1010,330,190],
 'ref-grey-knit':[350,225,400,450],'ref-light-denim':[220,495,390,380],'ref-white-blue-sneakers':[110,790,450,390],
 'ref-beige-jacket':[200,420,390,410],'ref-tailored-pants':[265,725,330,475],'ref-tailored-shirt':[350,480,110,250],
 'ref-blue-shirt':[105,405,425,715],'ref-white-inner':[205,520,240,390],'ref-denim-skirt':[180,850,330,350],
 'ref-relaxed-tee':[195,445,270,350],'ref-denim-pants':[225,610,280,510],'ref-woman-white-sneakers':[250,1020,145,115],
 'ref-navy-jacket':[135,550,350,375],'ref-tailored-inner':[285,620,125,205],'ref-navy-pants':[255,850,225,350],
}
/** A crop of the SAME photographed outfit, never a generated substitute product. */
export function itemReference(id:string){
 const outfit=outfitCatalog.find(look=>look.items.some(item=>item.id===id))
 const item=outfit?.items.find(item=>item.id===id)
 if(!outfit||!item)return undefined
 const frame=celebrityFrames[outfit.id]
 const reviewed:Record<string,Record<string,[number,number,number,number]>>={
  'kr-edit-celeb-232':{'상의':[350,370,500,600],'하의':[350,950,500,720]},
  'kr-edit-celeb-23':{'아우터':[190,340,370,400],'상의':[285,350,150,230]},
  'kr-edit-celeb-12':{'아우터':[180,300,450,360],'하의':[300,650,330,280]},
 }
 if(frame)return {crop:reviewed[outfit.id]?.[item.slot]??[0,0,...frame] as [number,number,number,number],sourceWidth:frame[0],sourceHeight:frame[1],image:outfit.image,source:outfit.source,candidateId:outfit.id,gender:outfit.gender,position:'50% 20%',label:item.name+' · 착장 원본 참고 (개별 상품 사진 아님)',kind:'OUTFIT_CROP' as const}
 const editorial=tasteEditorialCrop(outfit.id,item.slot)
 if(editorial)return {crop:editorial.crop,sourceWidth:editorial.width,sourceHeight:editorial.height,image:outfit.image,source:outfit.source,candidateId:outfit.id,gender:outfit.gender,position:'50% 40%',label:item.name+' · 원본 착장 사진의 부분 보기',kind:'OUTFIT_CROP' as const}
 if(id.startsWith('kr-')){const frame:Record<string,[number,number,number,number]>={'kr-white-knit':[517,695,30,290],'kr-leather-layer':[960,960,200,480],'kr-black-tuxedo':[740,1080,200,450],'kr-ivory-blouse':[960,1440,130,650],'kr-blue-shirt':[723,984,180,420],'kr-black-dress':[960,1706,220,550]};const [width,height,x,y]=frame[outfit.id];return {crop:[x,y,width-x-40,Math.min(height-y-20,500)] as [number,number,number,number],sourceWidth:width,sourceHeight:height,image:outfit.image,source:outfit.source,candidateId:outfit.id,gender:outfit.gender,position:'50% 40%',label:item.name+' · 원본 착장 사진의 부분 보기',kind:'OUTFIT_CROP' as const}}
 return {crop:crops[id],sourceWidth:800,sourceHeight:outfit.id==='grey-knit-denim'?1208:1200,image:outfit.image,source:outfit.source,candidateId:outfit.id,gender:outfit.gender,
  position:item.slot==='하의'?'50% 77%':item.slot==='신발'?'50% 100%':'50% 30%',
  label:`${item.name} · 원본 착장 사진의 부분 보기`,kind:'OUTFIT_CROP' as const}
}
export function referencePerson(candidateId?:string){return outfitCatalog.find(o=>o.id===candidateId)?.gender}
