import type {Season} from '../types/lookbook.ts'

// Styling rules, not a brand's personal-colour diagnosis. The wearing season
// changes weight/finish, never the warm/cool eligibility of a colour product.
export const beautyTonePolicies={
 'spring-light':{depth:'light',chroma:'soft'},'spring-warm':{depth:'medium',chroma:'soft'},
 'spring-true':{depth:'medium',chroma:'soft'},'spring-bright':{depth:'medium',chroma:'bright'},
 'summer-light':{depth:'light',chroma:'soft'},'summer-cool':{depth:'medium',chroma:'soft'},
 'summer-true':{depth:'medium',chroma:'soft'},'summer-soft':{depth:'medium',chroma:'soft'},
 'autumn-soft':{depth:'medium',chroma:'soft'},'autumn-true':{depth:'medium',chroma:'soft'},
 'autumn-warm':{depth:'medium',chroma:'soft'},'autumn-deep':{depth:'deep',chroma:'soft'},
 'winter-deep':{depth:'deep',chroma:'bright'},'winter-cool':{depth:'medium',chroma:'bright'},
 'winter-true':{depth:'medium',chroma:'bright'},'winter-bright':{depth:'medium',chroma:'bright'},
} as const
export function beautyPolicy(season:Season,tone?:string){
 const policy=beautyTonePolicies[tone as keyof typeof beautyTonePolicies]
 return {season:policy?tone!.split('-')[0] as Season:season,
  depth:policy?.depth??'medium',chroma:policy?.chroma??(season==='winter'?'bright':'soft'),
  soft:tone?.endsWith('soft')??false,light:tone?.endsWith('light')??false}
}
export const hairCareKinds=['milk','oil']
export const hairStylingKinds=['wax','pomade','curl','spray']
export const beautyPolicyVersion='2026-11-25.1'
export const beautySelectionRules={
 eligibility:['사용자가 고른 추천 범위','퍼스널컬러 계절','라이트·소프트의 명도·채도 제한'],
 ranking:['세부 톤의 명도·채도','선택한 취향과 착장 분위기','입을 계절에 맞는 질감'],
 diversity:['같은 제품군은 한 번만','헤어는 염색·스타일링·케어 각 한 개','유사 기능의 소품 반복 최소화'],
 alternatives:'현재 추천과 같은 적합도 범위 안에서만, 중복 없이 순서대로 표시',
} as const
