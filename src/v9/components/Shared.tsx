// Composants partagés entre plusieurs écrans (icône, sheets génériques,
// navigation du bas, éditeur de programme). Extrait de V9App.tsx (Phase 6).
import { useState } from 'react'
import type { DayPlan, Screen } from '../types'
import { WEEKDAYS } from '../data'
import { readTemplates } from '../storage'

// Jeu d'icônes SVG partagé (remplace les anciens glyphes Unicode ◇ ♜ ✣ ♧
// utilisés comme icônes de substitution) — traits `currentColor`, cohérent
// avec le style de la maquette V3.
export type IconName='home'|'dumbbell'|'fork'|'chart'|'user'|'search'|'star'|'chevronLeft'|'chevronRight'|'play'|'settings'|'bell'|'plus'|'grid'|'list'|'check'|'footsteps'|'moon'|'heartPulse'|'flame'|'moreHorizontal'|'flash'|'trendUp'|'pencil'
const ICON_PATHS:Record<IconName,string>={
 home:'M12 3.5 4 9.5V20h5v-6h6v6h5V9.5Z',
 dumbbell:'M4 10v4M2 9v6M7 7v10M17 7v10M22 9v6M20 10v4M9 12h6',
 fork:'M8 2v8a2 2 0 0 1-4 0V2M6 10v12M14 2c-2 0-3 2-3 5s1 5 3 5v10',
 chart:'M4 20V10M11 20V4M18 20v-7',
 user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.6-7 8-7s8 3 8 7',
 search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM21 21l-4.3-4.3',
 star:'M12 3.3 14.6 9l6.2.6-4.7 4.1 1.4 6.1L12 16.9l-5.5 2.9 1.4-6.1-4.7-4.1L9.4 9Z',
 chevronLeft:'M15 4 7 12l8 8',
 chevronRight:'M9 4l8 8-8 8',
 play:'M8 5.5v13l11-6.5Z',
 settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 13.5a7.6 7.6 0 0 0 .07-1.5 7.6 7.6 0 0 0-.07-1.5l2-1.6-2-3.5-2.4 1a7.7 7.7 0 0 0-2.6-1.5L14 2h-4l-.4 2.4a7.7 7.7 0 0 0-2.6 1.5l-2.4-1-2 3.5 2 1.6A7.6 7.6 0 0 0 4.5 12c0 .5.03 1 .1 1.5l-2 1.6 2 3.5 2.4-1a7.7 7.7 0 0 0 2.6 1.5L10 22h4l.4-2.4a7.7 7.7 0 0 0 2.6-1.5l2.4 1 2-3.5Z',
 bell:'M12 3a5 5 0 0 0-5 5v3.5L5 15h14l-2-3.5V8a5 5 0 0 0-5-5ZM9.5 19a2.5 2.5 0 0 0 5 0',
 plus:'M12 5v14M5 12h14',
 grid:'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z',
 list:'M4 6h16M4 12h16M4 18h16',
 check:'M4 12.5 9.5 18 20 6',
 footsteps:'M8 3a2.5 3.2 0 1 0 0 6.4A2.5 3.2 0 0 0 8 3ZM8 11c-1 0-2 .7-2 2.5V20a1.5 1.5 0 0 0 3 0v-3l1 1.5a1.5 1.5 0 0 0 2.6-1.5L10 13c-.4-1-1-2-2-2ZM16.5 9a2.2 2.8 0 1 0 0 5.6A2.2 2.8 0 0 0 16.5 9ZM16.5 16c-.9 0-1.8.6-1.8 2.2V21a1.3 1.3 0 0 0 2.6 0v-1.2',
 moon:'M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5Z',
 heartPulse:'M12 20s-7-4.3-9.3-8.7C1.3 8 3 5 6.2 5c2 0 3.3 1.1 3.8 2.1C10.5 6.1 11.8 5 13.8 5 17 5 18.7 8 17.3 11.3 15 15.7 12 20 12 20ZM5 11h3l1.5-3L11 15l1.5-4H15',
 flame:'M12 2c1 3-2 4-2 7a4 4 0 0 0 8 0c1.5 1.5 2 3.5 2 5a8 8 0 1 1-16 0c0-4 3-6 4-9 .5 1 1 2 1 3 1-2 2-4 3-6Z',
 moreHorizontal:'M3.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0 -3.6 0M10.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0 -3.6 0M17.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0 -3.6 0',
 flash:'M13 2 4 14h6l-1 8 9-12h-6Z',
 trendUp:'M3 17 10 10l4 4 7-8M15 6h6v6',
 pencil:'M4 20h4L19.5 8.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16v4Z',
}
const ALWAYS_FILLED:Partial<Record<IconName,true>>={play:true,home:true,moreHorizontal:true,flash:true}
export function Icon({name,size=20,filled}:{name:IconName,size?:number,filled?:boolean}){
 const useFill=ALWAYS_FILLED[name]||(name==='star'&&filled)
 return <svg className="v9Icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path d={ICON_PATHS[name]} fill={useFill?'currentColor':'none'}/>
 </svg>
}

