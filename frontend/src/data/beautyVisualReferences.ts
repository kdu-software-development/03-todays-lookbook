export type BeautyVisualReference = {image:string; texture?:string; label:string; url:string; kind:'product'|'family'; hair?:boolean}
const root='/images/beauty-reference-v3/'
const gloss='https://www.hera.com/product/센슈얼-누드-글로스/159/'
const blush='https://www.hera.com/product/블러쉬/179/'
const hair=(sku:string,label:string):BeautyVisualReference=>({image:root+`hair-${sku}.png`,label:'미쟝센 헬로버블 · '+label,url:'https://www.amoremall.com/kr/ko/product/detail?onlineProdSn=62112',kind:'family',hair:true})
const lip=(shade:string,label:string):BeautyVisualReference=>({image:root+`hera-${shade}-product.jpg`,texture:root+`hera-${shade}-texture.jpg`,label:'HERA · '+label,url:gloss,kind:'family'})
const cheek=(shade:string,label:string):BeautyVisualReference=>({image:root+`hera-blush-${shade}-product.jpg`,texture:root+`hera-blush-${shade}-texture.jpg`,label:'HERA 블러쉬 · '+label,url:blush,kind:'family'})
export const beautyVisualReferences:Record<string,BeautyVisualReference>={
 'hair-0':hair('111316575','6N 초코브라운'), 'hair-1':hair('111316573','8MB 매트브라운'),
 'hair-2':hair('111316572','3NT 다크초코'),'hair-3':hair('111316570','3AB 애쉬블랙'),
 'hair-pinkage-bc4':hair('111316572','3NT 다크초코'),'hair-pinkage-cb1':hair('111316575','6N 초코브라운'),'hair-pinkage-bb2':hair('111316573','8MB 매트브라운'),
 'eye-0':{image:root+'hera-eye-01.png',label:'HERA 쿼드 아이 컬러 · 01 시에나 코랄',url:'https://www.hera.com/product/쿼드-아이-컬러/160/',kind:'family'},
 'eye-2':{image:root+'hera-eye-01.png',label:'HERA 쿼드 아이 컬러 · 01 시에나 코랄',url:'https://www.hera.com/product/쿼드-아이-컬러/160/',kind:'family'},
 'lip-0':lip('102','102 플러티'),'lip-1':lip('102','102 플러티'),
 'lip-2':lip('415','415 브라우니보이'),'lip-3':lip('370','370 웻베리'),
 'lip-hera-422':{image:'/images/beauty-detail-v2/hera-detail-001.jpg',texture:'/images/beauty-detail-v2/hera-detail-002.jpg',label:'HERA · 422 란제리',url:gloss,kind:'product'},
 'blush-0':cheek('204','204 플랫피치'),'blush-1':cheek('441','441 로지베일'),'blush-2':cheek('456','456 넛셀'),'blush-3':cheek('380','380 체리쉬'),
}
