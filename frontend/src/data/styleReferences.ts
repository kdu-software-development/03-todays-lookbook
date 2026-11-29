export type StyleReference={style:string;image:string;title:string;note:string;source:string}
const ref=(style:string,file:string,title:string,note:string,id:number):StyleReference=>({style,image:`/images/style-references-v1/${file}.jpg`,title,note,source:`https://www.pexels.com/photo/${id}/`})
export const styleReferences={
 man:[
  ref('미니멀','man-white','화이트 티 + 밝은 팬츠','색을 덜어낸 간결한 조합',9759713),
  ref('캐주얼','man-knit','니트 + 데님 + 스니커즈','편안한 소재와 자연스러운 레이어',9097433),
  ref('클래식','man-tailored','재킷 + 와이드 슬랙스','여유 있는 핏으로 차려입기',35209603),
 ],
 woman:[
  ref('미니멀','woman-cardigan','셔츠 레이어 + 데님 스커트','가벼운 레이어와 짧은 하의',20865302),
  ref('캐주얼','woman-denim','오버핏 티 + 데님','넉넉한 실루엣으로 편하게',14823052),
  ref('클래식','woman-tailored','재킷 + 슬림 슬랙스','같은 톤으로 정돈한 셋업',18709016),
 ],
}
/** These are mood references, never palette-matched products or fitting outputs. */
export function tasteReferences(reference:'man'|'woman'|'unisex'='unisex'){
 return reference==='unisex'?[styleReferences.man[0],styleReferences.woman[1],styleReferences.man[2]]:styleReferences[reference]
}
