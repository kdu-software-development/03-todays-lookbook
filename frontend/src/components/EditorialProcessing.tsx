/** Visual treatment follows the actual job state; it makes no recognition claims. */
export function EditorialProcessing({title='MY COLOR EDIT',message,variant='look'}:{title?:string;message:string;variant?:'look'|'color'}) {
  if(variant==='color')return <div className="color-analysis-overlay">
    <div className="analysis-registration" aria-hidden="true"><i/><i/><i/><i/></div>
    <div className="analysis-scan-travel" aria-hidden="true"><span/></div>
    <div className="analysis-readout" role="status">
      <div className="analysis-readout-heading"><span>COLOR STUDY</span><small>DEMO</small></div>
      <p>{message}</p>
      <div className="analysis-job-steps" aria-label="사진 준비 완료, 컬러 데모 처리 중, 결과 대기">
        <span className="is-ready"><i aria-hidden="true">✓</i>사진 준비</span>
        <span className="is-working"><i aria-hidden="true"/>컬러 데모</span>
        <span><i aria-hidden="true"/>결과 대기</span>
      </div>
    </div>
  </div>
  return <><span className="edit-frame-outline" aria-hidden="true"/><span className="edit-light-wash" aria-hidden="true"/><div className="photo-edit-status acrylic" role="status">{title&&<span>{title}</span>}<p>{message}</p></div></>
}
