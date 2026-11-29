import {draftOutfit,selectGarment} from '../data/wardrobePreview'
import {wearingSeasonKeys,wearingSeasonLabels} from '../data/wearingSeasons'
import {ShoppingPanel,LookPriceBadge} from './ShoppingPanel'
import { StyleProgress } from './StyleProgress'
import {SelectionSummary} from './SelectionSummary'
import type {SummaryField} from './SelectionSummary'
import {markUserChanges} from '../data/draftState'
import { referencePerson } from '../data/itemReferences'
import { toneFor, toneIds, tones } from '../data/tones'
import { realOutfitReference } from '../data/outfitReferences'
import { CatalogPreferences } from './CatalogPreferences'
import { BeautyChoices } from './BeautyChoices'
import { OutfitVisual } from './CurationVisual'
import { initialDraft } from '../data/curation'
import type { LookDraft } from '../data/curation'
import { colorSourceLabel } from '../services/stylePresentation'
import RecommendationStage from './RecommendationStage'
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type {
  Budget,
  ReportConditions,
  Season,
  StyleReport,
} from "../types/lookbook";
import {
  budgets,
  budgetKeys,
  occasions,
  seasonKeys,
  seasons,
} from "../data/mock";
import { ProductConnections } from "./ProductConnections";
import { ColorPalette, ErrorState, Icon, PrimaryButton } from "./ui";

