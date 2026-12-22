const guides=[
 {
  zone:'Épaules',
  adapt:'Arrête le mouvement qui déclenche la douleur. Pour le reste de la séance, garde les mouvements confortables et évite de répéter les gestes qui aggravent la douleur.',
  consult:'Demande un avis médical si la douleur revient, s’aggrave ou gêne les gestes habituels. Fais-toi évaluer rapidement après un choc si tu ne peux plus lever le bras, si l’épaule est déformée ou si elle est chaude et gonflée avec de la fièvre.',
  url:'https://www.ameli.fr/assure/sante/themes/epaule-douloureuse/vivre-epaule-douloureuse-chronique',
  further:'https://www.has-sante.fr/jcms/p_3463293/fr/quels-diagnostic-et-prise-en-charge-en-cas-d-epaule-douloureuse'
 },
 {
  zone:'Genoux',
  adapt:'Arrête l’exercice douloureux. Garde les mouvements et les appuis confortables. Si le genou se dérobe ou se bloque, ne reteste pas le mouvement sous charge.',
  consult:'Consulte si le genou se bloque, se dérobe, gonfle ou si la douleur s’aggrave. Demande un avis le jour même si la douleur est très forte, si tu as de la fièvre ou si le genou est très gonflé, rouge et chaud. Après un traumatisme, si tu ne peux plus poser le pied ou marcher, appelle le 15 ou le 112.',
  url:'https://www.ameli.fr/assure/sante/themes/gonalgie/que-faire-cas-faut-consulter'
 },
 {
  zone:'Bas du dos',
  adapt:'Arrête le mouvement chargé qui déclenche la douleur. Garde les activités douces que tu tolères, par exemple la marche si elle est confortable.',
  consult:'Avec une douleur du bas du dos, une difficulté nouvelle à uriner, une perte de contrôle des urines ou des selles, une perte de sensibilité du périnée ou une perte de force nouvelle dans une jambe justifie un avis médical urgent. Appelle le 15 ou le 112 pour être orienté.',
  url:'https://www.ameli.fr/assure/sante/themes/lombalgie-aigue/traitement-prevention',
  further:'https://www.ameli.fr/assure/sante/themes/sciatique/que-faire-quand-consulter'
 }
];
export function screen(inSession,canSkip){
 return `<h2>Douleur à l’entraînement</h2>
 <p>Si un mouvement fait mal, arrête-le. Si la douleur persiste, revient ou s’aggrave, demande un avis médical avant de reprendre en charge.</p>
 ${inSession?`<div class="page-action"><button class="primary" data-action="skip-pain" ${canSkip?'':'disabled'}>Passer le reste de cet exercice</button><button class="secondary" data-action="calm-session">Retirer l’enchaînement prévu pour cette séance</button></div>`:''}
 <button class="secondary" data-action="shoulder-routine">Rééquilibrage de l’épaule · routine courte</button>
 <div class="pain-guides">${guides.map(g=>`<details class="glass"><summary>${g.zone}</summary><p>${g.adapt}</p><p><strong>Quand consulter</strong> ${g.consult}</p><p><a href="${g.url}" target="_blank" rel="noopener noreferrer">Assurance Maladie</a>${g.further?` · <a href="${g.further}" target="_blank" rel="noopener noreferrer">Repères médicaux</a>`:''}</p></details>`).join('')}</div>
 <p class="subtle">Ces repères aident à adapter la séance. Un professionnel de santé peut rechercher la cause de la douleur et proposer des exercices adaptés.</p>`;
}
export function shoulderRoutine(){
 return `<h2>Rééquilibrage de l’épaule</h2>
 <p>Routine courte pour travailler le mouvement de l’omoplate et la coiffe des rotateurs. Fais-la à part ou à la place d’un accessoire, lorsque l’épaule tolère ces mouvements.</p>
 <p class="notice">Après un choc, si tu ne peux plus lever le bras, si l’épaule est déformée ou si elle est chaude et gonflée avec de la fièvre, fais-toi évaluer rapidement. Si la douleur revient, s’aggrave ou gêne la vie quotidienne, demande un bilan avant de charger davantage.</p>
 <p><strong>Départ</strong> · 2 jours espacés par semaine, un passage par exercice, effort léger. Essaie d’abord une ou deux répétitions pour vérifier que le mouvement te convient. Ce volume est un point de départ ajustable.</p>
 <div class="pain-guides">
  <details class="glass" open><summary>Poussée du dentelé allongé · 6 à 8 répétitions</summary>
   <p>Allonge-toi sur le dos et tends les bras vers le plafond si cette position est confortable. Sans charge, pousse doucement les mains vers le plafond en décollant un peu les omoplates. Garde les coudes souples et le dos posé, puis laisse les omoplates revenir. Le mouvement est petit.</p>
   <p><a href="https://royalpapworth.nhs.uk/application/files/7517/0774/1302/PI-155-Physiotherapy-information-after-pectus-surgery-vs2.pdf#page=7" target="_blank" rel="noopener noreferrer">Illustration du mouvement · NHS</a></p>
  </details>
  <details class="glass" open><summary>Rotation externe isométrique · 4 tenues de 5 secondes</summary>
   <p>Place-toi de côté près d’un mur, coude plié à 90° et près des côtes, dos de la main contre le mur. Pousse doucement la main vers l’extérieur sans faire bouger le bras ni tourner le buste. Relâche complètement entre les tenues.</p>
   <p><a href="https://msk-bexley.nhs.uk/conditions/shoulder-pain/sub-acromial-shoulder-pain" target="_blank" rel="noopener noreferrer">Démonstration · NHS Bexley</a></p>
  </details>
 </div>
 <p>Garde une amplitude confortable. Passe le mouvement si la douleur augmente. Si l’épaule est plus douloureuse le lendemain, réduis l’effort ou la quantité à la prochaine tentative. Si ça se répète, fais évaluer l’épaule.</p>
 <p class="subtle">Le grand dentelé participe au mouvement de l’omoplate. Une douleur à l’épaule peut avoir plusieurs causes. Le bilan permet de savoir ce qui mérite d’être travaillé.</p>
 <p><a href="https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems" target="_blank" rel="noopener noreferrer">Adapter l’effort · NHS inform</a> · <a href="https://www.has-sante.fr/jcms/p_3463293/fr/quels-diagnostic-et-prise-en-charge-en-cas-d-epaule-douloureuse" target="_blank" rel="noopener noreferrer">Épaule douloureuse · HAS</a></p>
 <button class="secondary" data-action="pain">Retour à Douleur</button>`;
}
