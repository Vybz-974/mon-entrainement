import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
import * as P from '../src/premium.mjs';
import * as F from '../src/core-finisher.mjs';
import * as MU from '../src/mobility-ui.mjs';
import * as G from '../src/programmer.mjs';
import {emptyDB} from '../src/legacy.mjs';
import {byId} from '../src/catalog.mjs';
const mainPresc=id=>({definition:byId(id),sets:1,min:8,max:10,rest:90,load:byId(id).type==='body'?0:40,tempo:'2–0–1',range:'Confortable'});
const record=(d,i=0,j=0)=>P.record(d,i,j,{done:true,value:d.v3.active.entries[i].prescription.min,load:d.v3.active.entries[i].prescription.load===''?40:d.v3.active.entries[i].prescription.load});
test('mobility can open for every mode, and is contextual and hidden after the first validated set',()=>{
 for(const mode of ['gym','body','smart','hybrid']){
  const d=E.start(emptyDB(),mode,0),s=d.v3.active;
  assert.match(MU.sessionStart(s),/data-mobility-session="(upper|lower|whole)"/);
  s.entries[0].rows[0].done=true;assert.equal(MU.sessionStart(s),'');
 }
 const lower=P.customStart(emptyDB(),'body','Jambes',[mainPresc('bw-squat')]);
 assert.match(MU.sessionStart(lower.v3.active),/data-mobility-session="lower"/);
 assert.match(MU.routine({routine:'lower',step:0,direct:true,back:'session'}),/data-view="session" aria-label="Retour"/);
 assert.match(MU.routine({routine:'lower',step:99,direct:true,back:'session'}),/data-view="session"/);
});
test('guided finisher appends reps and seconds to same gym session, preserves programme and advances cycle exactly once',()=>{
 let d=E.start(emptyDB(),'gym',0);assert.throws(()=>F.append(d,'guided'));d=record(d);
 const before=E.clone(d),plan=F.options(d);assert.equal(plan.guided.length,2);
 d=F.append(d,'guided');assert.equal(d.v3.active.mode,'gym');assert.equal(d.v3.active.id,before.v3.active.id);
 assert.deepEqual(d.v3.active.entries.slice(0,before.v3.active.entries.length),before.v3.active.entries);
 assert.deepEqual(d.v3.programs,before.v3.programs);assert.deepEqual(d.history,before.history);assert.equal(d.v3.slot,before.v3.slot);
 const added=d.v3.active.entries.filter(e=>e.finisher);assert.deepEqual(added.map(e=>e.prescription.definition.unit),['reps','seconds']);assert.ok(added.every(e=>e.rows.length===2));
 assert.equal(d.v3.active.focusEntryId,added[0].id);assert.deepEqual(P.validate(JSON.parse(JSON.stringify(d))),d);assert.throws(()=>F.append(d,'guided'));
 d=record(d,d.v3.active.entries.length-2);d=record(d,d.v3.active.entries.length-1);
 d=P.finish(d);assert.equal(d.v3.history.length,1);assert.equal(d.v3.history[0].coreFinisher,'guided');assert.equal(d.v3.slot,1);assert.equal(d.v3.history[0].entries.filter(e=>e.finisher&&e.rows[0].done).length,2);
});
test('existing abdominal work reduces proposed volume, excludes duplicates and pain-skipped core blocks further suggestions',()=>{
 let d=P.customStart(emptyDB(),'body','Maison',[mainPresc('bw-pushup'),mainPresc('bw-plank')]);d=record(d);d=record(d,1);
 const f=F.options(d);assert.equal(f.already,1);assert.equal(f.guided.length,1);assert.equal(f.guided[0].sets,1);assert.equal(f.guided[0].definition.unit,'reps');assert.ok(!f.choices.some(e=>e.id==='bw-plank'));
 assert.throws(()=>F.append(d,'free',['bw-plank']));
 let p=P.customStart(emptyDB(),'body','Maison',[mainPresc('bw-pushup'),mainPresc('bw-plank')]);p=record(p);p=P.skipPainfulExercise(p,1);assert.equal(F.options(p).pain,true);assert.equal(F.options(p).choices.length,0);assert.throws(()=>F.append(p,'guided'));
});
test('free finisher accepts one to three chosen exercises, validates doses, does not advance custom or Glass cycle',()=>{
 for(const original of [P.customStart(emptyDB(),'body','Libre',[mainPresc('bw-pushup')]),P.startGlass(emptyDB(),'target','chest')]){
  let d=record(original);const slot=d.v3.slot,mode=d.v3.active.mode,id=d.v3.active.id;
  assert.throws(()=>F.append(d,'free',[]));assert.throws(()=>F.append(d,'free',['bw-plank','bw-plank']));assert.throws(()=>F.append(d,'free',['bw-plank'],4));
  d=F.append(d,'free',['bw-deadbug','bw-side'],3);assert.equal(d.v3.active.mode,mode);assert.equal(d.v3.active.entries.at(-1).rows.length,3);assert.equal(d.v3.active.entries.at(-2).prescription.definition.unilateral,true);
  d=record(d,d.v3.active.entries.length-1);d=P.finish(d);assert.equal(d.v3.slot,slot);assert.equal(d.v3.history[0].id,id);assert.equal(d.v3.history[0].coreFinisher,'free');
 }
});
test('new dynamic core movements remain available in the catalog but never change the automatic programmes',()=>{
 assert.ok(E.catalog(emptyDB()).some(e=>e.id==='bw-crunch'));
 for(const mode of ['gym','body','smart','hybrid']){
  const p=G.generate(emptyDB(),{mode,minutes:60,frequency:3,cycleLength:3,structure:'fullbody'});
  assert.ok(p.days.every(d=>d.ex.every(e=>!e.definition.finisherOnly)));
 }
});
