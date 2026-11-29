export type BeautyProductCard={id:string;category:1|2|3;part?:'lip'|'blush'|'eye';brand:string;name:string;color:string;temperature:'warm'|'cool'|'neutral';image:string;url:string;note:string}
export const checkedBeautyPrices:Record<string,{krw:number;checkedAt:string;basis:string;availability:string}>={
 'gold-bear-necklace':{krw:340000,checkedAt:'2026-11-24',basis:'29CM 표시 할인가 · 길이 옵션별 추가금 확인',availability:'골드 옵션·제작 일정 판매처 확인'},
 'romand-tint':{krw:9900,checkedAt:'2026-11-24',basis:'올리브영 제품군 표시가 · 옵션별 조건 확인',availability:'색상별 재고 판매처 확인'},
 'silver-frame':{krw:480000,checkedAt:'2026-11-24',basis:'공식몰 표시가 · 렌즈 추가 비용 별도',availability:'재입고 예정'},
 'gold-frame':{krw:480000,checkedAt:'2026-11-24',basis:'공식몰 표시가 · 렌즈 추가 비용 별도',availability:'재입고 예정'},
 'romand-palette':{krw:22900,checkedAt:'2026-11-24',basis:'공식몰 회원전용 표시 판매가 · 옵션 확인',availability:'옵션별 재고 판매처 확인'},
 'pebble-necklace':{krw:218000,checkedAt:'2026-11-24',basis:'판매처 표시 판매가 · 배송비 별도',availability:'재고·최종 옵션 판매처 확인'},
 'trinity-necklace':{krw:61790,checkedAt:'2026-11-24',basis:'판매처 표시 할인 가격 · 할인 조건 판매처 확인',availability:'재고·최종 옵션 판매처 확인'},
 'romand-blush':{krw:9600,checkedAt:'2026-11-24',basis:'공식몰 표시 판매가 · 배송비 별도',availability:'품절 표시'},
}
export const beautyProductCards:BeautyProductCard[]=[
 {"id": "gold-bear-necklace", "category": 3, "brand": "룬느 · 29CM", "name": "14K 미니 곰돌이 볼 체인 목걸이 #E02", "color": "14K 골드 · 길이 옵션 선택", "temperature": "warm", "image": "/images/retail-reference-v1/gold-bear-necklace.jpg", "url": "https://www.29cm.co.kr/products/1305798", "note": "판매처 실제 상품 사진 · 길이에 따라 가격이 달라질 수 있어요"},
 {id:'silver-frame',category:2,brand:'젠틀몬스터 × 메종 마르지엘라',name:'MM322 02',color:'실버 메탈 · 스퀘어',temperature:'cool',image:'/images/retail-reference-v1/silver-frame.jpg',url:'https://www.gentlemonster.com/kr/ko/item/S11005182/maisonmargiela-mm32202',note:'공식 상품 사진 · 확인 시 재입고 예정'},
 {id:'gold-frame',category:2,brand:'젠틀몬스터 × 메종 마르지엘라',name:'MM321 039',color:'골드 메탈 · 오벌',temperature:'warm',image:'/images/retail-reference-v1/gold-frame.jpg',url:'https://www.gentlemonster.com/kr/ko/item/S11005181/maisonmargiela-mm321039',note:'공식 상품 사진 · 확인 시 재입고 예정'},
 {id:'pebble-necklace',category:3,brand:'유일 · 29CM',name:'Pebble Necklace',color:'Sterling Silver 925 · 47cm',temperature:'cool',image:'/images/retail-reference-v1/pebble-necklace.jpg',url:'https://www.29cm.co.kr/products/4371946',note:'판매처 상품 사진 · 실버 체인'},
 {id:'trinity-necklace',category:3,brand:'아카키 · 29CM',name:'925 실버 트리니티 링 펜던트 목걸이',color:'실버 92.5% · 링 펜던트',temperature:'cool',image:'/images/retail-reference-v1/trinity-necklace.jpg',url:'https://www.29cm.co.kr/products/3637236',note:'판매처 상품 사진 · 목걸이 착용 상세'},
 {id:'romand-tint',category:1,part:'lip',brand:'롬앤 · 올리브영',name:'더 쥬시 래스팅 틴트',color:'색상별 옵션을 판매처에서 비교',temperature:'neutral',image:'/images/retail-reference-v1/romand-tint.jpg',url:'https://www.oliveyoung.co.kr/store/goods/getGoodsDetail.do?goodsNo=A000000241210',note:'제품 라인 대표 이미지 · 선택한 색의 실제 발색 사진 아님'},
 {id:'romand-blush',category:1,part:'blush',brand:'롬앤 공식몰',name:'베러 댄 치크 #NEW-WARM',color:'T01 태니칩',temperature:'warm',image:'/images/retail-reference-v1/romand-blush.jpg',url:'https://www.romand.co.kr/product/detail.html?product_no=1028',note:'웜 계열 대안 · 확인 시 품절, 재고는 판매처 확인'},
 {id:'romand-palette',category:1,part:'eye',brand:'롬앤 공식몰',name:'베러 댄 팔레트',color:'옵션별 브라운·로즈·그레이 계열 비교',temperature:'neutral',image:'/images/retail-reference-v1/romand-palette.jpg',url:'https://romand.co.kr/surl/P/1165',note:'회원전용 상품의 대표 이미지 · 옵션별 발색 사진 아님'},
]
