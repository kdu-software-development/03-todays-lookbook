import { isPreferenceEvidence } from '../data/preferenceEvidence.ts'
import { outfitCatalog } from '../data/outfitCatalog.ts'
import { knownReferenceImages } from '../data/toneReferences.ts'
import { toneFor } from '../data/tones.ts'
import { isLookDraft, wardrobe } from '../data/curation.ts'
import type { ColorProfile, TryOnReceipt } from "../types/studio";
import type { ReportConditions, StyleReport } from "../types/lookbook";
import { seasonKeys } from "../data/mock.ts";

const STORAGE_KEY = "todays-lookbook.reports.v1";
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;
const isText = (v: unknown): v is string =>
  typeof v === "string" && v.length <= 2000;
const isItems = (v: unknown) =>
  Array.isArray(v) &&
  v.length <= 20 &&
  v.every((x) => isObject(x) && isText(x.label) && isText(x.value));
const isColors = (v: unknown) =>
  Array.isArray(v) &&
  v.length <= 10 &&
  v.every(
    (x) =>
      isObject(x) &&
      isText(x.name) &&
      typeof x.hex === "string" &&
      /^#[0-9a-f]{6}$/i.test(x.hex),
  );
function isCatalogConditions(v:Record<string,unknown>){
 const ids=new Set(outfitCatalog.map(o=>o.id))
 return (v.productMatch===undefined||v.productMatch==='EXACT_STYLE')&&(v.wearingSeason===undefined||seasonKeys.includes(v.wearingSeason as ReportConditions['season']))&&(v.preferenceEvidence===undefined||isPreferenceEvidence(v.preferenceEvidence,v.likedOutfits??[]))&&(v.catalogVersion===undefined||v.catalogVersion===1)&&['skipColor','excludeSkirt','strictBudget'].every(k=>v[k]===undefined||typeof v[k]==='boolean')&&['likedOutfits','dislikedOutfits'].every(k=>v[k]===undefined||(Array.isArray(v[k])&&v[k].length<=100&&v[k].every(id=>typeof id==='string'&&ids.has(id))))
}
function isColorProfile(v: unknown): v is ColorProfile {
  return isObject(v) && (v.tone===undefined||toneFor(v.tone)?.season===v.season) && (v.season === null || seasonKeys.includes(v.season as ColorProfile['season'] & string)) && isColors(v.colors) && isText(v.description) && ['USER','DEMO','REAL'].includes(v.source as string) && isText(v.updatedAt) && !Number.isNaN(Date.parse(v.updatedAt));
}
function isReceipt(v: unknown): v is TryOnReceipt {
  return isObject(v) && isText(v.jobId) && v.source === 'DEMO' && v.inputRef === 'studio-demo-before' && v.resultRef === 'studio-demo-after' && v.kind === 'clothes' && isText(v.option) && [0,1,2].includes(v.outfitIndex as number) && isText(v.createdAt) && !Number.isNaN(Date.parse(v.createdAt));
}
export function isReport(v: unknown): v is StyleReport {
  return (
    isObject(v) &&
    v.version === 1 &&
    (v.directEntry === undefined || typeof v.directEntry === 'boolean') &&
    v.source === "mock" &&
    isText(v.id) &&
    isText(v.createdAt) &&
    !Number.isNaN(Date.parse(v.createdAt)) &&
    seasonKeys.includes(v.season as StyleReport["season"]) &&
    (v.reference===undefined||['man','woman','unisex'].includes(v.reference as string)) &&
    isText(v.style) &&
    (v.recommendationConditions===undefined||(isPreferences(v.recommendationConditions)&&isObject(v.recommendationConditions)&&seasonKeys.includes((v.recommendationConditions as Record<string,unknown>).season as StyleReport["season"]))) &&
    isText(v.occasion) &&
    (v.colorProfile === undefined || (isColorProfile(v.colorProfile) && v.colorProfile.season === v.season)) &&
    (v.tryOn === undefined || isReceipt(v.tryOn)) &&
    (v.draft === undefined || (isLookDraft(v.draft) && v.draft.season === v.season)) &&
    (v.parentReportId === undefined || isText(v.parentReportId)) &&
    (v.budget === undefined ||
      ["any", "50000", "100000", "200000", "300000"].includes(v.budget as string)) &&
    (v.variant === undefined ||
      (Number.isInteger(v.variant) && (v.variant as number) >= 0)) &&
    (v.selectedOutfit === undefined ||
      [0, 1, 2].includes(v.selectedOutfit as number)) &&
    (v.originId === undefined || isText(v.originId)) &&
    Array.isArray(v.outfits) &&
    v.outfits.length >= 1 && v.outfits.length <= 3 &&
    v.outfits.every(
      (x) =>
        isObject(x) &&
        isText(x.title) &&
        isText(x.subtitle) &&
        (outfitCatalog.some(o=>o.image===x.image) || knownReferenceImages.has(x.image as string) || [
          "/images/minimal.jpg",
          "/images/editorial.jpg",
          "/images/city.jpg",
          "/images/studio/creator-atlas-v1.png#cell-0-0",
          "/images/studio/creator-atlas-v1.png#cell-1-0",
          "/images/studio/creator-atlas-v1.png#cell-2-0",
        ].includes(x.image as string) || /^\/images\/curation\/v1\/(spring|summer|autumn|winter)-[0-2]\.webp$/.test(x.image as string) || /^\/images\/curation\/occasion-v1\/(spring|summer|autumn|winter)-[3-5]\.jpg$/.test(x.image as string) || /^\/images\/interactive-v1\/woman-(spring|summer|autumn|winter)-[0-5]\.jpg$/.test(x.image as string)) &&
        (x.referenceRow===undefined||(Number.isInteger(x.referenceRow)&&Number(x.referenceRow)>=0&&Number(x.referenceRow)<=5)) &&
        (x.referenceCaption===undefined||isText(x.referenceCaption)) &&
        (x.referenceSource===undefined||(typeof x.referenceSource==='string'&&(/^https:\/\/www\.pexels\.com\/photo\/\d+\/$/.test(x.referenceSource)||outfitCatalog.some(o=>o.source===x.referenceSource&&o.image===x.image)))) &&
        (x.previewKind === undefined || ["reference","composition"].includes(x.previewKind as string)) &&
        (x.itemIds === undefined || (Array.isArray(x.itemIds) && x.itemIds.length<=4 && x.itemIds.every(id=>wardrobe.some(w=>w.id===id)))) &&
        isItems(x.pieces) &&
        isText(x.reason) &&
        (x.colors === undefined || isColors(x.colors)),
    ) &&
    Array.isArray(v.details) &&
    v.details.length === 4 &&
    (v.draft===undefined || (Array.isArray(v.outfits) && isObject(v.outfits[Number(v.selectedOutfit??0)]) && v.outfits[Number(v.selectedOutfit??0)].previewKind==='composition' && JSON.stringify(v.outfits[Number(v.selectedOutfit??0)].itemIds)===JSON.stringify((v.draft as import('../data/curation').LookDraft).itemIds))) &&
    v.details.every(
      (x) =>
        isObject(x) &&
        isText(x.title) &&
        isText(x.english) &&
        isText(x.description) &&
        isColors(x.colors) &&
        isItems(x.items),
    )
  );
}

