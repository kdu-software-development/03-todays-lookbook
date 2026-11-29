import {itemById} from '../data/curation'
import {ToneBeautyGuide} from './ToneBeautyGuide'
import type {ColorProfile} from '../types/studio'
import type {ReportConditions,Season} from '../types/lookbook'
import type {LookDraft} from '../data/curation'
import type {ToneId} from '../data/tones'
export function BeautyChoices({season,category,onChoose,choices,person='woman',untyped=false,profile,conditions,tone}:{profile?:ColorProfile;conditions?:ReportConditions;candidateId?:string;untyped?:boolean;person?:'man'|'woman';tone?:ToneId;season:Season;category:number;choices:Partial<LookDraft>;onChoose:(next:Partial<LookDraft>)=>void}){
 return <div className="beauty-edit-compact" data-person={person}><ToneBeautyGuide context={{reference:conditions?.reference??person,wearingSeason:conditions?.wearingSeason,style:conditions?.style,outfitNames:(choices.itemIds??[]).map(id=>itemById(id)?.name??'')}} toneId={tone} profile={profile} season={season} wearingSeason={conditions?.wearingSeason} category={category} untyped={untyped} choices={choices} onChoose={onChoose}/></div>
}
