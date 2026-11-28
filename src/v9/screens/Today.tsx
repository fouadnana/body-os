// Écran "Today" (accueil) + ses sheets de saisie (mesure du jour, mesures
// corporelles). Extrait de V9App.tsx (Phase 6).
import { useMemo, useState } from 'react'
import type { DailyEntry, DayPlan, Meal, MuscleGroup, Screen } from '../types'
import { DEFAULT_NUTRITION_SETTINGS, WEEKDAYS, estimateTemplateMinutes, meals, muscleGroups, readSchedule } from '../data'
import {
 NUTRITION_MEALS_KEY, NUTRITION_SETTINGS_KEY, SCHEDULE_KEY,
 readDailyLog, readJSON, readTemplates, readWorkoutHistory, writeJSON,
} from '../storage'
import { computeWeekNumber, isRappelDay, mondayIndex } from '../utils'
import { BrandMark, CalorieRing, MacroBar, MetricTile } from '../../design/Performance'
import '../../design/today.css'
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
 const now=new Date()
 const monday=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()-mondayIndex(now))
 return Array.from({length:7},(_,i)=>new Date(monday+i*86400000).toISOString().slice(0,10))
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
 const plannedKcal=nutrition.meals.reduce((s,m)=>s+m.kcal,0)
 const plannedProtein=Math.round(nutrition.meals.reduce((s,m)=>s+m.protein,0))
 const plannedCarbs=Math.round(nutrition.meals.reduce((s,m)=>s+m.carbs,0))
 const plannedFat=Math.round(nutrition.meals.reduce((s,m)=>s+m.fat,0))
 const latest=log.at(-1)
 const plan=schedule[mondayIndex()]
 const planIsRappel=isRappelDay(schedule,mondayIndex())
 const planTemplate=plan==='Repos'||plan==='Cardio'?undefined:readTemplates().find(t=>t.id===plan)
 const planLabel=plan==='Repos'||plan==='Cardio'?plan:planTemplate?.name??'Séance'
 const planMinutes=planTemplate?estimateTemplateMinutes(planTemplate):null
 const saveSchedule=(s:DayPlan[])=>{writeJSON(SCHEDULE_KEY,s);setSchedule(s)}
 const [workoutHistory]=useState(readWorkoutHistory)
 const weekNumber=computeWeekNumber(log,workoutHistory)
 const recoveryPct=latest?.recovery!=null?Math.round((latest.recovery-1)/4*100):null
 const rateMagnitude=Math.abs(nutrition.settings.weeklyRate)
 const rateDirection=nutrition.settings.weeklyRate<0?'Déficit':nutrition.settings.weeklyRate>0?'Surplus':'Maintenance'
 const rateIntensity=rateMagnitude<.3?'léger':rateMagnitude<.7?'modéré':'marqué'
 const planGoalLabel=nutrition.settings.weeklyRate===0?rateDirection:`${rateDirection} ${rateIntensity}`
 const weekDates=useMemo(weekDatesFromMonday,[])
 const doneDates=useMemo(()=>new Set(workoutHistory.map(entry=>entry.date)),[workoutHistory])
 const todayIdx=mondayIndex()
 return <main className="v104Today" aria-label="BODY OS Today">
   <header className="v104Top">
    <div className="v104Brand"><BrandMark/><b>BODY <span>OS</span></b></div>
    <button aria-label="Modifier mon programme" onClick={()=>setProgramOpen(true)}><Icon name="settings"/></button>
   </header>

   <section className="v107Greeting">
    <h1>Bonjour Fouad <span aria-hidden="true">👋</span></h1>
    <small>Prêt à t'entraîner ?</small>
   </section>

   <div className="performanceStack">
    <div className="v107Week" role="group" aria-label="Semaine en cours">
     {WEEKDAYS.map((day,i)=>{
      const done=doneDates.has(weekDates[i])
      const date=Number(weekDates[i].slice(-2))
      return <div key={day} className={done?'done':undefined} aria-current={i===todayIdx?'date':undefined}
       aria-label={`${day} ${date}${done?', activité enregistrée':''}`}>
       <small aria-hidden="true">{day.slice(0,3)}</small>
       <i aria-hidden="true">{i===todayIdx?'Auj.':done&&<Icon name="check" size={12}/>}</i>
      </div>
     })}
    </div>

    <section className="v107Dash" aria-labelledby="today-nutrition">
     <h2 id="today-nutrition">Nutrition planifiée</h2>
     <CalorieRing className="v9MacroRing" value={plannedKcal} target={nutrition.settings.calories}/>
     <div className="v107Macros">
      <MacroBar label="Protéines" value={plannedProtein} target={nutrition.settings.protein} tone="cyan" symbol="protein"/>
      <MacroBar label="Glucides" value={plannedCarbs} target={nutrition.settings.carbs} tone="gold" symbol="carbs"/>
      <MacroBar label="Lipides" value={plannedFat} target={nutrition.settings.fat} tone="violet" symbol="fat"/>
     </div>
    </section>

    <section className="v104StatsRow" aria-label="Derniers indicateurs enregistrés">
     <MetricTile label="Pas" value={latest?.steps?.toLocaleString('fr-FR')??'—'} icon={<Icon name="steps" size={19}/>} onClick={()=>setScreen('progress')}/>
     <MetricTile label="Sommeil" tone="violet" value={latest?.sleep!=null?`${latest.sleep}/5`:'—'} icon={<Icon name="bed" size={19}/>} onClick={()=>setScreen('adaptive')}/>
     <MetricTile label="Récupération" tone="blue" value={recoveryPct!=null?`${recoveryPct}%`:'—'} icon={<Icon name="heart" size={19}/>} onClick={()=>setScreen('adaptive')}/>
    </section>

    <button className="v104PlanCard performanceSurface" onClick={()=>setScreen('adaptive')}>
     <div><small><Icon name="trend" size={14}/>Plan actuel</small><b>Adaptive {nutrition.settings.goal}</b><span>Semaine {weekNumber} · {planGoalLabel}</span></div>
    </button>
    <button className="v104NextSession performanceSurface" onClick={()=>plan==='Cardio'?setCardioOpen(true):setScreen('workout')}>
     <span className="v107NextThumb"><Icon name="dumbbell" size={23}/></span>
     <span className="v107NextText"><b>Prochaine séance</b><small>{planLabel}{planMinutes!=null&&<em> · ~{planMinutes} min</em>}</small>{planIsRappel&&<em className="v104Rappel">RAPPEL</em>}</span>
     <strong><Icon name="play" size={18}/></strong>
    </button>
   </div>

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
