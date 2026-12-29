import * as E from './engine.mjs';
import * as O from './objectives.mjs';
import {TECHNIQUE_OPTIONS} from './techniques.mjs';
import {MUSCLES,MODES,EQUIPMENT} from './catalog.mjs';
const clone=E.clone;
export const LEVELS={novice:'Débutant',intermediate:'Intermédiaire',advanced:'Avancé'};
export const STRUCTURES={
 fullbody:{name:'Full Body',lengths:[1,2,3,4],min:1,groups:[['all']]},
 upperlower:{name:'Upper / Lower',lengths:[2,4,6],min:2,groups:[['upper'],['lower']]},
 ppl:{name:'Push Pull Legs',lengths:[3,6],min:3,groups:[['push'],['pull'],['lower']]},
 pplul:{name:'Push Pull Legs + Upper Lower',lengths:[5],min:5,experienced:true,groups:[['push'],['pull'],['lower'],['upper'],['lower']]},
 arnold:{name:'Arnold Split',lengths:[3,6],min:3,experienced:true,groups:[['chestback'],['arms'],['lower']]},
 bro:{name:'Bro Split',lengths:[5],min:5,experienced:true,groups:[['chest'],['back'],['lower'],['shoulders'],['arms']]},
 powerbuilding:{name:'Powerbuilding',lengths:[3,4,5],min:3,experienced:true,groups:[['all'],['upper'],['lower'],['upper'],['lower']]},
 free:{name:'Programme libre',lengths:[1,2,3,4,5,6,7],min:1,groups:[['all']]}
};
export function compatibleStructures(config){return Object.entries(STRUCTURES).filter(([,s])=>config.frequency>=s.min&&(!s.experienced||config.level!=='novice')).map(([id])=>id);}
export function normalizeConfig(input={}){
 const c={name:'Mon programme',goal:'hypertrophy',level:'intermediate',frequency:3,minutes:60,structure:'fullbody',cycleLength:3,mode:'gym',techniqueMode:'auto',priorities:[],preferred:[],excluded:[],...clone(input)};
 E.check(Object.hasOwn(TECHNIQUE_OPTIONS,c.techniqueMode),'Choisis un format de séries valide.');
 E.check(LEVELS[c.level]&&MODES[c.mode]&&['mass','force','hypertrophy','recomposition','cut','fitness'].includes(c.goal),'Objectif, niveau ou environnement invalide.');
 E.check(Number.isInteger(c.frequency)&&c.frequency>=1&&c.frequency<=7,'Objectif hebdomadaire : 1 à 7 séances.');
 E.check(Number.isInteger(c.minutes)&&c.minutes>=15&&c.minutes<=120,'Durée disponible : 15 à 120 minutes.');
 E.check(compatibleStructures(c).includes(c.structure),'Cette structure ne correspond pas à cette fréquence ou à ce niveau. Choisis une autre structure.');
 E.check(STRUCTURES[c.structure].lengths.includes(c.cycleLength),'Nombre de séances incompatible avec la structure.');
 E.check(typeof c.name==='string'&&c.name.trim()&&c.name.length<=100,'Donne un nom au programme.');
 for(const key of ['priorities','preferred','excluded'])E.check(Array.isArray(c[key])&&c[key].length<=300&&c[key].every(v=>typeof v==='string'),'Choix non reconnus.');
 E.check(c.priorities.every(m=>MUSCLES.includes(m)),'Groupe musculaire inconnu.');
 if(c.equipment)E.check(Object.entries(c.equipment).every(([k,v])=>Object.hasOwn(EQUIPMENT,k)&&typeof v==='boolean'),'Matériel non reconnu.');
 return c;
}
export function estimateDay(day){
 let seconds=300;for(const p of day.ex){const parts=String(p.tempo||'2–0–1').split(/[^0-9.]+/).filter(Boolean).map(Number),tempo=parts.length?Math.max(2,Math.min(10,parts.reduce((n,v)=>n+v,0))):3;const execution=p.definition.unit==='seconds'?(p.min+p.max)/2:(p.min+p.max)/2*tempo;seconds+=p.sets*execution*(p.definition.unilateral||p.definition.id==='sw-legcurl'?2:1)+Math.max(0,p.sets-1)*p.rest+60;}return Math.ceil(seconds/60);
}
export function volume(program,frequency=program.weeklyGoal||program.days.length){const totals={},exposures={};for(const day of program.days){const seen=new Set();for(const p of day.ex)if(p.definition.pattern!=='extension')for(const m of new Set(p.definition.muscles)){totals[m]=(totals[m]||0)+p.sets;seen.add(m);}for(const m of seen)exposures[m]=(exposures[m]||0)+1;}return {sets:Object.fromEntries(Object.entries(totals).map(([m,n])=>[m,Math.round(n*frequency/program.days.length*10)/10])),exposures:Object.fromEntries(Object.entries(exposures).map(([m,n])=>[m,Math.round(n*frequency/program.days.length*10)/10]))};}
const groups={all:['Pectoraux','Dos','Quadriceps','Ischio-jambiers','Triceps','Abdominaux'],upper:['Pectoraux','Dos','Triceps','Biceps','Épaules'],lower:['Quadriceps','Ischio-jambiers','Fessiers','Abdominaux'],push:['Pectoraux','Triceps','Épaules'],pull:['Dos','Biceps'],chestback:['Pectoraux','Dos'],arms:['Triceps','Biceps','Épaules'],chest:['Pectoraux','Triceps'],back:['Dos','Biceps'],shoulders:['Épaules','Triceps']};
const labels={all:'Full Body',upper:'Haut du corps',lower:'Bas du corps',push:'Push',pull:'Pull',chestback:'Pectoraux et dos',arms:'Bras et épaules',chest:'Pectoraux',back:'Dos',shoulders:'Épaules'};
let serial=0;const id=p=>p+'-'+Date.now().toString(36)+'-'+(++serial).toString(36);
const accessories=new Set(['sw-facepull','sw-pullover','sw-fly','sw-reverse','gym-pec-deck','gym-rear-delt','gym-leg-extension']);
const isolated=O.isolated;
export function secondaryVolume(program){const totals={};for(const d of program.days)for(const row of d.ex)for(const m of new Set(row.definition.secondary||[]))if(!row.definition.muscles.includes(m))totals[m]=(totals[m]||0)+row.sets;return Object.fromEntries(Object.entries(totals).map(([m,n])=>[m,Math.round(n*(program.weeklyGoal||program.days.length)/program.days.length*10)/10]));}
function reduceOne(program,muscle,onlyIsolation=false){const candidates=program.days.flatMap(d=>d.ex.map(row=>({row,daySets:d.ex.reduce((n,p)=>n+p.sets,0)}))).filter(({row})=>row.sets>1&&row.definition.muscles.includes(muscle)&&(!onlyIsolation||isolated(row.definition))).sort((a,b)=>b.row.sets-a.row.sets||b.daySets-a.daySets);if(!candidates.length)return false;candidates[0].row.sets--;return true;}
export function loadWarnings(program){const direct=volume(program),secondary=secondaryVolume(program),limit=program.level==='novice'?14:program.level==='advanced'?26:20,notes=[];for(const m of ['Triceps','Épaules','Biceps'])if((direct.sets[m]||0)+(secondary[m]||0)>limit)notes.push(m+' : cumul de sollicitations encore élevé ('+(direct.sets[m]||0)+' séries principales, '+(secondary[m]||0)+' secondaires déclarées par semaine). Révise le volume et l’espacement ; ces comptes ne sont pas des séries équivalentes.');if((program.weeklyGoal||0)>=6)notes.push('Fréquence élevée : '+program.weeklyGoal+' séances par semaine. Répartis les jours selon ton ressenti ; aucun délai de récupération n’est mesuré.');const frequent=Object.entries(direct.exposures).filter(([,n])=>n>4).map(([m])=>m);if(frequent.length)notes.push('Sollicitations fréquentes : '+frequent.join(', ')+'. Le même groupe peut revenir plus de quatre fois par semaine ; adapte séries et espacement.');return notes;}
export function generate(db,input){
 const c=normalizeConfig(input),work=E.evolve(db);if(c.equipment)work.v3.inventory.equipment={...work.v3.inventory.equipment,...c.equipment};
 const all=E.catalog(work),known=new Set(all.map(ex=>ex.id));E.check([...c.preferred,...c.excluded].every(v=>known.has(v)),'Un exercice sélectionné n’est plus disponible dans la bibliothèque.');E.check(!c.preferred.some(id=>c.excluded.includes(id)),'Un exercice ne peut pas être préféré et exclu.');
 const pool=all.filter(ex=>E.compatibleType(ex,c.mode)&&E.available(ex,work.v3.inventory)&&!c.excluded.includes(ex.id)&&ex.level<=(c.level==='novice'?1:c.level==='intermediate'?3:5)&&ex.pattern!=='extension'&&!ex.id.startsWith('cg-')&&!ex.id.startsWith('special-'));
 E.check(pool.length,'Aucun exercice compatible avec ce matériel. Modifie les équipements ou les exclusions.');
 const notices=[],days=[],usage={},dayGroups=[];
 for(let i=0;i<c.cycleLength;i++){
  const group=STRUCTURES[c.structure].groups[i%STRUCTURES[c.structure].groups.length][0],targets=[...groups[group]],ex=[];
  // Priorities affect ordering and one optional set, within the time budget.
  targets.sort((a,b)=>Number(c.priorities.includes(b))-Number(c.priorities.includes(a)));
  for(const muscle of targets){if(ex.some(p=>p.definition.muscles.includes(muscle)))continue;
   const candidates=pool.filter(e=>e.muscles.includes(muscle)&&!ex.some(p=>p.definition.id===e.id));
   const alreadyPush=ex.some(p=>p.definition.pattern==='push');
   candidates.sort((a,b)=>Number(c.preferred.includes(b.id))*100-Number(c.preferred.includes(a.id))*100+(alreadyPush&&a.pattern==='overhead'?20:0)-(alreadyPush&&b.pattern==='overhead'?20:0)+(accessories.has(a.id)?20:0)-(accessories.has(b.id)?20:0)+(a.id==='bw-dipsbench'?25:0)-(b.id==='bw-dipsbench'?25:0)+O.selectionScore(c,a)-O.selectionScore(c,b)+(c.goal==='force'&&!isolated(a)?0:usage[a.id]||0)-(c.goal==='force'&&!isolated(b)?0:usage[b.id]||0)+(a.type===c.mode?-5:0)-(b.type===c.mode?-5:0)+(Math.abs(a.level-(c.level==='novice'?0:1))-Math.abs(b.level-(c.level==='novice'?0:1)))||a.name.localeCompare(b.name));
   const choice=candidates[0];if(!choice){notices.push(labels[group]+' : aucune alternative pertinente pour '+muscle+' avec ce matériel.');continue;}
   const plan=O.prescription(c,choice,i),sets=plan.sets+(c.priorities.includes(muscle)&&!choice.muscles.includes('Épaules')?1:0);
   const p={definition:clone(choice),...plan,sets,load:choice.type==='body'?0:'',tempo:'2–0–1',range:'Confortable et contrôlée'};
   ex.push(p);usage[choice.id]=(usage[choice.id]||0)+1;
  }
  E.check(ex.length,'Aucun exercice pertinent pour '+labels[group]+'. Change de structure ou de matériel.');
  ex.sort((a,b)=>Number(isolated(a.definition))-Number(isolated(b.definition)));
  const day={id:id('day'),name:labels[group]+(c.cycleLength>STRUCTURES[c.structure].groups.length?' '+(Math.floor(i/STRUCTURES[c.structure].groups.length)+1):''),ex};
  fitDay(day,c,notices);
  days.push(day);dayGroups.push(group);
 }
 const counts={};for(const d of days)counts[d.name]=(counts[d.name]||0)+1;const seenNames={};for(const d of days)if(counts[d.name]>1){const baseName=d.name;seenNames[baseName]=(seenNames[baseName]||0)+1;d.name+=' '+seenNames[baseName];}const record={id:id('program'),name:c.name.trim(),mode:c.mode,orientation:c.goal,structure:c.structure,level:c.level,weeklyGoal:c.frequency,minutes:c.minutes,days,config:c,notices:[...new Set(notices)],revision:0};
 boundVolume(record,c);
 fillAvailableTime(record,c,pool,dayGroups);
 record.notices.push(...loadWarnings(record));if(c.level==='novice'&&c.frequency>4)record.notices.push('Fréquence élevée pour débuter : volume quotidien réduit. Ajuste la fréquence selon ta disponibilité et ton ressenti.');const v=volume(record);for(const m of c.priorities)if(!v.sets[m])record.notices.push('Priorité '+m+' non couverte : matériel ou structure à adapter.');
 if(c.mode==='body'&&!pool.some(e=>e.muscles.includes('Dos')))record.notices.push('Sans barre, anneaux ni résistance, aucun vrai tirage pour le dos : Superman n’est pas un équivalent.');
 if(c.frequency===1)record.notices.push('Une séance par semaine reste possible ; le volume et les stimulations disponibles sont limités.');
 record.techniqueMode=c.techniqueMode;
 record.objectiveExplanation=O.explanation(c.goal);
 record.notices.push('Durée et séries hebdomadaires indicatives, selon une rotation régulière du cycle. Aucune récupération physiologique n’est mesurée.');
 return record;
}

