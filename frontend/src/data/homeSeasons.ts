import type {Season} from '../types/lookbook'
// Clothing-season references, independent of a person's seasonal color diagnosis.
export const homeSeasons:Record<Season,{label:string;description:string;ids:string[]}>={
 spring:{label:'봄',description:'버터빛 카디건, 산뜻한 체크와 가벼운 레이어.',ids:['kr-edit-soft','kr-edit-check','kr-edit-celeb-38','kr-edit-celeb-232']},
 summer:{label:'여름',description:'그래픽 반팔부터 쇼츠와 슬리브리스까지, 한눈에 시원한 여름.',ids:['kr-edit-celeb-1','kr-edit-celeb-278','kr-edit-celeb-282','kr-edit-celeb-276']},
 autumn:{label:'가을',description:'브라운 재킷과 버건디 니트, 깊어진 색과 겹쳐 입는 가을.',ids:['kr-edit-vintage','kr-edit-natural','kr-edit-celeb-30','kr-edit-celeb-23']},
 winter:{label:'겨울',description:'빵빵한 다운과 비니, 카모 와이드 팬츠로 완성하는 겨울 스트리트.',ids:['kr-edit-celeb-258','kr-edit-celeb-7','kr-edit-celeb-13','kr-edit-celeb-12']},
}
