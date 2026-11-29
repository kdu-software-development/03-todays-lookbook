import {exactOffers,exactSummary,exactOfferFresh} from '../data/exactShopping'
import {won} from '../data/shopping'
export function ItemPurchaseLinks({itemId}:{itemId:string}){
 const exact=exactOffers(itemId)
 if(exact.length)return <div className="purchase-offers exact-offers">{exact.map(p=><div key={p.id}><span>{p.brand} · {p.name}<small>동일 상품 확인 · 상품번호 {p.sku}</small></span><strong>{won(p.amount)}{!p.listed?' · 품절':!exactOfferFresh(p)?' · 재확인 필요':''}</strong><a href={p.url} target="_blank" rel="noreferrer">공식몰 동일 상품 보기 ↗</a><small>원본 착장 판매 페이지 대조 · 색상·사이즈 옵션은 판매처 확인</small><small>{p.checkedAt.slice(0,10)} 확인 · {'priceBasis' in p?p.priceBasis:'판매 페이지 표시가 · 배송비 별도'}</small></div>)}</div>
 return <p className="purchase-missing">사진 속 이 의류의 동일 상품은 아직 확인되지 않았어요.</p>
}
export function ShoppingPanel({itemIds,budget='any',source,compact=false}:{itemIds:string[];budget?:string;source?:string;compact?:boolean}){
 const summary=exactSummary(itemIds,budget)
 return <section className={'shopping-panel'+(compact?' is-compact':'')} aria-label="구매 상품과 예산"><div className="shopping-total"><span>{summary.total!==null?'동일 품번 의류 합계':summary.recordedCount?'연결 상품 가격':'판매 상품 미연결'}</span>{summary.recordedCount>0&&<strong>{won(summary.total??summary.recordedSubtotal)}{summary.recordedTotal===null?' + 미연결 의류':summary.total===null?' · 마지막 확인가':''}</strong>}{summary.withinBudget!==null&&<b className={summary.withinBudget?'within-budget':'over-budget'}>{summary.withinBudget?'확인된 의류 예산 이내':'확인된 의류 예산 초과'}</b>}</div><p className="shopping-scope">{summary.recordedCount>0?'연결 상품의 판매 페이지 확인 가격입니다. 색상·사이즈 재고·최종 가격·배송비는 판매처에서 확인하세요.':'이 착장은 아직 판매 상품이 연결되지 않아 가격을 표시할 수 없습니다.'}</p>
 <div className="shopping-product-list">{summary.rows.filter(row=>exactOffers(row.itemId).length>0).map(row=><ItemPurchaseLinks key={row.itemId} itemId={row.itemId}/>)}</div>
 {summary.total===null&&<p className="shopping-scope">{summary.recordedTotal!==null?'가격 확인 기한이 지나 마지막 확인가를 표시합니다. 현재 예산 충족 여부는 판매처 가격 재확인 후 계산합니다.':`구성 의류 ${summary.rows.length}개 중 ${summary.recordedCount}개의 가격이 연결되어 있습니다. 미연결 의류는 전체 합계와 예산 계산에서 제외합니다.`}</p>}
 {source&&<a className="shopping-original" href={source} target="_blank" rel="noreferrer">원본 착장 사이트 ↗</a>}
 </section>
}

export function LookPriceBadge({itemIds,budget='any'}:{itemIds:string[];budget?:string}){
 const summary=exactSummary(itemIds,budget)
 return <div className="look-price-badge"><strong>{summary.total!==null?`동일 상품 의류 ${won(summary.total)}`:summary.recordedTotal!==null?`마지막 확인가 ${won(summary.recordedTotal)} · 재확인 필요`:summary.recordedCount?`연결 상품 ${won(summary.recordedSubtotal)} + 미연결 의류`:'판매 상품·가격 미연결'}</strong>{summary.withinBudget!==null&&<span>{summary.withinBudget?'예산 이내':'예산 초과'}</span>}{summary.recordedCount>0&&<details><summary>상품·가격 보기 ↗</summary>{summary.rows.map(row=><ItemPurchaseLinks key={row.itemId} itemId={row.itemId}/>)}</details>}</div>
}
