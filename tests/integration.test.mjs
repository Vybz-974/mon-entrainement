import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const fixture=()=>({drafts:{0:{'0_0':{kg:'90',reps:'6',done:true}}},history:[{date:'2026-11-25T12:00:00Z',day:1,rows:{'0_0':{kg:100,reps:8,done:true}}}],weights:[{date:'2026-11-25T12:00:00Z',kg:70.3}]});
async function boot(path,initial={},runtime={}){
 const html=await readFile(new URL('../'+path,import.meta.url),'utf8'),raw=html.match(/<script>([\s\S]*?)<\/script>/)[1],storage=new Map(Object.entries(initial)),elements=new Map(),listeners={};
 const element=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',hidden:true,style:{setProperty(){}},classList:{toggle(){}},focus(){},close(){},showModal(){},addEventListener(){}});return elements.get(id);};
 const downloads=[];
 const context=vm.createContext({localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k),key:i=>[...storage.keys()][i],get length(){return storage.size;}},document:{getElementById:element,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(key,fn)=>{listeners[key]=fn;},body:{classList:{toggle(){}}},createElement:()=>({click(){}})},window:{addEventListener(){},scrollTo(){}},navigator:{},location:{protocol:'file:'},Blob,URL:{createObjectURL:blob=>{downloads.push(blob);return 'blob:test';},revokeObjectURL(){}},structuredClone,Date,console,setInterval(){},setTimeout(){},clearTimeout(){},...runtime});
 vm.runInContext(raw,context);return {context,storage,elements,listeners,html,downloads};
}
test('both bundled variants are self-contained and preserve the installed manifest',async()=>{
 for(const folder of ['dist-preview','dist-release']){const names=await readdir(new URL('../'+folder+'/',import.meta.url));assert.equal(names.filter(n=>n!=='atlas.html').length,6);assert.ok(names.includes('assets'));const x=await boot(folder+'/index.html');assert.ok(!x.html.includes('src="app.mjs"'));assert.ok(!x.html.includes('href="styles.css"'));assert.match(x.elements.get('main').innerHTML,/Choisir un programme existant/);assert.equal(await readFile(new URL('../'+folder+'/manifest.webmanifest',import.meta.url),'utf8'),await readFile(new URL('../manifest.webmanifest',import.meta.url),'utf8'));}
});
test('actual release UI opens V1 data without writing and resumes the pending legacy session',async()=>{
 const value=fixture(),raw=JSON.stringify(value,null,2),x=await boot('dist-release/index.html',{muscu_mathieu_v1:raw});assert.equal(x.storage.get('muscu_mathieu_v1'),raw);assert.equal(x.storage.size,1);assert.match(x.elements.get('main').innerHTML,/Prochaine séance suggérée/);
 await x.listeners.click({target:{closest:()=>({dataset:{action:'start'}})}});
 assert.match(x.elements.get('main').innerHTML,/value="90"/);assert.match(x.elements.get('main').innerHTML,/value="6"/);const saved=JSON.parse(x.storage.get('muscu_mathieu_v1'));assert.deepEqual(saved.history,value.history);assert.deepEqual(saved.weights,value.weights);assert.equal(x.storage.get('muscu_mathieu_v1_before_v3'),raw);
});
test('actual preview UI does not consume live history or touch its storage',async()=>{
 const raw=JSON.stringify(fixture()),x=await boot('dist-preview/index.html',{muscu_mathieu_v1:raw});assert.ok(!x.elements.get('main').innerHTML.includes('Reprendre la séance précédente'));await x.listeners.click({target:{closest:()=>({dataset:{mode:'body'}})}});assert.equal(x.storage.get('muscu_mathieu_v1'),raw);assert.ok(x.storage.has('muscu_mathieu_v32_preview'));
});
test('invalid existing data is blocked and remains recoverable without an empty rewrite',async()=>{const x=await boot('dist-release/index.html',{muscu_mathieu_v1:'unreadable'});assert.equal(x.storage.get('muscu_mathieu_v1'),'unreadable');assert.equal(x.elements.get('storage-error').hidden,false);});
test('actual export button writes every field of the multimode database',async()=>{const value=fixture();const engine=await import('../src/engine.mjs');let db=engine.start(value,'body',0);db=engine.completeSet(db,0,0,{value:15,load:0,done:true});const x=await boot('dist-release/index.html',{muscu_mathieu_v1:JSON.stringify(db)});await x.listeners.click({target:{closest:()=>({dataset:{action:'export'}})}});assert.equal(x.downloads.length,1);assert.deepEqual(JSON.parse(await x.downloads[0].text()),db);});
test('deployed V2 can re-export additive V3 data without losing the multimode extension',async()=>{const engine=await import('../src/engine.mjs');const db=engine.evolve(fixture()),raw=JSON.stringify(db),x=await boot('tests/fixtures/published-v2/index.html',{muscu_mathieu_v1:raw});vm.runInContext('exportDB()',x.context);assert.deepEqual(JSON.parse(await x.downloads[0].text()),db);assert.equal(x.storage.get('muscu_mathieu_v1'),raw);});
test('standalone preview embeds its images, boots without a server and preserves live data',async()=>{execFileSync(process.execPath,['tools/build.mjs','--standalone','dist-standalone'],{cwd:fileURLToPath(new URL('../',import.meta.url))});const live=JSON.stringify(fixture()),x=await boot('dist-standalone/Apercu-multimode.html',{muscu_mathieu_v1:live});assert.match(x.elements.get('main').innerHTML,/Ton entraînement commence ici/);assert.match(x.html,/data:image\/webp;base64,/);assert.doesNotMatch(x.html,/assets\/[a-z-]+\.webp/);assert.doesNotMatch(x.html,/serviceWorker\.register/);assert.equal(x.storage.get('muscu_mathieu_v1'),live);assert.equal(x.storage.size,1);});

