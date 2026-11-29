import { useEffect, useState } from 'react'
import { serverLibrary } from '../services/serverLibrary'
import type { LibrarySession } from '../services/serverLibrary'
import type { StyleReport } from '../types/lookbook'

type Props = {
  session: LibrarySession | null
  localReports: StyleReport[]
  onRefresh: () => Promise<void>
  onIdentityChange: () => Promise<void>
  onDone?:()=>void
}

export function LibraryAccount({ session, localReports, onRefresh, onIdentityChange, onDone }: Props) {
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation,setConfirmation]=useState('')
  const [recovery, setRecovery] = useState('')
  const [recoveryOutput, setRecoveryOutput] = useState('')
  const [error, setError] = useState('')
  const [success,setSuccess]=useState('')
  const [busy, setBusy] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [deleting, setDeleting] = useState(false)
  const [guestReports, setGuestReports] = useState<StyleReport[]>([])
  const [guestSelected, setGuestSelected] = useState<string[]>([])

  useEffect(() => {
    let active = true
    if (session) {
      void serverLibrary.guestReports().then(result => {
        if (active) {
          setGuestReports(result.reports)
          setGuestSelected([])
        }
      }).catch(failure => {
        if (active) setError(failure instanceof Error ? failure.message : '게스트 룩북을 읽지 못했어요.')
      })
    }
    return () => { active = false }
  }, [session])

  async function act(action: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      await action()
      setPassword('')
      setConfirmation('')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : '처리하지 못했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="library-account" aria-label="룩북 계정과 저장">
    <p>{session ? session.username ? `${session.username}님의 룩북` : '로그인 전 저장한 나의 룩북' : '서버 저장을 연결하고 있어요.'}</p>
    {!session && <button onClick={() => void act(onRefresh)} disabled={busy}>연결 다시 시도</button>}
    {session && <button onClick={() => void act(onRefresh)} disabled={busy}>룩북 새로고침</button>}
    <details open><summary>{session?.username ? '계정 관리' : '로그인하여 다른 기기에서 이어보기'}</summary>
      {session?.username ? <div>
        <button disabled={busy} onClick={() => void act(async () => { await serverLibrary.logout(); setMode('login'); setDeleting(false); setRecoveryOutput(''); await onIdentityChange();setSuccess('로그아웃되었습니다.') })}>로그아웃</button>
        <button onClick={() => setDeleting(!deleting)}>계정과 서버 데이터 삭제</button>
        {deleting && <form onSubmit={event => { event.preventDefault(); void act(async () => { await serverLibrary.deleteAccount(password); setDeleting(false); await onIdentityChange() }) }}>
          <p>이 계정의 조건·추천 기록·룩북을 서버에서 삭제합니다. 비밀번호를 입력해 확인해 주세요.</p>
          <label>계정 삭제 확인 비밀번호<input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" /></label>
          <button disabled={busy}>삭제 확인</button>
        </form>}
      </div> : <form onSubmit={event => {
        event.preventDefault()
        void act(async () => {
          if(mode==='register'&&password!==confirmation)throw new Error('비밀번호 확인이 일치하지 않아요.')
          const result = await serverLibrary.authenticate(mode, { username, password, recoveryCode: recovery })
          setRecoveryOutput(result.recoveryCode ?? '')
          await onIdentityChange()
          setSuccess(mode==='register'?'회원가입이 완료됐어요.':mode==='recover'?'비밀번호를 변경했어요.':'로그인되었습니다.')
          if(mode==='login')onDone?.()
        })
      }}>
        <div className="account-modes">{(['login', 'register', 'recover'] as const).map((value, index) => <button type="button" key={value} aria-pressed={mode === value} onClick={() => {setMode(value);setError('');setSuccess('')}}>{['로그인', '계정 만들기', '비밀번호 복구'][index]}</button>)}</div>
        <label>이메일 또는 아이디<input value={username} onChange={e => setUsername(e.target.value)} maxLength={254} autoCapitalize="none" spellCheck={false} autoComplete="username" placeholder="name@example.com 또는 아이디" required /><small>이메일 주소 또는 영문·숫자와 _ . - 사용 · 아이디는 3~40자</small></label>
        <label>{mode === 'recover' ? '새 비밀번호' : '비밀번호'}<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={4} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /><small>4~128자로 입력해 주세요.</small></label>
        {mode==='register'&&<label>비밀번호 확인<input type="password" value={confirmation} onChange={e=>setConfirmation(e.target.value)} minLength={4} maxLength={128} autoComplete="new-password" required/></label>}
        {mode === 'recover' && <label>복구 코드<input type="password" value={recovery} onChange={e => setRecovery(e.target.value)} required autoComplete="off" /></label>}
        <button disabled={busy}>{busy ? '처리 중…' : mode === 'login' ? '로그인하고 이어보기' : mode === 'register' ? '계정 만들고 이어보기' : '새 비밀번호로 변경'}</button>
        <small>이 로컬 서비스의 계정입니다. 다른 기기에서는 같은 서버와 계정으로 접속해야 합니다.</small>
      </form>}
    </details>
    {success&&<div className="account-success" role="status"><strong>{success}</strong>{session?.username&&<button onClick={onDone}>내 룩북으로 가기 →</button>}</div>}
    {recoveryOutput && <div className="account-recovery-output" role="status"><p>비밀번호 복구 코드입니다. 안전한 곳에 별도로 보관해 주세요. 사용 후에는 새 코드로 교체됩니다.</p><output>{recoveryOutput}</output><button onClick={() => {setRecoveryOutput('');onDone?.()}}>코드 보관 완료 · 룩북 열기 →</button></div>}
    {localReports.length > 0 && <details><summary>기존 브라우저 룩북 가져오기 ({localReports.length})</summary>
      <p>가져올 항목을 선택해 주세요. 서버 저장에 성공해도 브라우저 원본은 보존됩니다.</p>
      {localReports.map(report => <label key={report.id}><input type="checkbox" checked={selected.includes(report.id)} onChange={e => setSelected(previous => e.target.checked ? [...previous, report.id] : previous.filter(id => id !== report.id))} />{report.outfits[report.selectedOutfit ?? 0]?.title} · {report.occasion}</label>)}
      <button disabled={busy || !session || selected.length === 0} onClick={() => void act(async () => {
        await serverLibrary.importReports(localReports.filter(report => selected.includes(report.id)))
        setSelected([])
        await onRefresh()
      })}>선택한 룩북 가져오기</button>
    </details>}
    {session?.username && session.guestImportAvailable && guestReports.length > 0 && <details><summary>로그인 전 게스트 룩북 가져오기 ({guestReports.length})</summary>
      <p>이 브라우저의 로그인 전 룩북 중 계정으로 옮길 항목을 선택해 주세요.</p>
      {guestReports.map(report => <label key={report.id}><input type="checkbox" checked={guestSelected.includes(report.id)} onChange={e => setGuestSelected(previous => e.target.checked ? [...previous, report.id] : previous.filter(id => id !== report.id))} />{report.outfits[report.selectedOutfit ?? 0]?.title} · {report.occasion}</label>)}
      <button disabled={busy || guestSelected.length === 0} onClick={() => void act(async () => {
        await serverLibrary.importGuest(guestSelected)
        setGuestSelected([])
        await onRefresh()
      })}>선택한 게스트 룩북 가져오기</button>
    </details>}
    {error && <p role="alert">{error}</p>}
  </section>
}
