import catalog from '../../../backend/app/data/wearing-seasons.json' with {type:'json'}
import type {Season} from '../types/lookbook'
export const wearingSeasonLabels:Record<Season,string>={spring:'봄',summer:'여름',autumn:'가을',winter:'겨울'}
export const wearingSeasonKeys:Season[]=['spring','summer','autumn','winter']
export function suitsWearingSeason(id:string,season?:Season){return !season||((catalog as Record<string,string[]>)[id]??[]).includes(season)}