async function importThroughUI(x,value,decision='confirm'){
 const dialog=x.context.document.getElementById('confirm-dialog');let close;
 dialog.showModal=()=>{};dialog.addEventListener=(type,fn)=>{if(type==='close')close=fn;};
 const task=x.listeners.change({target:{id:'import-file',dataset:{},value:'test.json',files:[{size:JSON.stringify(value).length,text:async()=>JSON.stringify(value)}]}});
 await new Promise(resolve=>setImmediate(resolve));
 if(close){dialog.returnValue=decision;close();}await task;return Boolean(close);
}
test('actual restore control validates and restores a V3.0 backup with historical and unknown fields intact',async()=>{
 const P=await import('../src/premium.mjs'),E=await import('../src/engine.mjs');let backup=P.setPreferences(fixture(),{profile:{name:'Essai',startWeight:70,goalWeight:75}});backup.unknown={keep:['legacy',42]};backup=E.start(backup,'body',0);backup=P.record(backup,0,0,{done:true,value:14,load:0});backup=P.customExercise(backup,{name:'Test personnel',type:'body',pattern:'push'});backup=P.assignVisual(backup,backup.v3.premium.customExercises[0].id,'bw-pushup');
 const original=JSON.stringify(fixture(),null,2),x=await boot('dist-release/index.html',{muscu_mathieu_v1:original});assert.ok(await importThroughUI(x,backup));assert.deepEqual(JSON.parse(x.storage.get('muscu_mathieu_v1')),backup);assert.equal(x.storage.get('muscu_mathieu_v1_before_import'),original);assert.equal(x.storage.get('muscu_mathieu_v1_before_v30'),original);assert.equal(x.storage.get('muscu_mathieu_v1_before_v3'),original);
 await x.listeners.click({target:{closest:()=>({dataset:{action:'export'}})}});assert.deepEqual(JSON.parse(await x.downloads[0].text()),backup);
});
test('cancelled or invalid UI restores never replace the existing historical bytes',async()=>{const raw=JSON.stringify(fixture(),null,2),x=await boot('dist-release/index.html',{muscu_mathieu_v1:raw});assert.ok(await importThroughUI(x,fixture(),'cancel'));assert.equal(x.storage.get('muscu_mathieu_v1'),raw);assert.equal(x.storage.size,1);assert.equal(await importThroughUI(x,{history:'corrupt'}),false);assert.equal(x.storage.get('muscu_mathieu_v1'),raw);assert.equal(x.storage.size,1);});

