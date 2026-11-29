export type Health = { status: 'ok'; service: string }

export async function getHealth(): Promise<Health> {
  const response = await fetch('/api/health', { signal: AbortSignal.timeout(5000) })
  if (!response.ok) throw new Error('서버 응답을 확인할 수 없습니다.')
  const data: unknown = await response.json()
  if (typeof data !== 'object' || data === null || !('status' in data) || data.status !== 'ok' || !('service' in data) || typeof data.service !== 'string') {
    throw new Error('서버 응답 형식이 올바르지 않습니다.')
  }
  return data as Health
}
