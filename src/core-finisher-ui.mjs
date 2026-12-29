import * as F from './core-finisher.mjs';
import * as E from './engine.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dose=p=>p.min+'–'+p.max+(p.definition.unit==='seconds'?' s':' rép.')+(p.definition.unilateral?' par côté':'');
const desc=p=>p.sets+' × '+dose(p);
export function sheet(db,free=false){
 const f=F.options(db),count=E.countSession(E.state(db).active);
 const intro='<p class="subtle">Complément facultatif, en plus de la musculation. Les séries effectuées restent dans le même historique. Arrête en cas de douleur.</p>';
 const skip='<button class="secondary" data-action="core-skip">Terminer sans complément</button>';
 if(free&&f.choices.length)return '<h2>Abdos / gainage · libre</h2>'+intro+'<form id="core-finisher-form" class="premium-form"><p>Choisis 1 à 3 mouvements.</p>'+f.choices.map(ex=>'<label class="check-line"><input type="checkbox" name="exercise" value="'+esc(ex.id)+'"><span><strong>'+esc(ex.name)+'</strong><br><small>'+esc(dose(F.prescription(ex)))+'</small></span></label>').join('')+'<label>Séries par exercice<select name="sets"><option value="1">1 série</option><option value="2" selected>2 séries</option><option value="3">3 séries</option></select></label><button class="primary" type="submit">Démarrer ma routine</button></form><button class="text-button" data-action="finish">Retour aux choix</button>';
 return '<h2>Fin de séance · Abdos / gainage</h2>'+intro+
 (count.done<count.total?'<p class="subtle">Il reste des séries non validées. Tu peux reprendre la musculation ou passer au complément.</p>':'')+
 (f.pain?'<p>Un mouvement abdominal a été écarté pour douleur : termine sans complément.</p>':f.planned?'<p class="subtle">Ta séance inclut déjà du travail abdominal'+(f.already?' ('+f.already+' séries validées)':'')+'. '+(f.guided.length?'La routine proposée est allégée.':'Tu peux terminer directement.')+'</p>':'')+
 '<div class="page-action">'+
 (f.guided.length?'<div class="glass core-plan"><strong>Routine proposée</strong><ul>'+f.guided.map(p=>'<li>'+esc(p.definition.name)+' · '+esc(desc(p))+'</li>').join('')+'</ul><button class="primary" data-action="core-guided">Démarrer la routine proposée</button></div>':'')+
 (f.choices.length?'<button class="secondary" data-action="core-free">Routine libre · choisir mes exercices</button>':'')+
 skip+'<button class="text-button" data-action="close-sheet">Revenir à la séance</button></div>';
}
