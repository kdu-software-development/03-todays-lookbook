export function StyleProgress({current}:{current:0|1|2|3}){
  return <ol className="workflow-progress" aria-label="스타일 찾기 단계">
    {['사진 선택','컬러 확인','취향 선택','룩 추천'].map((label,index)=><li key={label} data-complete={index<current} aria-current={index===current?'step':undefined}><span aria-hidden="true">{String(index+1).padStart(2,'0')}</span>{label}</li>)}
  </ol>
}
