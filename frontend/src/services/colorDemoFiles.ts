import {colorDemoCases} from '../data/colorDemoCases.ts'
export async function identifyColorDemo(bytes:ArrayBuffer) {
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
 return colorDemoCases.find(c=>c.sha256===hex)
}
