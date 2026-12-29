// Mobility is deliberately separate from resistance-training prescriptions and records.
export const ZONES=Object.freeze({
 shoulders:'Épaules et omoplates',spine:'Dos et thorax',hips:'Hanches',ankles:'Chevilles',wrists:'Poignets'
});
const exercise=(id,zone,name,dose,equipment,steps,tip)=>({id,zone,name,dose,equipment,steps,tip});
export const MOBILITY=[
 exercise('shoulder-rolls','shoulders','Cercles d’épaules','6 par sens','Debout ou assis',
  ['Relâche les bras le long du corps et garde la tête droite.','Dessine de petits cercles avec les épaules, vers le haut, l’arrière puis le bas.','Inverse le sens sans accélérer.'],
  'Ne force pas les épaules vers le haut ; garde la nuque relâchée.'),
 exercise('wall-slides','shoulders','Glissés de bras au mur','6 répétitions','Mur dégagé',
  ['Place-toi face au mur, avant-bras posés, coudes légèrement sous les épaules.','Fais glisser doucement les bras vers le haut tant que l’amplitude reste confortable.','Redescends de manière contrôlée sans creuser le dos.'],
  'Le mur sert de guide, pas de contrainte : inutile de monter très haut.'),
 exercise('scapula-wall','shoulders','Mobilité des omoplates au mur','8 répétitions','Mur dégagé',
  ['Pose les mains au mur à hauteur de poitrine, bras presque tendus, pieds stables.','Rapproche légèrement les omoplates en laissant la poitrine se rapprocher du mur.','Éloigne la poitrine en poussant doucement le mur, sans plier les coudes.'],
  'Garde le mouvement petit et évite de hausser les épaules.'),
 exercise('cat-cow','spine','Dos rond / dos creux','6 répétitions','Sol confortable ou tapis',
  ['Place-toi à quatre pattes, mains sous les épaules et genoux sous les hanches.','Arrondis progressivement le dos en expirant.','Reviens puis creuse très légèrement le dos à l’inspiration, sans forcer la nuque.'],
  'Reste dans une amplitude souple. Si les appuis gênent, choisis la rotation assise.'),
 exercise('open-book','spine','Ouverture thoracique au sol (Open Book)','5 par côté','Sol confortable ou tapis',
  ['Allonge-toi sur le côté, hanches et genoux souplement fléchis, bras vers l’avant.','Ouvre le bras du dessus en tournant doucement le haut du buste.','Reviens à la position de départ, puis change de côté.'],
  'Garde les genoux rapprochés ; ne cherche pas à poser la main au sol à tout prix.'),
 exercise('seated-rotation','spine','Rotation du buste assis','5 par côté','Chaise stable',
  ['Assieds-toi sur une chaise stable, pieds au sol et bras croisés.','Tourne lentement le buste dans une direction, dans une amplitude confortable.','Reviens au centre et alterne avec l’autre côté.'],
  'Ne te sers pas des bras pour imposer la rotation.'),
 exercise('hip-90-90','hips','Transitions de hanches 90/90','5 par côté','Sol confortable ou tapis',
  ['Assieds-toi, genoux fléchis, pieds plus écartés que les hanches. Pose les mains derrière toi si besoin.','Bascule lentement les deux genoux vers un côté, sans chercher impérativement les angles droits.','Reviens au milieu et poursuis vers l’autre côté.'],
  'Adapte la position des pieds ; arrête si les genoux ou les hanches sont douloureux.'),
 exercise('hip-circles','hips','Cercles de hanche debout','4 par sens et par côté','Mur ou appui stable',
  ['Prends un appui stable et garde le poids du corps sur une jambe.','Soulève légèrement l’autre genou et dessine un petit cercle avec la cuisse.','Inverse le sens, pose le pied et change de jambe.'],
  'Garde le bassin calme et évite de compenser avec le bas du dos.'),
 exercise('hip-lunge','hips','Bascule de hanche en demi-fente','6 par côté','Sol confortable ou tapis',
  ['Pose un genou au sol et l’autre pied devant toi, le buste droit.','Fais une légère bascule du bassin, puis avance de quelques centimètres.','Reviens doucement, sans chercher à creuser le dos, puis change de jambe.'],
  'Si l’appui du genou est inconfortable, choisis les cercles de hanche debout.'),
 exercise('adductor-rock','hips','Recul du bassin, jambe sur le côté','6 par côté','Sol confortable ou tapis',
  ['À quatre pattes, tends une jambe doucement sur le côté, pied en appui.','Recule légèrement le bassin vers l’autre talon, sans pousser sur la jambe tendue.','Reviens et répète avant de changer de côté.'],
  'Reste loin des amplitudes douloureuses ; ne force pas l’écartement.'),
 exercise('ankle-wall','ankles','Genou vers le mur','8 par côté','Mur dégagé',
  ['Place un pied face au mur, le talon bien posé au sol et les mains en appui.','Fais avancer doucement le genou en direction des orteils.','Reviens ; rapproche le pied du mur si le talon se soulève, puis change de côté.'],
  'Ne force pas le contact du genou avec le mur. Le talon reste au sol.'),
 exercise('ankle-circles','ankles','Cercles de cheville assis','6 par sens et par côté','Chaise stable',
  ['Assieds-toi et soulève légèrement un pied.','Dessine lentement de petits cercles avec le pied, puis inverse le sens.','Repose le pied et recommence de l’autre côté.'],
  'Évite les mouvements brusques et les amplitudes qui provoquent une gêne.'),
 exercise('wrist-circles','wrists','Cercles de poignets','6 par sens','Sans matériel',
  ['Plie les coudes et détends les mains devant toi.','Dessine de petits cercles lents avec les deux poignets.','Change de sens en laissant les doigts souples.'],
  'N’utilise pas l’autre main pour forcer le mouvement.'),
 exercise('wrist-wall','wrists','Mobilisation des poignets au mur','6 répétitions','Mur dégagé',
  ['Pose les paumes au mur à hauteur de poitrine, doigts vers le haut, coudes souples.','Rapproche très légèrement le buste jusqu’à sentir un mouvement confortable des poignets.','Éloigne-toi pour relâcher la pression.'],
  'Ne charge pas fortement les mains. Si cet appui gêne, fais les cercles de poignets.')
];
export const ROUTINES=[
 {id:'upper',name:'Haut du corps',description:'Épaules, omoplates, thorax et poignets',minutes:'5–8 min',exerciseIds:['shoulder-rolls','scapula-wall','wall-slides','open-book','wrist-circles']},
 {id:'lower',name:'Bas du corps',description:'Hanches et chevilles',minutes:'5–8 min',exerciseIds:['hip-circles','hip-90-90','hip-lunge','ankle-wall','ankle-circles']},
 {id:'whole',name:'Corps entier',description:'Une rotation courte de plusieurs zones',minutes:'7–10 min',exerciseIds:['shoulder-rolls','scapula-wall','cat-cow','open-book','hip-90-90','ankle-wall','wrist-circles']}
];
export const byMobilityId=id=>MOBILITY.find(e=>e.id===id);
export const byRoutineId=id=>ROUTINES.find(r=>r.id===id);
export function mobilityExercises(zone='all'){return zone==='all'?MOBILITY:MOBILITY.filter(e=>e.zone===zone);}

// A preparation suggestion follows the selected day, without becoming a strength exercise.
export function suggestRoutine(day){
 const muscles=new Set((day?.ex||[]).flatMap(row=>row.definition?.muscles||[]));
 const upper=['Pectoraux','Dos','Épaules','Triceps','Biceps'].some(m=>muscles.has(m));
 const lower=['Quadriceps','Ischio-jambiers','Fessiers','Mollets'].some(m=>muscles.has(m));
 return byRoutineId(upper&&!lower?'upper':lower&&!upper?'lower':'whole');
}