test('the actual V3.2 import/export controls retain a seven-day programme and its ongoing seventh session',async()=>{const P=await import('../src/premium.mjs'),G=await import('../src/programmer.mjs');const p=G.generate(fixture(),{mode:'body',structure:'free',cycleLength:7,frequency:4,minutes:60});let d=P.activate(P.saveProgram(fixture(),p),p.id);d=P.start(d,'body',6);d=P.record(d,0,0,{done:true,value:12,load:0});const old=JSON.stringify(fixture()),x=await boot('dist-release/index.html',{muscu_mathieu_v1:old});assert.ok(await importThroughUI(x,d));assert.deepEqual(JSON.parse(x.storage.get('muscu_mathieu_v1')),d);assert.equal(x.storage.get('muscu_mathieu_v1_before_v32'),old);await x.listeners.click({target:{closest:()=>({dataset:{action:'export'}})}});assert.deepEqual(JSON.parse(await x.downloads[0].text()),d);});

test('the actual programme delete action is inert until confirmation and never removes sports history',async()=>{const P=await import('../src/premium.mjs'),G=await import('../src/programmer.mjs');const target=G.generate(fixture(),{mode:'body',structure:'free',cycleLength:7,frequency:3,minutes:60});let d=P.saveProgram(fixture(),target);const raw=JSON.stringify(d),x=await boot('dist-release/index.html',{muscu_mathieu_v1:raw}),dialog=x.context.document.getElementById('confirm-dialog');let closed;dialog.showModal=()=>{};dialog.addEventListener=(type,fn)=>{if(type==='close')closed=fn;};const click=()=>x.listeners.click({target:{closest:()=>({dataset:{programLifecycle:'delete',programId:target.id}})}});let pending=click();await new Promise(resolve=>setImmediate(resolve));assert.equal(x.storage.get('muscu_mathieu_v1'),raw);dialog.returnValue='cancel';closed();await pending;assert.equal(x.storage.get('muscu_mathieu_v1'),raw);pending=click();await new Promise(resolve=>setImmediate(resolve));dialog.returnValue='confirm';closed();await pending;const next=JSON.parse(x.storage.get('muscu_mathieu_v1'));assert.ok(next.v3.premium.programLibrary.find(p=>p.id===target.id).deletedAt);assert.deepEqual(next.history,d.history);assert.deepEqual(next.weights,d.weights);});
async function resetThroughUI(x,kind,decisions){const dialog=x.context.document.getElementById('confirm-dialog'),callbacks=[];dialog.showModal=()=>{};dialog.addEventListener=(name,fn)=>{if(name==='close')callbacks.push(fn);};const task=x.listeners.click({target:{closest:()=>({dataset:{resetKind:kind}})}});let count=0;for(const decision of decisions){await new Promise(resolve=>setImmediate(resolve));assert.ok(callbacks.length,'A separate confirmation must be shown');dialog.returnValue=decision;callbacks.shift()();count++;}await task;return count;}

test('each real partial reset control preserves sports history and offers an exact prior JSON export',async()=>{for(const kind of ['cycle','preferences','programs']){const P=await import('../src/premium.mjs'),value=fixture();value.drafts={};const d=P.setPreferences(value,{appearance:{theme:'violet'},training:{sound:false}}),raw=JSON.stringify(d),x=await boot('dist-release/index.html',{muscu_mathieu_v1:raw});await resetThroughUI(x,kind,['confirm']);const next=JSON.parse(x.storage.get('muscu_mathieu_v1'));assert.deepEqual(next.history,d.history);assert.deepEqual(next.weights,d.weights);assert.deepEqual(next.v3.history,d.v3.history);assert.equal(x.storage.get('muscu_mathieu_v1_before_reset'),raw);assert.equal(await x.downloads[0].text(),raw);}});

