import type { Capability } from '../types/studio'
export async function fetchCapabilities(signal:AbortSignal):Promise<Capability[]> {
  const response=await fetch('/api/capabilities',{signal})
  if(!response.ok)throw new Error('서버 상태를 확인할 수 없습니다.')
  const data:unknown=await response.json()
  if(typeof data!=='object'||!data||!('capabilities' in data)||!Array.isArray(data.capabilities))throw new Error('서버 상태 응답을 확인할 수 없습니다.')
  return data.capabilities.filter((c):c is Capability=>typeof c==='object'&&c!==null&&(c.realAvailable===false||(c.feature==='recommendation'&&c.realAvailable===true))&&typeof c.feature==='string'&&typeof c.reason==='string'&&typeof c.message==='string'&&c.accountUnitsVerified===false)
}
