import {serverLibrary} from './serverLibrary'
import type {ColorProfile,PhotoAsset} from '../types/studio'
import type {ReportConditions} from '../types/lookbook'
export type PersonalSuggestion={slot:'hairColor'|'lip'|'blush'|'eye'|'glasses'|'accessory';optionId:string;title:string;colorName:string;hex:string;reason:string;application:string}
export type PersonalStyleResult={id:string;profile:ColorProfile;provider:'GEMINI';model:string;candidateId?:string;analysis:{styleReference?:'man'|'woman'|'unisex';faceVisible:boolean;tone:string;confidence:'low'|'medium';observations:string;limitations:string;suggestions:PersonalSuggestion[]}}
let currentPhoto:PhotoAsset|null=null
export function setPersonalPhoto(photo:PhotoAsset|null){currentPhoto=photo}
export function personalPhoto(){return currentPhoto}
export async function personalRequest<T>(path:string,body?:unknown,signal?:AbortSignal):Promise<T>{
 const session=await serverLibrary.currentSession()
 const response=await fetch('/api/library/'+path,{method:body?'POST':'GET',credentials:'same-origin',headers:body?{'Content-Type':'application/json','X-CSRF-Token':session.csrf}:{},body:body?JSON.stringify(body):undefined,signal})
 const value=await response.json()
 if(!response.ok)throw new Error(value.message??'Gemini 연결을 확인해 주세요.')
 return value
}
async function preparePhoto(url:string){
 const image=await createImageBitmap(await (await fetch(url)).blob())
 try{
  const canvas=document.createElement('canvas'),scale=Math.min(1,768/Math.max(image.width,image.height))
  canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale)
  const context=canvas.getContext('2d');if(!context)throw new Error('사진을 준비하지 못했습니다.')
  context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0,canvas.width,canvas.height)
  for(const quality of [.8,.65,.45,.25]){const data=canvas.toDataURL('image/jpeg',quality).split(',')[1];if(data.length<=210000)return data}
  throw new Error('사진 크기를 줄여 다시 선택해 주세요.')
 }finally{image.close()}
}
export async function analyzePersonalStyle({photo,analysisId,conditions,candidateId,signal,requestKey}:{photo?:PhotoAsset|null;analysisId?:string;conditions:ReportConditions;candidateId?:string;signal?:AbortSignal;requestKey:string}){
 return personalRequest<PersonalStyleResult>('personal-style',{requestKey,consent:true,conditions,candidateId,...(photo?{photo:await preparePhoto(photo.url)}:{analysisId})},signal)
}