test('cancelling either full-reset confirmation cannot erase any stored bytes',async()=>{for(const decisions of [['cancel'],['confirm','cancel']]){const raw=JSON.stringify(fixture()),x=await boot('dist-release/index.html',{muscu_mathieu_v1:raw,muscu_mathieu_v1_before_v32:'old checkpoint',unrelated:'keep'});await resetThroughUI(x,'all',decisions);assert.equal(x.storage.get('muscu_mathieu_v1'),raw);assert.equal(x.storage.get('muscu_mathieu_v1_before_v32'),'old checkpoint');assert.equal(x.storage.size,3);}});

test('the real full-reset control waits for both confirmations and can restore the complete prior export',async()=>{const P=await import('../src/premium.mjs'),G=await import('../src/programmer.mjs');let d=fixture();d.drafts={};const p=G.generate(d,{mode:'body',structure:'free',cycleLength:7,frequency:3});d=P.activate(P.saveProgram(d,p),p.id);d=P.start(d,'body',6);d=P.record(d,0,0,{done:true,value:10,load:0,rir:0});const raw=JSON.stringify(d),x=await boot('dist-release/index.html',{muscu_mathieu_v1:raw,muscu_mathieu_v1_before_v32:'old checkpoint',unrelated:'keep',muscu_mathieu_v32_test:'test data'});assert.equal(await resetThroughUI(x,'all',['confirm','confirm']),2);assert.equal(x.storage.get('muscu_mathieu_v1'),undefined);assert.equal(x.storage.get('muscu_mathieu_v1_before_v32'),undefined);assert.equal(x.storage.get('unrelated'),'keep');assert.equal(x.storage.get('muscu_mathieu_v32_test'),'test data');assert.match(x.elements.get('main').innerHTML,/Ton entraînement commence ici/);assert.equal(await x.downloads[0].text(),raw);await importThroughUI(x,d);assert.deepEqual(JSON.parse(x.storage.get('muscu_mathieu_v1')),d);});

test('the full reset cannot continue if another tab changed the source while the confirmations were open',async()=>{const raw=JSON.stringify(fixture()),x=await boot('dist-release/index.html',{muscu_mathieu_v1:raw}),dialog=x.context.document.getElementById('confirm-dialog');let close;dialog.showModal=()=>{};dialog.addEventListener=(name,fn)=>{if(name==='close')close=fn;};const pending=x.listeners.click({target:{closest:()=>({dataset:{resetKind:'all'}})}});await new Promise(resolve=>setImmediate(resolve));dialog.returnValue='confirm';close();await new Promise(resolve=>setImmediate(resolve));x.storage.set('muscu_mathieu_v1','new state from another tab');dialog.returnValue='confirm';close();await pending;assert.equal(x.storage.get('muscu_mathieu_v1'),'new state from another tab');assert.match(x.elements.get('storage-error').textContent,/autre onglet/);});

test('actual commercial prototype opens and explores both offers without mutating training data or contacting a payment service',async()=>{
 execFileSync(process.execPath,['tools/build.mjs','--commercial-preview'],{cwd:fileURLToPath(new URL('../',import.meta.url))});
 const raw=JSON.stringify(fixture()),x=await boot('dist-commercial/index.html',{muscu_mathieu_v1:raw});
 await x.listeners.click({target:{closest:()=>({dataset:{view:'profile'}})}});assert.match(x.elements.get('main').innerHTML,/Offres et Premium/);
 await x.listeners.click({target:{closest:()=>({dataset:{view:'offers'}})}});assert.match(x.elements.get('main').innerHTML,/Explorer la formule Gratuit/);
 await x.listeners.click({target:{closest:()=>({dataset:{offerTier:'premium'}})}});assert.match(x.elements.get('main').innerHTML,/Explorer la formule Premium/);
 await x.listeners.click({target:{closest:()=>({dataset:{view:'special-workout'}})}});assert.match(x.elements.get('main').innerHTML,/Les angles font la différence/);assert.equal(x.storage.get('muscu_mathieu_v1'),raw);assert.equal(x.storage.size,1);
 const live=await boot('dist-release/index.html',{muscu_mathieu_v1:raw});await live.listeners.click({target:{closest:()=>({dataset:{view:'profile'}})}});assert.doesNotMatch(live.elements.get('main').innerHTML,/Offres et Premium/);
});

