import {catalogOutfits} from '../data/outfitCatalog.ts'
import { buildMockReport } from '../data/mock.ts'
import type { ColorProfile, TryOnContext } from '../types/studio.ts'
import type { ReportConditions } from '../types/lookbook.ts'

/** Inventory seed, never an inferred personal color or a generated fitting result. */
export function directStudio(profile:ColorProfile|null,preferences:Omit<ReportConditions,'season'>):TryOnContext {
 const report=buildMockReport(profile?.season??'summer',preferences.style,preferences.occasion,preferences.budget,0,preferences.reference)
 report.id=crypto.randomUUID()
 report.directEntry=true
 report.colorProfile=profile?.season?structuredClone(profile):undefined
 report.outfits=catalogOutfits({...preferences,season:profile?.season??'summer',colorProfile:profile?.season?profile:undefined,skipColor:!profile?.season}).map(outfit=>({...outfit,subtitle:'옷장 시작 조합 · 맞춤 추천 아님'}))
 return {report,outfitIndex:0,kind:'clothes'}
}
