import * as E from './engine.mjs';
import {byId} from './catalog.mjs';

// A small equipment-free finisher, never part of the automatic programme generator.
const ids=['bw-crunch','bw-deadbug','bw-plank','bw-side','bw-hollow'];
const doses={'bw-crunch':[10,15],'bw-deadbug':[6,10],'bw-plank':[20,30],'bw-side':[15,25],'bw-hollow':[15,25]};
function directCore(entry){return entry.prescription.definition.muscles.includes('Abdominaux');}
export function options(db){
 const s=E.state(db).active;
 if(!s||s.coreFinisher||s.entries.length>=100||!E.countSession(s).done)return {choices:[],guided:[],already:0,pain:false};
 const excluded=new Set(E.state(db).premium?.programLibrary?.find(p=>p.id===s.programId)?.config?.excluded||[]);
 const used=new Set([...s.entries,...(s.removedEntries||[])].map(e=>e.prescription.definition.id));
 const pain=[...s.entries,...(s.removedEntries||[])].some(e=>e.skippedForPain&&directCore(e));
 const core=s.entries.filter(directCore);
 const already=core.reduce((n,e)=>n+e.rows.filter(r=>r.done).length,0);
 const choices=pain?[]:ids.filter(id=>!used.has(id)&&!excluded.has(id)).map(byId).filter(ex=>E.available(ex,E.state(db).inventory));
 const dynamic=choices.find(e=>e.unit==='reps'),hold=choices.find(e=>e.unit==='seconds');
 // Prefer a dynamic exercise and a hold; if core is already in the main session,
 // reduce the suggested volume and avoid reusing the same type of movement.
 const planned=core.length>0;
 const completedDynamic=core.some(e=>e.rows.some(r=>r.done)&&e.prescription.definition.unit==='reps');
 const completedHold=core.some(e=>e.rows.some(r=>r.done)&&e.prescription.definition.unit==='seconds');
 const suggested=already>=4?[]:planned?[completedHold&&!completedDynamic?dynamic:completedDynamic&&!completedHold?hold:dynamic||hold]:[dynamic,hold];
 const guided=suggested.filter(Boolean).slice(0,100-s.entries.length).map(ex=>prescription(ex,planned?1:2));
 return {choices,guided,already,planned,pain};
}
export function prescription(ex,sets=2){
 const [min,max]=doses[ex.id];
 return {definition:E.clone(ex),sets,min,max,rest:45,load:0,tempo:ex.unit==='seconds'?'Maintien contrôlé':'2–0–2',range:'Confortable et contrôlée',rir:ex.unit==='seconds'?'':3};
}
export function append(db,kind,selection=[],sets=2){
 const s=E.state(db).active;
 E.check(s&&!s.coreFinisher&&E.countSession(s).done,'Ce complément ne peut pas être ajouté à cette séance.');
 const plan=options(db);
 E.check(kind==='guided'||kind==='free','Routine inconnue.');
 let rows=plan.guided;
 if(kind==='free'){
  E.check(Array.isArray(selection)&&selection.length>=1&&selection.length<=3&&new Set(selection).size===selection.length,'Choisis de 1 à 3 exercices différents.');
  E.check(Number.isInteger(sets)&&sets>=1&&sets<=3,'Choisis de 1 à 3 séries par exercice.');
  rows=selection.map(id=>{const ex=plan.choices.find(e=>e.id===id);E.check(ex,'Cet exercice n’est pas disponible pour ce complément.');return prescription(ex,sets);});
 }
 E.check(rows.length>0&&s.entries.length+rows.length<=100,'Aucun complément adapté à ajouter.');
 const n=E.evolve(db),active=n.v3.active;
 const entries=rows.map(p=>({...E.createEntry(n,p),finisher:true}));
 active.entries.push(...entries);
 active.coreFinisher=kind;
 active.focusEntryId=entries[0].id;
 n.v3.timer=null;
 return n;
}
