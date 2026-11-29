import {wearingSeasonLabels} from '../data/wearingSeasons'
import {savedLookOutfit} from '../data/savedLookPresentation'
import { toneFor } from '../data/tones'
import { OutfitVisual } from './CurationVisual'
import { useEffect, useRef } from "react";
import type { ButtonHTMLAttributes, ReactNode, SVGProps } from "react";
import type {
  Outfit,
  PersonalColor,
  Route,
  StyleReport,
  StylingDetail,
  Swatch,
} from "../types/lookbook";

type IconName =
  | "arrow"
  | "back"
  | "home"
  | "spark"
  | "bookmark"
  | "plus"
  | "check"
  | "close"
  | "camera"
  | "upload"
  | "trash"
  | "retry";
export function Icon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    back: <path d="m14 5-7 7 7 7" />,
    home: (
      <>
        <path d="m3 10 9-7 9 7v10H3Z" />
        <path d="M9 20v-7h6v7" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6Z" />
        <path d="M20 2v4m-2-2h4" />
      </>
    ),
    bookmark: <path d="M6 3h12v18l-6-4-6 4Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    camera: (
      <>
        <path d="M3 7h5l2-3h4l2 3h5v13H3Z" />
        <circle cx="12" cy="13" r="4" />
      </>
    ),
    upload: <path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5" />,
    trash: <path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />,
    retry: <path d="M3 10a9 9 0 1 1 1 7M3 3v7h7" />,
  };
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
export function PrimaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`primary-button ${className}`} {...props}>
      {children}
      <Icon name="arrow" />
    </button>
  );
}
export function AcrylicPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`acrylic ${className}`}>{children}</div>;
}
export function AppHeader({ route, onStartStyle, onAccount, username }: { route: Route; onStartStyle?:()=>void; onAccount?:()=>void; username?:string|null }) {
  return (
    <header className={`app-header app-header-scroll-row${route !== "home" ? " app-header-pinned" : ""}`}>
      <a href="#/" className="wordmark" aria-label="LOOKBOOK. 홈">
        LOOKBOOK<span>.</span>
      </a>
      <nav className="desktop-nav acrylic" aria-label="주 내비게이션">
        <a href="#/" aria-current={route === "home" ? "page" : undefined}>
          <Icon name="home"/><span>홈</span>
        </a>
        <a
          href="#/analysis"
          onClick={onStartStyle?e=>{e.preventDefault();onStartStyle()}:undefined}
          aria-current={
            ["analysis", "color", "styling", "report"].includes(route)
              ? "page"
              : undefined
          }
        >
          <Icon name="spark"/><span>스타일 찾기</span>
        </a>
        <a
          href="#/lookbook"
          aria-current={route === "lookbook" ? "page" : undefined}
        >
          <Icon name="bookmark"/><span>나의 룩북</span>
        </a>
      </nav>
      <button className="header-account" onClick={onAccount}>{username?`${username} · 내 계정`:'로그인'}</button>
      <a
        href="#/lookbook"
        className="header-save icon-button"
        aria-label="나의 룩북"
      >
        <Icon name="bookmark" />
      </a>
    </header>
  );
}
export function FloatingNavigation({
  route,
  count,
  onStartStyle,
}: {
  route: Route;
  count: number;
  onStartStyle?:()=>void;
}) {
  return (
    <nav className="floating-nav acrylic" aria-label="하단 내비게이션">
      <a href="#/" aria-current={route === "home" ? "page" : undefined}>
        <Icon name="home" />
        <span>홈</span>
      </a>
      <a
        href="#/analysis"
          onClick={onStartStyle?e=>{e.preventDefault();onStartStyle()}:undefined}
        aria-current={
          ["analysis", "color", "styling", "report"].includes(route)
            ? "page"
            : undefined
        }
      >
        <Icon name="spark" />
        <span>스타일 찾기</span>
      </a>
      <a
        href="#/lookbook"
        aria-current={route === "lookbook" ? "page" : undefined}
      >
        <span className="nav-icon">
          <Icon name="bookmark" />
          {count > 0 && <i>{count}</i>}
        </span>
        <span>나의 룩북</span>
      </a>
    </nav>
  );
}
export function StepIndicator({ current }: { current: number }) {
  return (
    <ol className="steps" aria-label="스타일 분석 단계">
      {["사진 선택", "컬러 확인", "스타일 설정", "리포트"].map((step, i) => (
        <li
          key={step}
          aria-current={i === current ? "step" : undefined}
          className={i < current ? "complete" : ""}
        >
          <span>
            {i < current ? (
              <Icon name="check" width="12" height="12" />
            ) : (
              `0${i + 1}`
            )}
          </span>
          <b>{step}</b>
        </li>
      ))}
    </ol>
  );
}
export function PageIntro({
  eyebrow,
  title,
  description,
  back,
}: {
  eyebrow: string;
  title: string;
  description: string;
  back?: string;
}) {
  return (
    <div className="page-intro">
      {back && (
        <a href={back} className="back-link">
          <Icon name="back" />
          이전 단계
        </a>
      )}
      <p className="eyebrow">{eyebrow}</p>
      <h1 tabIndex={-1}>{title}</h1>
      <p className="intro-description">{description}</p>
    </div>
  );
}
export function SelectionChip({
  selected,
  children,
  onClick,
}: {
  selected: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`selection-chip ${selected ? "selected" : ""}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {children}
      {selected && <Icon name="check" width="14" height="14" />}
    </button>
  );
}
export function ColorSwatch({ color }: { color: Swatch }) {
  return (
    <div className="color-swatch">
      <span className="swatch" style={{ backgroundColor: color.hex }} />
      <span>{color.name}</span>
      <small>{color.hex}</small>
    </div>
  );
}
export function ColorPalette({
  colors,
  compact = false,
}: {
  colors: Swatch[];
  compact?: boolean;
}) {
  const uniqueColors = colors.filter(
    (color, i) => colors.findIndex((c) => c.hex === color.hex) === i,
  );
  return compact ? (
    <div
      className="palette-compact"
      aria-label={uniqueColors.map((c) => c.name).join(", ")}
    >
      {uniqueColors.map((c) => (
        <span
          key={c.hex}
          style={{ backgroundColor: c.hex }}
          title={`${c.name} ${c.hex}`}
        />
      ))}
    </div>
  ) : (
    <div className="color-palette">
      {uniqueColors.map((c) => (
        <ColorSwatch key={c.hex} color={c} />
      ))}
    </div>
  );
}
export function MockNotice({ short = false }: { short?: boolean }) {
  return (
    <p className="mock-notice">
      <span className="tiny-tag">MOCK</span>
      {short
        ? "UI 검토용 예시 · 실제 AI 분석 결과가 아닙니다."
        : "이 화면은 UI 데모입니다. 사진을 분석하거나 외부로 전송하지 않으며, 미리 준비한 예시 결과를 보여줍니다."}
    </p>
  );
}
export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="empty-state">
      <div className="empty-symbol">
        <Icon name="bookmark" width="32" height="32" />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </section>
  );
}
export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="error-state" role="alert">
      <span className="error-symbol">!</span>
      <div>
        <strong>잠시 멈췄어요</strong>
        <p>{message}</p>
        {onRetry && (
          <button className="text-button" onClick={onRetry}>
            다시 시도
            <Icon name="retry" width="15" height="15" />
          </button>
        )}
      </div>
    </div>
  );
}
export function LoadingState({
  title,
  onCancel,
}: {
  title: string;
  onCancel: () => void;
}) {
  return (
    <section className="loading-state" aria-busy="true">
      <div className="scan-visual">
        <div />
        <Icon name="spark" width="36" height="36" />
      </div>
      <p className="eyebrow">PREVIEW IN PROGRESS</p>
      <h2 role="status">{title}</h2>
      <p>
        UI 데모의 예시 결과를 준비하고 있어요.
        <br />
        실제 AI 요청은 발생하지 않습니다.
      </p>
      <div className="loading-track">
        <span />
      </div>
      <button className="text-button" onClick={onCancel}>
        취소하고 돌아가기
      </button>
    </section>
  );
}
export function ImageUploader({
  preview,
  onFile,
  onRemove,
  onSample,
}: {
  preview: string;
  onFile: (file: File) => void;
  onRemove: () => void;
  onSample: () => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  function pick(input: HTMLInputElement) {
    if (input.files?.[0]) onFile(input.files[0]);
    input.value = "";
  }
  return (
    <div className="image-uploader">
      <input
        ref={fileInput}
        id="photo-upload"
        tabIndex={-1}
        className="visually-hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="얼굴 사진 파일 선택"
        onChange={(e) => pick(e.currentTarget)}
      />
      <input
        ref={cameraInput}
        id="camera-upload"
        tabIndex={-1}
        className="visually-hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="user"
        aria-label="카메라로 얼굴 사진 촬영"
        onChange={(e) => pick(e.currentTarget)}
      />
      {preview ? (
        <div className="photo-preview">
          <img src={preview} alt="선택한 사진 미리보기" />
          <button
            className="icon-button acrylic remove-photo"
            aria-label="선택한 사진 제거"
            onClick={onRemove}
          >
            <Icon name="close" />
          </button>
          <span className="photo-privacy acrylic">
            사진은 이 기기에만 머물러요
          </span>
        </div>
      ) : (
        <button
          className="upload-zone"
          onClick={() => fileInput.current?.click()}
        >
          <span className="face-outline">
            <span />
            <i />
          </span>
          <strong>당신의 컬러를 발견할 한 장</strong>
          <span>사진을 선택해 주세요</span>
          <small>JPG · PNG · WebP / 최대 10MB</small>
          <span className="upload-plus">
            <Icon name="plus" />
          </span>
        </button>
      )}
      <div className="upload-actions">
        <button
          className="secondary-button"
          onClick={() => fileInput.current?.click()}
        >
          <Icon name="upload" />
          {preview ? "사진 변경" : "사진 선택"}
        </button>
        <button
          className="secondary-button"
          onClick={() => cameraInput.current?.click()}
        >
          <Icon name="camera" />
          카메라 촬영
        </button>
      </div>
      {!preview && (
        <button className="sample-button" onClick={onSample}>
          사진 없이 샘플로 둘러보기
          <Icon name="arrow" width="16" height="16" />
        </button>
      )}
    </div>
  );
}
export function OutfitCard({
  outfit,
  index,
  palette,
}: {
  outfit: Outfit;
  index: number;
  palette: Swatch[];
}) {
  return (
    <article className="outfit-card">
      <div className="outfit-photo">
        <img
          src={outfit.image}
          alt={`${outfit.title} 에디토리얼 참고 사진 — 아래 추천 의류와 다른 이미지`}
          loading="lazy"
        />
        <span className="outfit-number">0{index + 1}</span>
        <span className="image-caption acrylic">무드 참고 이미지</span>
      </div>
      <div className="outfit-copy">
        <p className="eyebrow">{outfit.subtitle}</p>
        <h3>{outfit.title}</h3>
        <ColorPalette colors={palette.slice(index, index + 3)} compact />
        <dl className="piece-list">
          {outfit.pieces.map((p) => (
            <div key={p.label}>
              <dt>{p.label}</dt>
              <dd>{p.value}</dd>
            </div>
          ))}
        </dl>
        <p className="outfit-reason">{outfit.reason}</p>
      </div>
    </article>
  );
}
export function StylingSection({
  detail,
  index,
}: {
  detail: StylingDetail;
  index: number;
}) {
  return (
    <section className="styling-section">
      <div className="section-heading">
        <span className="section-index">0{index + 2}</span>
        <div>
          <p className="eyebrow">{detail.english}</p>
          <h2>{detail.title}</h2>
        </div>
      </div>
      <ColorPalette colors={detail.colors} />
      <dl className="detail-list">
        {detail.items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="muted detail-description">{detail.description}</p>
    </section>
  );
}
export function LookbookCard({
  report,
  color,
  onOpen,
  onDelete,
}: {
  report: StyleReport;
  color: PersonalColor;
  onOpen: () => void;
  onDelete: () => void;
}) {
  const saved=savedLookOutfit(report)
  return (
    <article className="lookbook-card">
      <button
        className="lookbook-open"
        onClick={onOpen}
        aria-label={`${report.style} ${report.occasion} 코디 0${(report.selectedOutfit ?? 0) + 1} 룩북 상세 보기`}
      >
        <div className="lookbook-image">
          <OutfitVisual
            outfit={saved}
            alt={saved.title+' 저장한 착장 원본'}
            loading="lazy"
          />
          <span className="tiny-tag">{report.draft?'편집한 조합':report.engineSource==='REAL_PROVIDER'?'Gemini 추천 · 착장 참고':report.engineSource==='RULE_BASED'?'실제 착장 참고':'DEMO'}</span>
        </div>
        <div className="lookbook-info">
          <p className="eyebrow">{report.recommendationConditions?.skipColor?'컬러 미설정':report.directEntry?'MY WARDROBE':`${toneFor(report.colorProfile?.tone)?.label??color.label}${report.colorProfile?.source==='DEMO'?' · 분석 데모':report.colorProfile?.source==='USER'?' · 직접 설정':''}`}</p>
          <h2>
            {saved.title}
          </h2>
          <p className="saved-outfit-title">
            {report.recommendationConditions?.wearingSeason&&`${wearingSeasonLabels[report.recommendationConditions.wearingSeason]} 룩 · `}{report.style==='아직 모르겠어요'?'나의 선택':report.style} · {report.occasion}
          </p>
          <ColorPalette colors={report.recommendationConditions?.skipColor?[]:report.draft?report.outfits[report.selectedOutfit??0].colors??color.colors:report.colorProfile?.colors??color.colors} compact />
          <span className="saved-date">
            {new Date(report.createdAt).toLocaleDateString("ko-KR")}
          </span>
        </div>
      </button>
      <button
        className="icon-button delete-lookbook"
        aria-label={`${report.style} ${report.occasion} 코디 0${(report.selectedOutfit ?? 0) + 1} 룩북 삭제`}
        onClick={onDelete}
      >
        <Icon name="trash" width="17" height="17" />
      </button>
    </article>
  );
}
export function ConfirmDelete({
  title,
  onCancel,
  onDelete,
}: {
  title: string;
  onCancel: () => void;
  onDelete: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="confirm-dialog acrylic"
      aria-labelledby="delete-title"
      onCancel={onCancel}
    >
      <p className="eyebrow">YOUR LOOKBOOK</p>
      <h2 id="delete-title">이 룩북을 삭제할까요?</h2>
      <p>{title} 리포트가 현재 계정 또는 게스트의 서버 룩북에서 삭제됩니다.</p>
      <div className="dialog-actions">
        <button className="secondary-button" onClick={onCancel} autoFocus>
          취소
        </button>
        <button className="primary-button" onClick={onDelete}>
          삭제하기
          <Icon name="trash" />
        </button>
      </div>
    </dialog>
  );
}
