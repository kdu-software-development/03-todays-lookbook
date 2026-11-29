import {colorDemoCases} from './colorDemoCases.ts'
import {toneIds} from './tones.ts'
import type {ToneId} from './tones.ts'
const hairCaptions=['짧은 내추럴 앞머리','중앙 가르마와 자연스러운 앞머리','이마를 드러낸 가르마','가벼운 앞머리와 짧은 옆머리','매끈하게 정돈한 가르마','얼굴을 드러낸 묶음 머리','긴 스트레이트와 부드러운 앞머리','긴 웨이브와 옆 가르마','긴 생머리와 자연스러운 가르마','귀 뒤로 넘긴 단정한 보브']
export function koreanBeautyPhoto(tone:ToneId,person:'man'|'woman',category:number){
 const position=(toneIds.indexOf(tone)+category*2)%5+(person==='woman'?5:0)
 const c=colorDemoCases[position]
 return {image:c.image,source:c.source,caption:category===0?hairCaptions[position]:'피부·눈썹 표현 참고 · '+c.name}
}
