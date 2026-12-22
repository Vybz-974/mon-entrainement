import {byId} from './catalog.mjs';
// Sources publiques : démonstrations originales ou articles accompagnés des vidéos.
export const SOURCES={
 chest:{title:'Training Fundamentals · Pectoraux',url:'https://www.youtube.com/watch?v=2aNpOkGNq5Q',credit:'Muscle & Strength · Charles Glass (2017)'},
 shoulder:{title:'Training Fundamentals · Épaules',url:'https://www.youtube.com/watch?v=JRWFTkGZV_0',credit:'Muscle & Strength · Charles Glass (2017)'},
 back:{title:'Training Fundamentals · Dos',url:'https://www.youtube.com/watch?v=2I5LDpxYKk0',credit:'Muscle & Strength · Charles Glass (2017)'},
 row:{title:'Seated Cable Rows · From Start to Finish',url:'https://www.youtube.com/watch?v=l_0EqpebxjY',credit:'Chaîne Charles Glass (2021)'},
 pullover:{title:'Rowing et pullover',url:'https://www.youtube.com/watch?v=boWBgmA0hyk',credit:'Chaîne Charles Glass (2026)'},
 legs:{title:'Training Fundamentals · Jambes',url:'https://www.muscleandstrength.com/videos/training-fundamentals-charles-glass-legs',credit:'Muscle & Strength · Charles Glass (2017)'},
 arms:{title:'Training Fundamentals · Bras',url:'https://cdn.muscleandstrength.com/videos/training-fundamentals-charles-glass-arms',credit:'Muscle & Strength · Charles Glass (2017)'},
 routine:{title:'Beginner Essentials · Séances de référence',url:'https://cdn.muscleandstrength.com/workouts/charles-glass-beginners-essentials-bodybuilding-workout',credit:'Muscle & Strength · programme inspiré de Glass (2019)'}
};
export const GLASS_SESSION_NAME='Pectoraux · inspirée de Charles Glass';
export const GLASS_SOURCE=SOURCES.chest.url;
export const GLASS_FLY={
 id:'special-cable-fly',name:'Écartés aux poulies',type:'gym',pattern:'push',family:'fly',
 muscles:['Pectoraux'],secondary:[],requires:['gym'],anchor:'Poulies réglables et deux poignées',
 level:2,unit:'reps',unilateral:false,pose:'push',
 steps:['Place les poulies autour de la hauteur des épaules et prends un appui stable.',
  'Ramène les mains devant le buste en arc de cercle, les coudes légèrement fléchis.',
  'Reviens lentement jusqu’à une amplitude confortable.'],
 errors:'Évite l’élan et de chercher un étirement plus profond en fin de série.',
 safety:'Garde une charge légère et arrête le mouvement s’il déclenche une douleur.'
};
const V=(key,name,group,pattern,source,anchor,contrast,steps,alternative,extra={})=>({
 id:'cg-'+key,name,type:'gym',pattern,family:pattern,muscles:[group],secondary:[],requires:['gym'],anchor,pose:pattern,level:2,unit:'reps',unilateral:false,
 steps,errors:'Évite l’élan, les compensations et la recherche d’amplitudes forcées.',
 safety:'Commence léger, garde une amplitude confortable. Arrête le mouvement en cas de douleur.',
 glassGroup:group,glassSource:source,glassContrast:contrast,glassAlternative:alternative,glassKind:'Démonstration documentée',...extra
});
export const VARIANTS=[
 V('bench','Développé couché · ligne basse','Pectoraux','push','chest','Banc plat, barre et sécurités',
 'Descente orientée vers le bas des pectoraux : cherche une trajectoire reproductible plutôt qu’une charge maximale.',
 ['Règle les sécurités du rack et prévois un partenaire si possible.','Place les mains symétriquement ; garde les appuis et les omoplates stables.','Amène la barre vers le bas de la poitrine dans une amplitude confortable, puis remonte sans rebond.'],
 'Chest press stable ou développé haltères, en amplitude tolérée.',{visualRef:'gym-bench',secondary:['Triceps','Épaules'],pose:'bench'}),
 V('incline','Développé incliné barre · coudes orientés','Pectoraux','push','chest','Banc incliné, barre et sécurités',
 'Ajuste la prise et la position des coudes pour cibler le haut du thorax ; évite de chercher le contact à tout prix.',
 ['Choisis une inclinaison modérée et une prise légèrement plus large que les épaules.','Oriente les coudes légèrement vers l’avant plutôt que de les écarter à l’extrême.','Arrête la descente avant la perte de contrôle ; remonte sans rebond.'],
 'Développé incliné haltères en prise neutre, si mieux toléré.',{secondary:['Triceps','Épaules'],pose:'bench'}),
 V('decline','Développé décliné barre · tension','Pectoraux','push','chest','Banc décliné sécurisé, barre et partenaire',
 'La variation de pente change l’angle de poussée ; Glass privilégie une tension régulière.',
 ['Fixe correctement les jambes et règle les sécurités ou fais-toi assister.','Descends de façon contrôlée vers la partie basse du thorax, sans rebond.','Pousse régulièrement sans forcer une amplitude ou un verrouillage.'],
 'Développé couché ou presse convergente avec appui stable.',{secondary:['Triceps','Épaules'],pose:'bench'}),
 V('fly','Écartés inclinés haltères · arc contrôlé','Pectoraux','push','routine','Banc incliné et haltères',
 'Accessoire cité dans la séance inspirée publiée en 2019 ; notre version limite le levier et l’amplitude si nécessaire.',
 ['Allonge-toi sur un banc peu incliné et garde une légère flexion des coudes.','Ouvre les bras en arc dans une zone confortable, sans les laisser tomber.','Rapproche les bras sans élan ni relâchement brusque.'],
 'Écartés aux poulies à faible charge ou pec deck toléré.',{glassKind:'Accessoire adapté par l’application',secondary:['Épaules']}),
 V('row','Rowing horizontal poulie · angle et appui','Dos','row','row','Poulie basse, prise confortable',
 'Glass insiste sur la position de départ et de fin : la direction du tirage change la manière de solliciter le dos.',
 ['Installe les pieds et garde le buste stable, poitrine ouverte.','Tire en menant le mouvement avec les coudes vers le bas du ventre ; ne transforme pas le tirage en balancement du buste.','Reviens progressivement en laissant les bras s’allonger sans perte de contrôle.'],
 'Rowing avec appui poitrine et prise neutre.',{secondary:['Biceps']}),
 V('pullover','Pullover poulie · bras longs','Dos','vertical','pullover','Poulie haute et barre ou corde',
 'Complète le rowing avec un tirage en arc qui limite la flexion active des coudes.',
 ['Recule légèrement de la poulie et stabilise le buste, genoux souples.','Garde les coudes légèrement fléchis ; amène les bras vers les cuisses.','Reviens sans cambrer ni dépasser une élévation confortable.'],
 'Tirage vertical devant la tête en prise neutre.',{secondary:['Épaules']}),
 V('pulldown','Tirage vertical devant · coudes vers les côtes','Dos','vertical','back','Poulie haute, barre ou poignées',
 'Adaptation prudente : la vidéo montre un tirage nuque ; nous retenons la recherche d’un tirage maîtrisé mais le réalisons devant.',
 ['Bloque les cuisses sous le coussin, buste stable et prise confortable.','Tire les coudes vers les côtes en amenant la poignée devant toi.','Relâche progressivement sans tirer derrière la tête.'],
 'Rowing assis ou machine de tirage convergente.',{glassKind:'Adaptation prudente par l’application',secondary:['Biceps']}),
 V('lateral','Élévations latérales haltères · rotation modérée','Épaules','raise','shoulder','Deux haltères légers',
 'Glass utilise les élévations en ouverture, puis nuance l’orientation des haltères. Nous gardons une rotation naturelle et légère.',
 ['Commence avec des répétitions faciles, bras légèrement en avant du buste.','Monte les coudes vers les côtés dans une amplitude tolérée ; laisse les poignets suivre naturellement.','Redescends lentement sans hausser les épaules.'],
 'Élévations latérales à la poulie, prise neutre.',{glassKind:'Démonstration documentée · amplitude adaptée'}),
 V('rear','Oiseau aux poulies · tension continue','Épaules','raise','shoulder','Deux poulies réglables à hauteur des yeux',
 'Glass privilégie le deltoïde postérieur et évite de laisser les câbles se croiser pour ôter la tension.',
 ['Règle les poulies près de la hauteur des yeux et stabilise les pieds.','Ouvre les bras vers l’arrière, coudes souples, sans tirer le tronc.','Reviens avant que les câbles ne se croisent complètement.'],
 'Oiseau avec appui poitrine ou machine deltoïdes postérieurs.',{secondary:['Dos']}),
 V('shoulderpress','Développé épaules haltères · arc maîtrisé','Épaules','overhead','shoulder','Banc stable avec dossier et haltères',
 'La démonstration modifie la ligne des haltères : ils se rapprochent vers la position basse, puis repartent légèrement vers l’extérieur.',
 ['Assieds-toi sur un dossier stable et règle une prise confortable.','Descends avec les avant-bras guidés, sans chercher à passer sous la zone tolérée.','Pousse vers le haut et légèrement vers l’extérieur, sans cambrer.'],
 'Presse inclinée légère ou élévations latérales si l’appui vertical gêne.',{visualRef:'gym-shoulder',secondary:['Triceps']}),
 V('legpress','Presse à cuisses · placement des pieds','Quadriceps','squat','legs','Presse et butées de sécurité',
 'La position des pieds sur la plateforme change la répartition des contraintes ; Glass cherche ici le travail des quadriceps.',
 ['Place les pieds à mi-hauteur, largeur confortable, talons en appui.','Descends sans décoller le bassin ni laisser les genoux s’effondrer vers l’intérieur.','Repousse en gardant les appuis et une tension régulière.'],
 'Hack squat ou squat à amplitude confortable.',{visualRef:'gym-press',secondary:['Fessiers']}),
 V('hack','Hack squat · dos en appui','Quadriceps','squat','legs','Machine hack squat et sécurités',
 'L’appui dorsal et le placement des pieds rendent la trajectoire contrôlable ; Glass insiste sur la poussée avec les talons en appui.',
 ['Plaque le dos contre le coussin et règle les butées.','Choisis une position des pieds permettant un appui complet sans décoller les talons.','Descends de façon maîtrisée, puis pousse avec l’ensemble du pied.'],
 'Presse à cuisses en appui stable.',{secondary:['Fessiers']}),
 V('hinge','Soulevé de terre roumain · hanches guidées','Ischio-jambiers','hinge','legs','Barre ou haltères au sol',
 'Glass présente un soulevé jambes tendues surélevé. L’application retient la charnière de hanches, sans déficit ni genoux verrouillés.',
 ['Garde les genoux souples et la charge près des cuisses.','Recule les hanches jusqu’à ressentir une tension maîtrisée derrière les cuisses.','Reviens en redressant les hanches, sans hyperextension du dos.'],
 'Leg curl ou charnière de hanches allégée.',{glassKind:'Adaptation prudente par l’application',secondary:['Fessiers']}),
 V('legcurl','Leg curl · retour lent','Ischio-jambiers','knee','routine','Machine leg curl réglable',
 'Accessoire de la séance jambes inspirée publiée en 2019 ; complément à la charnière de hanches.',
 ['Ajuste l’axe de la machine au genou et immobilise le bassin.','Fléchis les genoux sans lever le bassin.','Reviens lentement vers l’extension confortable.'],
 'Variante assise ou allongée de leg curl.',{glassKind:'Accessoire adapté par l’application',visualRef:'gym-curlleg'}),
 V('curl','Curl alterné haltères · supination','Biceps','curl','arms','Deux haltères',
 'La rotation progressive de l’avant-bras et le contrôle de la contraction sont au centre de la démonstration.',
 ['Démarre en prise neutre, coudes près du tronc, pieds stables.','Fléchis un coude et tourne progressivement la paume vers le haut.','Redescends avec contrôle et alterne sans balancement.'],
 'Curl à la poulie ou curl marteau en prise confortable.',{unilateral:true}),
 V('barcurl','Curl barre · inclinaison légère','Biceps','curl','arms','Barre droite ou EZ selon confort',
 'Glass montre une légère inclinaison en avant pour changer l’angle ; la position du poignet doit rester confortable.',
 ['Tiens la barre à une largeur confortable et garde les poignets neutres.','Incline très légèrement le buste sans arrondir le dos, puis stabilise-le.','Fléchis les coudes sans balancer la barre et contrôle le retour.'],
 'Curl assis ou curl EZ avec appui.',{visualRef:'gym-curl'}),
 V('pushdown','Extension triceps poulie · trajectoire devant','Triceps','triceps','arms','Poulie haute et barre droite ou corde',
 'Glass travaille la trajectoire dans l’espace devant le buste au lieu de terminer en jetant le poids vers les jambes.',
 ['Adopte une prise confortable, poignets alignés, coudes stables devant le tronc.','Fléchis les coudes dans une amplitude confortable et presse la poignée vers le sol.','Au retour, conserve le contrôle sans mouvement d’épaule forcé.'],
 'Extension poulie corde, coudes proches du buste.',{visualRef:'gym-triceps'}),
 V('overtri','Extension triceps haute · amplitude tolérée','Triceps','triceps','routine','Poulie et corde',
 'Accessoire de la séance bras inspirée publiée en 2019 ; complète la poussée vers le sol avec une autre position du bras.',
 ['Place-toi stable, bras orientés vers le haut dans une position confortable.','Étends les coudes sans creuser le dos ni déplacer brutalement les épaules.','Reviens dans une amplitude maîtrisée.'],
 'Extension triceps à la poulie basse ou haute, bras près du buste.',{glassKind:'Accessoire adapté par l’application',visualRef:'gym-overtriceps'})
];
export const byVariant=id=>VARIANTS.find(ex=>ex.id===id);
const get=key=>byVariant('cg-'+key);
export const GROUPS=['Pectoraux','Dos','Épaules','Jambes','Biceps','Triceps'];
export const groupOf=ex=>['Quadriceps','Ischio-jambiers','Fessiers'].includes(ex.glassGroup)?'Jambes':ex.glassGroup;
export const sourceFor=ex=>SOURCES[byVariant(ex?.id)?.glassSource]||null;
export const DROP_IDS=['cg-fly','cg-lateral','cg-rear','cg-legcurl','cg-curl','cg-barcurl','cg-pushdown','cg-overtri'];
const r=(key,sets=2,min,max,rest)=>{const ex=get(key),access=DROP_IDS.includes(ex.id);return {
 definition:JSON.parse(JSON.stringify(ex)),sets,min:min??(access?12:8),max:max??(access?15:12),rest:rest??(access?90:120),
 load:'',rir:2,tempo:'3–0–1',range:'Contrôlée, confortable'
};};
const session=(name,ex,drop)=>({name,ex,drop});
export const TARGETS={
 chest:session('Pectoraux',[r('bench',3),r('incline',3),r('decline',2),r('fly',2)],'cg-fly'),
 back:session('Dos',[r('row',3),r('pulldown',3),r('pullover',2)],null),
 shoulder:session('Épaules',[r('lateral',3),r('rear',3),r('shoulderpress',2)],'cg-lateral'),
 legs:session('Jambes',[r('legpress',3),r('hack',2),r('hinge',3,8,12,150),r('legcurl',2)],'cg-legcurl'),
 biceps:session('Biceps',[r('curl',3),r('barcurl',3,10,12)],'cg-curl'),
 triceps:session('Triceps',[r('pushdown',3),r('overtri',3)],'cg-pushdown')
};
export const PLANS={
 '3':{name:'Full body · 3 jours',description:'Trois séances non consécutives, équilibre du haut et du bas du corps.',days:[
  session('A · Poussées et quadriceps',[r('legpress',3),r('bench',3),r('row',3),r('legcurl',2),r('lateral',2),r('pushdown',2)],'cg-lateral'),
  session('B · Tirages et chaîne postérieure',[r('hinge',3,8,12,150),r('incline',3),r('pulldown',3),r('hack',2),r('rear',2),r('curl',2)],'cg-curl'),
  session('C · Corps complet',[r('legpress',2),r('legcurl',2),r('bench',2),r('row',2),r('shoulderpress',2),r('barcurl',2),r('pushdown',2)],'cg-pushdown')
 ]},
 '4':{name:'Haut / bas · 4 jours',description:'Deux séances haut et deux séances bas, avec récupération entre les répétitions d’un groupe.',days:[
  session('A · Haut du corps',[r('bench',3),r('row',3),r('lateral',2),r('pullover',2),r('pushdown',2),r('curl',2)],'cg-pushdown'),
  session('B · Bas du corps',[r('legpress',3),r('hinge',3,8,12,150),r('hack',2),r('legcurl',2)],'cg-legcurl'),
  session('C · Haut du corps',[r('incline',3),r('pulldown',3),r('rear',2),r('shoulderpress',2),r('barcurl',2),r('overtri',2)],'cg-barcurl'),
  session('D · Bas du corps',[r('hack',3),r('legpress',2),r('hinge',2,8,12,150),r('legcurl',3)],'cg-legcurl')
 ]},
 '5':{name:'Split · 5 jours',description:'Un groupe majeur par séance ; prévoir des jours de repos selon la récupération.',days:[
  TARGETS.chest,TARGETS.back,TARGETS.legs,TARGETS.shoulder,
  session('Bras',[r('pushdown',3),r('curl',3),r('overtri',2),r('barcurl',2)],'cg-pushdown')
 ]}
};
const copy=v=>JSON.parse(JSON.stringify(v));
export const getSession=(plan,day)=>plan==='target'?(Object.hasOwn(TARGETS,day)?copy(TARGETS[day]):null):(Object.hasOwn(PLANS,plan)&&/^\d+$/.test(String(day))?copy(PLANS[plan].days[Number(day)]||null):null);
export const glassWorkout=()=>copy(TARGETS.chest.ex);
