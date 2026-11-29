import type { PreferenceEvidence } from '../data/preferenceEvidence'
import type { LookDraft } from '../data/curation'
import type { ColorProfile, TryOnReceipt } from "./studio";
export type Season = "spring" | "summer" | "autumn" | "winter";
export type Route =
  | "home"
  | "analysis"
  | "color"
  | "styling"
  | "report"
  | "lookbook"
  | "tryon";
export type Swatch = { name: string; hex: string };
export type Budget = "any" | "50000" | "100000" | "200000" | "300000";
export type ReferenceView='man'|'woman'|'unisex';
export type ReportConditions = {
  wearingSeason?:Season;
  productMatch?:'EXACT_STYLE';
  preferenceEvidence?:PreferenceEvidence;
  catalogVersion?:1;
  skipColor?:boolean;
  likedOutfits?:string[];
  dislikedOutfits?:string[];
  excludeSkirt?:boolean;
  strictBudget?:boolean;

  reference?:ReferenceView;
  season: Season;
  style: string;
  occasion: string;
  budget: Budget;
  colorProfile?: ColorProfile;
};
export type PersonalColor = {
  season: Season;
  label: string;
  english: string;
  description: string;
  colors: Swatch[];
};
export type Outfit = {
  recommendationRole?:string;
  evidence?:{selectedExampleIds:string[];confirmedAttributes:string[];observedAttributes:string[];occasionMatch:boolean;paletteCompared:boolean;priceStatus:'UNVERIFIED'|'PARTIAL'|'COMPLETE'};
  candidateId?:string;
  contentVersion?:number;
  referenceRow?:number;
  referenceCaption?:string;
  referenceSource?:string;
  title: string;
  subtitle: string;
  image: string;
  pieces: { label: string; value: string }[];
  reason: string;
  colors?: Swatch[];
  itemIds?: string[];
  previewKind?: "reference"|"composition";
};
export type StylingDetail = {
  title: string;
  english: string;
  description: string;
  colors: Swatch[];
  items: { label: string; value: string }[];
};
export type StyleReport = {
  serverRunId?:string;
  engineSource?:'RULE_BASED'|'REAL_PROVIDER';
  policyVersion?:string;
  recommendationConditions?:ReportConditions;

  directEntry?:boolean;
  reference?:ReferenceView;
  version: 1;
  id: string;
  source: "mock";
  createdAt: string;
  season: Season;
  style: string;
  occasion: string;
  outfits: Outfit[];
  details: StylingDetail[];
  budget?: Budget;
  variant?: number;
  selectedOutfit?: number;
  originId?: string;
  colorProfile?: ColorProfile;
  tryOn?: TryOnReceipt;
  draft?: LookDraft;
  parentReportId?: string;
};
