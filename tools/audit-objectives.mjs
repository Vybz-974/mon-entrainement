import * as G from '../src/programmer.mjs';
import * as O from '../src/objectives.mjs';
import {emptyDB} from '../src/legacy.mjs';
import {writeFile} from 'node:fs/promises';
const results=[];for(const mode of ['gym','smart','body','hybrid']){const config={mode,structure:'fullbody',cycleLength:3,frequency:3,minutes:60,level:'intermediate'},programs={};for(const goal of O.GOAL_KEYS){const p=G.generate(emptyDB(),{...config,goal});programs[goal]={days:p.days.map(d=>({name:d.name,minutes:G.estimateDay(d),ex:d.ex.map(r=>({id:r.definition.id,name:r.definition.name,sets:r.sets,min:r.min,max:r.max,rest:r.rest,rir:r.rir}))})),volume:G.volume(p),secondary:G.secondaryVolume(p),progression:O.progressionNote(goal),explanation:O.explanation(goal)};}results.push({config,programs});}
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(results,null,2));
console.log(JSON.stringify(results.map(r=>({mode:r.config.mode,distinctPrescriptions:new Set(Object.values(r.programs).map(p=>JSON.stringify(p.days))).size,goals:Object.keys(r.programs)}))));
