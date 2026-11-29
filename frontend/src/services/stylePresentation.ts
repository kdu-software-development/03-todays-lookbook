import type { ReportConditions } from '../types/lookbook'
import type { ColorProfile } from '../types/studio'
/** Entry always starts at the photo; profile reuse is an explicit secondary action. */
export function initialStyleStep(_profile:ColorProfile|null):'photo' { return 'photo' }

export function colorSourceLabel(source:ColorProfile['source']|undefined) {
  return source==='USER'?'직접 설정':source==='REAL'?'Gemini 사진 기반 추정':'분석 데모'
}

/** Only an explicit demo-person choice sets the reference; uploaded photos are never classified. */
export function preferencesForDemo(preferences:Omit<ReportConditions,'season'>,person:'man'|'woman'|'prepared'):Omit<ReportConditions,'season'>{
 return person==='prepared'?preferences:{...preferences,reference:person}
}
