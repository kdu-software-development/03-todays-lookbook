import type {ReactEventHandler} from 'react'
import { useId } from 'react'
import { CREATOR_ATLAS } from '../data/creator'
/** Each atlas cell is 362×724. SVG viewport fitting crops or letterboxes uniformly. */
export function EditorialImage({src,alt,className='',loading='lazy',fit='cover',onLoad,onError,fetchPriority}:{src:string;alt:string;className?:string;loading?:'lazy'|'eager';decoding?:'async'|'sync'|'auto';fit?:'cover'|'contain';onLoad?:ReactEventHandler<HTMLImageElement>;onError?:ReactEventHandler<HTMLImageElement>;fetchPriority?:'high'|'low'|'auto'}) {
  const clip=useId()
  const match=src.match(/#cell-([0-2])-([01])$/)
  if(!match)return <img src={src} alt={alt} className={className} loading={loading} decoding="async" onLoad={onLoad} onError={onError} fetchPriority={fetchPriority}/>
  return <span className={`fashion-photo ${className}`}><svg viewBox="0 0 362 724" preserveAspectRatio={fit==='contain'?'xMidYMid meet':'xMidYMin slice'} role="img" aria-label={alt}><defs><clipPath id={clip} clipPathUnits="userSpaceOnUse"><rect width="362" height="724"/></clipPath></defs><g clipPath={`url(#${clip})`}><image href={CREATOR_ATLAS} width="1086" height="1448" x={-Number(match[1])*362} y={-Number(match[2])*724}/></g></svg></span>
}