function fitDay(day,c,notices){
  while(estimateDay(day)>c.minutes&&day.ex.some(p=>p.sets>1)){const p=[...day.ex].reverse().find(p=>p.sets>1);p.sets--;}
  while(estimateDay(day)>c.minutes&&day.ex.length>1){const removed=day.ex.pop();notices.push(day.name+' : '+removed.definition.name+' retiré pour respecter le budget de temps.');}
  if(estimateDay(day)>c.minutes)notices.push(day.name+' dépasse encore la durée disponible ; réduis la séance dans l’éditeur.');

}
// Time is a planning target, not a justification for pointless duplicates or fatigue.
const rearDelts=new Set(['gym-rear-delt','sw-reverse','sw-facepull']);
const sameRole=ex=>rearDelts.has(ex.id)?'rear-delt':(isolated(ex)?'isolation:':'main:')+ex.pattern+':'+ex.muscles[0];
function eligibleExtra(ex,group,c){
 const wanted=group==='all'?MUSCLES:groups[group];
 if(['pull','back','chestback'].includes(group)&&rearDelts.has(ex.id))return true;
 if((ex.level>2||ex.id==='bw-dipsbench')&&!c.preferred.includes(ex.id))return false;
 return ex.muscles.some(m=>wanted.includes(m))&&(!rearDelts.has(ex.id)||!['push','chest'].includes(group));
}
function dailySetLimit(c){
 const base={novice:14,intermediate:22,advanced:24}[c.level];
 return Math.min(base,c.frequency>=6?(c.level==='novice'?10:14):c.frequency===5?(c.level==='novice'?12:18):base);
}
function rowSetLimit(c,row,dayIndex){
 const base=c.level==='novice'?3:O.strengthWork(c,row.definition,dayIndex)?5:4;
 return Math.min(c.frequency>=6?3:base,base);
}
function counts(program){
 const direct={},secondary={};
 for(const day of program.days)for(const row of day.ex){
  for(const m of new Set(row.definition.muscles))direct[m]=(direct[m]||0)+row.sets;
  for(const m of new Set(row.definition.secondary||[]))if(!row.definition.muscles.includes(m))secondary[m]=(secondary[m]||0)+row.sets;
 }
 return {direct,secondary};
}
function canIncrease(ex,sets,c,totals,factor){
 const cap={novice:8,intermediate:12,advanced:16}[c.level],overlap={novice:14,intermediate:20,advanced:26}[c.level];
 for(const m of new Set(ex.muscles)){
  if(((totals.direct[m]||0)+sets)*factor>cap+(c.priorities.includes(m)?2:0)+1e-8)return false;
 }
 for(const m of ['Triceps','Épaules','Biceps']){
  if((ex.muscles.includes(m)||(ex.secondary||[]).includes(m))&&((totals.direct[m]||0)+(totals.secondary[m]||0)+sets)*factor>overlap+1e-8)return false;
 }
 return true;
}
function makeExtra(c,ex,index,sets){
 return {definition:clone(ex),...O.prescription(c,ex,index),sets,load:ex.type==='body'?0:'',tempo:'2–0–1',range:'Confortable et contrôlée'};
}
function addComplement(day,index,c,group,pool,totals,factor,remaining){
 const roles=new Map(),setsByMuscle={};
 for(const row of day.ex){
  const role=sameRole(row.definition);roles.set(role,(roles.get(role)||0)+1);
  for(const m of row.definition.muscles)setsByMuscle[m]=(setsByMuscle[m]||0)+row.sets;
 }
 const candidates=pool.filter(ex=>{
  if(!eligibleExtra(ex,group,c)||day.ex.some(r=>r.definition.id===ex.id))return false;
  const preferred=c.preferred.includes(ex.id),roleCount=roles.get(sameRole(ex))||0;
  // Do not stack several easier/harder variants of the same bodyweight exercise.
  if(!preferred&&ex.type==='body'&&ex.family==='pushup'&&day.ex.some(r=>r.definition.type==='body'&&r.definition.family==='pushup'))return false;
  if(!preferred&&roleCount>=2)return false;
  // In force work, favor a different pattern over repeating another heavy variant.
  if(!preferred&&c.goal==='force'&&roleCount&&O.strengthWork(c,ex,index))return false;
  // Avoid a second overhead pressing variant when one is already present.
  if(!preferred&&ex.pattern==='overhead'&&day.ex.some(r=>r.definition.pattern==='overhead'))return false;
  return true;
 });
 const score=ex=>{
  const roleCount=roles.get(sameRole(ex))||0;
  const work=Math.min(...ex.muscles.map(m=>setsByMuscle[m]||0));
  return (c.preferred.includes(ex.id)?200:0)+(roleCount===0?70:0)+(!isolated(ex)?15:0)+(ex.type===c.mode?8:0)+(ex.muscles.some(m=>c.priorities.includes(m))?10:0)-work*4-Math.abs(ex.level-(c.level==='novice'?0:1))*3-O.selectionScore(c,ex);
 };
 candidates.sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name,'fr'));
 for(const ex of candidates){
  const ideal=Math.min(remaining,O.prescription(c,ex,index).sets);
  for(let n=ideal;n>=2;n--){
   if(!canIncrease(ex,n,c,totals,factor))continue;
   const row=makeExtra(c,ex,index,n);
   day.ex.push(row);if(estimateDay(day)<=c.minutes)return true;day.ex.pop();
  }
 }
 return false;
}
function addSet(day,index,c,totals,factor,mainOnly=false){
 // One additional set at a time; favor the main lifts and the least-loaded exercise.
 const rows=[...day.ex].filter(row=>row.sets<rowSetLimit(c,row,index)&&(!mainOnly||O.strengthWork(c,row.definition,index))).sort((a,b)=>
  Number(isolated(a.definition))-Number(isolated(b.definition))||a.sets-b.sets||Number(c.priorities.some(m=>b.definition.muscles.includes(m)))-Number(c.priorities.some(m=>a.definition.muscles.includes(m))));
 for(const row of rows){
  if(!canIncrease(row.definition,1,c,totals,factor))continue;
  row.sets++;if(estimateDay(day)<=c.minutes)return true;row.sets--;
 }
 return false;
}
function fillAvailableTime(record,c,pool,dayGroups){
 const target=Math.ceil(c.minutes*.85),factor=c.frequency/record.days.length,limit=dailySetLimit(c);
 if(c.goal!=='fitness'){
  // Round-robin, shortest session first, so that one day cannot monopolize the weekly volume.
  let changed=true;
  while(changed){
   changed=false;
   for(const {day,index} of record.days.map((day,index)=>({day,index})).sort((a,b)=>estimateDay(a.day)-estimateDay(b.day))){
    const remaining=limit-day.ex.reduce((sum,row)=>sum+row.sets,0);
    if(remaining<=0||estimateDay(day)>=target)continue;
    const totals=counts(record);
    // For strength, first strengthen the main work rather than accumulating additional heavy exercises.
    const extra=c.goal==='force'&&day.ex.some(row=>O.strengthWork(c,row.definition,index)&&row.sets<rowSetLimit(c,row,index))?addSet(day,index,c,totals,factor,true):false;
    if(extra||addComplement(day,index,c,dayGroups[index],pool,totals,factor,remaining)||addSet(day,index,c,totals,factor))changed=true;
   }
  }
  for(const day of record.days)day.ex.sort((a,b)=>Number(isolated(a.definition))-Number(isolated(b.definition)));
 }
 const short=record.days.filter(day=>estimateDay(day)<target&&c.minutes-estimateDay(day)>=10);
 if(short.length)record.notices.push(short.map(d=>d.name+' : ≈ '+estimateDay(d)+' min').join(' · ')+' sur '+c.minutes+' min disponibles. '+(c.goal==='fitness'?'Le volume reste volontairement modéré pour la remise en forme.':'Le niveau, les mouvements disponibles et les limites de volume priment sur le remplissage du temps. Tu peux personnaliser la séance.'));
}

