import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import * as E from '../src/engine.mjs';
import * as P from '../src/premium.mjs';
import * as V from '../src/premium-ui.mjs';
import {emptyDB} from '../src/legacy.mjs';
import {byId} from '../src/catalog.mjs';
import {THEMES} from '../src/config.mjs';
const T=Date.parse('2026-11-28T12:00:00Z');
const fresh=()=>({...emptyDB(),unknown:{kept:['v1','v2']}});
const prescription=(id='bw-pushup')=>({definition:E.clone(byId(id)),sets:3,min:10,max:15,rest:90,load:id.startsWith('bw-')?0:'',tempo:'2–0–1',range:'Contrôlée'});
const body=()=>P.start(fresh(),'body',0,T);
const validated=()=>P.record(body(),0,0,{value:15,load:0,done:true},T+10000);
const storage=initial=>{const map=new Map(Object.entries(initial));return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
test('premium opening is read-only and checkpoints the exact original once',()=>{const raw=JSON.stringify(fresh(),null,2),s=storage({live:raw}),store=new P.Store(s,'live');assert.equal(s.map.size,1);assert.equal(P.preferences(store.db).profile.name,'');store.commit(P.favorite(store.db,'bw-pushup'));assert.equal(s.getItem('live_before_v30'),raw);assert.deepEqual(store.db.unknown,{kept:['v1','v2']});store.commit(P.favorite(store.db,'bw-plank'));assert.equal(s.getItem('live_before_v30'),raw);});
test('all themes, custom colour and display mode persist without changing band colours',()=>{let d=fresh();const bands=E.state(d).inventory.bands;for(const theme of Object.keys(THEMES))d=P.setPreferences(d,{appearance:{theme,mode:'auto'}});d=P.setPreferences(d,{appearance:{theme:'custom',custom:'#3e9977',mode:'light'}});P.validate(d);assert.deepEqual(E.state(d).inventory.bands,bands);assert.equal(P.preferences(d).appearance.custom,'#3e9977');assert.throws(()=>P.setPreferences(d,{appearance:{custom:'javascript:test'}}));});
test('profile has no fictitious personal values, validates and survives export',()=>{assert.deepEqual(P.preferences(fresh()).profile,{name:'',heightCm:'',startWeight:'',goalWeight:'',goalSessions:3});const d=P.setPreferences(fresh(),{profile:{name:'Test',heightCm:180,startWeight:70,goalWeight:75,goalSessions:4}});assert.deepEqual(P.validate(JSON.parse(JSON.stringify(d))),d);assert.throws(()=>P.setPreferences(d,{profile:{goalSessions:0}}));});
test('programme creation, duplication and activation retain the old programme and ongoing snapshot',()=>{let d=body(),old=E.clone(d.v3.programs.body),active=E.clone(d.v3.active),record=P.template(d,'body','force','Force libre');d=P.saveProgram(d,record);assert.deepEqual(d.v3.programs.body,old);d=P.duplicate(d,record.id);assert.equal(P.programs(d).length,6);d=P.activate(d,record.id);assert.deepEqual(d.v3.active,active);assert.deepEqual(d.v3.programs.body.map(({id,...rest})=>rest),record.days);P.validate(d);});
test('all five programme orientations produce valid editable programmes for all four methods',()=>{for(const mode of ['gym','smart','body','hybrid'])for(const o of Object.keys(P.ORIENTATIONS)){const p=P.template(fresh(),mode,o);P.validate(P.saveProgram(fresh(),p));assert.equal(p.days.length,3);}});
test('custom sessions use actual selected exercises and do not advance ABC',()=>{let d=P.customStart(fresh(),'hybrid','Mon mélange',[prescription(),prescription('sw-row')],T);assert.deepEqual(d.v3.active.entries.map(e=>e.prescription.definition.type),['body','smart']);d=P.record(d,0,0,{value:12,load:0,done:true},T+10000);d=P.finish(d,T+60000);assert.equal(d.v3.slot,0);assert.equal(d.v3.history[0].durationMs,60000);assert.equal(d.v3.history[0].plannedSession,false);assert.throws(()=>P.customStart(fresh(),'body','Erreur',[prescription('gym-bench')],T));});
test('a custom gym session never consumes an older pending V1 draft',()=>{const original=fresh();original.drafts[0]={'0_0':{kg:90,reps:6,done:true}};let d=P.customStart(original,'gym','Libre',[prescription('gym-bench')],T);d=P.record(d,0,0,{value:6,load:90,done:true},T+1000);d=P.finish(d,T+2000);assert.deepEqual(d.drafts,original.drafts);assert.equal(d.v3.history[0].legacyDraft,false);});
test('malformed premium timers and exercise descriptions are rejected before import',()=>{const d=validated();d.v3.timer.remainingMs=-1;assert.throws(()=>P.validate(d));const c=P.customExercise(fresh(),{name:'Test',type:'body',pattern:'push'});c.v3.premium.customExercises[0].steps='incorrect';assert.throws(()=>P.validate(c));});
test('gym and home universes enforce compatible additions and home replacements',()=>{assert.throws(()=>P.addExercise(body(),prescription('gym-bench')));assert.ok(P.addExercise(P.start(fresh(),'gym',0,T),prescription()).v3.active.entries.some(e=>e.prescription.definition.type==='body'));assert.throws(()=>P.addExercise(P.start(fresh(),'gym',0,T),prescription('sw-row')));assert.ok(P.alternatives(body(),byId('bw-pushup')).every(ex=>ex.type!=='gym'));});
test('old mixed sessions retain all completed data when reopened',()=>{let d=E.start(fresh(),'gym',0,T);d=E.completeSet(d,0,0,{value:6,load:90,done:true},T+1000);d=E.replaceExercise(d,0,'sw-press');const raw=JSON.stringify(d),resumed=P.start(d,'body',1,T+5000);assert.deepEqual(resumed.v3.active.entries,d.v3.active.entries);assert.equal(JSON.stringify(d),raw);P.validate(resumed);});
test('adding, removing and reordering retain measured rows and an audit of removal',()=>{let d=validated(),original=E.clone(d.v3.active.entries[0].rows[0]);d=P.addSet(d,0);assert.equal(d.v3.active.entries[0].rows.length,5);d=P.removeSet(d,0,0,T+20000);assert.deepEqual(d.v3.active.entries[0].removedRows[0].row,original);const id=d.v3.active.entries[0].id;d=P.reorder(d,0,1);assert.equal(d.v3.active.entries[1].id,id);d=P.removeExercise(d,1);assert.equal(d.v3.active.removedEntries[0].id,id);P.validate(d);});
test('correcting a measured row keeps the timer and records the previous values',()=>{let d=validated(),timer=E.clone(d.v3.timer);d=P.correctRow(d,0,0,{value:18,load:2,done:true},T+20000);assert.deepEqual(d.v3.timer,timer);assert.equal(d.v3.active.entries[0].rows[0].corrections[0].previous.value,15);assert.equal(d.v3.active.entries[0].rows[0].resistance.kg,2);});
test('timer pause, resume, adjustment and wall clock return use actual deadlines',()=>{let d=validated();assert.equal(P.timerState(d,T+40000).seconds,60);d=P.timer(d,'pause',T+40000);assert.equal(P.timerState(d,T+90000).seconds,60);d=P.timer(d,'plus',T+90000);assert.equal(P.timerState(d,T+90000).seconds,75);d=P.timer(d,'resume',T+100000);assert.equal(P.timerState(d,T+140000).seconds,35);d=P.timer(d,'minus',T+140000);assert.equal(P.timerState(d,T+140000).seconds,20);assert.equal(P.timerState(d,T+300000).seconds,0);assert.equal(P.timerState(P.timer(d,'clear')).exists,false);P.validate(d);});
test('suspension excludes paused time and resumes the frozen rest',()=>{let d=validated();d=P.suspend(d,T+40000);assert.equal(P.duration(d.v3.active,T+100000),40000);d=P.resume(d,T+100000);assert.equal(P.duration(d.v3.active,T+120000),60000);assert.equal(P.timerState(d,T+120000).seconds,40);P.validate(d);});
test('abandonment retains recoverable data but excludes frequency and statistics',()=>{let d=P.abandon(validated(),T+40000);assert.equal(P.metric(d,28,T+50000).sessions,0);assert.equal(P.preferences(d).abandoned[0].entries[0].rows[0].done,true);P.validate(d);d=P.restoreAbandoned(d,P.preferences(d).abandoned[0].id,T+100000);d=P.resume(d,T+100000);assert.equal(P.duration(d.v3.active,T+110000),50000);assert.equal(P.timerState(d,T+110000).seconds,50);P.validate(d);});
test('abandonment of an already-paused rest preserves remaining time',()=>{let d=P.timer(validated(),'pause',T+30000);d=P.abandon(d,T+200000);d=P.restoreAbandoned(d,P.preferences(d).abandoned[0].id,T+400000);assert.equal(P.timerState(d,T+400000).seconds,70);});
test('period statistics contain only actual sessions and avoid invented comparisons',()=>{let d=P.finish(validated(),T+60000);const m=P.metric(d,7,T+100000);assert.equal(m.sessions,1);assert.equal(m.sets,1);assert.equal(m.gymKg,0);assert.equal(m.types.body,1);assert.equal(P.compare(15,0),null);assert.equal(P.compare(15,10),50);assert.equal(P.metric(d,7,T+8*86400000).sets,0);});
test('same-day weigh-ins select the most recently entered weight',()=>{const d=fresh();d.weights=[{date:'2026-11-28T12:00:00Z',kg:71},{date:'2026-11-28T12:00:00Z',kg:70.5},{date:'2026-11-27T12:00:00Z',kg:70}];assert.equal(P.weightSeries(d).at(-1).kg,71);assert.deepEqual(P.weightSeries(d).map(w=>w.kg),[70,70.5,71]);});
test('progression separates smart setups and bodyweight variants, tempo and added load',()=>{const ex=byId('sw-row'),r={load:'',value:12,tempo:'2–0–1',range:'Complète',resistance:{bands:[{id:'a',kg:10}],setup:{position:'1 m'}}};assert.notEqual(P.setupKey(ex,r),P.setupKey(ex,{...r,resistance:{...r.resistance,setup:{position:'2 m'}}}));assert.notEqual(P.setupKey(byId('bw-pushup'),r),P.setupKey(byId('bw-pushup'),{...r,load:5}));assert.notEqual(P.setupKey(ex,r),P.setupKey(ex,{...r,tempo:'3–1–1'}));});
test('band corrections change only the selected measured row and retain its previous setup',()=>{let d=P.start(fresh(),'smart',0,T),ids=d.v3.inventory.bands.slice(0,2).map(b=>b.id),settings={...d.v3.active.entries[0].settings,bandIds:[ids[0]],setup:{limit:70,approved:true,position:'1 m'}};d=E.updateSettings(d,0,settings);d=P.record(d,0,0,{done:true,value:12,load:''},T+1000);const timer=E.clone(d.v3.timer);d=P.correctResistance(d,0,0,{...settings,bandIds:ids},T+5000);assert.equal(d.v3.active.entries[0].rows[0].resistance.nominal,15);assert.equal(d.v3.active.entries[0].rows[0].corrections[0].previous.resistance.nominal,5);assert.deepEqual(d.v3.timer,timer);assert.deepEqual(d.v3.active.entries[0].settings,settings);P.validate(d);});
test('summary shows actual counts and does not invent a record on first exposure',()=>{const d=P.finish(validated(),T+60000),s=P.summary(d,d.v3.history[0].id);assert.equal(s.sets,1);assert.equal(s.entries.length,1);assert.equal(s.durationMs,60000);assert.deepEqual(s.newRecords,[]);});
test('custom exercise and favourites survive complete backup restoration',()=>{let d=P.customExercise(fresh(),{name:'Pompes personnalisées',type:'body',pattern:'push'});const id=d.v3.premium.customExercises[0].id;d=P.favorite(d,id);const restored=P.validate(JSON.parse(JSON.stringify(d)));assert.ok(E.catalog(restored).some(e=>e.id===id));assert.deepEqual(P.preferences(restored).favorites,[id]);});
test('all premium screens render empty and populated state without fake performance',()=>{for(const d of [fresh(),validated(),P.finish(validated(),T+60000)]){const c={db:d,selected:0,view:'home',movementTab:'movement',detailTab:'movement',period:28,muscle:'',programTab:'mine',template:'mass',libraryType:'all',libraryMuscle:'all',librarySearch:'',exerciseId:'bw-pushup',summaryId:d.v3?.history[0]?.id,programRow:()=>'<div>Exercice</div>',legacy:{inventory:()=>'<form id="inventory-form"></form>',data:()=>'',program:()=>'',history:()=>''}};for(const v of ['home','home-method','prep','session','rest','summary','stats','muscles','profile','appearance','profile-edit','settings','programs','program-create','library','detail','custom-exercise','body','exercise-progress','records','abandoned','custom','inventory','data','program','history'])assert.equal(typeof V.screen(v,{...c,view:v}),'string');}assert.doesNotMatch(V.profile({db:fresh()}),/Mathieu|75 kg|70,0/);});
test('every local media reference is packaged and precached, with stable install identity',async()=>{const files=await readdir(new URL('../assets/',import.meta.url)),html=await readFile(new URL('../dist-release/index.html',import.meta.url),'utf8'),sw=await readFile(new URL('../dist-release/sw.js',import.meta.url),'utf8');for(const m of html.matchAll(/assets\/([a-z0-9-]+\.webp)/g)){assert.ok(files.includes(m[1]));assert.ok(sw.includes('assets/'+m[1]));}assert.ok(files.includes('v31'));assert.equal(await readFile(new URL('../manifest.webmanifest',import.meta.url),'utf8'),await readFile(new URL('../dist-release/manifest.webmanifest',import.meta.url),'utf8'));});

test('drop sets keep each reduction, reject an increasing load and start one rest',()=>{
 const db=P.start(fresh(),'gym',0,T),base={load:60,value:10},administeredAt=T+12000;
 assert.throws(()=>P.recordTechnique(db,0,0,'drop',base,[{load:60,value:8}],administeredAt),/Baisse la charge/);
 assert.equal(db.v3.timer,null);
 const next=P.recordTechnique(db,0,0,'drop',base,[{load:45,value:8},{load:30,value:7}],administeredAt);
 assert.equal(E.countSession(next.v3.active).done,1);
 assert.equal(P.timerState(next,administeredAt).seconds,db.v3.active.entries[0].prescription.rest);
 const saved=P.finish(next,T+60000);
 const row=P.validate(JSON.parse(JSON.stringify(saved))).v3.history[0].entries[0].rows[0];
 assert.deepEqual(row.technique.steps.map(step=>[step.load,step.value]),[[45,8],[30,7]]);
 assert.match(V.techniqueDetails(row),/Série dégressive/);
 assert.equal(E.previous(saved,db.v3.active.entries[0].prescription.definition).rows.length,1);
});

test('triple sets require distinct available movements and archive names independently of the rest of the session',()=>{
 const db=P.start(fresh(),'gym',0,T),entries=db.v3.active.entries;
 const steps=entries.slice(1,3).map(entry=>({entryId:entry.id,load:20,value:10}));
 const base={load:60,value:10};
 assert.throws(()=>P.recordTechnique(db,0,0,'triple',base,[steps[0],steps[0]],T+12000),/trois exercices distincts/);
 const next=P.recordTechnique(db,0,0,'triple',base,steps,T+12000);
 assert.equal(E.countSession(next.v3.active).done,1);
 const archived=P.finish(next,T+60000).v3.history[0].entries[0].rows[0];
 assert.deepEqual(archived.technique.steps.map(step=>step.definition.name),entries.slice(1,3).map(entry=>entry.prescription.definition.name));
 assert.match(V.techniqueDetails(archived),/Triple set/);
});

test('SmartWorkout reductions use the verified base setup and store the actual bands',()=>{
 let db=P.start(fresh(),'smart',0,T);
 const entry=db.v3.active.entries[0],ids=db.v3.inventory.bands.slice(0,2).map(b=>b.id);
 const base={load:'',value:10},steps=[{value:8,load:'',bandIds:[ids[0]]}];
 db=E.updateSettings(db,0,{bandIds:ids});
 assert.throws(()=>P.recordTechnique(db,0,0,'drop',base,steps,T+12000),/Vérifie le montage/);
 db=E.updateSettings(db,0,{setup:{...entry.settings.setup,approved:true,limit:70}});
 const next=P.recordTechnique(db,0,0,'drop',base,steps,T+12000);
 const row=P.validate(next).v3.active.entries[0].rows[0];
 assert.deepEqual(row.technique.steps[0].resistance.bands.map(b=>b.id),[ids[0]]);
 assert.ok(row.technique.steps[0].resistance.nominal<row.resistance.nominal);
});

function accessoryCycle(techniqueMode='triple',level='intermediate',orientation='hypertrophy'){
 const ex=['gym-curl','gym-triceps','gym-lateral'].map(id=>prescription(id));
 return {id:'technique-cycle',name:'Accessoires',mode:'gym',orientation,level,techniqueMode,days:[{name:'Bras et épaules',ex}]};
}
function activateCycle(program=accessoryCycle()){
 return P.activate(P.saveProgram(fresh(),program),program.id);
}
test('a planned triple uses three existing series and can be reverted as one block',()=>{
 const db=P.start(activateCycle(),'gym',0,T),ids=db.v3.active.entries.map(e=>e.id);
 assert.deepEqual(db.v3.active.techniquePlan.exerciseIds,['gym-curl','gym-triceps','gym-lateral']);
 const steps=ids.slice(1).map(entryId=>({entryId,load:10,value:10}));
 const next=P.recordTechnique(db,0,0,'triple',{value:12,load:12},steps,T+1000,true);
 P.validate(next);
 assert.equal(E.countSession(next.v3.active).done,3);
 assert.equal(E.countSession(next.v3.active).total,9);
 assert.equal(P.timerState(next,T+1000).seconds,90);
 assert.throws(()=>P.record(next,1,0,{done:false}),/premier exercice/);
 const restored=P.record(next,0,0,{done:false});
 assert.equal(E.countSession(restored.v3.active).done,0);
 assert.ok(restored.v3.active.entries.every(e=>!e.rows[0].techniqueGroup));
 const completed=P.finish(next,T+60000);
 assert.equal(P.start(completed,'gym',0,T+86400000).v3.active.techniquePlan,undefined);
 assert.ok(P.start(completed,'gym',0,T+8*86400000).v3.active.techniquePlan);
});

test('planned drop replaces the final set, and novice and strength cycles remain classical',()=>{
 const db=P.start(activateCycle(accessoryCycle('auto')),'gym',0,T);
 assert.deepEqual(db.v3.active.techniquePlan.exerciseIds,['gym-curl']);
 assert.throws(()=>P.recordTechnique(db,0,0,'drop',{load:20,value:10},[{value:8,load:16}],T+1000,true),/plus disponible/);
 const next=P.recordTechnique(db,0,2,'drop',{load:20,value:10},[{value:8,load:16}],T+1000,true);
 assert.equal(E.countSession(next.v3.active).done,1);
 for(const [level,goal] of [['novice','hypertrophy'],['advanced','force']]){
  assert.equal(P.start(activateCycle(accessoryCycle('auto',level,goal)),'gym',0,T).v3.active.techniquePlan,undefined);
 }
});

test('skipping a painful exercise preserves the work done and removes the planned block',()=>{
 const db=P.start(activateCycle(accessoryCycle('drop')),'gym',0,T);
 const complete=P.record(db,0,0,{value:10,load:12,done:true},T+1000);
 const skipped=P.skipPainfulExercise(complete,0);
 assert.equal(skipped.v3.active.entries[0].skippedForPain,true);
 assert.equal(skipped.v3.active.dismissedTechnique,true);
 assert.equal(E.countSession(skipped.v3.active).done,1);
 assert.equal(E.countSession(skipped.v3.active).total,7);
 assert.deepEqual(skipped.v3.active.entries[0].rows[0],complete.v3.active.entries[0].rows[0]);
 assert.deepEqual(E.trainingDays(skipped),E.trainingDays(db));
});

test('declining a planned block leaves manual techniques available',()=>{
 const db=P.dismissTechnique(P.start(activateCycle(),'gym',0,T)),ids=db.v3.active.entries.map(e=>e.id);
 const next=P.recordTechnique(db,0,0,'triple',{value:12,load:12},ids.slice(1).map(entryId=>({entryId,load:10,value:10})),T+1000);
 assert.equal(E.countSession(next.v3.active).done,1);
 assert.equal(next.v3.active.entries[0].rows[0].technique.planned,undefined);
});

test('the Full Body generator can plan a triple with an existing short core hold',async()=>{
 const G=await import('../src/programmer.mjs');
 const T=await import('../src/techniques.mjs');
 const program=G.generate(fresh(),{techniqueMode:'triple'});
 const plan=T.cycleTechnique(program);
 assert.equal(plan.kind,'triple');
 const day=program.days[plan.dayIndex];
 assert.ok(day.ex.some(row=>plan.exerciseIds.includes(row.definition.id)&&row.definition.unit==='seconds'));
});

test('auto is proposed for eligible existing cycles and alternates to the next feasible format',async()=>{
 const techniques=await import('../src/techniques.mjs');
 const program=accessoryCycle();
 delete program.techniqueMode;
 const db=P.start(activateCycle(program),'gym',0,T);
 const session=db.v3.active;
 assert.equal(session.techniquePlan.kind,'drop');
 const withDrop=P.recordTechnique(db,0,2,'drop',{load:20,value:10},[{value:8,load:16}],T+1000,true);
 const finished=P.finish(withDrop,T+60000);
 assert.equal(P.start(finished,'gym',0,T+86400000).v3.active.techniquePlan,undefined);
 assert.equal(P.start(finished,'gym',0,T+8*86400000).v3.active.techniquePlan.kind,'triple');
 const noTrio={...program,days:[{...program.days[0],ex:program.days[0].ex.slice(0,2)}]};
 assert.equal(techniques.cycleTechnique(noTrio,'triple').kind,'drop');
 assert.equal(techniques.cycleTechnique({...program,techniqueMode:'off'}),null);
});

test('all Glass cycles and targeted sessions are valid, distinct and startable without affecting the ordinary catalogue',async()=>{
 const S=await import('../src/special-workouts.mjs'), techniques=await import('../src/techniques.mjs');
 assert.equal(S.VARIANTS.length,18);
 assert.equal(new Set(S.VARIANTS.map(ex=>ex.id)).size,18);
 for(const ex of S.VARIANTS){E.checkDefinition(ex);assert.ok(S.sourceFor(ex)?.url.startsWith('https://'));assert.ok(ex.glassContrast&&ex.glassAlternative);}
 for(const [key,plan] of Object.entries(S.PLANS)){
  assert.equal(plan.days.length,+key);
  E.checkProgram(plan.days);
  for(const [index,day] of plan.days.entries()){
   const next=P.validate(P.startGlass(fresh(),key,String(index),T));
   assert.equal(next.v3.active.plannedSession,false);
   assert.equal(next.v3.active.glassInfo.day,String(index));
   assert.ok(next.v3.active.entries.every(e=>e.prescription.definition.id.startsWith('cg-')));
   if(day.drop)assert.ok(techniques.sessionTechnique(next.v3.active));
  }
 }
 for(const [key,day] of Object.entries(S.TARGETS)){
  const next=P.validate(P.startGlass(fresh(),'target',key,T));
  assert.equal(next.v3.active.entries.length,day.ex.length);
  assert.equal(next.v3.active.glassInfo.day,key);
 }
 assert.equal(E.catalog(fresh()).filter(ex=>ex.id.startsWith('cg-')).length,0);
});
test('Glass sessions do not advance or modify the main programme or change its environment',()=>{
 const original=P.activate(P.evolve(fresh()),'base-smart',T);original.v3.slot=1;
 const next=P.startGlass(original,'3','0',T);
 assert.equal(next.v3.mode,'smart');
 assert.equal(next.v3.active.environment,'gym');
 const recorded=P.record(next,0,0,{load:8,value:12,done:true},T+1000);
 const final=P.validate(P.finish(recorded,T+4000));
 assert.equal(final.v3.history[0].glassInfo.plan,'3');
 assert.equal(E.trainingId(final),E.trainingId(original));
 assert.equal(final.v3.mode,'smart');
 assert.equal(final.v3.slot,original.v3.slot);
 assert.deepEqual(E.trainingDays(final),E.trainingDays(original));
 assert.deepEqual(final.v3.inventory,original.v3.inventory);
 assert.equal(P.nextGlassDay(final,'3'),1);
 assert.equal(P.nextGlassDay(final,'4'),0);
 assert.equal(P.catalog(final).some(ex=>ex.id==='cg-legpress'),true);
 assert.equal(E.catalog(final).some(ex=>ex.id==='cg-legpress'),false);
});
test('Glass loads are independent from standard exercises and survive export / resume',()=>{
 let db=P.start(fresh(),'gym',0,T);
 db=P.finish(P.record(db,0,0,{load:82.5,value:5,done:true},T+1000),T+2000);
 let next=P.startGlass(db,'target','chest',T+3000);
 assert.equal(next.v3.active.entries[0].rows[0].load,'');
 next=P.record(next,0,0,{load:45,value:10,done:true},T+4000);
 next=P.validate(JSON.parse(JSON.stringify(next)));
 next=P.finish(next,T+5000);
 assert.equal(E.previous(next,byId('gym-bench')).rows[0].load,82.5);
 assert.equal(P.startGlass(next,'target','chest',T+6000).v3.active.entries[0].rows[0].load,45);
});
test('Glass proposed drop is optional, recorded, rate-limited and separate from selected programme',async()=>{
 const techniques=await import('../src/techniques.mjs');
 let db=P.startGlass(fresh(),'target','biceps',T);
 assert.equal(techniques.sessionTechnique(db.v3.active).kind,'drop');
 assert.equal(techniques.sessionTechnique(P.dismissTechnique(db).v3.active),null);
 assert.equal(P.startGlass(P.setGlassSettings(fresh(),{techniques:false}),'target','biceps',T).v3.active.techniquePlan,undefined);
 db=P.recordTechnique(db,0,2,'drop',{value:12,load:10,rir:2},[{value:10,load:7}],T+1000,true);
 db=P.validate(P.finish(db,T+2000));
 assert.equal(P.nextGlassDay(db,'3'),0);
 assert.equal(P.startGlass(db,'target','triceps',T+3000).v3.active.techniquePlan,undefined);
 assert.ok(P.startGlass(db,'target','triceps',T+8*86400000).v3.active.techniquePlan);
});
test('Glass cycle choice, abandonment and restoration preserve the session and its provenance',()=>{
 let db=P.setGlassSettings(fresh(),{plan:'5'});db=P.startGlass(db,'5','2',T);
 const raw=JSON.stringify(db),s=storage({live:raw}),store=new P.Store(s,'live');
 assert.equal(P.glassSettings(store.db).plan,'5');
 db=P.abandon(store.db,T+1000);
 assert.equal(P.nextGlassDay(db,'5'),0);
 db=P.restoreAbandoned(db,db.v3.premium.abandoned[0].id,T+2000);
 assert.equal(db.v3.active.glassInfo.day,'2');
 db=P.finish(P.record(db,0,0,{load:8,value:12,done:true},T+3000),T+4000);
 assert.equal(P.nextGlassDay(db,'5'),3);
 P.validate(db);
});
test('Glass screens display independent navigation, documented variants and working entry points',async()=>{
 const C=await import('../src/cycles-ui.mjs'),S=await import('../src/special-workouts.mjs');
 const db=P.evolve(fresh());
 assert.match(C.prep({db}),/data-view="special-workout"/);
 for(const plan of ['3','4','5']){
  const html=C.screen('special-workout',{db:P.setGlassSettings(db,{plan})});
  assert.equal((html.match(/data-action="start-glass"/g)||[]).length,+plan);
 }
 const targets=C.screen('glass-targets',{db}),library=C.screen('glass-library',{db});
 assert.equal((targets.match(/data-action="start-glass"/g)||[]).length,6);
 assert.equal((library.match(/class="cg-variant glass"/g)||[]).length,18);
 for(const source of Object.values(S.SOURCES))assert.ok(library.includes(source.url));
 const sp=P.startGlass(db,'target','chest',T),session=V.session({db:sp,selected:0,movementTab:'advice'});
 assert.ok(session.includes(S.SOURCES.chest.url));
 assert.match(session,/Descente orientée/);
});
test('Glass cannot start with unavailable gym or another active session and old special fly remains readable',async()=>{
 const {GLASS_FLY}=await import('../src/special-workouts.mjs');
 let db=P.evolve(fresh());db.v3.inventory.equipment.gym=false;
 assert.throws(()=>P.startGlass(db,'3','0',T),/salle/i);
 assert.throws(()=>P.startGlass(P.start(fresh(),'gym',0,T),'3','0',T),/séance en cours/);
 assert.throws(()=>P.startGlass(fresh(),'3','99',T),/inconnue/);
 db=P.customStart(fresh(),'gym','Pectoraux · inspirée de Charles Glass',[{...prescription('gym-bench'),definition:GLASS_FLY}],T);
 db=P.finish(P.record(db,0,0,{value:12,load:10,done:true},T+1000),T+2000);
 assert.ok(P.catalog(db).some(ex=>ex.id===GLASS_FLY.id));
 assert.equal(P.exerciseHistory(db,GLASS_FLY.id).length,1);
});
