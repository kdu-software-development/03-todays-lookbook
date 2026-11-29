import { serverLibrary } from './serverLibrary.ts'
import { buildMockReport } from '../data/mock.ts'
import { catalogOutfits } from '../data/outfitCatalog.ts'
import { toneFor, toneIds } from '../data/tones.ts'
import { toneOutfitFor } from '../data/toneReferences.ts'
import { itemById, styleRow } from '../data/curation.ts'
import { realOutfitReference } from '../data/outfitReferences.ts'
import { seasons } from '../data/mock.ts'
import type { ColorProfile } from '../types/studio.ts'
import { CREATOR_ATLAS } from '../data/creator.ts'
import type { ReportConditions, StyleReport } from '../types/lookbook.ts'
import { recommendMock } from './mock.ts'
import type { JobTask } from './jobs.ts'
import { decodeImage } from './studioDemo.ts'
export type RecommendationInput={conditions:ReportConditions;variant:number;fail:boolean}
export function makeRecommendationTask(recommend:typeof recommendMock=recommendMock,decode:typeof decodeImage=decodeImage):JobTask<RecommendationInput,StyleReport> {
  return async(input,signal,phase)=>{
    const c=input.conditions
    const report=await recommend(c.season,c.style,c.occasion,signal,input.fail,c.budget,input.variant,c.reference)
    const tone=toneFor(c.colorProfile?.tone)
    if(tone&&!c.catalogVersion){
      const siblings=toneIds.filter(id=>toneFor(id)?.season===tone.season)
      const start=(siblings.indexOf(tone.id)+styleRow(c.style))%4
      report.outfits=report.outfits.map((look,i)=>{
        const pattern=({'데일리':[0,1,2],'출근 / 등교':[0,2,3],'데이트':[1,0,3],'특별한 날':[2,3,1],'여행':[3,1,0]} as Record<string,number[]>)[c.occasion]??[0,1,2]; const offset=pattern[(i+(report.variant??0)%3)%3]; const reference=toneOutfitFor(siblings[(start+offset)%4],c.reference,i)
        const ids=[`${tone.id}-top-${i}`,`${tone.id}-bottom-${i%2}`,i===2?'black-loafers':'white-sneakers']
        const items=ids.map(itemById)
        return {...look,title:reference.caption,image:reference.image,referenceCaption:reference.caption,referenceSource:reference.source,referenceRow:i,itemIds:ids,pieces:items.map(x=>({label:x.slot,value:x.name})),colors:items.map(x=>x.color),subtitle:`${tone.label} · 실제 착장 참고`,reason:`${tone.label}: ${tone.description} 실제 사진은 색 활용 참고이며, ${items.map(x=>x.name).join(' · ')}는 별도로 제안하는 아이템입니다. 사진 속 동일 상품이 아닙니다.`}
      })
    }
    if(c.catalogVersion){report.outfits=catalogOutfits(c);report.recommendationConditions=structuredClone(c)}
    phase('RENDERING')
    await Promise.all([...new Set(report.outfits.map(look=>(realOutfitReference(look.image)?.image??look.image).split('#')[0]))].map(url=>decode(url==='/images/studio/creator-atlas-v1.png'?CREATOR_ATLAS:url,signal)))
    return {...report,colorProfile:c.skipColor?undefined:c.colorProfile}
  }
}
export const recommendStyleDemo=makeRecommendationTask()
// Explicit Gemini path uses the same owning session, CSRF and usage ledger.
export async function recommendStyleReal(conditions:ReportConditions,signal:AbortSignal=new AbortController().signal) {
  return serverLibrary.recommend(conditions,signal,crypto.randomUUID(),'GEMINI')
}

/** Budget/style edits reuse the report's profile snapshot, including DEMO provenance. */
export function resolveRecommendationProfile(current:ColorProfile|null,changed?:ReportConditions):ColorProfile|null {
  if(changed?.skipColor)return null
  if(!changed)return current
  if(changed.colorProfile?.season===changed.season)return structuredClone(changed.colorProfile)
  if(current?.season===changed.season)return current
  return {...seasons[changed.season],source:'USER',updatedAt:new Date().toISOString()}
}


/** The displayed candidates and snapshot come from the owning Flask session. */
export const recommendStyleServer:JobTask<RecommendationInput,StyleReport> = async(input,signal,phase) => {
  if(input.fail) throw new Error('실패 복귀 확인을 위한 테스트입니다. 이전 결과와 입력은 유지됩니다.')
  const result = await serverLibrary.recommend(input.conditions,signal,crypto.randomUUID())
  const c = result.conditions
  const shell = buildMockReport(c.season,c.style,c.occasion,c.budget,0,c.reference)
  phase('RENDERING')
  await Promise.all(result.outfits.map(outfit=>decodeImage(outfit.image,signal)))
  return {...shell,id:result.id,serverRunId:result.id,engineSource:result.engineSource,
    policyVersion:result.policyVersion,recommendationConditions:c,outfits:result.outfits,
    colorProfile:c.skipColor?undefined:c.colorProfile}
}