function boundVolume(record,c){
 const cap=c.level==='novice'?8:c.level==='intermediate'?12:16;for(const muscle of MUSCLES){let v=volume(record).sets[muscle]||0;const limit=cap+(c.priorities.includes(muscle)?2:0);while(v>limit&&reduceOne(record,muscle))v=volume(record).sets[muscle]||0;if(v>limit)record.notices.push(muscle+' : volume encore élevé pour ces choix ; révise la fréquence ou les exercices.');}
 const overlapLimit=c.level==='novice'?14:c.level==='intermediate'?20:26;
 for(const m of ['Triceps','Épaules','Biceps'])while((volume(record).sets[m]||0)+(secondaryVolume(record)[m]||0)>overlapLimit&&reduceOne(record,m,true)){}

}
export function adaptGoal(db,record,goal){
 E.check(O.GOAL_KEYS.includes(goal),'Choisis un objectif sportif.');
 const c={...(record.config||{}),goal,level:record.level||'intermediate',frequency:record.weeklyGoal||Math.min(7,db.v3?.premium?.profile?.goalSessions||3),minutes:record.minutes||60,structure:record.structure||'free',priorities:record.config?.priorities||[]};
 const next=clone(record),notices=[];next.orientation=goal;next.weeklyGoal=c.frequency;next.objectiveExplanation=O.explanation(goal);next.config={...(next.config||{}),...c};
 next.days=next.days.map((day,i)=>{const result={...day,ex:day.ex.map(row=>{const plan=O.prescription(c,row.definition,i);return {...row,...plan,sets:plan.sets+(c.priorities.some(m=>row.definition.muscles.includes(m))&&!row.definition.muscles.includes('Épaules')?1:0)};})};if(goal==='force')result.ex.sort((a,b)=>Number(isolated(a.definition))-Number(isolated(b.definition)));fitDay(result,c,notices);return result;});
 next.notices||=[];boundVolume(next,c);next.notices=[...new Set([...(next.notices||[]),...notices,...loadWarnings(next),'Adaptation : exercices et noms conservés sauf retrait explicite visible pour la durée ; charges, tempo et amplitude conservés. Réévalue la charge pour la nouvelle plage, sans hausse automatique.'])];E.checkProgram(next.days);return next;
}