export function Toast({text}:{text:string}){ return <div className="v93Toast">{text}</div> }
export function InfoSheet({title,children,close}:{title:string,children:any,close:()=>void}){
 return <div className="v9SheetBack" onClick={close}><section className="v93InfoSheet" onClick={e=>e.stopPropagation()}>
  <header><button onClick={close}>×</button><b>{title}</b><span></span></header><div>{children}</div>
 </section></div>
}

export function OptionsSheet({title,options,close}:{title:string,options:{label:string,onClick:()=>void,danger?:boolean}[],close:()=>void}){
 return <div className="v9SheetBack" onClick={close}><section className="v105Options" onClick={e=>e.stopPropagation()}>
  <header><b>{title}</b></header>
  <div className="v105OptionsList">{options.map(o=><button key={o.label} className={o.danger?'danger':''} onClick={()=>{o.onClick();close()}}>{o.label}</button>)}</div>
  <button className="v105OptionsCancel" onClick={close}>ANNULER</button>
 </section></div>
}

export function BottomNav({screen,setScreen}:{screen:Screen,setScreen:(s:Screen)=>void}){
 const items:[Screen,IconName,string][]=[['today','home','Today'],['workout','dumbbell','Séance'],['nutrition','fork','Nutrition'],['progress','chart','Progrès'],['plus','user','Plus']]
 return <nav className="v9Bottom">{items.map(([id,ic,l])=><button key={id} className={screen===id?'active':''} onClick={()=>setScreen(id)}><Icon name={ic}/><small>{l}</small></button>)}</nav>
}

export function ProgramSheet({schedule,close,onSave}:{schedule:DayPlan[],close:()=>void,onSave:(s:DayPlan[])=>void}){
 const [draft,setDraft]=useState<DayPlan[]>(schedule)
 const templates=readTemplates()
 const options:{value:DayPlan,label:string}[]=[
  {value:'Repos',label:'Repos'},{value:'Cardio',label:'Cardio'},
  ...templates.map(t=>({value:t.id,label:t.name})),
 ]
 const setDay=(i:number,v:DayPlan)=>setDraft(d=>d.map((x,j)=>j===i?v:x))
 return <div className="v9SheetBack" onClick={close}><section className="v96NutritionSettings" onClick={e=>e.stopPropagation()}>
  <header><button onClick={close}>×</button><div><small>MON PROGRAMME</small><b>Séance par jour</b></div><span></span></header>
  <div className="v96SettingsBody">
   {WEEKDAYS.map((w,i)=><label key={w}><span>{w}</span><select value={draft[i]} onChange={e=>setDay(i,e.target.value as DayPlan)}>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>)}
  </div>
  <footer><button onClick={close}>ANNULER</button><button className="primary" onClick={()=>{onSave(draft);close()}}>ENREGISTRER</button></footer>
 </section></div>
}
