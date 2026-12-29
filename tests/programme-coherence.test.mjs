import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
import * as G from '../src/programmer.mjs';
import * as P from '../src/premium.mjs';
import * as O from '../src/objectives.mjs';
import * as S from '../src/special-workouts.mjs';
import {MUSCLES,byId,initialInventory} from '../src/catalog.mjs';
import {isTruePull,role,isCompound} from '../src/training-roles.mjs';
import {emptyDB} from '../src/legacy.mjs';
const config={mode:'gym',frequency:3,cycleLength:3,minutes:60,level:'intermediate',goal:'hypertrophy'};
const roles=d=>new Set(d.ex.map(r=>role(r.definition)));
const plan=(structure,mode='gym',more={})=>G.generate(emptyDB(),{...config,structure,mode,...more});
test('PPL respects separate push/pull/lower roles, including calves, core and true pulling',()=>{
 for(const mode of ['gym','smart','hybrid']){
  const p=plan('ppl',mode),[push,pull,legs]=p.days;
  assert.ok([...roles(push)].every(r=>['press','verticalPress','sideDelt','chestFly','triceps'].includes(r)));
  for(const r of ['row','verticalPull','rearDelt','biceps'])assert.ok(roles(pull).has(r),mode+' '+r);
  for(const r of ['calf','core','kneeFlexion'])assert.ok(roles(legs).has(r),mode+' '+r);
  assert.ok(legs.ex.some(r=>['hinge','hipExtension'].includes(role(r.definition))));
  assert.ok(legs.ex.some(r=>['squat','singleLeg'].includes(role(r.definition))));
  for(const d of p.days){
   assert.ok(G.estimateDay(d)>=50&&G.estimateDay(d)<=60,d.name);
   assert.ok(d.ex.reduce((n,r)=>n+r.sets,0)<=22);
   const firstIsolation=d.ex.findIndex(r=>!isCompound(r.definition));
   if(firstIsolation>=0)assert.ok(d.ex.slice(firstIsolation).every(r=>!isCompound(r.definition)));
  }
 }
});
test('Bro Split is specific, with no direct arms on chest/back/shoulders day and no direct shoulders on arm day',()=>{
 const p=plan('bro','gym',{frequency:5,cycleLength:5}),[chest,back,lower,shoulders,arms]=p.days;
 assert.ok([...roles(chest)].every(r=>['press','chestFly'].includes(r)));
 assert.ok([...roles(back)].every(r=>['row','verticalPull','pullover','rearDelt'].includes(r)));
 assert.ok([...roles(shoulders)].every(r=>['verticalPress','sideDelt','rearDelt'].includes(r)));
 assert.equal(arms.name,'Bras');assert.deepEqual([...roles(arms)].sort(),['biceps','triceps']);
 assert.ok(roles(lower).has('calf'));assert.ok(roles(lower).has('core'));
 assert.ok(p.notices.some(n=>n.includes('split par groupe')));
});
test('full-body plans cover major movement families across the rotation, even on short sessions where feasible',()=>{
 for(const mode of ['gym','smart','hybrid']){
  const p=plan('fullbody',mode),all=p.days.flatMap(d=>d.ex),v=G.volume(p);
  assert.ok(all.some(r=>role(r.definition)==='core'));assert.ok(v.sets.Mollets>0);
  assert.ok(all.some(r=>isTruePull(r.definition)));assert.ok(all.some(r=>role(r.definition)==='hinge'));
  const short=plan('fullbody',mode,{minutes:15});
  assert.ok(short.days.flatMap(d=>d.ex).some(r=>['squat','singleLeg','hinge','hipExtension','kneeFlexion'].includes(role(r.definition))));
  assert.ok(short.days.every(d=>G.estimateDay(d)<=15));
 }
});
test('beginner strength prioritizes controllable variations, using moderate repetitions and no automatic ballast',()=>{
 const p=plan('ppl','gym',{goal:'force',level:'novice'});
 for(const r of p.days.flatMap(d=>d.ex)){
  assert.ok(!['gym-deadlift','gym-pullup','bw-one','bw-archer'].includes(r.definition.id));
  if(O.strengthWork({goal:'force',level:'novice'},r.definition)){assert.equal(r.min,6);assert.equal(r.max,10);}
  assert.ok(r.load===''||r.load===0);assert.equal(r.rir,r.definition.unit==='seconds'?'':3);
 }
});
test('no equipment is invented: no Pull with no true pull, ring row or assisted pull only when available',()=>{
 const db=emptyDB();
 assert.throws(()=>plan('ppl','body'),/Aucun vrai tirage/);
 const p=plan('ppl','body',{equipment:{rings:true,pullup:true,support:true},level:'novice'});
 assert.ok(p.days[1].ex.some(r=>isTruePull(r.definition)));
 for(const r of p.days.flatMap(d=>d.ex))assert.ok(E.available(r.definition,{...initialInventory(),equipment:{...initialInventory().equipment,rings:true,pullup:true,support:true}}));
 const restricted=plan('fullbody','body');
 assert.ok(restricted.notices.some(n=>/aucun vrai tirage/i.test(n)));
});
test('substitution has the same training intent, exclusions and no duplicate target exercise',()=>{
 const db=emptyDB(),selected=plan('ppl','gym',{excluded:['sw-hrow']});
 let saved=P.activate(P.saveProgram(db,selected),selected.id);
 const pull=E.compatibleProgram(saved,'smart',1);
 const ids=pull.ex.map(r=>r.definition.id);
 assert.ok(!ids.includes('sw-hrow'));
 const retained=pull.ex.filter(r=>r.definition.type==='smart').map(r=>r.definition.id);
 assert.equal(new Set(retained).size,retained.length);
 assert.ok(!E.alternatives(saved,byId('gym-lat-pulldown'),'smart').some(e=>e.id==='sw-pullover'));
 assert.ok(!E.alternatives(saved,byId('gym-bench'),'smart').some(e=>e.id==='sw-fly'));
 assert.ok(!E.alternatives(saved,byId('gym-row'),'smart').some(e=>e.id==='sw-facepull'));
 assert.deepEqual(P.activeProgram(saved).days,selected.days);
});
test('fresh starter programmes address calves and core, avoid personal fixed weights, and preserve legacy snapshots',()=>{
 assert.ok(MUSCLES.includes('Mollets'));
 for(const [mode,days] of Object.entries(E.state(emptyDB()).programs)){
  E.checkProgram(days);
  const rows=days.flatMap(d=>d.ex);
  assert.ok(rows.some(r=>role(r.definition)==='calf'),mode);
  assert.ok(rows.some(r=>role(r.definition)==='core'),mode);
  assert.ok(rows.every(r=>r.load===''||r.load===0),mode);
 }
 const legacy={...emptyDB(),history:[{date:'2026-01-10T00:00:00Z',day:0,rows:{'0_0':{kg:82.5,reps:5,done:true}}}]};
 assert.equal(E.state(legacy).programs.gym[0].ex[0].load,82.5);
});
test('Glass targeted sessions and independent cycles are valid, gym-only, and isolated from generic generator',()=>{
 for(const d of [...Object.values(S.TARGETS),...Object.values(S.PLANS).flatMap(p=>p.days)]){
  E.checkProgram([d]);assert.ok(d.ex.every(r=>r.definition.type==='gym'&&r.definition.id.startsWith('cg-')));
  assert.equal(new Set(d.ex.map(r=>r.definition.id)).size,d.ex.length);
  assert.ok(!d.drop||d.ex.some(r=>r.definition.id===d.drop));
 }
 const p=plan('fullbody','gym');assert.ok(p.days.every(d=>d.ex.every(r=>!r.definition.id.startsWith('cg-'))));
});
