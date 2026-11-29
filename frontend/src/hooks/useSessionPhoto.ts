import {setPersonalPhoto} from '../services/personalStyle'
import { useEffect, useRef, useState } from 'react'
import type { PhotoAsset } from '../types/studio'
import { demoPhoto, demoSelfie } from '../services/studioDemo'
import {identifyColorDemo} from '../services/colorDemoFiles'
export function useSessionPhoto(purpose: PhotoAsset['purpose']) {
  const [asset,setAsset]=useState<PhotoAsset|null>(null)
  useEffect(()=>{if(purpose==='face')setPersonalPhoto(asset);return()=>{if(purpose==='face')setPersonalPhoto(null)}},[asset,purpose])
  const [error,setError]=useState('')
  const [validating,setValidating]=useState(false)
  const generation=useRef(0)
  const liveUrl=useRef('')
  useEffect(()=>()=>{generation.current++;if(liveUrl.current)URL.revokeObjectURL(liveUrl.current)},[])
  function release(){if(liveUrl.current)URL.revokeObjectURL(liveUrl.current);liveUrl.current=''}
  function clear(){generation.current++;release();setAsset(null);setError('');setValidating(false)}
  function useDemo(person:'man'|'woman'|'prepared'='man'){clear();setAsset(person==='prepared'?demoPhoto(purpose):demoSelfie(purpose,person))}
  async function pick(file:File){
    const token=++generation.current;setError('');setValidating(true)
    try{
      if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('JPG, PNG, WebP 사진을 선택해 주세요.')
      if(!file.size||file.size>10*1024*1024)throw new Error('사진은 10MB 이하의 비어 있지 않은 파일이어야 해요.')
      const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'})
      if(bitmap.width>8192||bitmap.height>8192||bitmap.width*bitmap.height>32000000){bitmap.close();throw new Error('사진 크기가 너무 커요. 가로·세로 8192px 이하의 사진을 선택해 주세요.')}
      bitmap.close()
      const demo=await identifyColorDemo(await file.arrayBuffer())
      if(token!==generation.current)return
      release();const url=URL.createObjectURL(file);liveUrl.current=url
      setAsset({id:demo?demo.id+':'+purpose:crypto.randomUUID(),url,purpose,source:demo?'DEMO':'USER',kind:'original',temporary:true,metadataRemoved:false})
    }catch(e){if(token===generation.current)setError(e instanceof Error?e.message:'사진을 읽을 수 없어요. 다른 사진을 선택해 주세요.')}
    finally{if(token===generation.current)setValidating(false)}
  }
  return {asset,error,validating,pick,clear,useDemo}
}
export type SessionPhoto = ReturnType<typeof useSessionPhoto>
