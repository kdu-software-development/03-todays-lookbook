import type { LookDraft } from '../data/curation'
import type { Season, Swatch, StyleReport } from './lookbook'
export type DataMode = 'REAL' | 'DEMO' | 'UNAVAILABLE'
export type JobPhase = 'IDLE' | 'VALIDATING' | 'UPLOADING' | 'QUEUED' | 'PROCESSING' | 'RENDERING' | 'SUCCEEDED' | 'FAILED' | 'TIMED_OUT' | 'EXPIRED' | 'UNAVAILABLE'
export type DemoScenario = 'success' | 'failure' | 'timeout' | 'balance' | 'expired'
export type ColorProfile = { analysisId?:string; tone?:import('../data/tones').ToneId; season: Season | null; colors: Swatch[]; description: string; source: 'USER' | 'DEMO' | 'REAL'; updatedAt: string }
export type PhotoAsset = { id: string; url: string; purpose: 'face' | 'body'; source: 'USER' | 'DEMO'; kind: 'original' | 'generated'; temporary: boolean; metadataRemoved: boolean; side?: 'before' | 'after' }
export type TryOnKind = 'clothes' | 'hair' | 'makeup' | 'glasses'
export type TryOnContext = { report: StyleReport; outfitIndex: number; piece?: { label: string; value: string }; kind: TryOnKind; draft?:LookDraft }
export type TryOnInput = { report: StyleReport; input: PhotoAsset; context: { reportId: string; outfitIndex: number; outfitTitle: string; itemLabel: string; kind: TryOnKind; option: string; draftKey?:string }; mode: DataMode; scenario: DemoScenario }
export type TryOnResult = { inputId: string; before: PhotoAsset; after: PhotoAsset; context: TryOnInput['context']; source: 'DEMO' | 'REAL'; createdAt: string; expiresAt: string | null; alignment: 'unaligned' | 'aligned' }
export type TryOnReceipt = { jobId: string; source: 'DEMO'; inputRef: 'studio-demo-before'; resultRef: 'studio-demo-after'; kind: 'clothes'; option: string; outfitIndex: number; createdAt: string }
export type Product = { id: string; source: 'REAL' | 'DEMO'; seller: '무신사' | '29CM'; brand: string; name: string; url: string; image: string; price: number; currency: 'KRW'; verifiedAt: string; relationship: 'exact' | 'alternative' }
export type Capability = { feature: string; realAvailable: boolean; reason: string; message: string; accountUnitsVerified: false }
