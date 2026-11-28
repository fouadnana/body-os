// Écran "Today" (accueil) + ses sheets de saisie (mesure du jour, mesures
// corporelles). Extrait de V9App.tsx (Phase 6).
import { useMemo, useState } from 'react'
import type { DailyEntry, DayPlan, Meal, MuscleGroup, Screen } from '../types'
import { DEFAULT_NUTRITION_SETTINGS, WEEKDAYS, estimateTemplateMinutes, meals, muscleGroups, resolveTemplateExercises, readSchedule } from '../data'
import {
 NUTRITION_MEALS_KEY, NUTRITION_SETTINGS_KEY, SCHEDULE_KEY,
 readDailyLog, readJSON, readTemplates, readWorkoutHistory, writeJSON,
} from '../storage'
import { computeWeekNumber, isRappelDay, mondayIndex, thumbFallback } from '../utils'
import { BottomNav, Icon, InfoSheet, ProgramSheet } from '../components/Shared'

export function QuickLogSheet({latest,close,onSave}:{latest:DailyEntry|undefined,close:()=>void,onSave:(patch:Partial<DailyEntry>)=>void}){
 const [weight,setWeight]=useState(latest?.weight!=null?String(latest.weight):'')
 const [waist,setWaist]=useState(latest?.waist!=null?String(latest.waist):'')
 const [steps,setSteps]=useState(latest?.steps!=null?String(latest.steps):'')
 const [bodyFat,setBodyFat]=useState(latest?.bodyFat!=null?String(latest.bodyFat):'')
 const save=()=>{
  const patch:Partial<DailyEntry>={}
  if(weight.trim()) patch.weight=Math.round(parseFloat(weight.replace(',','.'))*10)/10
  if(waist.trim()) patch.waist=Math.round(parseFloat(waist.replace(',','.'))*10)/10
  if(steps.trim()) patch.steps=Math.round(parseFloat(steps.replace(',','.')))
  if(bodyFat.trim()) patch.bodyFat=Math.round(parseFloat(bodyFat.replace(',','.'))*10)/10
  onSave(patch); close()
 }
 return <div className="v9SheetBack" onClick={close}><section className="v103Sheet" onClick={e=>e.stopPropagation()}>
  <header><button onClick={close}>×</button><div><b>MESURE DU JOUR</b><small>Les données restent modifiables</small></div><span></span></header>
  <label>POIDS (KG)<input inputMode="decimal" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="ex. 107,0"/></label>
  <label>TOUR DE TAILLE (CM)<input inputMode="decimal" value={waist} onChange={e=>setWaist(e.target.value)} placeholder="ex. 97"/></label>
  <label>MASSE GRASSE (%) — optionnel<input inputMode="decimal" value={bodyFat} onChange={e=>setBodyFat(e.target.value)} placeholder="ex. 18,5"/></label>
  <label>PAS<input inputMode="numeric" value={steps} onChange={e=>setSteps(e.target.value)} placeholder="ex. 8000"/></label>
  <button className="v9Primary" onClick={save}>ENREGISTRER</button>
 </section></div>
}

export function MeasurementsSheet({latestByMuscle,close,onSave}:{latestByMuscle:Partial<Record<MuscleGroup,number>>,close:()=>void,onSave:(patch:Partial<Record<MuscleGroup,number>>)=>void}){
 const [draft,setDraft]=useState<Record<MuscleGroup,string>>(()=>Object.fromEntries(muscleGroups.map(g=>[g,''])) as Record<MuscleGroup,string>)
 const save=()=>{
  const patch:Partial<Record<MuscleGroup,number>>={}
  muscleGroups.forEach(g=>{
   const v=draft[g].trim()
   if(v) patch[g]=Math.round(parseFloat(v.replace(',','.'))*10)/10
  })
  if(Object.keys(patch).length) onSave(patch)
  close()
 }
 return <div className="v9SheetBack" onClick={close}><section className="v103Sheet" onClick={e=>e.stopPropagation()}>
  <header><button onClick={close}>×</button><div><b>MESURES CORPORELLES</b><small>Laisse vide ce que tu ne mesures pas aujourd'hui</small></div><span></span></header>
  {muscleGroups.map(g=><label key={g}>{g.toUpperCase()} (CM)<input inputMode="decimal" value={draft[g]} onChange={e=>setDraft({...draft,[g]:e.target.value})} placeholder={latestByMuscle[g]!=null?`dernière : ${latestByMuscle[g]} cm`:'ex. 106'}/></label>)}
  <button className="v9Primary" onClick={save}>ENREGISTRER</button>
 </section></div>
}

