// Catalogue de l'offre en cours de validation. Ces données ne délivrent aucun droit d'accès.
export const OFFERS=Object.freeze({
  free:Object.freeze({name:'Gratuit',priceCents:0,period:'Sans abonnement',description:'Entraîne-toi et suis tes progrès au quotidien.'}),
  premium:Object.freeze({name:'Premium',priceCents:1990,period:'Achat unique envisagé',description:'Structure ta progression avec des outils et des entraînements avancés.'})
});
export const FEATURE_GROUPS=Object.freeze([
  Object.freeze({title:'Les essentiels',features:Object.freeze([
    Object.freeze({id:'sessions',label:'Séances et suivi des séries',detail:'Charges, répétitions et temps de repos.',tier:'free',view:'train'}),
    Object.freeze({id:'library',label:'Bibliothèque d’exercices',detail:'Salle, maison et matériel adapté.',tier:'free',view:'library'}),
    Object.freeze({id:'history',label:'Historique et progrès',detail:'Tes performances, poids et records.',tier:'free',view:'stats'}),
    Object.freeze({id:'basic-programs',label:'Programmes de base',detail:'Choisir et suivre un programme.',tier:'free',view:'programs'}),
    Object.freeze({id:'data',label:'Sauvegarde et données',detail:'Accès, export et restauration de tes données.',tier:'free',view:'data'}),
    Object.freeze({id:'pain',label:'Repères de sécurité et adaptation',detail:'Alternatives en cas de gêne ou de douleur.',tier:'free',action:'pain'})
  ])}),
  Object.freeze({title:'Aller plus loin',features:Object.freeze([
    Object.freeze({id:'generator',label:'Assistant de création avancé',detail:'Compose des cycles sur mesure selon tes objectifs, ton matériel et ton rythme.',tier:'premium',view:'program-create'}),
    Object.freeze({id:'special',label:'Entraînements spécialisés',detail:'Cycles, séances ciblées, variantes techniques.',tier:'premium',view:'special-workout'}),
    Object.freeze({id:'techniques',label:'Techniques d’intensification',detail:'Dégressives et triple sets intégrés aux séances.',tier:'premium',view:'program-create'}),
    Object.freeze({id:'custom',label:'Personnalisation avancée',detail:'Cycles de plusieurs séances, adaptation des objectifs et organisation.',tier:'premium',view:'programs'})
  ])})
]);
export const FEATURES=Object.freeze(FEATURE_GROUPS.flatMap(g=>g.features));
export function includesFeature(tier,id){const feature=FEATURES.find(x=>x.id===id);return Boolean(feature&&Object.hasOwn(OFFERS,tier)&&(tier==='premium'||feature.tier==='free'));}
export function priceLabel(tier){const offer=Object.hasOwn(OFFERS,tier)?OFFERS[tier]:null;if(!offer)return '';return new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(offer.priceCents/100);}
// Do not use this presentation-only catalogue to restrict training or grant paid access.
