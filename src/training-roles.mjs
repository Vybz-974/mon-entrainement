// Movement roles describe training intent, rather than only the broad anatomical label.
// Keep old exercise IDs and snapshot data intact.
export const REAR=new Set(['gym-rear-delt','sw-reverse','sw-facepull','cg-rear']);
export const FLY=new Set(['gym-pec-deck','sw-fly','cg-fly']);
export const PULLOVER=new Set(['sw-pullover','cg-pullover']);
export const HIP_ISOLATION=new Set(['sw-hip','bw-bridge','bw-glute-bridge','gym-hipthrust']);
export function role(ex){
 if(!ex)return 'other';
 if(REAR.has(ex.id)||ex.family==='rear-delt')return 'rearDelt';
 if(FLY.has(ex.id)||ex.family==='fly')return 'chestFly';
 if(PULLOVER.has(ex.id))return 'pullover';
 if(ex.muscles.includes('Mollets')&&ex.pattern==='calf')return 'calf';
 if(ex.pattern==='extension')return 'backControl';
 if(ex.pattern==='core')return 'core';
 if(ex.pattern==='knee')return ex.muscles.includes('Quadriceps')?'kneeExtension':'kneeFlexion';
 if(HIP_ISOLATION.has(ex.id))return 'hipExtension';
 if(ex.pattern==='push')return 'press';
 if(ex.pattern==='row')return 'row';
 if(ex.pattern==='vertical')return 'verticalPull';
 if(ex.pattern==='overhead')return 'verticalPress';
 if(ex.pattern==='squat'||ex.pattern==='lunge')return ex.unilateral?'singleLeg':'squat';
 if(ex.pattern==='hinge')return 'hinge';
 if(ex.pattern==='raise')return 'sideDelt';
 if(ex.pattern==='curl')return 'biceps';
 if(ex.pattern==='triceps')return 'triceps';
 return 'other';
}
export const isTruePull=ex=>['row','verticalPull'].includes(role(ex));
export const isCompound=ex=>['press','row','verticalPull','verticalPress','squat','singleLeg','hinge'].includes(role(ex));
export const isIsolation=ex=>!isCompound(ex);
export function equivalentRole(a,b){
 const ra=role(a),rb=role(b);
 if(ra===rb)return true;
 // A substitution preserves intention; a change from bilateral to unilateral is
 // announced and estimated. An accessory cannot masquerade as a main lift.
 return ['squat','singleLeg'].includes(ra)&&['squat','singleLeg'].includes(rb);
}
