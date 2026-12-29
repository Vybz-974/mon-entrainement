import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as G from '../src/programmer.mjs';
import * as E from '../src/engine.mjs';
import * as P from '../src/premium.mjs';
import {emptyDB} from '../src/legacy.mjs';
import {byId} from '../src/catalog.mjs';
const config={frequency:3,level:'intermediate',minutes:60,structure:'fullbody',cycleLength:3,mode:'gym'};
test('leg curls and accessory pulls never receive the main strength prescription',()=>{for(const goal of ['force','mass']){const p=G.generate(emptyDB(),{...config,goal,structure:'powerbuilding',cycleLength:5,frequency:5});for(const d of p.days)for(const r of d.ex)if(r.definition.pattern==='knee'){assert.equal(r.min,10);assert.equal(r.max,15);assert.equal(r.rest,90);}}});
test('a default SmartWorkout Pull contains a main pull and explicit accessory preference is retained',()=>{const c={...config,mode:'smart',structure:'ppl'},p=G.generate(emptyDB(),c);assert.ok(p.days[1].ex.some(r=>['sw-row','sw-hrow','sw-vertical'].includes(r.definition.id)));const preferred=G.generate(emptyDB(),{...c,preferred:['sw-facepull']});assert.ok(preferred.days[1].ex.some(r=>r.definition.id==='sw-facepull'));});
test('triceps priority does not impose pre-fatigue or displace every main lift at fifteen minutes',()=>{for(const goal of ['mass','force','hypertrophy','recomposition','cut']){const p=G.generate(emptyDB(),{...config,goal,minutes:15,priorities:['Triceps']});for(const d of p.days){assert.ok(['push','squat','hinge','row','vertical'].includes(d.ex[0].definition.pattern));assert.ok(G.estimateDay(d)<=15);}}});
test('secondary contacts remain distinct from primary volume and are not counted twice',()=>{const p={days:[{ex:[{definition:{...byId('gym-bench'),secondary:['Triceps','Triceps','Pectoraux']},sets:3}]}],weeklyGoal:2};assert.deepEqual(G.volume(p).sets,{Pectoraux:6});assert.deepEqual(G.secondaryVolume(p),{Triceps:6});});
test('high frequencies and repeated stimulation are explained at every experience level',()=>{for(const level of Object.keys(G.LEVELS)){const p=G.generate(emptyDB(),{...config,level,frequency:7,cycleLength:1,structure:'free'});assert.ok(p.notices.some(n=>n.startsWith('Fréquence élevée :')));assert.ok(p.notices.some(n=>n.startsWith('Sollicitations fréquentes :')));}});
test('1–7 frequencies, all goals, all levels and all environments preserve bounded or explicitly flagged load',()=>{for(let frequency=1;frequency<=7;frequency++)for(const goal of ['mass','force','hypertrophy','recomposition','cut'])for(const level of Object.keys(G.LEVELS))for(const mode of ['gym','smart','body','hybrid']){const p=G.generate(emptyDB(),{...config,frequency,goal,level,mode,priorities:['Triceps']}),direct=G.volume(p).sets,indirect=G.secondaryVolume(p),limit=level==='novice'?14:level==='advanced'?26:20;assert.ok(p.days.every(d=>d.ex.length&&G.estimateDay(d)<=p.minutes));for(const m of ['Triceps','Épaules','Biceps'])assert.ok((direct[m]||0)+(indirect[m]||0)<=limit||G.loadWarnings(p).some(n=>n.startsWith(m+' : cumul')));}});
test('volume reductions are shared between comparable days instead of exhausting the first two days',()=>{const p=G.generate(emptyDB(),{...config,frequency:7,cycleLength:7,structure:'free'}),counts=p.days.map(d=>d.ex.reduce((n,r)=>n+r.sets,0));assert.ok(Math.max(...counts)-Math.min(...counts)<=3,JSON.stringify(counts));});
test('one-side-at-a-time SmartWorkout leg curls account for both sides in the estimate',()=>{const row={definition:byId('sw-legcurl'),sets:3,min:10,max:15,rest:90,tempo:'2–0–1'},before=JSON.stringify(row);assert.ok(G.estimateDay({ex:[row]})>G.estimateDay({ex:[{...row,definition:{...row.definition,id:'other-legcurl'}}]}));assert.equal(JSON.stringify(row),before);});
test('archive, deletion and restore cannot destroy a measured seventh-day snapshot across environments',()=>{for(const mode of ['gym','smart','body','hybrid']){const a=G.generate(emptyDB(),{...config,mode,structure:'free',cycleLength:7}),b=G.generate(emptyDB(),{...config,mode,cycleLength:1});let db=P.activate(P.saveProgram(emptyDB(),a),a.id);db=P.start(db,mode,6);if(db.v3.active.entries[0].prescription.definition.type==='smart')db=E.updateSettings(db,0,{...db.v3.active.entries[0].settings,bandIds:['white-5'],setup:{limit:70,approved:true,position:'Test'}});const ex=db.v3.active.entries[0].prescription.definition;db=P.record(db,0,0,{value:10,load:ex.type==='smart'?'':ex.type==='body'?0:40,done:true});const snapshot=E.clone(db.v3.active);db=P.activate(P.saveProgram(db,b),b.id);db=P.programAction(db,a.id,'archive');db=P.programAction(db,a.id,'delete');assert.deepEqual(db.v3.active,snapshot);db=P.programAction(db,a.id,'restore');db=P.finish(db);assert.deepEqual(db.v3.history.at(-1).entries,snapshot.entries);assert.equal(E.trainingId(db),b.id);assert.equal(db.v3.slot,0);P.validate(db);}});
test('an existing V3.2 checkpoint remains untouched by stabilization and restore writes',async()=>{const old=JSON.parse(await readFile(new URL('./fixtures/v31-complete.json',import.meta.url),'utf8')),raw=JSON.stringify(old),map=new Map([['live',raw],['live_before_v32','original checkpoint']]),store=new P.Store({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},'live');store.commit(P.saveProgram(store.db,G.generate(old,config)));assert.equal(map.get('live_before_v32'),'original checkpoint');assert.deepEqual(store.db.v3.history,old.v3.history);assert.deepEqual(store.db.weights,old.weights);});
test('test installation has distinct identity and storage while release retains the historic identity',async()=>{const test=await readFile(new URL('../dist-test/index.html',import.meta.url),'utf8'),release=await readFile(new URL('../dist-release/index.html',import.meta.url),'utf8'),testManifest=JSON.parse(await readFile(new URL('../dist-test/manifest.webmanifest',import.meta.url),'utf8')),releaseManifest=JSON.parse(await readFile(new URL('../dist-release/manifest.webmanifest',import.meta.url),'utf8'));assert.match(test,/PREVIEW_KEY='muscu_mathieu_v32_test'/);assert.match(test,/const LIVE=false/);assert.match(release,/const LIVE=true/);assert.equal(testManifest.short_name,'Muscu Test');assert.equal(testManifest.scope,'./');assert.notEqual(testManifest.id,releaseManifest.id);assert.equal(await readFile(new URL('../dist-release/manifest.webmanifest',import.meta.url),'utf8'),await readFile(new URL('../manifest.webmanifest',import.meta.url),'utf8'));});

