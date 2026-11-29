import {useEffect,useRef} from 'react'
import type {ReactNode} from 'react'
export function AccountDialog({open,onClose,children}:{open:boolean;onClose:()=>void;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const element=dialog.current;if(open&&!element?.open)element?.showModal();else if(!open&&element?.open)element.close()},[open])
 return <dialog ref={dialog} className="account-dialog" aria-labelledby="account-title" onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="account-dialog-heading"><div><p>YOUR LOOKBOOK ACCOUNT</p><h2 id="account-title">나의 스타일을, 이어서.</h2></div><button type="button" aria-label="계정 창 닫기" onClick={onClose}>×</button></div>{children}</dialog>
}
