import {tasteEditorialCatalog} from './tasteEditorial.ts'
import {colorDemoCases} from './colorDemoCases.ts'
import type {Candidate} from './outfitCatalog.ts'
import type {WardrobeItem} from './curation.ts'
import type {ToneId} from './tones.ts'
import {tones} from './tones.ts'

// Manual observations of these licensed photographs, independent of assigned demo tones.
const rows=[
 {id:'kr-white-knit',photo:1,title:'화이트 카디건 + 화이트 티',styles:['미니멀','캐주얼'],occasions:['데일리','데이트','출근 / 등교'],skirt:false,items:[['outer','아우터','화이트 카디건','#EEEDE8','jacket'],['inner','상의','화이트 티셔츠','#F4F3EE','tee']],fit:'가볍게 겹친 카디건',color:'화이트 원톤',mood:'편안한 니트 레이어'},
 {id:'kr-leather-layer',photo:4,title:'블랙 레더 재킷 + 화이트 이너',styles:['스트리트','캐주얼'],occasions:['데일리','데이트','여행'],skirt:false,items:[['outer','아우터','블랙 레더 재킷','#182323','jacket'],['inner','상의','화이트 이너','#EEEFEA','tee']],fit:'재킷 중심의 간결한 실루엣',color:'블랙과 화이트 대비',mood:'선명한 레더 스타일'},
 {id:'kr-black-tuxedo',photo:0,title:'블랙 턱시도 + 화이트 셔츠',styles:['클래식'],occasions:['특별한 날'],skirt:false,items:[['outer','아우터','블랙 턱시도 재킷','#171B23','jacket'],['inner','상의','화이트 셔츠','#F1EFE4','shirt']],fit:'격식을 갖춘 재킷',color:'블랙과 화이트 대비',mood:'보타이를 더한 포멀 룩'},
 {id:'kr-ivory-blouse',photo:6,title:'아이보리 블라우스 + 베이지 팬츠',styles:['미니멀','로맨틱'],occasions:['데이트','출근 / 등교','특별한 날'],skirt:false,items:[['top','상의','아이보리 드레이프 블라우스','#EFECE3','shirt'],['bottom','하의','베이지 팬츠','#B6ABA4','pants']],fit:'부드럽게 흐르는 블라우스',color:'아이보리와 베이지 뉴트럴',mood:'부드러운 톤온톤'},
 {id:'kr-blue-shirt',photo:7,title:'라이트 블루 셔츠 + 화이트 이너',styles:['캐주얼','미니멀'],occasions:['데일리','데이트','여행'],skirt:false,items:[['outer','아우터','라이트 블루 셔츠','#BCCDDD','shirt'],['inner','상의','화이트 이너','#EEEFE8','tee']],fit:'열어 입은 셔츠 레이어',color:'연한 블루와 화이트',mood:'가벼운 셔츠 스타일'},
 {id:'kr-black-dress',photo:5,title:'블랙 드레스 + 블랙 클러치',styles:['클래식','로맨틱'],occasions:['특별한 날','데이트'],skirt:true,items:[['top','상의','블랙 드레스 (상의 부분)','#19191B','knit']],fit:'긴 드레스 실루엣',color:'블랙 원톤',mood:'격식 있는 이브닝 스타일'},
] as const
export const koreanOutfitCatalog:Candidate[]=rows.map(row=>{
 const p=colorDemoCases[row.photo]
 return {id:row.id,version:1,gender:p.person,styles:[...row.styles],occasions:[...row.occasions],skirt:row.skirt,image:p.image,source:p.source,title:row.title,items:row.items.map(([suffix,slot,name,hex,shape])=>({id:row.id+'-'+suffix,slot,name,color:{name,hex},shape} as WardrobeItem))}
})
export const koreanObservations=Object.fromEntries(rows.map(row=>[row.id,{fit:{value:row.fit,label:row.fit},color:{value:row.color,label:row.color},mood:{value:row.mood,label:row.mood}}]))
export function koreanOutfitCredit(id:string){const row=rows.find(r=>r.id===id);return row?colorDemoCases[row.photo]:undefined}
export function koreanColorReferences(tone:ToneId|undefined,season:string,reference:'man'|'woman'|'unisex'='unisex',excludeImage?:string){
 const pair=season==='spring'?['kr-edit-natural','kr-edit-soft']:season==='summer'?['kr-edit-casual','kr-edit-check']:season==='autumn'?['kr-edit-natural','kr-edit-vintage']:['kr-edit-clean','kr-edit-check']
 const ids=reference==='man'?[pair[0]]:reference==='woman'?[pair[1]]:pair
 return ids.map(id=>tasteEditorialCatalog.find(c=>c.id===id)!).filter(c=>c.image!==excludeImage).map(candidate=>({image:candidate.image,title:candidate.title,source:candidate.source,person:'29CM 화보',position:'50% 50%',note:'실제 의류 조합 · 업로드한 인물의 착용 결과가 아닙니다.',pieces:candidate.items.map(item=>({name:item.name,hex:item.color.hex})),usage:tone?`${tones[tone].label} 팔레트의 활용 참고입니다. 사진에 팔레트의 모든 색이 들어 있는 것은 아닙니다.`:'사진 속 의류 조합 참고 · 인물의 컬러 진단이 아닙니다.'}))
}
