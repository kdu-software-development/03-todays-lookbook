import {homeSeasons} from '../data/homeSeasons'
import {useState,useEffect,useRef} from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import {tones} from '../data/tones'
import {homeColorEdits} from '../data/homeColorEdits'
import {tasteEditorialCatalog} from '../data/tasteEditorial'
import {beautyProductCards} from '../data/beautyProductCards'
import '../home.css'
const studies=homeColorEdits
export default function StudioHome({hasProfile,onStart}:{hasProfile:boolean;onStart:()=>void}){
 const home=useRef<HTMLDivElement>(null)
 const [activeSlide,setActiveSlide]=useState(0)
 const smoothScroll=useRef<Lenis|null>(null)
 useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  let cleanup=()=>{}
  const setup=()=>{
   cleanup();smoothScroll.current?.destroy();smoothScroll.current=null
   if(motion.matches||window.innerWidth<768)return
   const engine=new Lenis({autoRaf:true,smoothWheel:false,syncTouch:false,overscroll:false,virtualScroll:()=>false,
    duration:.65,lerp:0,easing:t=>1-Math.pow(1-t,3)})
   smoothScroll.current=engine
   let moving=false,lastWheel=0,amount=0,direction=0
   const advance=(step:number)=>{
    if(moving||!home.current)return
    const max=document.documentElement.scrollHeight-window.innerHeight
    const points=[...home.current.querySelectorAll('[data-home-slide]')].map((el,i)=>i===0?0:Math.min(max,el.getBoundingClientRect().top+window.scrollY))
    const nearest=points.reduce((best,point,i)=>Math.abs(point-window.scrollY)<Math.abs(points[best]-window.scrollY)?i:best,0)
    const next=Math.max(0,Math.min(points.length-1,nearest+step))
    if(next===nearest)return
    moving=true
    engine.scrollTo(points[next],{duration:.65,force:true,onComplete:()=>{moving=false}})
   }
   const wheel=(event:WheelEvent)=>{
    if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)||!event.deltaY||(event.target instanceof Element&&event.target.closest('[role="dialog"],textarea,select,[data-lenis-prevent]')))return
    event.preventDefault()
    const now=performance.now(),idle=now-lastWheel>180,step=Math.sign(event.deltaY)
    lastWheel=now
    if(moving){amount=0;return}
    // Trackpad momentum belongs to the original gesture, never to the next card.
    if(!idle&&amount===0&&direction===step)return
    if(idle||direction!==step)amount=0
    direction=step
    amount+=Math.abs(event.deltaY)*(event.deltaMode===1?16:event.deltaMode===2?window.innerHeight:1)
    if(amount<14)return
    amount=0;advance(step)
   }
   const key=(event:KeyboardEvent)=>{
    if(event.ctrlKey||event.altKey||event.metaKey||(event.target instanceof Element&&event.target.closest('input,textarea,select,button,a,[role="dialog"],[contenteditable="true"]')))return
    const step=['PageDown','ArrowDown',' '].includes(event.key)?1:['PageUp','ArrowUp'].includes(event.key)?-1:0
    if(!step)return
    event.preventDefault();if(!event.repeat)advance(step)
   }
   window.addEventListener('wheel',wheel,{passive:false});window.addEventListener('keydown',key)
   cleanup=()=>{window.removeEventListener('wheel',wheel);window.removeEventListener('keydown',key)}
  }
  setup();motion.addEventListener('change',setup)
  let viewportWidth=window.innerWidth
  const onResize=()=>{if(window.innerWidth===viewportWidth)return;viewportWidth=window.innerWidth;setup()}
  window.addEventListener('resize',onResize)
  return()=>{cleanup();window.removeEventListener('resize',onResize);motion.removeEventListener('change',setup);smoothScroll.current?.destroy();smoothScroll.current=null}
 },[])
 useEffect(()=>{if(!home.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target)}},{rootMargin:'0px 0px -24px 0px',threshold:0.05});home.current.querySelectorAll('.lh-heading,.lh-color-intro').forEach(el=>{el.classList.add('home-reveal-ready');observer.observe(el)});return()=>observer.disconnect()},[])
 useEffect(()=>{const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)setActiveSlide(Number(entry.target.getAttribute('data-home-slide'))-1)},{threshold:.55});home.current?.querySelectorAll('[data-home-slide]').forEach(el=>observer.observe(el));return()=>observer.disconnect()},[])
 function openSlide(index:number){const el=home.current?.querySelectorAll('[data-home-slide]')[index];if(!el)return;const top=index===0?0:el.getBoundingClientRect().top+window.scrollY;if(smoothScroll.current)smoothScroll.current.scrollTo(top,{duration:.65,force:true});else window.scrollTo({top,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 const [study,setStudy]=useState(0),[color,setColor]=useState(0),[category,setCategory]=useState<'hair'|'makeup'|'glasses'|'accessory'>('makeup')
 const [gallerySeason,setGallerySeason]=useState(0)
 const [galleryReset,setGalleryReset]=useState(false)
 const [galleryHover,setGalleryHover]=useState(false)
 useEffect(()=>{
  if(activeSlide!==1||galleryHover||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const timer=window.setInterval(()=>{if(!document.hidden){setGalleryReset(false);setGallerySeason(value=>Math.min(value+1,4))}},3600)
  return()=>window.clearInterval(timer)
 },[activeSlide,galleryHover])
 useEffect(()=>{
  const images=Object.values(homeSeasons).flatMap(season=>season.ids).map(id=>tasteEditorialCatalog.find(look=>look.id===id)?.image).filter(Boolean)
  images.forEach(src=>{const image=new Image();image.src=src!;image.decode().catch(()=>{})})
 },[])
 const gallery=homeSeasons[(['spring','summer','autumn','winter'] as const)[gallerySeason%4]]
 const tone=tones[studies[study].id],look=tasteEditorialCatalog.find(l=>l.id==='kr-edit-celeb-36')!
 const example=tasteEditorialCatalog.find(l=>l.id===studies[study].look)!
 const outfitColors=tone.colors
 const selectedColor=outfitColors[color%outfitColors.length]
 const galleryPages=[...Object.values(homeSeasons),homeSeasons.spring]

 const productsFor=(category:'hair'|'makeup'|'glasses'|'accessory')=>beautyProductCards.filter(p=>category==='makeup'?p.category===1&&(p.temperature==='neutral'||p.temperature===(tone.season==='spring'||tone.season==='autumn'?'warm':'cool')):category==='glasses'?p.category===2:category==='accessory'?p.category===3:false)
 return <div className="lh-home" ref={home}>
  <nav className="lh-slide-pagination" aria-label="홈 슬라이드">{['시작','코디','컬러','뷰티·소품'].map((label,i)=><button key={label} aria-label={`${i+1}번째 슬라이드: ${label}`} aria-current={activeSlide===i?'step':undefined} onClick={()=>openSlide(i)}><span>{label}</span><i aria-hidden="true"/></button>)}</nav>
  <section data-home-slide="1" className="lh-hero" aria-labelledby="lh-title"><div className="lh-hero-copy"><p className="lh-kicker">TODAY’S LOOKBOOK</p><h1 id="lh-title">나에게 어울리는 색,<br/>입고 싶은 스타일.</h1><p className="lh-lead">내 컬러에서 시작하는 오늘의 코디.</p><button className="lh-cta" onClick={onStart}>내 스타일 찾기 <span aria-hidden="true">↗</span></button>{hasProfile&&<p className="lh-small">저장한 컬러로 이어갈 수 있어요.</p>}</div>
  <div className="lh-stage"><img className="lh-hero-photo" src={look.image} alt={look.title} width="740" height="946"/><div className="lh-photo-note"><span>변우석 · 차콜에 퍼플을 더한 룩.</span><div aria-label="사진 속 옷의 색">{look.items.map(i=><i key={i.id} title={i.name} style={{background:i.color.hex}}/>)}</div><a href={look.source} target="_blank" rel="noreferrer">지오다노 공식 착장 ↗</a></div></div><button className="lh-next-scene" onClick={()=>{const target=home.current?.querySelector('[data-home-slide="2"]');if(target){if(smoothScroll.current)smoothScroll.current.scrollTo(target.getBoundingClientRect().top+window.scrollY,{offset:window.innerWidth>=768?0:-78});else target.scrollIntoView({behavior:'instant'})}}} aria-label="코디 사진으로 내려가기">컬러와 스타일 살펴보기 <span aria-hidden="true">↓</span></button></section>
  <section data-home-slide="2" className="lh-section lh-outfit-slide" onFocusCapture={()=>setGalleryHover(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setGalleryHover(false)}}><div className="lh-heading"><div><p className="lh-kicker">THE OUTFIT EDIT</p><h2>{gallery.label}, 이렇게 입어요.</h2></div><p>{gallery.description}</p></div><div className="lh-season-window"><div className={`lh-season-track${galleryReset?' is-resetting':''}`} style={{transform:`translate3d(calc(-${gallerySeason*100}% - ${gallerySeason} * var(--season-page-gap)),0,0)`}} onTransitionEnd={event=>{if(event.target===event.currentTarget&&event.propertyName==='transform'&&gallerySeason===4){setGalleryReset(true);setGallerySeason(0)}}}>{galleryPages.map((season,page)=><div className="lh-outfit-gallery" key={page} aria-hidden={page!==gallerySeason} inert={page!==gallerySeason}>{season.ids.slice(0,3).map(id=>{const outfit=tasteEditorialCatalog.find(candidate=>candidate.id===id)!;return <article key={outfit.id}><a className="lh-inspiration-photo" href={outfit.source} target="_blank" rel="noreferrer"><img src={outfit.image} alt={outfit.title} width="640" height="960" loading="eager" decoding="async"/><span>착장 원문 ↗</span></a><div className="lh-inspiration-caption"><h3>{outfit.title}</h3><div aria-label="착장 속 색">{outfit.items.map(item=><i key={item.id} title={item.name} style={{background:item.color.hex}}/>)}</div></div></article>})}</div>)}</div></div><div className="lh-slide-footer"><span>입는 계절을 기준으로 고른 착장이에요. 개인 퍼스널 컬러 진단과는 별도예요.</span><button className="lh-text-link" onClick={onStart}>내 컬러로 추천받기 ↗</button></div></section>
  <section data-home-slide="3" className="lh-section lh-color-editorial" id="lh-experience" aria-labelledby="lh-color-title">
   <div className="lh-color-intro"><div><p className="lh-kicker">THE COLOR EDIT</p><h2 id="lh-color-title">이 색, 이렇게 입어요.</h2></div><div className="lh-season-switch" aria-label="계절별 옷차림">{studies.map((s,i)=><button key={s.id} aria-pressed={study===i} onClick={()=>{setStudy(i);setColor(0)}}>{s.name}<i aria-hidden="true" style={{background:tones[s.id].colors[0].hex}}/></button>)}</div></div>
   <div className="lh-color-spread"><figure className="lh-editorial-photo" key={example.id}><img src={example.image} alt={example.title} loading="lazy" width="640" height="960"/><figcaption><span>착장 속 컬러</span><strong>{example.title}</strong><a href={example.source} target="_blank" rel="noreferrer">착장 원문 ↗</a></figcaption></figure>
    <div className="lh-editorial-copy" key={tone.id}><div className="lh-tone-heading"><span>PERSONAL COLOR</span><h3>{tone.label}</h3><p>{tone.description}</p><strong className="lh-color-mood">{studies[study].point}</strong><span className="lh-style-tag">STREET × COLOR · {example.gender==='man'?'MEN':'WOMEN'}</span></div>
     <div className="lh-color-dots" aria-label="퍼스널 컬러 팔레트 자세히 보기">{outfitColors.map((c,i)=><button key={c.hex} aria-pressed={color===i} onClick={()=>setColor(i)}><i style={{background:c.hex}}/>{c.name}</button>)}</div>
     <p className="lh-color-selection" aria-live="polite"><i style={{background:selectedColor.hex}}/><strong>{selectedColor.name}</strong><span>팔레트 활용 제안 · 옷이나 소품에 더해 보세요.</span></p>
     <div className="lh-outfit-formula"><h4>{studies[study].caption}</h4><p>{studies[study].reason}</p><dl>{example.items.map(item=><div key={item.id}><dt><i style={{background:item.color.hex}}/>{item.slot}</dt><dd>{item.name}</dd></div>)}</dl></div>
     <div className="lh-tone-details"><div><span>헤어 컬러</span><p>{tone.hair}</p></div><div><span>메이크업</span><p>{tone.makeup}</p></div></div>
     <div className="lh-color-foot"><button onClick={onStart}>나에게 맞는 컬러 찾기 <span aria-hidden="true">↗</span></button><p>사진은 스타일 참고이며 모델의 퍼스널 컬러 진단이 아닙니다. 나의 컬러로 맞춰 보세요.</p></div>
    </div>
   </div>
  </section>
  <section data-home-slide="4" className="lh-section lh-details is-beauty-campaign" data-category={category}><div className="lh-heading"><div><p className="lh-kicker">A CLOSER LOOK</p><h2>옷의 색에서,<br/> 립과 소품의 색까지.</h2></div><p>헤어의 결, 프레임의 선, 작은 반짝임.<br/>가까이에서 디테일을 살펴보세요.</p></div><div className="lh-detail-layout"><div><div className="lh-tabs">{(['hair','makeup','glasses','accessory'] as const).map((c,i)=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{['헤어','메이크업','안경','액세서리'][i]}</button>)}</div><div className="lh-detail-guide"><span>DETAIL STUDY</span><h3>{category==='hair'?'브라운의 색과 결.':category==='makeup'?'내 컬러에 더할 메이크업.':category==='glasses'?'스퀘어와 오벌의 차이.':'실버의 질감과 작은 반짝임.'}</h3><p>{category==='hair'?'실제 가발 모발의 다크·초코·매트 브라운을 가까이 비교해 보세요.':category==='glasses'?'얇은 메탈의 선, 각진 스퀘어와 부드러운 오벌. 프레임의 형태를 가까이 보세요.':'색과 소재의 디테일을 가까이 살펴보세요. 제품 선택은 스타일 찾기에서 이어집니다.'}</p><button className="lh-text-link" onClick={onStart}>내 스타일에 맞춰 고르기 ↗</button></div></div><div className="lh-panel-stack">{(['hair','makeup','glasses','accessory'] as const).map(panel=><div className="lh-products" key={panel} data-panel={panel} data-active={category===panel} aria-hidden={category!==panel} inert={category!==panel}>{panel==='makeup'?<div className="lh-beauty-campaign" aria-label="뷰티 컬러 에디트"><div className="lh-campaign-copy"><span className="lh-campaign-label">THE BEAUTY EDIT</span><h3>오늘의 룩에,<br/>나만의 립 컬러.</h3><p>옷과 어울리는 색을 고르고,<br/>마음에 드는 뷰티까지 함께 담아보세요.</p><button onClick={onStart}>내 컬러로 뷰티 찾기 <span aria-hidden="true">↗</span></button></div><div className="lh-campaign-visual"><img src="/images/beauty-detail-v2/hera-gloss-0.jpg" alt="헤라 센슈얼 누드 글로스의 다양한 컬러 제품 컬렉션" width="732" height="450" loading="lazy"/></div><a className="lh-campaign-credit" href="https://hera.com/product/센슈얼-누드-글로스/159/" target="_blank" rel="noreferrer">HERA · 제품 컬렉션 보기 ↗</a></div>:panel==='hair'?<div className="lh-beauty-campaign lh-hair-campaign" aria-label="헤어 스타일 에디트"><img className="lh-hair-campaign-photo" src="/images/hair-campaign-v2/main_074.jpg" alt="레이어와 모발의 흐름이 보이는 핑크에이지 공식 헤어 스타일 사진" width="1920" height="1000" loading="lazy"/><div className="lh-campaign-copy"><span className="lh-campaign-label">THE HAIR EDIT</span><h3>색에 어울리는 결,<br/>나를 닮은 헤어.</h3><p>자연스럽게 흐르는 레이어부터<br/>내 컬러에 맞는 헤어 무드까지.</p><button onClick={onStart}>나의 헤어 스타일 찾기 <span aria-hidden="true">↗</span></button></div><a className="lh-campaign-credit" href="https://www.pinkage.co.kr/" target="_blank" rel="noreferrer">PINKAGE · 헤어 스타일 참고 ↗</a></div>:productsFor(panel).slice(0,2).map(p=><a key={p.id} href={p.url} target="_blank" rel="noreferrer"><div className={`lh-product-image ${panel==='glasses'?'lh-frame-closeup':''}`}><img loading="lazy" src={p.image} alt={`${p.brand} ${p.name}`} width="320" height="320"/></div><span>{p.brand}</span><h3>{p.name} ↗</h3><p>{p.color}</p><small>공식 제품 사진 · 상세 보기 ↗</small></a>)}</div>)}</div></div><div className="lh-slide-footer"><span>마음에 드는 스타일을 나의 룩북에 담아보세요.</span><a href="#/lookbook">저장한 룩북 열기 ↗</a></div></section>

 </div>
}