// The production Cloudflare hostname enables the optional account entry. The SDK
// is injected here to test navigation without creating a real user or sending mail.
test('commercial account navigation is isolated from local training storage and legacy release',async()=>{
 const base=JSON.stringify(fixture()),auth={onAuthStateChange(){},async getSession(){return {data:{session:null}};}};
 const runtime={location:{origin:'https://vybztraining.pages.dev',protocol:'https:',hash:'',search:''},MonTrainingSDK:{createClient(){return {auth};}}};
 const x=await boot('dist-commercial/index.html',{muscu_mathieu_v4_commercial_preview:base},runtime);await new Promise(r=>setImmediate(r));
 await x.listeners.click({target:{closest:()=>({dataset:{view:'profile'}})}});assert.match(x.elements.get('main').innerHTML,/Mon compte/);
 await x.listeners.click({target:{closest:()=>({dataset:{view:'account'}})}});assert.match(x.elements.get('main').innerHTML,/Se connecter/);
 await x.listeners.click({target:{closest:()=>({dataset:{accountMode:'signup'}})}});assert.match(x.elements.get('main').innerHTML,/Créer mon compte/);
 await x.listeners.click({target:{closest:()=>({dataset:{accountMode:'login'}})}});assert.match(x.elements.get('main').innerHTML,/Se connecter/);
 assert.equal(x.storage.get('muscu_mathieu_v4_commercial_preview'),base);assert.equal(x.storage.size,1);
 const live=await boot('dist-release/index.html',{muscu_mathieu_v1:base},runtime);await live.listeners.click({target:{closest:()=>({dataset:{view:'profile'}})}});assert.doesNotMatch(live.elements.get('main').innerHTML,/Mon compte/);
});


test('cycle guidance is visible in the commercial wizard and updates with cycle length without changing local data',async()=>{
 const raw=JSON.stringify(fixture()),x=await boot('dist-commercial/index.html',{muscu_mathieu_v4_commercial_preview:raw});
 await x.listeners.click({target:{closest:()=>({dataset:{view:'program-create'}})}});
 const wizard=x.elements.get('main').innerHTML;
 assert.match(wizard,/Nombre de séances par cycle<select name="cycleLength" aria-describedby="cycle-selector-explanation">/);
 assert.match(wizard,/<option value="1"[^>]*>1 séance<\/option>/);
 assert.match(wizard,/<option value="4"[^>]*>4 séances<\/option>/);
 assert.match(wizard,/Un cycle = un tour complet du programme/);assert.match(wizard,/Ordre des séances : 1 → 2 → 3 → 1…/);
 assert.match(wizard,/<details class="cycle-guide education-library"\s*><summary>Cycle ou séances par semaine : quelle différence/);
 assert.match(wizard,/Cycle : 3 séances/);
 const form=x.context.document.getElementById('generator-form');form.elements={cycleLength:{value:'5'},frequency:{value:'3'}};
 const target={name:'cycleLength',value:'5',dataset:{},closest:s=>s==='#generator-form'};x.listeners.input({target});
 const result=x.elements.get('cycle-education').innerHTML;assert.match(result,/Ordre des séances : 1 → 2 → 3 → 4 → 5 → 1…/);assert.match(result,/Cycle : 5 séances/);assert.match(result,/Fréquence : 3 séances\/semaine/);assert.match(result,/Semaine 2/);assert.match(result,/S4/);assert.match(result,/S5/);assert.equal(x.storage.get('muscu_mathieu_v4_commercial_preview'),raw);assert.equal(x.storage.size,1);
});

