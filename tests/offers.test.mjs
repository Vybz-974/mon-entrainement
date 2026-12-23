import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {OFFERS,FEATURES,includesFeature,priceLabel} from '../src/offers.mjs';
import {screen,link} from '../src/offers-ui.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('offer proposal preserves data and safety in the free plan; premium includes all listed features',()=>{
 assert.equal(OFFERS.premium.priceCents,1990);assert.equal(OFFERS.free.priceCents,0);assert.match(priceLabel('premium'),/19,90/);
 for(const id of ['sessions','library','history','basic-programs','data','pain'])assert.ok(includesFeature('free',id),id);
 for(const feature of FEATURES)assert.ok(includesFeature('premium',feature.id),feature.id);
 assert.equal(includesFeature('free','special'),false);assert.equal(includesFeature('forged','special'),false);assert.equal(includesFeature('premium','missing'),false);assert.equal(includesFeature('__proto__','data'),false);
 assert.equal(new Set(FEATURES.map(x=>x.id)).size,FEATURES.length);
});
test('offer pages compare both plans and explicitly identify non-billing preview',()=>{
 assert.match(link(),/data-view="offers"/);assert.equal(screen('home',{}),null);
 const free=screen('offers',{offerTier:'free'}),paid=screen('offers',{offerTier:'premium'});
 assert.match(free,/Une présentation, pas un paiement/);assert.match(free,/Toutes les fonctions restent accessibles/);
 assert.match(free,/data-offer-tier="free" aria-pressed="true"/);assert.match(paid,/data-offer-tier="premium" aria-pressed="true"/);
 assert.match(free,/Explorer la formule Gratuit/);assert.match(paid,/Explorer la formule Premium/);assert.match(paid,/data-view="special-workout"/);
 assert.doesNotMatch(free,/<form|https?:\/\/|data-action="checkout"/);
});
test('commercial build is explicit, never a release, and isolated from live app storage and caches',async()=>{
 execFileSync(process.execPath,['tools/build.mjs','--commercial-preview'],{cwd:root});
 const [html,sw,manifest,release]=await Promise.all([read('dist-commercial/index.html'),read('dist-commercial/sw.js'),read('dist-commercial/manifest.webmanifest'),read('dist-release/index.html')]);
 assert.match(html,/const COMMERCIAL_PREVIEW=true/);assert.match(html,/const LIVE=false/);assert.match(html,/muscu_mathieu_v4_commercial_preview/);assert.match(html,/V4 · Aperçu des offres/);assert.match(sw,/const CACHE='musculation-v4-commercial-/);assert.match(sw,/startsWith\('musculation-v4-commercial-'\)/);assert.equal(JSON.parse(manifest).id,'./?v4-commercial-preview');
 assert.match(release,/const COMMERCIAL_PREVIEW=false/);assert.match(release,/const LIVE=true/);assert.doesNotMatch(release,/muscu_mathieu_v4_commercial_preview/);
 assert.throws(()=>execFileSync(process.execPath,['tools/build.mjs','--commercial-preview','--release'],{cwd:root,stdio:'ignore'}));
});
