import * as O from './objectives.mjs';
import * as T from './techniques.mjs';
import {equivalentRole,role} from './training-roles.mjs';
import {clone,LEGACY_KEY,LEGACY_PLAN,defaultProgram,validateBackup as validateLegacy,Store as LegacyStore} from './legacy.mjs';
import {CATALOG,MODES,EQUIPMENT,byId,initialInventory,presets} from './catalog.mjs';
export const PREVIEW_KEY='muscu_mathieu_v32_preview';
export {LEGACY_KEY,clone};
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const text=(v,max=200)=>typeof v==='string'&&v.length<=max;
const when=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const validId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,149}$/i.test(v)&&!['constructor','prototype','__proto__'].includes(v);
export function check(ok,message='Données non reconnues. Aucun remplacement effectué.'){if(!ok)throw Error(message);}
let sequence=0;
const uid=prefix=>`${prefix}-${Date.now().toString(36)}-${(++sequence).toString(36)}`;
export function definitionFor(name){const found=CATALOG.find(ex=>ex.name===name);return clone(found||{...byId('gym-bench'),id:`custom-${Array.from(name).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7).toString(36)}`,name,muscles:[],secondary:[],pattern:'custom',family:'custom',requires:['gym'],anchor:'Selon ton installation',safety:'Exercice personnalisé : vérifie toi-même le matériel et le mouvement.'});}
export function gymProgram(db){
 const fresh=!db.v2&&!db.history.length&&!Object.values(db.drafts||{}).some(d=>Object.keys(d||{}).length);
 const days=clone(db.v2?.program||defaultProgram()).map(day=>({name:day.name,ex:day.ex.map(ex=>({definition:definitionFor(ex[0]),sets:ex[1],min:ex[2],max:ex[2],load:fresh||ex[3]===''?'':+ex[3],rest:ex[4],tempo:'2–0–1',range:'Confortable et contrôlée'}))}));
 if(fresh){
  // New users should not inherit old personal loads or unassessed pull-up ability.
  for(const d of days)for(const r of d.ex){if(r.definition.id==='gym-pullup')r.definition=clone(byId('gym-lat-pulldown'));r.rir=3;}
  const extra=(id,min,max,rest)=>({definition:clone(byId(id)),sets:2,min,max,rest,load:byId(id).type==='body'?0:'',rir:byId(id).unit==='seconds'?'':3,tempo:'2–0–1',range:'Confortable et contrôlée'});
  days[0].ex.push(extra('gym-calf',12,15,75));
  days[1].ex.push(extra('bw-plank',20,35,60));
  days[2].ex.push(extra('gym-calf',12,15,75),extra('bw-side',20,30,60));
 }
 return days;
}
export function state(db){const pending=Object.keys(db.v2?.active||{}).find(k=>/^[012]$/.test(k))??Object.keys(db.drafts).find(k=>Object.keys(db.drafts[k]||{}).length);return db.v3||{version:3,mode:'gym',slot:pending!==undefined?+pending:db.history.length?(db.history.slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0].day+1)%3:0,inventory:initialInventory(),programs:{gym:gymProgram(db),...presets()},active:null,history:[],memory:{},timer:db.v2?.timer?clone(db.v2.timer):null};}
export function evolve(db){const next=clone(db);next.v3=clone(state(db));return next;}
function validDefinition(ex){check(obj(ex)&&validId(ex.id)&&text(ex.name,119)&&ex.name.trim()&&['gym','smart','body'].includes(ex.type)&&text(ex.pattern,50)&&Array.isArray(ex.muscles)&&ex.muscles.every(x=>text(x,40))&&Array.isArray(ex.requires)&&ex.requires.every(x=>Object.hasOwn(EQUIPMENT,x))&&['reps','seconds'].includes(ex.unit));}
function validSettings(s){check(obj(s)&&Array.isArray(s.bandIds)&&s.bandIds.every(id=>text(id,100))&&new Set(s.bandIds).size===s.bandIds.length&&obj(s.setup)&&number(s.setup.limit,0,500)&&typeof s.setup.approved==='boolean'&&text(s.setup.position,160));}
function validPrescription(p){validDefinition(p.definition);if(p.rir!==undefined)check(p.rir===''||(Number.isInteger(p.rir)&&number(p.rir,0,6)),'RIR cible invalide.');const max=p.definition.unit==='seconds'?600:100;check(Number.isInteger(p.sets)&&p.sets>=1&&p.sets<=10&&number(p.min,1,max)&&number(p.max,p.min,max)&&Number.isInteger(p.min)&&Number.isInteger(p.max)&&number(p.rest,30,600)&&(p.load===''||number(p.load,0,1000))&&text(p.tempo,80)&&text(p.range,120));}
export function validateInventory(inv){
 check(obj(inv)&&obj(inv.equipment)&&Object.keys(inv.equipment).every(k=>Object.hasOwn(EQUIPMENT,k)&&typeof inv.equipment[k]==='boolean'));
 check(Array.isArray(inv.bands)&&inv.bands.length<=32&&new Set(inv.bands.map(b=>b.id)).size===inv.bands.length);
 for(const b of inv.bands)check(obj(b)&&validId(b.id)&&text(b.name,80)&&b.name.trim()&&number(b.kg,.5,100)&&Number.isInteger(b.kg*2)&&/^#[\da-f]{6}$/i.test(b.color)&&typeof b.enabled==='boolean');
 check(['standard','xl'].includes(inv.anchorModel)&&inv.anchorLimit===(inv.anchorModel==='xl'?100:70)&&Number.isInteger(inv.revision)&&inv.revision>=0);
 return inv;
}
const setValueValid=(value,ex)=>Number.isInteger(value)&&number(value,1,ex.unit==='seconds'?600:100);
const resistanceValue=(row,ex)=>ex.type==='smart'?row.resistance?.nominal:row.load;
function validateTechnique(row,ex){
 const technique=row.technique;
 if(technique===undefined)return;
 const {kind,steps,planned}=technique||{};
 if(planned!==undefined)check(typeof planned==='boolean');
 check(['drop','triple'].includes(kind)&&Array.isArray(steps)&&steps.length>=1&&steps.length<=2&&(kind!=='triple'||steps.length===2),'Enchaînement incomplet.');
 for(const step of steps){
  validDefinition(step.definition);
  check(setValueValid(step.value,step.definition),'Indique les répétitions ou la durée de chaque passage.');
  if(step.definition.type==='smart'){
   const r=step.resistance;
   check(step.load===''&&r?.kind==='smart'&&Array.isArray(r.bands)&&r.bands.length>0&&r.bands.length<=32&&obj(r.setup)&&number(r.nominal,.5,500),'Montage de l’enchaînement invalide.');
   for(const b of r.bands)check(obj(b)&&text(b.id)&&text(b.name)&&number(b.kg,.5,100));
   check(r.nominal===r.bands.reduce((sum,b)=>sum+b.kg,0),'Résistance nominale invalide.');
  }else check(number(step.load,0,1000),'Indique la charge ou le lest de chaque passage.');
 }
 const ids=[ex.id,...steps.map(step=>step.definition.id)];
 if(kind==='triple')check(new Set(ids).size===3,'Choisis trois exercices distincts.');
 else {
  let load=resistanceValue(row,ex);
  for(const step of steps){
   const next=resistanceValue(step,ex);
   check(step.definition.id===ex.id&&step.definition.type===ex.type&&typeof load==='number'&&next<load,'Baisse la charge ou la résistance à chaque passage.');
   load=next;
  }
 }
}
function validateEntry(entry){
 check(obj(entry)&&text(entry.id,150));validPrescription(entry.prescription);check(Array.isArray(entry.rows)&&entry.rows.length>=1&&entry.rows.length<=10);
 for(const row of entry.rows){
  check(obj(row)&&typeof row.done==='boolean'&&(row.value===''||number(row.value,1,600))&&(row.load===''||number(row.load,0,1000))&&(row.rir===''||number(row.rir,0,6))&&text(row.tempo,80)&&text(row.range,120));
  if(row.techniqueGroup!==undefined)check(validId(row.techniqueGroup)&&row.done);
  validateTechnique(row,entry.prescription.definition);
  if(row.resistance){const r=row.resistance;check(obj(r)&&['gym','body','smart'].includes(r.kind));if(r.kind==='smart'){check(Array.isArray(r.bands)&&number(r.nominal,0,3200)&&obj(r.setup));for(const b of r.bands)check(obj(b)&&text(b.id)&&text(b.name)&&number(b.kg,.5,100));}}
 }
 if(entry.revisions)check(Array.isArray(entry.revisions)&&entry.revisions.length<=100);
 validSettings(entry.settings);
}
function validatePlan(plan){
 check(obj(plan)&&['drop','triple'].includes(plan.kind)&&Array.isArray(plan.exerciseIds)&&
  plan.exerciseIds.length===(plan.kind==='triple'?3:1)&&plan.exerciseIds.every(validId)&&new Set(plan.exerciseIds).size===plan.exerciseIds.length);
}
function validateSession(s){check(obj(s)&&text(s.id,150)&&when(s.startedAt)&&Object.hasOwn(MODES,s.mode)&&Number.isInteger(s.day)&&s.day>=0&&s.day<=6&&text(s.name,119)&&Array.isArray(s.entries)&&s.entries.length>=1&&s.entries.length<=100);for(const e of s.entries)validateEntry(e);if(s.techniquePlan!==undefined)validatePlan(s.techniquePlan);if(s.coreFinisher!==undefined)check(['guided','free'].includes(s.coreFinisher),'Complément non reconnu.');if(s.date)check(when(s.date));}
export function validateDB(db){
 validateLegacy(db);
 if(db.v3!==undefined){const v=db.v3;check(obj(v)&&v.version===3&&Object.hasOwn(MODES,v.mode)&&Number.isInteger(v.slot)&&v.slot>=0&&v.slot<7&&obj(v.programs)&&obj(v.memory)&&Array.isArray(v.history));validateInventory(v.inventory);
  for(const mode of Object.keys(MODES)){const program=v.programs[mode];check(Array.isArray(program)&&program.length>=1&&program.length<=7);for(const d of program){check(obj(d)&&text(d.name,119)&&d.name.trim()&&Array.isArray(d.ex)&&d.ex.length>=1&&d.ex.length<=20);d.ex.forEach(validPrescription);}}
  if(v.active!==null)validateSession(v.active);v.history.forEach(h=>{validateSession(h);check(when(h.date));});for(const [id,settings]of Object.entries(v.memory)){check(validId(id));validSettings(settings);}
  check(v.timer===null||(obj(v.timer)&&number(v.timer.end,0,1e15)));
 }return db;
}
export class Store extends LegacyStore{
 constructor(storage,key=PREVIEW_KEY){super(storage,key);validateDB(this.db);}
 commit(next){validateDB(next);check(this.storage.getItem(this.key)===this.raw,'Un autre onglet a modifié les données. Recharge avant de continuer.');if(this.raw!==null&&this.storage.getItem(`${this.key}_before_v3`)===null)this.storage.setItem(`${this.key}_before_v3`,this.raw);return super.commit(next);}
}
export function available(ex,inv){return [...new Set([...ex.requires,...(byId(ex.id)?.requires||[])])].every(k=>k==='support'?(inv.equipment.support||inv.equipment.chair):inv.equipment[k])&&(ex.type!=='smart'||inv.bands.some(b=>b.enabled));}
export function catalog(db){const extra=Object.values(state(db).programs).flatMap(program=>program.flatMap(d=>d.ex.map(p=>p.definition)));return [...new Map([...extra,...(db.v3?.premium?.programLibrary||[]).flatMap(p=>p.days.flatMap(d=>d.ex.map(p=>p.definition))),...(db.v3?.premium?.customExercises||[]),...CATALOG].map(ex=>[ex.id,ex])).values()];}
export function checkDefinition(def){validDefinition(def);return def;}
export function checkProgram(program){check(Array.isArray(program)&&program.length>=1&&program.length<=7);for(const d of program){check(text(d.name,119)&&d.name.trim()&&Array.isArray(d.ex)&&d.ex.length>=1&&d.ex.length<=20);d.ex.forEach(validPrescription);}return program;}
export function createEntry(db,prescription){validPrescription(prescription);return newEntry(db,prescription);}
export function allHistory(db){
 const old=db.history.map((h,index)=>{const plan=h.snapshot||LEGACY_PLAN[h.day],rows=h.snapshot?.rows||h.rows;return {id:`old-${index}-${h.date}`,mode:'gym',day:h.day,date:h.date,startedAt:h.date,name:plan.name,legacy:true,entries:plan.ex.map((ex,i)=>({id:`old-${i}`,prescription:{definition:definitionFor(ex[0]),sets:ex[1],min:ex[2],max:ex[2],rest:ex[4],load:ex[3],tempo:'',range:''},rows:Object.entries(rows).filter(([k])=>+k.split('_')[0]===i).map(([,r])=>({value:+r.reps,load:r.kg===''?'':+r.kg,done:r.done,rir:'',tempo:'',range:'',resistance:{kind:'gym',kg:r.kg===''?'':+r.kg}}))}))};});
 return [...old,...(db.v3?.history||[])].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
}
export function previous(db,def){for(const h of allHistory(db)){for(const entry of h.entries){const ex=entry.prescription.definition;if(ex.id===def.id&&ex.type===def.type){const rows=entry.rows.filter(r=>r.done);if(rows.length)return {date:h.date,entry,rows};}}}return null;}
export function weekStart(now=Date.now()){const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime();}
export function stats(db,now=Date.now()){
 const week=allHistory(db).filter(h=>Date.parse(h.date)>=weekStart(now)&&Date.parse(h.date)<=now),volume={};let dosControl=0;
 for(const h of week)for(const e of h.entries){const n=e.rows.filter(r=>r.done).length;if(!n)continue;if(e.prescription.definition.pattern==='extension'){dosControl+=n;continue;}for(const m of new Set(e.prescription.definition.muscles))volume[m]=(volume[m]||0)+n;}
 const recover=new Set();for(const h of allHistory(db).filter(h=>now-Date.parse(h.date)>=0&&now-Date.parse(h.date)<36*3600000))for(const e of h.entries)if(e.rows.some(r=>r.done))e.prescription.definition.muscles.forEach(m=>recover.add(m));
 return {week,sessions:week.length,volume,dosControl,recover:[...recover]};
}
export function alternatives(db,def,mode='hybrid',options={}){
 const inv=state(db).inventory,summary=stats(db),excluded=new Set(options.excluded||[]),used=new Set(options.used||[]);
 const current=byId(def.id)||def;
 return catalog(db).filter(ex=>(!ex.finisherOnly||def.finisherOnly)&&ex.id!==def.id&&available(ex,inv)&&compatibleType(ex,mode)&&
 !excluded.has(ex.id)&&!used.has(ex.id)&&(!ex.id.startsWith('cg-')&&!ex.id.startsWith('special-'))&&
 equivalentRole(current,ex)&&ex.muscles.some(m=>current.muscles.includes(m))&&ex.unit===current.unit&&
 (options.maxLevel===undefined||ex.level<=options.maxLevel)&&
 (ex.id!=='bw-dipsbench'||current.id==='bw-dipsbench'))
 .map(ex=>({ex,score:(role(ex)===role(current)?40:0)+ex.muscles.filter(m=>current.muscles.includes(m)).length*20+(ex.type===current.type?3:0)+(previous(db,ex)?2:0)-(summary.volume['Épaules']>=6&&ex.muscles.includes('Épaules')?20:0)-ex.muscles.filter(m=>summary.recover.includes(m)).length*3-(ex.level>current.level+1?20:0)})).sort((a,b)=>b.score-a.score||a.ex.name.localeCompare(b.ex.name)).map(x=>x.ex);
}
export function compatibleType(ex,mode){return mode==='gym'?['gym','body'].includes(ex.type):mode==='hybrid'?['smart','body'].includes(ex.type):ex.type===mode;}
export function trainingId(db,mode=state(db).mode){const s=state(db),p=s.premium||{};return p.activeProgramId||p.activePrograms?.[mode]||'base-'+mode;}
export function trainingDays(db,mode=state(db).mode){const s=state(db),record=s.premium?.programLibrary?.find(p=>p.id===trainingId(db,mode)&&!p.deletedAt&&!p.archivedAt);return record?.days||s.programs[mode].map((d,i)=>({...d,id:d.id||'day-'+mode+'-'+i}));}
export function dayName(db,index=state(db).slot){const days=trainingDays(db);return (days[index]||days[0]).name;}
export function compatibleProgram(db,mode=state(db).mode,day=state(db).slot){
 const s=state(db),days=trainingDays(db,mode),p=clone(days[day]||days[0]),changes=[],unavailable=[];
 const record=s.premium?.programLibrary?.find(r=>r.id===trainingId(db,mode));
 const excluded=record?.config?.excluded||[];
 const maxLevel=record?.level==='novice'?1:record?.level==='intermediate'?3:record?.level==='advanced'?5:undefined;
 const retained=new Set(p.ex.filter(row=>available(row.definition,s.inventory)&&compatibleType(row.definition,mode)).map(row=>row.definition.id));
 const used=new Set(retained);
 p.ex=p.ex.map(row=>{
  if(available(row.definition,s.inventory)&&compatibleType(row.definition,mode))return row;
  const ex=alternatives(db,row.definition,mode,{excluded,used,maxLevel})[0];
  if(ex){
   used.add(ex.id);changes.push(`${row.definition.name} remplacé par ${ex.name}`);
   const changedType=ex.type!==row.definition.type;
   const plan=changedType?O.prescription({goal:row.progressionGoal||record?.orientation||'hypertrophy',level:record?.level||'intermediate',structure:record?.structure||'free',frequency:record?.weeklyGoal||3},ex,day):{};
   return {...row,...plan,sets:row.sets,definition:clone(ex),load:ex.type==='body'?0:'',min:ex.unit==='seconds'?20:(plan.min??row.min),max:ex.unit==='seconds'?40:(plan.max??row.max)};
  }
  const msg=`${row.definition.name} : matériel manquant, remplacement nécessaire`;changes.push(msg);unavailable.push(row.definition.name);return row;
 });
 return {...p,changes,unavailable};
}
function newEntry(db,p){
 const memory=state(db).memory[p.definition.id];
 const old=previous(db,p.definition),last=old?.rows[0];
 const settings={bandIds:[],setup:{limit:0,approved:false,position:p.definition.anchor},rir:'',tempo:p.tempo,range:p.range,...clone(memory||{})};settings.setup.approved=false;settings.rir='';
 settings.bandIds=settings.bandIds.filter(id=>state(db).inventory.bands.some(b=>b.id===id&&b.enabled));
 const repeatable=old&&old.rows.length>=p.sets&&old.rows.every(r=>r.value>=p.min);
 const load=p.load!==''?p.load:last?last.load:'';
 return {id:uid('ex'),prescription:clone(p),settings,rows:Array.from({length:p.sets},()=>({value:p.min,load:p.definition.type==='body'?(load===''?0:load):load,done:false,rir:'',tempo:p.tempo,range:p.range})),revisions:[]};
}
export function start(db,mode=state(db).mode,day=state(db).slot,now=Date.now(),custom=null){
 const next=evolve(db);if(next.v3.active)return next;
 const days=trainingDays(db,mode);check(Number.isInteger(+day)&&day>=0&&day<days.length,'Séance inconnue dans ce cycle.');let p=custom||compatibleProgram(next,mode,day),legacyDraft=false;
 const old=!custom&&mode==='gym'&&!db.v3?.premium?.activeProgramId?(db.v2?.active?.[day]||((Object.keys(db.drafts[day]||{}).length)?{plan:LEGACY_PLAN[day],rows:db.drafts[day]}:null)):null;
 if(old){p={name:old.plan.name,ex:old.plan.ex.map(ex=>({definition:definitionFor(ex[0]),sets:ex[1],min:ex[2],max:ex[2],load:ex[3],rest:ex[4],tempo:'2–0–1',range:'Confortable et contrôlée'}))};legacyDraft=true;}
 const active={id:uid('session'),mode,day:+day,name:p.name,programId:trainingId(db,mode),programName:db.v3?.premium?.programLibrary?.find(p=>p.id===trainingId(db,mode))?.name||'Programme '+MODES[mode],dayId:days[day]?.id||null,cycleLength:days.length,programRevision:db.v3?.premium?.programLibrary?.find(p=>p.id===trainingId(db,mode))?.revision||0,startedAt:new Date(now).toISOString(),legacyDraft,entries:p.ex.map(row=>newEntry(next,row))};
 if(old)for(const [key,row]of Object.entries(old.rows)){const [i,j]=key.split('_').map(Number);if(active.entries[i]?.rows[j])active.entries[i].rows[j]={...active.entries[i].rows[j],load:row.kg===''?'':+row.kg,value:+row.reps,done:row.done};}
 const program=next.v3.premium?.programLibrary?.find(record=>record.id===active.programId);
 const techniquePlan=!custom&&!legacyDraft&&T.plannedTechniqueAvailable(next.v3.history,now)&&T.courseTechnique(program,+day,T.nextTechniqueKind(next.v3.history,active.programId));
 if(custom)active.plannedSession=false;
 if(techniquePlan)active.techniquePlan={kind:techniquePlan.kind,exerciseIds:techniquePlan.exerciseIds};
 active.focusEntryId=active.entries[0].id;next.v3.active=active;next.v3.mode=mode;next.v3.slot=+day;return next;
}
export function current(db){return state(db).active;}
export function countSession(s){return s?{done:s.entries.reduce((n,e)=>n+e.rows.filter(r=>r.done).length,0),total:s.entries.reduce((n,e)=>n+(e.closed?e.rows.filter(r=>r.done).length:e.rows.length),0)}:{done:0,total:0};}
export function updateSettings(db,index,patch){const next=evolve(db),e=next.v3.active?.entries[index];check(e&&!e.closed,'Exercice non modifiable.');e.settings={...e.settings,...clone(patch)};return next;}
export function combinations(inv,target,limit=500){
 check(number(target,.5,500),'Indique une résistance nominale entre 0,5 et 500.');
 let sums=new Map([[0,[]]]);for(const b of inv.bands.filter(b=>b.enabled)){const current=[...sums];for(const [value,ids]of current){const total=Math.round((value+b.kg)*2)/2;if(total<=limit&&(!sums.has(total)||sums.get(total).length>ids.length+1))sums.set(total,[...ids,b.id]);}}
 return [...sums].filter(([total])=>total>0).map(([total,ids])=>({total,ids,distance:Math.abs(total-target)})).sort((a,b)=>a.distance-b.distance||a.ids.length-b.ids.length||a.total-b.total).slice(0,5);
}
export function selectedBands(entry,inv){return entry.settings.bandIds.map(id=>inv.bands.find(b=>b.id===id&&b.enabled)).filter(Boolean);}
function bandResistance(entry,inv,ids=entry.settings.bandIds){
 const ex=entry.prescription.definition,setup=entry.settings.setup;
 const bands=selectedBands({settings:{bandIds:ids}},inv),nominal=bands.reduce((sum,b)=>sum+b.kg,0);
 check(bands.length&&bands.length===ids.length&&new Set(ids).size===ids.length,'Choisis des élastiques disponibles.');
 check(setup.approved&&number(setup.limit,.5,500),'Vérifie le montage et renseigne sa limite issue de ta notice.');
 check(nominal<=setup.limit,'La combinaison dépasse la limite de ce montage.');
 if(ex.requires.includes('door'))check(nominal<=inv.anchorLimit,'La combinaison dépasse la limite de l’ancrage déclaré.');
 return {kind:'smart',bands:clone(bands),nominal,setup:clone(setup)};
}
export function techniqueEntries(db,entry){
 const {active,inventory}=state(db);
 return (active?.entries||[]).filter(candidate=>{
  const ex=candidate.prescription.definition;
  return !candidate.closed&&ex.id!==entry.prescription.definition.id&&available(ex,inventory)
   &&(ex.type!=='smart'||(candidate.settings.setup.approved&&selectedBands(candidate,inventory).length));
 });
}
export function recordTechnique(db,index,rowIndex,kind,base,steps,now=Date.now(),withPlan=false){
 const {active,inventory}=state(db),entry=active?.entries[index],original=entry?.rows[rowIndex];
 check(original&&!original.done&&!entry.closed,'Choisis une série à valider.');
 check(['drop','triple'].includes(kind)&&Array.isArray(steps)&&steps.length>=1&&steps.length<=2,'Enchaînement invalide.');
 const candidates=techniqueEntries(db,entry);
 const extra=steps.map(step=>{
  const target=kind==='drop'?entry:candidates.find(candidate=>candidate.id===step.entryId);
  check(target,'Choisis un exercice disponible dans cette séance.');
  const ex=target.prescription.definition;
  const resistance=ex.type==='smart'?bandResistance(target,inventory,kind==='drop'?step.bandIds:undefined):undefined;
  return {definition:clone(ex),value:step.value,load:ex.type==='smart'?'':step.load,...(resistance?{resistance}:{})};
 });
 const planned=withPlan?T.sessionTechnique(active):null;
 if(withPlan)check(planned?.kind===kind&&planned.entries[0]===entry&&planned.indexes[0]===rowIndex,'Cette série n’est plus disponible pour l’enchaînement prévu.');
 const usesPlan=kind==='triple'&&planned?.kind===kind&&planned.entries[0]===entry&&planned.indexes[0]===rowIndex&&
  steps.every((step,i)=>step.entryId===planned.entries[i+1]?.id);
 if(withPlan&&kind==='triple')check(usesPlan,'Les trois exercices prévus doivent encore être disponibles.');
 if(!usesPlan)return completeSet(db,index,rowIndex,{...base,done:true,technique:{kind,steps:extra,...(withPlan?{planned:true}:{})}},now);
 const group=uid('triple');
 let next=db;
 for(const [i,step] of extra.entries()){
  const companion=planned.entries[i+1],position=active.entries.indexOf(companion),j=planned.indexes[i+1];
  next=completeSet(next,position,j,{value:step.value,load:step.load,done:true,rir:'',tempo:companion.settings.tempo,range:companion.settings.range,techniqueGroup:group},now);
 }
 return completeSet(next,index,rowIndex,{...base,done:true,technique:{kind,steps:extra,planned:true},techniqueGroup:group},now);
}
export function completeSet(db,index,rowIndex,patch={},now=Date.now()){
 const next=evolve(db),entry=next.v3.active?.entries[index];check(entry&&!entry.closed,'Exercice absent ou remplacé.');const row=entry.rows[rowIndex];check(row,'Série absente.');const done=patch.done??!row.done;
 Object.assign(row,clone(patch));const ex=entry.prescription.definition;
 check(setValueValid(row.value,ex),'Indique un nombre entier de répétitions ou de secondes.');
 check(row.rir===''||(Number.isInteger(row.rir)&&number(row.rir,0,6)),'Le RIR doit être compris entre 0 et 6.');check(text(row.tempo,80)&&text(row.range,120));
 const wasDone=db.v3.active.entries[index].rows[rowIndex].done;
 if(done&&wasDone){if(ex.type!=='smart'){check(number(row.load,0,1000),'Charge invalide.');row.resistance={kind:ex.type,kg:row.load};}}
 if(done&&!wasDone){check(available(ex,next.v3.inventory),'Ce matériel n’est plus disponible. Choisis une alternative ou adapte l’inventaire.');
  if(ex.type==='smart'){
   row.resistance=bandResistance(entry,next.v3.inventory);row.load='';
  }else{check(number(row.load,0,1000),'Renseigne la charge ou le lest (0 pour le poids du corps).');row.resistance={kind:ex.type,kg:row.load};}
  if(!wasDone)next.v3.timer={end:now+entry.prescription.rest*1000};
  next.v3.memory[ex.id]=clone(entry.settings);
  if(ex.type==='gym')for(const pending of entry.rows)if(!pending.done&&pending!==row&&pending.load==='')pending.load=row.load;
 }
 if(wasDone&&!done){
  if(row.techniqueGroup){
   check(row.technique,'Annule le triple set depuis son premier exercice.');
   for(const e of next.v3.active.entries)for(const member of e.rows)if(member.techniqueGroup===row.techniqueGroup&&member!==row){
    check(!e.closed,'Ce triple set contient un exercice déjà archivé.');
    member.done=false;delete member.techniqueGroup;delete member.resistance;
   }
   delete row.techniqueGroup;
  }
  delete row.technique;
 }
 validateTechnique(row,ex);
 row.done=done;next.v3.active.focusEntryId=entry.id;return next;
}
export function replaceExercise(db,index,exerciseId){
 const next=evolve(db),s=next.v3.active,old=s?.entries[index],ex=catalog(next).find(x=>x.id===exerciseId);check(old&&ex&&available(ex,next.v3.inventory),'Alternative indisponible avec ce matériel.');
 check(old.prescription.definition.id!==ex.id,'Cet exercice est déjà sélectionné.');
 const done=old.rows.filter(r=>r.done).length,remaining=old.rows.filter(r=>!r.done).length;check(!old.closed&&remaining>0,'Cet exercice est déjà terminé.');
 const preferred=Object.values(next.v3.programs).flatMap(program=>program.flatMap(day=>day.ex)).find(p=>p.definition.id===ex.id);
 const p={...clone(old.prescription),definition:clone(ex),sets:remaining,load:ex.type==='body'?0:'',min:preferred?.min??(ex.unit==='seconds'?20:ex.level>=3?6:10),max:preferred?.max??(ex.unit==='seconds'?30:ex.level>=3?12:15),rest:preferred?.rest??old.prescription.rest};
 const replacement=newEntry(next,p);
 if(done){old.closed=true;s.entries.splice(index+1,0,replacement);}else{replacement.revisions=[...old.revisions,{definition:clone(old.prescription.definition),rows:clone(old.rows),settings:clone(old.settings)}];s.entries[index]=replacement;}
 s.mode=new Set(s.entries.map(e=>e.prescription.definition.type)).size>1?'hybrid':s.entries[0].prescription.definition.type;next.v3.mode=s.mode;s.focusEntryId=replacement.id;return next;
}
export function setInventory(db,inv){const next=evolve(db);validateInventory(inv);next.v3.inventory=clone(inv);next.v3.inventory.revision++;
 for(const e of next.v3.active?.entries||[])if(e.prescription.definition.type==='smart')e.settings.setup.approved=false;return next;}
export function finish(db,now=Date.now()){
 const next=evolve(db),s=next.v3.active;check(s&&countSession(s).done,'Valide au moins une série avant de terminer.');s.date=new Date(now).toISOString();next.v3.history.unshift(clone(s));
 if(s.legacyDraft){if(next.v2?.active)delete next.v2.active[s.day];next.drafts[s.day]={};if(next.v2)next.v2.timer=null;}
 if(s.plannedSession===false){next.v3.active=null;next.v3.timer=null;next.v3.slot=Math.min(next.v3.slot,trainingDays(next).length-1);return next;}const finishedId=s.programId||next.v3.premium?.pendingLegacyProgramId||trainingId(next),selectedId=trainingId(next),record=next.v3.premium?.programLibrary?.find(p=>p.id===finishedId),days=record?.days||Array.from({length:s.cycleLength||3},()=>({})),dayIndex=s.dayId?days.findIndex(d=>d.id===s.dayId):-1,nextIndex=((dayIndex>=0?dayIndex:s.day)+1)%days.length;next.v3.active=null;next.v3.timer=null;if(next.v3.premium){next.v3.premium.programCursors={...next.v3.premium.programCursors,[finishedId]:nextIndex};delete next.v3.premium.pendingLegacyProgramId;}next.v3.slot=finishedId===selectedId?nextIndex:Math.min(next.v3.premium?.programCursors?.[selectedId]||0,trainingDays(next).length-1);return next;
}
function baseProgression(db,entry){
 const ex=entry.prescription.definition,last=previous(db,ex),p=entry.prescription;
 if(!last){const reserve=entry.prescription.rir===undefined||entry.prescription.rir===''?'1 à 2':entry.prescription.rir;return {text:ex.unit==='seconds'?'Choisis une durée de maintien maîtrisée et respire sans perdre la position.':ex.type==='smart'?'Choisis une combinaison confortable. Ne convertis pas tes charges de salle en élastiques.':ex.type==='body'?`Choisis une variante maîtrisée, avec ${reserve} répétitions en réserve comme repère.`:`Les dernières charges de salle sont tes repères. Garde ${reserve} répétitions en réserve comme repère.`,options:[]};}
 const rows=last.rows,complete=rows.length>=p.sets&&rows.every(r=>r.value>=p.max&&r.rir!==''&&r.rir>=(p.progressionGoal&&Number.isInteger(p.rir)?Math.max(1,p.rir):1)&&r.range===rows[0].range&&r.tempo===rows[0].tempo);
 if(!complete)return {text:`Conserve cette variante et ${ex.type==='smart'?'le même montage':'une difficulté maîtrisée'}. Vise le haut de la plage sur toutes les séries avec une amplitude et un tempo comparables.`,options:[]};
 if(ex.type==='smart'){
  const resistance=rows[0].resistance;if(!resistance||!rows.every(r=>JSON.stringify(r.resistance)===JSON.stringify(resistance)))return {text:'Les montages ont changé entre les séries. Stabilise la combinaison et la position avant de comparer.',options:[]};
  const cap=Math.min(resistance.setup.limit,ex.requires.includes('door')?state(db).inventory.anchorLimit:500),next=combinations(state(db).inventory,resistance.nominal+.5,cap).filter(c=>c.total>resistance.nominal).sort((a,b)=>a.total-b.total)[0];
  if(!next||next.total-resistance.nominal>Math.max(2.5,resistance.nominal*.15))return {text:'Le prochain palier est trop grand ou indisponible. Garde les bandes et progresse par répétitions ou par un ajustement contrôlé et consigné de la position.',options:[]};
  return {text:`Objectif atteint à montage constant. Tu peux essayer ${next.total} kg nominaux puis revenir au bas de la plage, après contrôle de la notice.`,options:[]};
 }
 if(ex.type==='body')return {text:ex.unit==='seconds'?'Maintien maîtrisé : ajoute quelques secondes, ou choisis une variante adaptée sans sacrifier la respiration.':'Objectif atteint : choisis librement une variante plus facile ou plus difficile selon mobilité et récupération. Aucune variante n’est imposée.',options:catalog(db).filter(x=>x.type==='body'&&x.family===ex.family&&available(x,state(db).inventory)&&x.id!==ex.id).map(x=>x.id)};
 const same=rows.every(r=>r.load===rows[0].load);return {text:same?`Objectif atteint. Une petite hausse (${ex.pattern==='hinge'||ex.pattern==='push'?2.5:1} kg) reste une option si la technique et la récupération le permettent.`:'Stabilise les charges des séries avant de proposer une hausse.',options:[]};
}
export function records(db){const out=new Map();for(const h of allHistory(db))for(const e of h.entries)for(const r of e.rows.filter(r=>r.done)){const ex=e.prescription.definition,key=ex.id+'|'+ex.type+(ex.type==='smart'?'|'+JSON.stringify(r.resistance):'');const score=ex.type==='gym'?+r.load*1000+r.value:ex.type==='body'?+r.load*1000+r.value:r.value;const prev=out.get(key);if(!prev||score>prev.score)out.set(key,{ex,row:r,date:h.date,score});}return [...out.values()];}

export function displayGuide(ex){const current=byId(ex.id);return current&&['sw-row','sw-pullover','sw-hip','sw-reverse'].includes(ex.id)?{...ex,steps:clone(current.steps),safety:current.safety,anchor:current.anchor}:ex;}

export function progression(db,entry){const result=baseProgression(db,entry),note=O.progressionNote(entry.prescription.progressionGoal);return {...result,text:result.text+(note?' '+note:'')};}