test('the bundled mobility library and guided routine are reachable and leave existing training storage byte-for-byte unchanged',async()=>{
 const raw=JSON.stringify(fixture()),x=await boot('dist-commercial/index.html',{muscu_mathieu_v4_commercial_preview:raw});
 const click=dataset=>x.listeners.click({target:{closest:()=>({dataset})}}),main=()=>x.elements.get('main').innerHTML;
 await click({view:'library'});assert.match(main(),/data-view="mobility"/);
 await click({view:'mobility'});assert.match(main(),/Routines guidées/);assert.match(main(),/data-view="library" aria-label="Retour"/);
 await click({mobilityZone:'hips'});assert.match(main(),/Transitions de hanches 90\/90/);assert.doesNotMatch(main(),/Cercles de poignets/);
 await click({mobilityRoutine:'upper'});assert.match(main(),/Exercice 1 sur 5/);assert.match(main(),/Cercles d’épaules/);
 await click({mobilityStep:'next'});assert.match(main(),/Exercice 2 sur 5/);assert.match(main(),/Mobilité des omoplates au mur/);
 await click({mobilityStep:'prev'});assert.match(main(),/Exercice 1 sur 5/);
 for(let i=0;i<5;i++)await click({mobilityStep:'next'});assert.match(main(),/Routine terminée/);
 await click({mobilityStep:'restart'});assert.match(main(),/Exercice 1 sur 5/);
 await click({view:'mobility'});assert.match(main(),/Transitions de hanches 90\/90/);
 await click({view:'prep'});assert.match(main(),/data-view="mobility"/);
 const recommended=main().match(/data-mobility-prepare="(upper|lower|whole)"/);assert.ok(recommended);
 await click({mobilityPrepare:recommended[1]});assert.match(main(),/data-view="prep" aria-label="Retour"/);
 assert.match(main(),/Exercice 1 sur/);await click({view:'prep'});assert.match(main(),/data-mobility-prepare=/);
 await click({view:'mobility'});assert.match(main(),/data-view="prep" aria-label="Retour"/);
 assert.equal(x.storage.get('muscu_mathieu_v4_commercial_preview'),raw);assert.equal(x.storage.size,1);
});

test('a started resistance session can be resumed unchanged after browsing mobility',async()=>{
 const E=await import('../src/engine.mjs'),P=await import('../src/premium.mjs');
 let d=E.start(fixture(),'gym',0);d=P.record(d,0,0,{value:8,load:70,done:true});
 const raw=JSON.stringify(d),x=await boot('dist-commercial/index.html',{muscu_mathieu_v4_commercial_preview:raw});
 const click=dataset=>x.listeners.click({target:{closest:()=>({dataset})}}),main=()=>x.elements.get('main').innerHTML;
 await click({view:'library'});await click({view:'mobility'});await click({mobilityRoutine:'whole'});await click({mobilityStep:'next'});
 await click({view:'train'});assert.match(main(),/value="70"/);assert.match(main(),/value="8"/);
 assert.equal(x.storage.get('muscu_mathieu_v4_commercial_preview'),raw);assert.equal(x.storage.size,1);
});