const weekDatesFromMonday=():string[]=>{
 const d=new Date(); d.setDate(d.getDate()-mondayIndex(d))
 return Array.from({length:7},(_,i)=>{const x=new Date(d); x.setDate(d.getDate()+i); return x.toISOString().slice(0,10)})
}

export function Today({setScreen}:{setScreen:(s:Screen)=>void}){
 const [log]=useState<DailyEntry[]>(()=>readDailyLog())
 const [schedule,setSchedule]=useState<DayPlan[]>(()=>readSchedule())
 const [programOpen,setProgramOpen]=useState(false)
 const [cardioOpen,setCardioOpen]=useState(false)
 const nutrition=useMemo(()=>({
  meals:readJSON<Meal[]>(NUTRITION_MEALS_KEY,meals),
  settings:readJSON(NUTRITION_SETTINGS_KEY,DEFAULT_NUTRITION_SETTINGS)
 }),[])
 const consumedKcal=nutrition.meals.reduce((s,m)=>s+m.kcal,0)
 const consumedProtein=Math.round(nutrition.meals.reduce((s,m)=>s+m.protein,0))
 const consumedCarbs=Math.round(nutrition.meals.reduce((s,m)=>s+m.carbs,0))
 const consumedFat=Math.round(nutrition.meals.reduce((s,m)=>s+m.fat,0))
 const latest=log.at(-1)
 const plan=schedule[mondayIndex()]
 const planIsRappel=isRappelDay(schedule,mondayIndex())
 const planTemplate=plan==='Repos'||plan==='Cardio'?undefined:readTemplates().find(t=>t.id===plan)
 const planLabel=plan==='Repos'||plan==='Cardio'?plan:planTemplate?.name??'Séance'
 const planMinutes=planTemplate?estimateTemplateMinutes(planTemplate):null
 const planThumb=planTemplate?resolveTemplateExercises(planTemplate)[0]?.img:undefined
 const saveSchedule=(s:DayPlan[])=>{writeJSON(SCHEDULE_KEY,s);setSchedule(s)}
 const weekNumber=computeWeekNumber(log,readWorkoutHistory())
 const recoveryPct=latest?.recovery!=null?Math.round((latest.recovery-1)/4*100):null
 const rateMagnitude=Math.abs(nutrition.settings.weeklyRate)
 const rateDirection=nutrition.settings.weeklyRate<0?'Déficit':nutrition.settings.weeklyRate>0?'Surplus':'Maintenance'
 const rateIntensity=rateMagnitude<.3?'léger':rateMagnitude<.7?'modéré':'marqué'
 const planGoalLabel=nutrition.settings.weeklyRate===0?rateDirection:`${rateDirection} ${rateIntensity}`
 const weekDates=useMemo(weekDatesFromMonday,[])
 const doneDates=useMemo(()=>new Set(readWorkoutHistory().map(h=>h.date)),[])
 const todayIdx=mondayIndex()
 const kcalPct=Math.max(0,Math.min(100,Math.round(consumedKcal/nutrition.settings.calories*100)))
 const proteinPct=Math.max(0,Math.min(100,Math.round(consumedProtein/nutrition.settings.protein*100)))
 const carbsPct=Math.max(0,Math.min(100,Math.round(consumedCarbs/nutrition.settings.carbs*100)))
 const fatPct=Math.max(0,Math.min(100,Math.round(consumedFat/nutrition.settings.fat*100)))
 const ringCirc=2*Math.PI*42
 return <main className="v104Today" aria-label="BODY OS Today">
   <div className="v108Mountain" aria-hidden="true"><img src="/body-os/body-os-mountain.svg" alt=""/></div>
   <header className="v104Top">
    <div className="v104Brand"><i></i><span><b>BODY OS</b></span></div>
    <button aria-label="Modifier mon programme" onClick={()=>setProgramOpen(true)}><Icon name="settings"/></button>
   </header>

   <section className="v107Greeting">
    <b>Bonjour Fouad 👋</b>
    <small>Prêt à t'entraîner ?</small>
   </section>

   <div className="v108Week">
    {WEEKDAYS.map((w,i)=>{
     const done=doneDates.has(weekDates[i])
     const isToday=i===todayIdx
     return <div key={w} className={`${isToday?'today':''} ${done?'done':''}`}>
      <small>{w.slice(0,1)}</small>
      <span className="v108Dot">{done?<Icon name="check" size={11}/>:isToday?<i className="v108Pulse"/>:null}</span>
     </div>
    })}
   </div>

   <section className="v108Dash">
    <div className="v108Ring">
     <svg width="112" height="112" viewBox="0 0 96 96">
      <circle cx="48" cy="48" r="42" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="7"/>
      <circle cx="48" cy="48" r="42" fill="none" stroke="url(#v108RingGrad)" strokeWidth="7" strokeLinecap="round"
       strokeDasharray={`${ringCirc*kcalPct/100} ${ringCirc}`} transform="rotate(-90 48 48)"/>
      <defs><linearGradient id="v108RingGrad" x1="0" y1="0" x2="1" y2="1">
       <stop offset="0" stopColor="#00E5C7"/><stop offset="1" stopColor="#7C3AED"/>
      </linearGradient></defs>
     </svg>
     <div className="v108RingText"><b>{consumedKcal.toLocaleString('fr-FR')}</b><small>/ {nutrition.settings.calories.toLocaleString('fr-FR')} kcal</small></div>
    </div>
    <div className="v108Macros">
     <p><span><i className="prot"/>PROTÉINES</span><b>{consumedProtein} / {nutrition.settings.protein} g</b><em><i style={{width:`${proteinPct}%`}}/></em></p>
     <p><span><i className="carb"/>GLUCIDES</span><b>{consumedCarbs} / {nutrition.settings.carbs} g</b><em><i style={{width:`${carbsPct}%`}}/></em></p>
     <p><span><i className="fat"/>LIPIDES</span><b>{consumedFat} / {nutrition.settings.fat} g</b><em><i style={{width:`${fatPct}%`}}/></em></p>
    </div>
   </section>

   <section className="v108StatsRow">
    <button onClick={()=>setScreen('progress')}><Icon name="footsteps" size={16}/><small>PAS</small><b>{latest?.steps!=null?latest.steps.toLocaleString('fr-FR'):'—'}</b></button>
    <button onClick={()=>setScreen('adaptive')}><Icon name="moon" size={16}/><small>SOMMEIL</small><b>{latest?.sleep!=null?`${latest.sleep}/5`:'—'}</b></button>
    <button onClick={()=>setScreen('adaptive')}><Icon name="heartPulse" size={16}/><small>RÉCUP</small><b>{recoveryPct!=null?`${recoveryPct}%`:'—'}</b></button>
   </section>

   <button className="v104PlanCard v108PlanCard" onClick={()=>setScreen('adaptive')}>
    <svg className="v108PlanWave" viewBox="0 0 160 60" preserveAspectRatio="none" aria-hidden="true">
     <path d="M0 42 C 18 18, 32 18, 48 34 S 78 54, 96 30 S 130 6, 160 26" fill="none" stroke="url(#v108WaveGrad)" strokeWidth="2.4"/>
     <defs><linearGradient id="v108WaveGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#00E5C7"/><stop offset="1" stopColor="#7C3AED"/>
     </linearGradient></defs>
    </svg>
    <div><small>PLAN ACTUEL</small><b>Adaptive {nutrition.settings.goal}</b><span>Semaine {weekNumber} · {planGoalLabel}</span></div>
   </button>
   <button className="v104NextSession" onClick={()=>plan==='Cardio'?setCardioOpen(true):setScreen('workout')}>
    <span className="v107NextThumb">{planThumb?<img src={planThumb} alt="" onError={thumbFallback}/>:<Icon name="dumbbell"/>}</span>
    <span className="v107NextText"><small>PROCHAINE SÉANCE</small><b>{planLabel}{planMinutes!=null&&<em> · ~{planMinutes} min</em>}</b>{planIsRappel&&<em className="v104Rappel">RAPPEL</em>}</span>
    <strong className="v108PlayGlow"><Icon name="play" size={16}/></strong>
   </button>

   <BottomNav screen="today" setScreen={setScreen}/>
   {programOpen&&<ProgramSheet schedule={schedule} close={()=>setProgramOpen(false)} onSave={saveSchedule}/>}
   {cardioOpen&&<InfoSheet title="CARDIO DU JOUR" close={()=>setCardioOpen(false)}>
    <div className="v103Why">
     <b>25 à 35 minutes en endurance légère (LISS)</b>
     <p>Marche rapide/inclinée, vélo ou rameur, à une intensité où tu peux encore parler sans être essoufflé (zone 2). Pas de fractionné/HIIT pendant la sèche : ça tape trop dans la récupération et entre en compétition avec la musculation.</p>
     <small>POURQUOI CE JOUR-LÀ</small>
     <strong>Récupération active</strong>
     <p>Le déficit calorique vient de l'alimentation, pas du cardio — ce n'est pas obligatoire. Fais-le si tu en as envie, si ton rythme de perte réel (Progress) est en dessous de l'objectif, ou simplement pour la santé cardiovasculaire.</p>
    </div>
   </InfoSheet>}
 </main>
}
