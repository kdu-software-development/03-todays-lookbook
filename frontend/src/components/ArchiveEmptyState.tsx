import {EmptyState, PrimaryButton} from './ui'

export function ArchiveEmptyState({ready,onStart}:{ready:boolean;onStart:()=>void}) {
  if(!ready) return <p role="status" className="storage-note">서버 연결 후 저장한 룩북을 표시합니다.</p>
  return <EmptyState title="아직, 비어 있는 페이지." description="마음에 드는 스타일을 발견하고 첫 번째 룩북을 간직해 보세요."><PrimaryButton onClick={onStart}>첫 번째 스타일 찾기</PrimaryButton></EmptyState>
}
