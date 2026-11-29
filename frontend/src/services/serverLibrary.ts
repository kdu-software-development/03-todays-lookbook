import type { ReportConditions, StyleReport } from '../types/lookbook'
import type { Outfit } from '../types/lookbook'
import { StudioError } from './jobs.ts'

export type LibrarySession = {
  csrf: string
  username: string | null
  guestImportAvailable: boolean
}

export type ServerRecommendation = {
  id: string
  conditions: ReportConditions
  outfits: Outfit[]
  engineSource: 'RULE_BASED' | 'REAL_PROVIDER'
  policyVersion: string
}

class ServerLibrary {
  private session: Promise<LibrarySession> | null = null
  private revision = 0
  private writes: Promise<unknown> = Promise.resolve()
  private generation = 0

  async currentSession(): Promise<LibrarySession> {
    if (!this.session) {
      this.session = this.request<LibrarySession>('/session').catch(error => {
        this.session = null
        throw error
      })
    }
    return this.session
  }

  private async request<T>(path: string, method = 'GET', data?: unknown, signal?: AbortSignal): Promise<T> {
    const headers: Record<string, string> = {}
    if (method !== 'GET') {
      const current = await this.currentSession()
      headers['X-CSRF-Token'] = current.csrf
      headers['Content-Type'] = 'application/json'
    }
    const response = await fetch(`/api/library${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: data === undefined ? undefined : JSON.stringify(data),
      signal,
    })
    const value = await response.json()
    if (!response.ok) throw new StudioError('FAILED', typeof value.message === 'string' ? value.message : '서버와 연결하지 못했습니다. 다시 시도해 주세요.')
    return value as T
  }

  async load() {
    const session = await this.currentSession()
    const [preferences, looks] = await Promise.all([
      this.request<{ revision: number; value: ReportConditions | null }>('/preferences'),
      this.request<{ reports: StyleReport[] }>('/looks'),
    ])
    this.revision = preferences.revision
    return { session, conditions: preferences.value, reports: looks.reports }
  }

  savePreferences(conditions: ReportConditions) {
    const generation = this.generation
    const snapshot = structuredClone(conditions)
    const write = this.writes.catch(() => {}).then(async () => {
      if (generation !== this.generation) return
      const result = await this.request<{ revision: number }>('/preferences', 'PUT', {
        value: snapshot,
        revision: this.revision,
      })
      if (generation === this.generation) this.revision = result.revision
    })
    this.writes = write
    return write
  }

  async authenticate(mode: 'login' | 'register' | 'recover', data: Record<string, string>) {
    const result = await this.request<{ username: string; recoveryCode?: string }>(`/account/${mode}`, 'POST', data)
    this.invalidate()
    return result
  }

  async logout() {
    await this.request('/account/logout', 'POST', {})
    this.invalidate()
  }

  async deleteAccount(password: string) {
    await this.request('/account', 'DELETE', { password })
    this.invalidate()
  }

  private invalidate() {
    this.generation += 1
    this.session = null
    this.revision = 0
    this.writes = Promise.resolve()
  }

  recommend(conditions: ReportConditions, signal: AbortSignal, requestKey: string, engine?:'GEMINI'|'RULE_BASED') {
    return this.request<ServerRecommendation>('/recommendations', 'POST', { conditions, requestKey, ...(engine?{engine}:{}) }, signal)
  }

  save(report: StyleReport) {
    return this.request(`/looks/${encodeURIComponent(report.id)}`, 'PUT', report)
  }

  remove(id: string) {
    return this.request(`/looks/${encodeURIComponent(id)}`, 'DELETE', {})
  }

  importReports(reports: StyleReport[]) {
    return this.request('/import', 'POST', { reports })
  }

  guestReports() {
    return this.request<{ reports: StyleReport[] }>('/guest-looks')
  }

  importGuest(ids: string[]) {
    return this.request('/import-guest', 'POST', { ids })
  }
}

export const serverLibrary = new ServerLibrary()
