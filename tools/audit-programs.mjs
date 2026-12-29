/**
 * Deterministic exercise-coherence audit. Run: node tools/audit-programs.mjs
 * --quick tests a representative matrix at 15/60 min; default also tests
 * every level, goal, compatible frequency/cycle and 30/90/120 min.
 * Refusals due to missing real equipment are not incorrectly counted as valid plans.
 */
import * as E from '../src/engine.mjs';
import * as G from '../src/programmer.mjs';
import {GOAL_KEYS} from '../src/objectives.mjs';
import {MODES,EQUIPMENT,initialInventory} from '../src/catalog.mjs';
import {emptyDB} from '../src/legacy.mjs';
import {isTruePull,role} from '../src/training-roles.mjs';
const quick=process.argv.includes('--quick');
const totals={configurations:0,programmes:0,sessions:0,refusJustifies:0,erreurs:0,depassements:0,doublons:0,materielInvalide:0,exclusionsIgnorees:0,calvesAbsent:0,coreAbsent:0,truePullAbsent:0,coverageUnannounced:0,short60:0,short60GymOrBands:0,volumeUnannounced:0,examples:[]};
const error=(message,config)=>{totals.erreurs++;if(totals.examples.length<15)totals.examples.push({message,config});};
function check(db,config){
 totals.configurations++;
 let p;try{p=G.generate(db,config);}catch(err){
  if(/aucun (?:vrai tirage|exercice pertinent|exercice compatible)/i.test(err.message)){totals.refusJustifies++;return;}
  error(err.message,config);return;
 }
 totals.programmes++;totals.sessions+=p.days.length;
 try{E.checkProgram(p.days);}catch(err){error(err.message,config);}
 const inv=E.state(db).inventory;const equipment={...inv.equipment,...config.equipment},actual={...inv,equipment};
 const all=p.days.flatMap(d=>d.ex),direct=G.volume(p).sets,indirect=G.secondaryVolume(p),notices=p.notices.join(' ');
 if(!all.some(r=>role(r.definition)==='calf')){totals.calvesAbsent++;if(!notices.includes('Mollets')){totals.coverageUnannounced++;error('Absence de travail des mollets non annoncée',config);}}
 if(!all.some(r=>role(r.definition)==='core')){totals.coreAbsent++;if(!notices.includes('Abdominaux')){totals.coverageUnannounced++;error('Absence de travail du tronc non annoncée',config);}}
 if(!all.some(r=>isTruePull(r.definition))){totals.truePullAbsent++;if(!/aucun vrai tirage/i.test(notices)){totals.coverageUnannounced++;error('Absence de vrai tirage non annoncée',config);}}
 const cap={novice:8,intermediate:12,advanced:16}[config.level];
 for(const [m,n] of Object.entries(direct))if(n>cap+(config.priorities?.includes(m)?2:0)+0.01&&!notices.includes(m+' : volume encore élevé')){totals.volumeUnannounced++;error('Volume principal non annoncé '+m+' '+n,config);}
 const overlap={novice:14,intermediate:20,advanced:26}[config.level];
 for(const m of ['Triceps','Épaules','Biceps'])if((direct[m]||0)+(indirect[m]||0)>overlap+.01&&!G.loadWarnings(p).some(n=>n.startsWith(m+' : cumul'))){totals.volumeUnannounced++;error('Cumul non annoncé '+m,config);}
 for(const d of p.days){
  const t=G.estimateDay(d);
  if(t>config.minutes){totals.depassements++;error('Durée '+t,config);}
  if(new Set(d.ex.map(r=>r.definition.id)).size!==d.ex.length){totals.doublons++;error('Exercice répété dans une séance',config);}
  if(d.ex.some(r=>!E.available(r.definition,actual)||!E.compatibleType(r.definition,config.mode))){totals.materielInvalide++;error('Matériel / environnement',config);}
  if(d.ex.some(r=>config.excluded?.includes(r.definition.id)||/^(cg-|special-)/.test(r.definition.id))){totals.exclusionsIgnorees++;error('Exclusion / spécialité',config);}
  if(config.minutes===60&&t<45&&config.goal!=='fitness'){totals.short60++;if(config.mode!=='body')totals.short60GymOrBands++;}
 }
}
const frequencies=quick?[1,3,5,7]:[1,2,3,4,5,6,7],minutesList=quick?[15,60]:[15,30,60,90,120],goals=quick?['force','hypertrophy','fitness']:GOAL_KEYS,levels=quick?['novice','intermediate','advanced']:Object.keys(G.LEVELS);
const baseline=emptyDB();
for(const level of levels)for(const frequency of frequencies)for(const structure of G.compatibleStructures({level,frequency}))for(const cycleLength of G.STRUCTURES[structure].lengths)for(const mode of Object.keys(MODES))for(const goal of goals)for(const minutes of minutesList)check(baseline,{level,frequency,structure,cycleLength,mode,goal,minutes});
const standard=structuredClone(totals);
// Targeted material stress matrix: no gym, no bands, partial band kit,
// ring/assisted pull, excluded lifts; deliberately unworkable inputs can be refused.
const none=Object.fromEntries(Object.keys(EQUIPMENT).map(k=>[k,false]));
const profiles=[
 {mode:'gym',equipment:{...none}},
 {mode:'gym',equipment:{...none,gym:true},excluded:['gym-bench','gym-row','gym-calf']},
 {mode:'smart',equipment:{...none,bar:true}},
 {mode:'smart',equipment:{...none,handles:true,door:true}},
 {mode:'smart',equipment:{...none,handles:true,door:true},noBands:true},
 {mode:'body',equipment:{...none}},
 {mode:'body',equipment:{...none,rings:true}},
 {mode:'body',equipment:{...none,pullup:true,support:true}},
 {mode:'hybrid',equipment:{...none,handles:true,door:true},excluded:['sw-press','sw-hrow']},
 {mode:'hybrid',equipment:{...none,bar:true},noBands:true}
];
for(const profile of profiles){
 const db=E.evolve(emptyDB());if(profile.noBands)db.v3.inventory.bands.forEach(b=>b.enabled=false);
 const raw=JSON.stringify(db);
 for(const level of ['novice','intermediate','advanced'])for(const frequency of [3,5])for(const structure of G.compatibleStructures({level,frequency}))for(const goal of ['force','hypertrophy','fitness'])for(const minutes of [15,60]){
  const cycleLength=G.STRUCTURES[structure].lengths[0];check(db,{...profile,level,frequency,structure,cycleLength,goal,minutes,priorities:['Dos']});
 }
 if(raw!==JSON.stringify(db))error('Base modifiée pendant la génération',profile);
}
console.log(JSON.stringify({standard,matrixAvecMaterielLimite:{configurations:totals.configurations-standard.configurations,programmes:totals.programmes-standard.programmes,refusJustifies:totals.refusJustifies-standard.refusJustifies,erreurs:totals.erreurs-standard.erreurs},total:totals},null,2));
if(totals.erreurs)process.exitCode=1;
