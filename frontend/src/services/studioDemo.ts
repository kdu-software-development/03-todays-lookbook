import { CREATOR_ATLAS } from '../data/creator.ts'
import type { ColorProfile, DemoScenario, PhotoAsset, TryOnInput, TryOnResult } from '../types/studio.ts'
import {colorDemoCases} from '../data/colorDemoCases.ts'
import {tones} from '../data/tones.ts'
import { delay, StudioError } from './jobs.ts'
export const DEMO_PAIR = '/images/studio/creator-atlas-v1.png'
export const demoPhoto = (purpose: PhotoAsset['purpose']): PhotoAsset => ({ id: 'studio-demo-before', url: DEMO_PAIR, purpose, source: 'DEMO', kind: 'original', temporary: false, metadataRemoved: true, side: 'before' })
export const demoSelfie=(purpose:PhotoAsset['purpose'],person:'man'|'woman'):PhotoAsset=>{
 const example=colorDemoCases.find(c=>c.person===person)!
 return {id:example.id+':'+purpose,url:example.image,purpose,source:'DEMO',kind:'original',temporary:false,metadataRemoved:false}
}
export const demoScenarios: Record<DemoScenario,string> = { success:'정상 완료', failure:'실패', timeout:'시간 초과', balance:'잔액 부족', expired:'결과 만료' }
async function demoWork(scenario: DemoScenario, signal: AbortSignal) {
  if(scenario==='timeout')await delay(10000,signal)
  if(signal.aborted)throw new DOMException('Stopped','AbortError')
  if(scenario === 'failure') throw new StudioError('FAILED','데모 오류를 재현했어요. 사진과 이전 결과는 그대로입니다.')
  if(scenario === 'balance') throw new StudioError('UNAVAILABLE','잔액 부족 상황의 데모입니다. 실제 Perfect Corp. 잔액을 조회한 결과가 아닙니다.')
  if(scenario === 'expired') throw new StudioError('EXPIRED','결과 이미지 만료 상황의 데모입니다. 깨진 이미지를 표시하지 않습니다.')
}
export async function analyzeColorDemo(input: {assetId:string;scenario:DemoScenario}, signal:AbortSignal): Promise<ColorProfile> {
  await demoWork(input.scenario,signal)
  const example=colorDemoCases.find(c=>c.id===input.assetId.split(':')[0])
  if(!example)return {season:null,colors:[],source:'DEMO',description:'등록한 사진의 실제 컬러 분석은 아직 연결되지 않았어요. 시연 폴더의 사진을 선택하거나 컬러를 직접 설정해 주세요.',updatedAt:new Date().toISOString()}
  const tone=tones[example.tone]
  return {season:tone.season,tone:tone.id,colors:tone.colors,description:tone.description,source:'DEMO',updatedAt:new Date().toISOString()}
}
export async function decodeImage(url:string, signal:AbortSignal) {
  if(signal.aborted) throw new DOMException('Stopped','AbortError')
  const img=new Image(); img.src=url
  await img.decode()
  if(signal.aborted) throw new DOMException('Stopped','AbortError')
  if(!img.naturalWidth) throw new StudioError('FAILED','결과 이미지를 표시할 수 없어요. 다시 시도해 주세요.')
}
export function makeTryOnTask(decode=decodeImage) {
  return async (input:TryOnInput,signal:AbortSignal,phase:(phase:'PROCESSING'|'RENDERING')=>void):Promise<TryOnResult> => {
    if(input.mode!=='DEMO') throw new StudioError('UNAVAILABLE','실제 가상 적용은 API·권한·사용량 승인이 확인되지 않아 잠겨 있습니다. 사진은 전송하지 않았습니다.')
    if(input.input.source!=='DEMO'||input.input.id!=='studio-demo-before'||input.input.url!==DEMO_PAIR) throw new StudioError('UNAVAILABLE','내 사진의 실제 합성은 아직 연결되지 않았어요. 예시 인물로 데모를 시작하면 비교 UI를 확인할 수 있습니다. 내 사진을 다른 사람의 결과로 바꾸지 않습니다.')
    if(input.context.kind!=='clothes') throw new StudioError('UNAVAILABLE','이 카테고리는 추천 정보를 제공하지만, 가상 적용은 아직 연결되지 않았어요. 의류 데모로 비교 흐름을 확인할 수 있습니다.')
    await demoWork(input.scenario,signal)
    phase('RENDERING')
    await decode(CREATOR_ATLAS,signal)
    return {inputId:input.input.id,before:input.input,after:{...input.input,id:'studio-demo-after',kind:'generated',side:'after'},context:input.context,source:'DEMO',createdAt:new Date().toISOString(),expiresAt:null,alignment:'unaligned'}
  }
}
export const tryOnDemo = makeTryOnTask()
