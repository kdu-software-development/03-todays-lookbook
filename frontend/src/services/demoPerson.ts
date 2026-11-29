import {colorDemoCases} from '../data/colorDemoCases.ts'
export function demoPerson(id:string):'man'|'woman'{
 return colorDemoCases.find(c=>c.id===id.split(':')[0])?.person??(id.includes('woman')?'woman':'man')
}