type Props = {
  report: StyleReport;
  onReady?:()=>void;
  requestedCondition?:SummaryField|null;
  onConditionOpened?:()=>void;
  getDraft:(index:number)=>LookDraft|undefined;
  onDraftChange:(index:number,draft:LookDraft)=>void;
  activePreferences?:Omit<ReportConditions,'season'>;
  activeSeason?:Season|null;
  activeProfileVersion?:string;
  busy: boolean;
  pendingConditions: ReportConditions|null;
  error: string;
  storageError: string;
  forceError: boolean;
  onForceError: (v: boolean) => void;
  isSaved: (index: number,draft?:LookDraft) => boolean;
  onSave: (index: number,draft?:LookDraft) => void;
  onGenerate: (conditions?: ReportConditions) => void;
  onCancel: () => void;
  onTryOn: (index:number, piece?:{label:string;value:string}, kind?:"clothes"|"hair"|"makeup"|"glasses", draft?:LookDraft) => void;
};
function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
    block: "start",
  });
}
export default function StyleReportView({
  report,
  onReady,
  requestedCondition,
  onConditionOpened,
  getDraft,
  onDraftChange,
  activeSeason,
  activePreferences,
  activeProfileVersion,
  busy,
  pendingConditions,
  error,
  storageError,
  forceError,
  onForceError,
  isSaved,
  onSave,
  onGenerate,
  onCancel,
  onTryOn,
}: Props) {
  const [drafts,setDrafts]=useState<Record<number,LookDraft>>(()=>Object.fromEntries(report.outfits.map((_,i)=>[i,getDraft(i)??initialDraft(report,i)])));
  const [selected, setSelected] = useState(report.selectedOutfit ?? 0);
  const [category, setCategory] = useState(0);

  const [sheet, setSheet] = useState<"conditions" | "color" | null>(()=>requestedCondition?(requestedCondition==='color'?'color':'conditions'):null);
  const [requestedField,setRequestedField]=useState<SummaryField>(requestedCondition??'occasion');
  const [conditionDraft,setConditionDraft]=useState<ReportConditions|null>(null);
  const [detail, setDetail] = useState<number | null>(null);
  useEffect(()=>{if(requestedCondition)onConditionOpened?.()},[requestedCondition,onConditionOpened]);
  const readyCallback=useRef(onReady)
  useEffect(()=>{
    let second=0
    const first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>readyCallback.current?.())})
    return ()=>{cancelAnimationFrame(first);cancelAnimationFrame(second)}
  },[])
  const rail = useRef<HTMLDivElement>(null);
  const selectedRef = useRef(selected);
  const scrollTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);
  useEffect(() => {
    const container = rail.current;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      if (
        container.scrollWidth <= container.clientWidth ||
        container.children.length < 2
      )
        return;
      const step =
        (container.children[1] as HTMLElement).offsetLeft -
        (container.children[0] as HTMLElement).offsetLeft;
      container.scrollTo({
        left: step * selectedRef.current,
        behavior: "instant",
      });
    });
    observer.observe(container);
    return () => {
      observer.disconnect();
      window.clearTimeout(scrollTimer.current);
    };
  }, [busy]);
  const color = {...seasons[report.season],...toneFor(report.colorProfile?.tone),...(report.directEntry?{label:'직접 편집한 옷장',description:'컬러 분석을 거치지 않고 시작한 조합입니다.'}:{}),colors:report.colorProfile?.colors??seasons[report.season].colors};
  const outfit = report.outfits[selected];
  const currentDraft=drafts[selected]??initialDraft(report,selected)
  function editDraft(next:LookDraft){setDrafts(previous=>({...previous,[selected]:next}));onDraftChange(selected,next)}

  const conditions: ReportConditions = {
    ...report.recommendationConditions,
    reference:report.reference,
    season: report.season,
    style: report.style,
    occasion: report.occasion,
    budget: report.budget ?? "any",
    colorProfile:report.recommendationConditions?.skipColor?undefined:report.colorProfile??{season:report.season,colors:color.colors,description:color.description,source:'DEMO',updatedAt:report.createdAt},
  };
  function selectOutfit(index: number) {
    setSelected(index);
    const container = rail.current;
    if (container && container.scrollWidth > container.clientWidth) {
      const first = container.children[0] as HTMLElement;
      const second = container.children[1] as HTMLElement;
      container.scrollTo({
        left: (second.offsetLeft - first.offsetLeft) * index,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }
  const outfitChoice = (prefix: string) => (
    <div
      className="outfit-switch"
      role="group"
      aria-label={`${prefix} 코디 선택`}
    >
      {report.outfits.map((_, i) => (
        <button
          key={i}
          type="button"
          aria-pressed={selected === i}
          onClick={() => selectOutfit(i)}
        >
          코디 0{i + 1}
          {selected === i && <Icon name="check" width="13" height="13" />}
        </button>
      ))}
    </div>
  );

  if(busy)return <RecommendationStage conditions={pendingConditions??conditions} onCancel={onCancel}/>
  return (
    <div className="report-workspace">
      {!report.directEntry&&<StyleProgress current={3}/>}
      <header className="report-heading">
        <div>
          <p className="eyebrow">
            THE PERSONAL EDIT /{" "}
            {String((report.variant ?? 0) + 1).padStart(2, "0")}
          </p>
          <h1>오늘, 입고 싶은 나.</h1>
          <p>마음에 드는 룩을 고르고, 나의 스타일로.</p>
        </div>
      </header>
      <SelectionSummary label="이 추천을 만든 조건" conditions={conditions} onEdit={field=>{if(report.directEntry){location.hash='/analysis';return}setRequestedField(field);setSheet(field==='color'?'color':'conditions')}}/>
      {activePreferences&&['style','occasion','budget','reference'].some(key=>activePreferences[key as keyof typeof activePreferences]!==conditions[key as keyof ReportConditions])&&<p className="prior-profile-note">조건이 바뀌었어요. 아래는 이전 추천 조건의 결과입니다. 새 조건으로 다시 추천받을 수 있어요.</p>}
      {!report.directEntry&&activeSeason&&(activeSeason!==report.season||(activeProfileVersion&&report.colorProfile&&activeProfileVersion!==report.colorProfile.updatedAt))&&<p className="prior-profile-note">이전 컬러 기준 결과입니다. 현재 컬러로 보려면 조건을 변경해 다시 추천해 주세요.</p>}
      <p className="report-demo">
        <span className="tiny-tag">{report.engineSource==='REAL_PROVIDER'?'Gemini 정렬 · 조건 기반 후보':report.engineSource==='RULE_BASED'?'조건 기반 추천':'DEMO'}</span>{report.draft?'직접 편집한 아이템 조합 · 사진 적용 결과 아님':report.outfits[0].itemIds?'실제 착장 참고 · 컬러별 아이템은 별도 제안이며 사진 속 동일 상품이 아닙니다.':'이전 버전의 공통 스타일 참고 · 맞춤 컬러 착장 아님'}
      </p>
      <section id="report-outfits" className="report-outfits">
        
        <div
          className="outfit-rail completed-outfits"
          ref={rail}
          onScroll={(e) => {
            const c = e.currentTarget;
            window.clearTimeout(scrollTimer.current);
            scrollTimer.current = window.setTimeout(() => {
              if (c.scrollWidth <= c.clientWidth || c.children.length < 2)
                return;
              const step =
                (c.children[1] as HTMLElement).offsetLeft -
                (c.children[0] as HTMLElement).offsetLeft;
              setSelected(
                Math.max(0, Math.min(report.outfits.length-1, Math.round(c.scrollLeft / step))),
              );
            }, 120);
          }}
        >
          {report.outfits.map((look, i) => (
            <article
              key={look.title}
              className={`report-look ${selected === i ? "active" : ""}`}
              aria-label={`코디 0${i + 1} ${look.title}`}
            >
              <button
                className="look-image-button"
                aria-label={`코디 0${i + 1} ${look.title} 선택`}
                aria-pressed={selected === i}
                onClick={() => selectOutfit(i)}
              >
                <OutfitVisual
                  outfit={look}
                  alt={`${look.title}의 에디토리얼 참고 사진. 추천 제품 착용 사진이 아닙니다.`} loading="lazy"
                />
                <span className="look-count">0{i + 1}</span>
                <span className="look-selected">
                  {selected === i ? (
                    <>
                      <Icon name="check" width="14" height="14" />
                      선택됨
                    </>
                  ) : (
                    "이 코디 선택"
                  )}
                </span>
              </button>
              <div className="look-copy">
                <div className="look-title-row">
                  {look.recommendationRole&&<span className="recommendation-role">{look.recommendationRole}</span>}
                  <div>
                    <h3>{realOutfitReference(look.image)?.title??look.title}</h3><p className="look-color-caption">{look.previewKind==='composition'?'직접 편집한 조합':(realOutfitReference(look.image)?.note??'사진 속 동일 상품·품번을 아래에서 확인하세요.')}</p><small className="reference-caption">{look.previewKind==='composition'?'선택한 아이템 조합':'실제 착장 참고'} · 연결 상품의 착용 사진 아님</small>{look.referenceSource&&<a className="reference-source" href={look.referenceSource} target="_blank" rel="noreferrer">사진 출처 ↗</a>}
                  </div>
              </div>
                <LookPriceBadge itemIds={look.itemIds??[]} budget={report.budget}/><div className="look-actions"><button onClick={()=>{selectOutfit(i);setDetail(i)}}>상세 보기<Icon name="plus" width="15" height="15"/></button></div>
              </div>
            </article>
          ))}
        </div>
        <div className="report-selected-actions">
          <PrimaryButton disabled={isSaved(selected,currentDraft)} onClick={()=>onSave(selected,currentDraft)}>
            {isSaved(selected,currentDraft)?'코디 저장됨':'코디 저장하기'}
          </PrimaryButton>
        </div>
      </section>

      {!report.directEntry&&!report.recommendationConditions?.skipColor&&<details id="report-color" className="report-color-details"><summary>컬러 상세</summary><section className="report-color-profile">
        <div className="profile-summary">
          <div>
            <h2>
              {color.label}
              <small>
                {report.season === "spring" || report.season === "autumn"
                  ? "WARM TONE"
                  : "COOL TONE"}
              </small>
            </h2>
            <p>
              {!report.colorProfile?.tone&&report.season === "summer"
                ? "낮은 채도, 은은한 대비. 부드러운 쿨 컬러가 중심인 팔레트."
                : color.description.split(". ")[0] + "."}
            </p>
            <span className="reference-label">
              {colorSourceLabel(report.colorProfile?.source)}
            </span>
          </div>
        </div>
        <div className="profile-palette">
          <ColorPalette colors={color.colors} />
          <div className="profile-links">
            <button onClick={() => setSheet("color")}>컬러 수정</button>
            <a href="#/analysis">
              분석 다시 진행
              <Icon name="arrow" width="13" height="13" />
            </a>
          </div>
        </div>
      </section></details>}

      <section id="report-products" className="report-product-section">
        <SectionTitle
          index="03"
          eyebrow="FIND YOUR PIECES"
          title="이 무드를, 나의 옷장으로."
          subtitle="사진 속 옷 구성과 동일 품번이 확인된 실제 상품을 살펴보세요."
        />
        <div className="products-context">
          {outfitChoice("제품 탐색")}
          <p>
            <b>
              0{selected + 1} / {outfit.title}
            </b>
            <span>희망 예산 {budgets[report.budget ?? "any"]}</span>
          </p>
        </div>
        <div className="search-status">
          <span className="tiny-tag">검색 연결</span>
          <p>
            원본 판매 페이지에서 동일 품번이 확인된 의류로 가격을 계산합니다. 미확인 의류가 있으면 전체 예산을 확정하지 않습니다. 배송비와 뷰티·소품은 별도입니다.
          </p>
        </div>
        <ShoppingPanel itemIds={currentDraft.itemIds} budget={report.budget} source={outfit.referenceSource}/><ProductConnections outfit={draftOutfit(report,selected,currentDraft)} onEdit={piece=>{const next=piece.itemId?selectGarment(currentDraft,piece.itemId):currentDraft;editDraft(next);onTryOn(selected,piece,'clothes',next)}}/>

      </section>

      <section id="report-total" className="report-total">
        <SectionTitle
          index="04"
          eyebrow="THE FINISHING TOUCH"
          title="룩을 완성하는 작은 차이."
          subtitle={`선택한 코디 0${selected + 1} · ${outfit.title} / 컬러와 디테일.`}
        />
        <div
          className="total-tabs acrylic"
          role="tablist"
          aria-label="토탈 스타일링 카테고리"
        >
          {report.details.map((item, i) => (
            <button
              id={`style-tab-${i}`}
              key={item.title}
              role="tab"
              aria-selected={category === i}
              aria-controls={`style-panel-${i}`}
              tabIndex={category === i ? 0 : -1}
              onClick={() => { setCategory(i); }}
              onKeyDown={(e) => {
                let next = i;
                if (e.key === "ArrowRight") next = (i + 1) % 4;
                else if (e.key === "ArrowLeft") next = (i + 3) % 4;
                else if (e.key === "Home") next = 0;
                else if (e.key === "End") next = 3;
                else return;
                e.preventDefault();
                setCategory(next);
                document.getElementById(`style-tab-${next}`)?.focus({preventScroll:true});
              }}
            >
              <span>0{i + 1}</span>
              {item.title}
            </button>
          ))}
        </div>
        {<div className="total-panel curated-total" id={`style-panel-${category}`} role="tabpanel" aria-labelledby={`style-tab-${category}`} tabIndex={0}><BeautyChoices profile={report.colorProfile} conditions={report.recommendationConditions} candidateId={outfit.candidateId} untyped={!!report.recommendationConditions?.skipColor} tone={report.colorProfile?.tone} person={referencePerson(outfit.candidateId)??(report.reference==='woman'?'woman':'man')} key={`${report.id}-${selected}`} season={report.season} category={category} choices={currentDraft} onChoose={next=>editDraft(markUserChanges(currentDraft,{...currentDraft,...next}))}/></div>}
      </section>

      <div className="report-secondary-actions"><button className="text-button" onClick={()=>setSheet('conditions')}>조건 바꿔 다시 찾기<Icon name="retry" width="15" height="15"/></button><a href="#/lookbook">저장한 룩북 보기</a></div>
      {storageError && <ErrorState message={storageError} />}
      {error && (
        <Sheet title="다시 추천하지 못했어요" onClose={onCancel}>
          <ErrorState message={error} onRetry={() => onGenerate()} />
          <button className="secondary-button" onClick={()=>{setConditionDraft(pendingConditions??conditions);onCancel();setSheet('conditions')}}>조건 수정하기</button>
          <button className="secondary-button" onClick={onCancel}>
            기존 리포트로 돌아가기
          </button>
        </Sheet>
      )}
      <details className="preview-controls">
        <summary>추천·데모 안내</summary>
        <label>
          <input
            type="checkbox"
            checked={forceError}
            onChange={(e) => onForceError(e.target.checked)}
          />
          다음 추천에서 데모 오류 표시
        </label>
      </details>
      <p className="report-retention">
        선택 조건과 코디를 서버에 저장합니다. 원본 사진은 저장하지
        않습니다.
      </p>
      {sheet && (
        <ConditionsSheet
          initialField={requestedField}
          conditions={conditionDraft??conditions}
          colorOnly={sheet === "color"}
          onClose={() => setSheet(null)}
          onApply={(next) => {
            setSheet(null);
            onGenerate(next);
          }}
        />
      )}
      {detail !== null && (
        <Sheet
          title={report.outfits[detail].title}
          onClose={() => setDetail(null)}
          className="outfit-detail-sheet"
        >
          <OutfitVisual
            outfit={report.outfits[detail]}
            alt="선택한 코디의 에디토리얼 참고 이미지"
          />
          <p className="reference-label">
            참고 이미지 · 추천 제품의 착용 사진이 아닙니다.
          </p>
          <p>{report.outfits[detail].reason}</p>
          <ColorPalette
            colors={report.outfits[detail].colors ?? color.colors}
          />
          <dl className="look-pieces">
            {report.outfits[detail].pieces.map((p) => (
              <div key={p.label}>
                <dt>{p.label}</dt>
                <dd>{p.value}</dd>
              </div>
            ))}
          </dl>
          <PrimaryButton
            onClick={() => {
              selectOutfit(detail);
              setDetail(null);
              jump("report-products");
            }}
          >
            이 코디의 제품 탐색
          </PrimaryButton>
        </Sheet>
      )}
    </div>
  );
}
function SectionTitle({
  index,
  eyebrow,
  title,
  subtitle,
}: {
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="report-section-title">
      <span>{index}</span>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}
function Sheet({
  title,
  children,
  onClose,
  className = "",
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`report-sheet acrylic ${className}`}
      aria-labelledby="sheet-title"
      onCancel={onClose}
    >
      <header>
        <h2 id="sheet-title">{title}</h2>
        <button className="icon-button" aria-label="닫기" onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
function ConditionsSheet({
  initialField,
  conditions,
  colorOnly,
  onClose,
  onApply,
}: {
  initialField:SummaryField;
  conditions: ReportConditions;
  colorOnly: boolean;
  onClose: () => void;
  onApply: (next: ReportConditions) => void;
}) {
  const [draft, setDraft] = useState(conditions);
  const wearingInput=useRef<HTMLSelectElement>(null),colorInput=useRef<HTMLSelectElement>(null),occasionInput=useRef<HTMLSelectElement>(null),budgetInput=useRef<HTMLSelectElement>(null),tasteInput=useRef<HTMLDivElement>(null)
  useEffect(()=>{const target=initialField==='wearingSeason'?wearingInput.current:initialField==='color'?colorInput.current:initialField==='occasion'?occasionInput.current:initialField==='budget'?budgetInput.current:tasteInput.current;const dialog=target?.closest('dialog');if(target&&dialog){const offset=target.getBoundingClientRect().top-dialog.getBoundingClientRect().top+dialog.scrollTop;dialog.scrollTo({top:Math.max(0,offset-100),behavior:'instant'});target.focus({preventScroll:true})}},[initialField]);
  return (
    <Sheet
      title={colorOnly ? "나의 컬러 수정" : "오늘의 조건 바꾸기"}
      onClose={onClose}
    >
      <form
        className="conditions-form"
        onSubmit={(e) => {
          e.preventDefault();
          onApply({...draft,productMatch:'EXACT_STYLE'});
        }}
      >
        <label>
          퍼스널 컬러
          <select
            ref={colorInput}
            value={draft.skipColor?'':draft.colorProfile?.tone??draft.season}
            onChange={(e) =>
              {if(!e.target.value){setDraft({...draft,skipColor:true,colorProfile:undefined});return}const tone=toneFor(e.target.value);const season=tone?.season??e.target.value as Season;setDraft({...draft,season,skipColor:false,colorProfile:tone?{season,tone:tone.id,colors:tone.colors,description:tone.description,source:'USER',updatedAt:new Date().toISOString()}:{...seasons[season],source:'USER',updatedAt:new Date().toISOString()}})}
            }
          >
            <option value="">컬러 미설정</option>
            {seasonKeys.map((k) => (
              <option key={k} value={k}>
                {seasons[k].label} · 세부 톤 미정
              </option>
            ))}
            {toneIds.map(id=><option key={id} value={id}>{tones[id].label}</option>)}
          </select>
        </label>
        {colorOnly ? (
          <ColorPalette colors={draft.skipColor?[]:draft.colorProfile?.colors??seasons[draft.season].colors} />
        ) : (
          <>
            <label>입을 계절<select ref={wearingInput} value={draft.wearingSeason??''} onChange={e=>setDraft({...draft,wearingSeason:e.target.value as Season||undefined})}><option value="">계절 미설정</option>{wearingSeasonKeys.map(k=><option key={k} value={k}>{wearingSeasonLabels[k]}</option>)}</select></label>
            <div ref={tasteInput} tabIndex={-1}><CatalogPreferences value={draft} onChange={next=>setDraft({...draft,...next})}/></div>
            <label>
              착용 상황
              <select
                ref={occasionInput}
                value={draft.occasion}
                onChange={(e) =>
                  setDraft({ ...draft, occasion: e.target.value })
                }
              >
                {occasions.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              의류 상품값 예산
              <select
                ref={budgetInput}
                value={draft.budget}
                onChange={(e) =>
                  setDraft({ ...draft, budget: e.target.value as Budget })
                }
              >
                {budgetKeys.map((k) => (
                  <option key={k} value={k}>
                    {budgets[k]}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
        <p>
          사진 재업로드 없이 다시 추천합니다. 예산은 대체 의류 상품값 기준이며, 배송비·뷰티·소품은 별도입니다.
        </p>
        {JSON.stringify(draft)!==JSON.stringify(conditions)&&<p className="pending-conditions" role="status">수정한 조건 · 아직 추천 전입니다. 기존 추천과 편집본은 그대로 유지됩니다.</p>}<PrimaryButton type="submit">이 조건으로 다시 추천</PrimaryButton>
      </form>
    </Sheet>
  );
}