const PROFILE_KEY = "todays-lookbook.profile.v1";
const PREFERENCES_KEY = 'todays-lookbook.preferences.v1';
type Preferences=Omit<ReportConditions,'season'|'colorProfile'>;
function isPreferences(v:unknown):v is Preferences {
 return isObject(v)&&isCatalogConditions(v)&&isText(v.style)&&isText(v.occasion)&&['any','50000','100000','200000','300000'].includes(v.budget as string)&&(v.reference===undefined||['man','woman','unisex'].includes(v.reference as string));
}
export function loadPreferences():{preferences:Preferences|null;error:string}{
 try{const raw=localStorage.getItem(PREFERENCES_KEY);if(!raw)return {preferences:null,error:''};const value:unknown=JSON.parse(raw);if(!isPreferences(value))throw new Error();return {preferences:value,error:''}}
 catch{return {preferences:null,error:'선택 조건을 읽지 못했어요. 기존 데이터는 보존했습니다.'}}
}
export function persistPreferences(preferences:Preferences){
 if(!isPreferences(preferences))throw new Error('선택 조건을 확인해 주세요.');
 try{localStorage.setItem(PREFERENCES_KEY,JSON.stringify(Object.fromEntries(Object.entries(preferences).filter(([key])=>['productMatch','wearingSeason','style','occasion','budget','reference','catalogVersion','skipColor','likedOutfits','dislikedOutfits','excludeSkirt','strictBudget','preferenceEvidence'].includes(key)))))}
 catch{throw new Error('선택 조건을 저장하지 못했어요. 현재 화면에서는 계속 사용할 수 있어요.')}
}
export function loadProfile(): {
  profile: ReportConditions | null;
  error: string;
} {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { profile: null, error: "" };
    const p: unknown = JSON.parse(raw);
    if (
      !isObject(p) ||
      !seasonKeys.includes(p.season as ReportConditions["season"]) ||
      (p.reference!==undefined&&!['man','woman','unisex'].includes(p.reference as string)) ||
      !isText(p.style) ||
      !isText(p.occasion) ||
      (p.colorProfile !== undefined && (!isColorProfile(p.colorProfile) || p.colorProfile.season !== p.season)) ||
      !["any", "50000", "100000", "200000", "300000"].includes(p.budget as string)
    )
      throw new Error("Invalid profile");
    return { profile: p as ReportConditions, error: "" };
  } catch {
    return {
      profile: null,
      error:
        "컬러 프로필을 불러오지 못했어요. 기존 데이터는 보존했습니다. 브라우저 저장 설정을 확인해 주세요.",
    };
  }
}
export function clearProfile() { localStorage.removeItem(PROFILE_KEY); }
export function persistProfile(profile: ReportConditions) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    throw new Error(
      "컬러 프로필을 저장하지 못했어요. 현재 세션에서는 계속 사용할 수 있습니다.",
    );
  }
}
export function loadReports(): { reports: StyleReport[]; error: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { reports: [], error: "" };
    const data: unknown = JSON.parse(raw);
    if (
      !Array.isArray(data) ||
      data.length > 50 ||
      !data.every(isReport) ||
      new Set(data.map((r) => r.id)).size !== data.length
    )
      throw new Error("Invalid saved data");
    return { reports: data, error: "" };
  } catch {
    return {
      reports: [],
      error:
        "저장 공간에 접근할 수 없거나 저장 형식이 올바르지 않습니다. 기존 데이터는 변경하지 않았어요. 브라우저 저장 설정을 확인해 주세요.",
    };
  }
}
export function persistReports(reports: StyleReport[]) {
  if (reports.length > 50)
    throw new Error(
      "룩북은 최대 50개까지 저장할 수 있어요. 이전 룩북을 삭제한 후 다시 시도해 주세요.",
    );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch {
    throw new Error(
      "룩북을 저장하지 못했어요. 브라우저 저장 공간과 권한을 확인한 후 다시 시도해 주세요.",
    );
  }
}