test('PPL sixty-minute sessions fill the real time budget with complementary exercises, not just three starters',()=>{
 const db=emptyDB(),raw=JSON.stringify(db),options={...config,mode:'gym',structure:'ppl',cycleLength:3,frequency:3,level:'intermediate',goal:'hypertrophy'};
 const long=G.generate(db,{...options,minutes:60}),short=G.generate(db,{...options,minutes:30});
 for(const [i,d] of long.days.entries()){
  assert.ok(G.estimateDay(d)>=50&&G.estimateDay(d)<=60,d.name);
  assert.ok(d.ex.length>=5,d.name);assert.ok(G.estimateDay(d)>G.estimateDay(short.days[i])+15);
  assert.equal(new Set(d.ex.map(r=>r.definition.id)).size,d.ex.length);
  assert.ok(d.ex.every(r=>!r.definition.id.startsWith('cg-')&&!r.definition.id.startsWith('special-')));
 }
 const [push,pull,legs]=long.days;
 for(const pattern of ['push','overhead','raise','triceps'])assert.ok(push.ex.some(r=>r.definition.pattern===pattern));
 for(const pattern of ['row','vertical','curl','raise'])assert.ok(pull.ex.some(r=>r.definition.pattern===pattern));
 for(const pattern of ['squat','hinge','knee'])assert.ok(legs.ex.some(r=>r.definition.pattern===pattern));
 assert.ok(Object.values(G.volume(long).sets).every(v=>v<=12));
 const excluded=G.generate(db,{...options,minutes:60,excluded:['gym-lat-pulldown','gym-incline','gym-leg-extension']});
 assert.ok(excluded.days.every(d=>d.ex.every(r=>!excluded.config.excluded.includes(r.definition.id))));
 assert.equal(JSON.stringify(db),raw);
});
test('high-frequency time target does not justify extra weekly volume',()=>{
 const p=G.generate(emptyDB(),{...config,mode:'gym',structure:'ppl',cycleLength:6,frequency:6,level:'novice',minutes:60});
 assert.ok(p.days.every(d=>G.estimateDay(d)<=60&&d.ex.reduce((n,r)=>n+r.sets,0)<=10));
 assert.ok(p.notices.some(n=>n.includes('60 min disponibles')));
});