test('actual V4 session offers mobility at the start, then a guided or free core finisher without an extra session',async()=>{
 const E=await import('../src/engine.mjs'),P=await import('../src/premium.mjs');
 let d=E.start({drafts:{},history:[],weights:[]},'gym',0);
 const key='muscu_mathieu_v4_commercial_preview',x=await boot('dist-commercial/index.html',{[key]:JSON.stringify(d)},{FormData:class{get(k){return k==='sets'?'2':null;}getAll(k){return k==='exercise'?['bw-deadbug','bw-side']:[];}}});
 const click=dataset=>x.listeners.click({target:{closest:()=>({dataset})}}),main=()=>x.elements.get('main').innerHTML,sheet=()=>x.elements.get('sheet-content').innerHTML;
 await click({view:'session'});const recommended=main().match(/data-mobility-session="(upper|lower|whole)"/);assert.ok(recommended);
 const before=x.storage.get(key);await click({mobilitySession:recommended[1]});assert.match(main(),/data-view="session" aria-label="Retour"/);
 await click({mobilityStep:'next'});await click({view:'session'});assert.equal(x.storage.get(key),before);
 // Validate the first set by the regular quick action; load the test row first.
 x.context.document.querySelector=selector=>selector.includes('data-field="load"')?{value:'50'}:selector.includes('data-field="value"')?{value:'8'}:null;
 await click({action:'quick'});
 assert.doesNotMatch(main(),/data-mobility-session=/);
 await click({action:'finish'});assert.match(sheet(),/data-action="core-guided"/);assert.match(sheet(),/data-action="core-free"/);assert.match(sheet(),/data-action="core-skip"/);
 await click({action:'core-free'});assert.match(sheet(),/id="core-finisher-form"/);assert.match(sheet(),/Dead bug/);
 x.listeners.submit({target:{id:'core-finisher-form'},preventDefault(){}});
 const saved=JSON.parse(x.storage.get(key));assert.equal(saved.v3.active.id,d.v3.active.id);assert.equal(saved.v3.active.coreFinisher,'free');assert.equal(saved.v3.active.entries.filter(e=>e.finisher).length,2);assert.equal(saved.v3.history.length,0);assert.equal(saved.v3.active.mode,'gym');assert.match(main(),/Complément · Abdos \/ gainage/);assert.match(main(),/Dead bug/);
 const dialog=x.context.document.getElementById('confirm-dialog');let closed;dialog.addEventListener=(name,fn)=>{if(name==='close')closed=fn;};
 const task=click({action:'finish'});await new Promise(r=>setImmediate(r));assert.ok(closed);dialog.returnValue='confirm';closed();await task;
 const finished=JSON.parse(x.storage.get(key));assert.equal(finished.v3.history.length,1);assert.equal(finished.v3.slot,1);assert.equal(finished.v3.active,null);
});

test('actual last rest screen offers the fixed core routine or skip, and both routes archive once',async()=>{
 const P=await import('../src/premium.mjs'),{byId}=await import('../src/catalog.mjs');
 const key='muscu_mathieu_v4_commercial_preview',p={definition:byId('bw-pushup'),sets:1,min:8,max:10,rest:60,load:0,tempo:'2–0–1',range:'Confortable'};
 for(const kind of ['guided','skip']){
  const d=P.customStart({drafts:{},history:[],weights:[]},'body','Test libre',[p]);
  const x=await boot('dist-commercial/index.html',{[key]:JSON.stringify(d)}),click=dataset=>x.listeners.click({target:{closest:()=>({dataset})}}),main=()=>x.elements.get('main').innerHTML;
  await click({view:'session'});await click({action:'quick'});assert.match(main(),/Abdos \/ gainage et fin de séance/);
  await click({action:'finish'});assert.match(x.elements.get('sheet-content').innerHTML,/Crunch au sol/);
  if(kind==='guided'){
   await click({action:'core-guided'});assert.match(main(),/Crunch au sol/);await click({action:'quick'});await click({action:'next-target'});await click({action:'quick'});await click({action:'next-target'});assert.match(main(),/Gainage/);await click({action:'quick'});await click({action:'next-target'});await click({action:'quick'});assert.match(main(),/Terminer la séance/);
  }
  const dialog=x.context.document.getElementById('confirm-dialog');let closed;dialog.addEventListener=(name,fn)=>{if(name==='close')closed=fn;};
  const task=click({action:kind==='guided'?'finish':'core-skip'});await new Promise(r=>setImmediate(r));assert.ok(closed);dialog.returnValue='confirm';closed();await task;
  const n=JSON.parse(x.storage.get(key));assert.equal(n.v3.history.length,1);assert.equal(n.v3.history[0].entries.filter(e=>e.finisher&&e.rows.every(r=>r.done)).length,kind==='guided'?2:0);assert.equal(n.v3.slot,d.v3.slot);
 }
});
