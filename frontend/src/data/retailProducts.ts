/** Manually checked public product pages. Never the identity of the photographed garment. */
export type RetailProduct={id:string;store:'무신사'|'29CM';brand:string;name:string;color:string;url:string;itemIds:string[];difference:string;image:null;imageRights:'UNCONFIRMED';checkedAt:'2026-11-07';price:null}
const product=(data:Omit<RetailProduct,'image'|'imageRights'|'checkedAt'|'price'>):RetailProduct=>({...data,image:null,imageRights:'UNCONFIRMED',checkedAt:'2026-11-07',price:null})
export const retailProducts:RetailProduct[]=[
 product({id:'musinsa-1618311',store:'무신사',brand:'무신사 스탠다드 우먼',name:'우먼즈 오버사이즈 블레이저',color:'네이비',url:'https://www.musinsa.com/products/1618311',itemIds:['ref-navy-jacket'],difference:'여성 네이비 재킷 대안. 원본보다 여유로운 핏이며 동일 제품은 아니에요.'}),
 product({id:'musinsa-2149525',store:'무신사',brand:'무신사 스탠다드',name:'릴렉스드 베이식 블레이저',color:'라이트 베이지',url:'https://www.musinsa.com/products/2149525',itemIds:['ref-beige-jacket'],difference:'밝은 베이지 재킷 대안. 사진 속 동일 브랜드·패턴은 확인되지 않았어요.'}),
 product({id:'musinsa-1222184',store:'무신사',brand:'무신사 스탠다드',name:'와이드 히든 밴딩 슬랙스',color:'미디엄 그레이',url:'https://www.musinsa.com/products/1222184',itemIds:['ref-tailored-pants'],difference:'와이드 실루엣의 대안. 사진 속 팬츠보다 회색 기가 강해요.'}),
 product({id:'musinsa-2312236',store:'무신사',brand:'무신사 스탠다드',name:'오버사이즈 포플린 셔츠',color:'스카이 블루',url:'https://www.musinsa.com/products/2312236',itemIds:['ref-blue-shirt'],difference:'남성 오버핏 블루 셔츠 대안. 원본 여성 착장의 기장·포켓·여밈과 다를 수 있어요.'}),
 product({id:'musinsa-2602312',store:'무신사',brand:'무신사 스탠다드',name:'커브드 와이드 치노 팬츠',color:'크림',url:'https://www.musinsa.com/products/2602312',itemIds:['ref-white-pants'],difference:'밝은 팬츠 대안. 커브드 와이드 핏으로 사진의 실루엣과 다를 수 있어요.'}),
 product({id:'29cm-1693943',store:'29CM',brand:'매버릭',name:'OG 데일리 무지 머슬핏 티셔츠',color:'화이트',url:'https://product.29cm.co.kr/catalog/1693943?id=1501532',itemIds:['ref-white-top'],difference:'화이트 반팔 대안. 머슬핏이므로 원본의 여유로운 핏과 달라요.'}),
]
export function alternativesFor(itemId:string){return retailProducts.filter(product=>product.itemIds.includes(itemId))}
