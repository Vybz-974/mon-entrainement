import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/mobility.mjs';
import * as UI from '../src/mobility-ui.mjs';
import * as E from '../src/engine.mjs';
import * as G from '../src/programmer.mjs';
import {emptyDB} from '../src/legacy.mjs';

test('mobility has unique documented movements across all five zones and valid independent routines',()=>{
 assert.equal(M.MOBILITY.length,14);
 assert.equal(new Set(M.MOBILITY.map(e=>e.id)).size,M.MOBILITY.length);
 for(const zone of Object.keys(M.ZONES))assert.ok(M.mobilityExercises(zone).length>=2);
 for(const e of M.MOBILITY){
  assert.ok(Object.hasOwn(M.ZONES,e.zone));assert.ok(e.name&&e.dose&&e.equipment&&e.tip);assert.equal(e.steps.length,3);assert.equal(M.byMobilityId(e.id),e);
 }
 assert.equal(M.ROUTINES.length,3);
 for(const r of M.ROUTINES){assert.equal(M.byRoutineId(r.id),r);assert.ok(r.exerciseIds.length>=4);assert.equal(new Set(r.exerciseIds).size,r.exerciseIds.length);assert.ok(r.exerciseIds.every(id=>M.byMobilityId(id)));}
});
test('mobility library filters by zone, expands exercise instructions, and provides all routine launch buttons',()=>{
 const html=UI.library({zone:'ankles',back:'prep'});
 assert.match(html,/data-view="prep" aria-label="Retour"/);
 assert.match(html,/data-mobility-zone="ankles"[^>]+aria-pressed="true"/);
 assert.match(html,/Genou vers le mur/);assert.match(html,/Cercles de cheville assis/);assert.doesNotMatch(html,/Transitions de hanches 90\/90/);
 assert.match(html,/8 par côté/);assert.match(html,/Le talon reste au sol/);
 for(const r of M.ROUTINES)assert.ok(html.includes('data-mobility-routine="'+r.id+'"'));
 const all=UI.library();for(const e of M.MOBILITY)assert.ok(all.includes(e.name));
 assert.match(UI.entry(),/data-view="mobility"/);assert.match(html,/ne modifient pas ton cycle de musculation/);
});
test('guided routines show every instruction in order and finish without invalid read or fake history',()=>{
 for(const r of M.ROUTINES){
  for(const [i,id] of r.exerciseIds.entries()){
   const page=UI.routine({routine:r.id,step:i});assert.ok(page.includes(M.byMobilityId(id).name));
   assert.ok(page.includes('Exercice '+(i+1)+' sur '+r.exerciseIds.length));assert.match(page,/data-mobility-step="next"/);
   if(i===0)assert.match(page,/data-mobility-step="prev" disabled/);
  }
  assert.match(UI.routine({routine:r.id,step:r.exerciseIds.length}),/Routine terminée/);
  assert.match(UI.routine({routine:r.id,step:r.exerciseIds.length+10}),/aucun historique n’est enregistré/);
 }
 assert.match(UI.routine({routine:'missing'}),/Routines guidées/);
});
test('mobility movements are not offered as strength exercises or included in generated training plans',()=>{
 const db=emptyDB(),ids=new Set(M.MOBILITY.map(e=>e.id)),raw=JSON.stringify(db);
 assert.ok(E.catalog(db).every(e=>!ids.has(e.id)));
 for(const mode of ['gym','body','smart','hybrid']){
  const plan=G.generate(db,{mode});assert.ok(plan.days.every(d=>d.ex.every(row=>!ids.has(row.definition.id))));
 }
 UI.screen('mobility',{db});UI.screen('mobility-routine',{db,mobility:{routine:'upper',step:2}});
 assert.equal(JSON.stringify(db),raw);
});

test('preparation suggests the matching optional mobility routine and returns to the selected workout',()=>{
 const p=G.generate(emptyDB(),{mode:'gym',structure:'ppl',cycleLength:3,frequency:3,minutes:60});
 for(const [i,expected] of ['upper','upper','lower'].entries()){
  const day=p.days[i],r=M.suggestRoutine(day);
  assert.equal(r.id,expected);
  assert.match(UI.preparation(day),new RegExp('data-mobility-prepare="'+expected+'"'));
  assert.match(UI.preparation(day),/en plus du temps de musculation/);
  assert.match(UI.routine({routine:expected,direct:true}),/data-view="prep" aria-label="Retour"/);
  assert.match(UI.routine({routine:expected,step:r.exerciseIds.length,direct:true}),/Retour à la séance/);
 }
 assert.equal(M.suggestRoutine({ex:[]}).id,'whole');
});
