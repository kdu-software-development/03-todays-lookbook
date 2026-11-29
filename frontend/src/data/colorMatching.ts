import {tones} from './tones.ts'
import type {Candidate} from './outfitCatalog.ts'
import type {ReportConditions} from '../types/lookbook.ts'
export function outfitColorMatch(candidate:Candidate,c:ReportConditions){
 const tone=c.colorProfile?.tone
 const palette=c.colorProfile?.colors?.length?c.colorProfile.colors:tone?tones[tone].colors:Object.values(tones).filter(t=>t.season===c.season).flatMap(t=>t.colors)
 if(c.skipColor||!palette.length)return {score:0,reason:''}
 const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
 const matches=candidate.items.map(item=>{const color=rgb(item.color.hex);const nearest=palette.map(p=>({p,d:Math.hypot(...rgb(p.hex).map((v,i)=>v-color[i]))})).sort((a,b)=>a.d-b.d)[0];return {item,nearest,weight:item.slot==='상의'?3:item.slot==='아우터'?2:1}})
 const score=matches.reduce((s,m)=>s+Math.max(0,1-m.nearest.d/442)*m.weight,0)/matches.reduce((s,m)=>s+m.weight,0)
 const primary=matches.find(m=>m.item.slot==='상의')??matches[0]
 return {score:Math.round(score*10000)/10000,reason:`${primary.item.name}의 등록 색을 팔레트의 ${primary.nearest.p.name}과 비교하고, 다른 의류 색도 함께 반영했어요. 사진 조명에 따라 달라지는 색 활용 참고입니다.`}
}
