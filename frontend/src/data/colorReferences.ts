import type { Season } from '../types/lookbook'
export type ColorReference={image:string;title:string;note:string;position?:string;source:string}
const photo=(image:string,title:string,note:string,id:number,position='50% 35%'):ColorReference=>({image,title,note,source:`https://www.pexels.com/photo/${id}/`,position})
/** Garment-color examples only: no diagnosis of the photographed person or exact product claim. */
export const colorReferences:Record<Season,ColorReference[]>={
 spring:[photo('/images/style-references-v1/man-tailored.jpg','베이지 재킷 + 밝은 이너','밝은 뉴트럴을 겹쳐 입는 방법',35209603),photo('/images/color-references-v1/warm-woman.jpg','샌드 재킷 + 베이지 셋업','비슷한 색의 농도를 달리해 연결해요',12533153)],
 summer:[photo('/images/color-references-v1/summer-man.jpg','연한 블루 + 짙은 팬츠','차분한 상의 색을 중심으로',6626906),photo('/images/style-references-v1/woman-cardigan.jpg','페일 블루 셔츠 + 화이트 이너','밝은 이너로 가볍게 레이어드해요',20865302,'50% 18%')],
 autumn:[photo('/images/color-references-v1/autumn-man.jpg','브라운 재킷 + 밝은 이너','깊은 브라운에 밝은 색을 더해요',11661985),photo('/images/color-references-v1/warm-woman.jpg','샌드 재킷 + 베이지 셋업','따뜻한 뉴트럴의 톤을 맞춰요',12533153)],
 winter:[photo('/images/style-references-v1/man-white.jpg','화이트 티 + 화이트 팬츠','화이트를 넓게 쓴 원톤 조합',9759713),photo('/images/style-references-v1/woman-tailored.jpg','네이비 재킷 + 화이트 이너','어두운 아우터 안에 밝은 색을 더해요',18709016)],
}
