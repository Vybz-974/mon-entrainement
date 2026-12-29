import {CATALOG} from './catalog.mjs';
// Display-only anatomy metadata. Historic prescriptions and statistics are untouched.
const secondary={
 'gym-triceps':['Avant-bras'],'gym-lateral':['Trapèzes'],'gym-deadlift':['Dos','Quadriceps'],'gym-curlleg':['Mollets'],'gym-curl':['Avant-bras'],'gym-shoulder2':['Triceps'],'gym-hammer':['Avant-bras'],'gym-overtriceps':['Épaules'],
 'sw-pushup':['Triceps','Épaules'],'sw-press':['Triceps','Épaules'],'sw-fly':['Épaules'],'sw-pullover':['Triceps','Abdominaux'],'sw-rdl':['Dos'],'sw-legcurl':['Mollets'],'sw-hip':['Ischio-jambiers'],'sw-lateral':['Trapèzes'],'sw-reverse':['Dos'],'sw-curl':['Avant-bras'],'sw-hammer':['Avant-bras'],'sw-triceps':['Avant-bras'],'sw-overtriceps':['Épaules'],
 'bw-oneassist':['Triceps','Abdominaux'],'bw-one':['Triceps','Abdominaux'],'bw-dipsbench':['Pectoraux','Épaules'],'bw-superman':['Fessiers','Épaules'],'bw-pike':['Triceps'],'bw-slide':['Fessiers'],'bw-walkout':['Fessiers'],'bw-plank':['Fessiers','Épaules'],'bw-side':['Fessiers','Épaules'],'bw-hollow':['Quadriceps','Fléchisseurs de hanche'],'kb-hinge':['Dos']
};
const updated=new Set(['sw-row','sw-pushup','sw-squat','bw-chair-squat','bw-chair-pushup']);
export const EXERCISE_MEDIA=Object.fromEntries(CATALOG.filter(ex=>!ex.textOnly).map(ex=>[ex.id,{id:ex.id,file:`assets/${updated.has(ex.id)?'v32':'v31'}/exercises/${ex.id}.webp`,thumbnail:`assets/${updated.has(ex.id)?'v32':'v31'}/thumbs/${ex.id}.webp`,name:ex.name,primary:ex.muscles,secondary:secondary[ex.id]||ex.secondary||[],unit:ex.unit,type:ex.type}]));
export function visualFor(ex,db){const explicit=db?.v3?.premium?.visualRefs?.[ex.id]||ex.visualRef;if(explicit&&Object.hasOwn(EXERCISE_MEDIA,explicit))return EXERCISE_MEDIA[explicit];if(Object.hasOwn(EXERCISE_MEDIA,ex.id))return EXERCISE_MEDIA[ex.id];const same=CATALOG.find(e=>e.type===ex.type&&e.name.toLocaleLowerCase('fr')===ex.name.toLocaleLowerCase('fr'));return same?(EXERCISE_MEDIA[same.id]||null):null;}
export const ANATOMY_IMAGE='assets/v31/anatomy.webp';
