export class StudioError extends Error {
  readonly code: 'FAILED' | 'TIMED_OUT' | 'EXPIRED' | 'UNAVAILABLE'
  constructor(code: 'FAILED' | 'TIMED_OUT' | 'EXPIRED' | 'UNAVAILABLE', message: string) { super(message); this.name = 'StudioError'; this.code = code }
}
export type Phase = 'IDLE' | 'PROCESSING' | 'RENDERING' | 'SUCCEEDED' | 'FAILED' | 'TIMED_OUT' | 'EXPIRED' | 'UNAVAILABLE'
export type JobResult<I,R> = { value: R; input: I; id: string }
export type JobState<I,R> = { phase: Phase; input: I | null; result: JobResult<I,R> | null; error: string; id: string | null }
export type JobTask<I,R> = (input: I, signal: AbortSignal, phase: (phase: 'PROCESSING' | 'RENDERING') => void) => Promise<R>
export class JobCoordinator<I,R> {
  private state: JobState<I,R> = { phase: 'IDLE', input: null, result: null, error: '', id: null }
  private listeners = new Set<() => void>()
  private active: { key: string; token: number; controller: AbortController; promise: Promise<boolean> } | null = null
  private generation = 0
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => this.listeners.delete(listener) }
  getSnapshot = () => this.state
  private update(next: JobState<I,R>) { this.state = next; this.listeners.forEach(listener => listener()) }
  cancel = () => {
    const active = this.active
    this.generation++
    this.active = null
    active?.controller.abort()
    if (active || this.state.error || this.state.phase !== 'IDLE') this.update({ ...this.state, phase: 'IDLE', error: '' })
  }
  run = (key: string, input: I, task: JobTask<I,R>, timeoutMs = 10000): Promise<boolean> => {
    if (this.active) return this.active.key === key ? this.active.promise : Promise.resolve(false)
    const snapshot = structuredClone(input)
    const token = ++this.generation
    const controller = new AbortController()
    const id = crypto.randomUUID()
    this.update({ ...this.state, phase: 'PROCESSING', input: snapshot, error: '', id })
    let timer: ReturnType<typeof setTimeout>
    let removeAbort = () => {}
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new StudioError('TIMED_OUT', '대기 한도를 넘겼어요. 기존 결과는 보존했습니다. 실제 외부 작업의 실패나 과금 취소를 뜻하지는 않습니다.')), timeoutMs)
      const onAbort = () => reject(new DOMException('Stopped', 'AbortError'))
      controller.signal.addEventListener('abort', onAbort, { once: true })
      removeAbort = () => controller.signal.removeEventListener('abort', onAbort)
    })
    const operation = Promise.resolve().then(() => task(snapshot, controller.signal, phase => {
      if (this.generation === token && !controller.signal.aborted) this.update({ ...this.state, phase })
    }))
    const promise = Promise.race([operation, deadline]).then(value => {
      if (this.generation !== token || controller.signal.aborted) return false
      this.update({ ...this.state, phase: 'SUCCEEDED', result: { value, input: snapshot, id }, error: '' })
      return true
    }).catch(error => {
      if (this.generation !== token || controller.signal.aborted) return false
      const known = error instanceof StudioError ? error : new StudioError('FAILED', '결과를 준비하지 못했어요. 입력과 이전 결과는 유지됩니다.')
      this.update({ ...this.state, phase: known.code, error: known.message })
      controller.abort()
      return false
    }).finally(() => {
      clearTimeout(timer); removeAbort()
      if (this.active?.token === token) this.active = null
    })
    this.active = { key, token, controller, promise }
    return promise
  }
}
export function delay(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve,reject)=>{
    if(signal.aborted) return reject(new DOMException('Stopped','AbortError'))
    const onAbort=()=>{clearTimeout(timer);reject(new DOMException('Stopped','AbortError'))}
    const timer=setTimeout(()=>{signal.removeEventListener('abort',onAbort);resolve()},ms)
    signal.addEventListener('abort',onAbort,{once:true})
  })
}
