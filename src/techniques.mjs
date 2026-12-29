export const TECHNIQUE_OPTIONS={
 off:'Séries classiques',
 auto:'Auto · Dégressives et triple sets',
 drop:'Dégressive',
 triple:'Triple set'
};
export const TECHNIQUE_LABELS={drop:'Série dégressive',triple:'Triple set'};
const muscleGoals=new Set(['hypertrophy','mass','recomposition','cut']);
const accessories=new Set(['curl','triceps','raise','knee','calf']);
const otherAccessories=new Set(['cg-fly','sw-fly','gym-pec-deck','sw-reverse','sw-facepull','sw-hip','bw-slide']);
function suitable(row,kind){
 const ex=row.definition;
 const holds=kind==='triple'&&ex.pattern==='core'&&ex.unit==='seconds'&&row.max<=40;
 const repetitions=ex.unit==='reps'&&row.min>=8&&(accessories.has(ex.pattern)||otherAccessories.has(ex.id));
 return row.rir!==0&&(holds||repetitions)&&(kind!=='drop'||ex.type!=='body'||row.load>0);
}
function eligible(program){
 return muscleGoals.has(program?.orientation)&&['intermediate','advanced'].includes(program.level);
}
export function techniqueChoice(program){
 return program?.techniqueMode??(eligible(program)?'auto':'off');
}
function findCycleTechnique(days,kind){
 let fallback=null;
 for(const [dayIndex,day] of days.entries()){
  const rows=day.ex.filter(row=>suitable(row,kind));
  const distinct=[...new Map(rows.map(row=>[row.definition.id,row])).values()];
  if(kind==='drop'){
   const row=distinct.find(row=>row.sets>=2);
   if(row)return {kind,dayIndex,exerciseIds:[row.definition.id]};
  }else if(distinct.length>=3){
   const selected=distinct.slice(0,3),hold=distinct.find(row=>row.definition.unit==='seconds');
   if(hold&&!selected.includes(hold))selected[2]=hold;
   const candidate={kind,dayIndex,exerciseIds:selected.map(row=>row.definition.id)};
   if(hold)return candidate;
   fallback||=candidate;
  }
 }
 return fallback;
}
export function cycleTechnique(program,preferredKind='drop'){
 if(!eligible(program))return null;
 const option=techniqueChoice(program);
 if(option==='auto'){
  return findCycleTechnique(program.days,preferredKind)||findCycleTechnique(program.days,preferredKind==='drop'?'triple':'drop');
 }
 return ['drop','triple'].includes(option)?findCycleTechnique(program.days,option):null;
}
export function nextTechniqueKind(history,programId){
 let latest=null;
 for(const session of history){
  if(session.programId!==programId||(latest&&Date.parse(session.date)<=latest.date))continue;
  const row=session.entries.flatMap(e=>e.rows).find(r=>r.done&&r.technique?.planned===true);
  if(row)latest={kind:row.technique.kind,date:Date.parse(session.date)};
 }
 return latest?.kind==='drop'?'triple':'drop';
}
export function courseTechnique(program,dayIndex,preferredKind){
 const plan=cycleTechnique(program,preferredKind);
 return plan?.dayIndex===dayIndex?plan:null;
}
export function plannedTechniqueAvailable(history,now=Date.now()){
 const from=now-7*86400000;
 return !history.some(session=>{
  const date=Date.parse(session.date);
  return date>from&&date<=now&&session.entries.some(e=>e.rows.some(row=>row.done&&row.technique?.planned===true));
 });
}
export function sessionTechnique(session){
 const plan=session?.techniquePlan;
 if(!plan||session.dismissedTechnique)return null;
 const entries=plan.exerciseIds.map(id=>session.entries.find(e=>e.prescription.definition.id===id&&!e.closed&&suitable(e.prescription,plan.kind)));
 if(entries.some(entry=>!entry))return null;
 const indexes=entries.map(e=>plan.kind==='drop'?e.prescription.sets-1:0);
 if(entries.some((entry,i)=>!entry.rows[indexes[i]]||entry.rows[indexes[i]].done))return null;
 return {kind:plan.kind,entries,indexes};
}
