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
const accessories=new Set(['sw-facepull','sw-pullover','sw-fly','sw-reverse']);
const isolated=O.isolated;
export function secondaryVolume(program){const totals={};for(const d of program.days)for(const row of d.ex)for(const m of new Set(row.definition.secondary||[]))if(!row.definition.muscles.includes(m))totals[m]=(totals[m]||0)+row.sets;return Object.fromEntries(Object.entries(totals).map(([m,n])=>[m,Math.round(n*(program.weeklyGoal||program.days.length)/program.days.length*10)/10]));}
function reduceOne(program,muscle,onlyIsolation=false){const candidates=program.days.flatMap(d=>d.ex.map(row=>({row,daySets:d.ex.reduce((n,p)=>n+p.sets,0)}))).filter(({row})=>row.sets>1&&row.definition.muscles.includes(muscle)&&(!onlyIsolation||isolated(row.definition))).sort((a,b)=>b.row.sets-a.row.sets||b.daySets-a.daySets);if(!candidates.length)return false;candidates[0].row.sets--;return true;}
export function loadWarnings(program){const direct=volume(program),secondary=secondaryVolume(program),limit=program.level==='novice'?14:program.level==='advanced'?26:20,notes=[];for(const m of ['Triceps','Épaules','Biceps'])if((direct.sets[m]||0)+(secondary[m]||0)>limit)notes.push(m+' : cumul de sollicitations encore élevé ('+(direct.sets[m]||0)+' séries principales, '+(secondary[m]||0)+' secondaires déclarées par semaine). Révise le volume et l’espacement ; ces comptes ne sont pas des séries équivalentes.');if((program.weeklyGoal||0)>=6)notes.push('Fréquence élevée : '+program.weeklyGoal+' séances par semaine. Répartis les jours selon ton ressenti ; aucun délai de récupération n’est mesuré.');const frequent=Object.entries(direct.exposures).filter(([,n])=>n>4).map(([m])=>m);if(frequent.length)notes.push('Sollicitations fréquentes : '+frequent.join(', ')+'. Le même groupe peut revenir plus de quatre fois par semaine ; adapte séries et espacement.');return notes;}
export function generate(db,input){
 const c=normalizeConfig(input),work=E.evolve(db);if(c.equipment)work.v3.inventory.equipment={...work.v3.inventory.equipment,...c.equipment};
 const all=E.catalog(work),known=new Set(all.map(ex=>ex.id));E.check([...c.preferred,...c.excluded].every(v=>known.has(v)),'Un exercice sélectionné n’est plus disponible dans la bibliothèque.');E.check(!c.preferred.some(id=>c.excluded.includes(id)),'Un exercice ne peut pas être préféré et exclu.');
 const pool=all.filter(ex=>E.compatibleType(ex,c.mode)&&E.available(ex,work.v3.inventory)&&!c.excluded.includes(ex.id)&&ex.level<=(c.level==='novice'?1:c.level==='intermediate'?3:5)&&ex.pattern!=='extension');
 E.check(pool.length,'Aucun exercice compatible avec ce matériel. Modifie les équipements ou les exclusions.');
 const notices=[],days=[],usage={};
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
  days.push(day);
 }
 const counts={};for(const d of days)counts[d.name]=(counts[d.name]||0)+1;const seenNames={};for(const d of days)if(counts[d.name]>1){const baseName=d.name;seenNames[baseName]=(seenNames[baseName]||0)+1;d.name+=' '+seenNames[baseName];}const record={id:id('program'),name:c.name.trim(),mode:c.mode,orientation:c.goal,structure:c.structure,level:c.level,weeklyGoal:c.frequency,minutes:c.minutes,days,config:c,notices:[...new Set(notices)],revision:0};
 boundVolume(record,c);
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
