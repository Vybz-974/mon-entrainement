import {readFile,writeFile,mkdir,copyFile,readdir,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {BRAND} from '../src/config.mjs';
import {EXERCISE_MEDIA} from '../src/media.mjs';
import path from 'node:path';
const live=process.argv.includes('--release'),standalone=process.argv.includes('--standalone'),testSite=process.argv.includes('--test-site');
if(testSite&&(live||standalone))throw Error('Le site de test doit être construit séparément.');
const output=path.resolve(process.argv.find((v,i)=>i>1&&!v.startsWith('--'))||(testSite?'dist-test':live?'dist-release':'dist-preview'));
await mkdir(output,{recursive:true});
const names=['legacy','config','catalog','special-workouts','media','anatomy','objectives','techniques','engine','coaching','visuals','premium','science','programmer','education','coaching-ui','rir','reset','patch-ui','pain-ui','premium-ui','cycles-ui','app'];
let bundle='const __modules={};\n';
for(const name of names){
 let source=await readFile(new URL(`../src/${name}.mjs`,import.meta.url),'utf8');
 if(testSite&&name==='engine')source=source.replace("PREVIEW_KEY='muscu_mathieu_v32_preview'","PREVIEW_KEY='muscu_mathieu_v32_test'");
 if(name==='media'&&standalone){const inline={},thumbs={};for(const [id,v]of Object.entries(EXERCISE_MEDIA)){inline[id]='data:image/webp;base64,'+(await readFile(new URL('../'+v.file,import.meta.url))).toString('base64');thumbs[id]='data:image/webp;base64,'+(await readFile(new URL('../'+v.thumbnail,import.meta.url))).toString('base64');}source='const __STANDALONE_MEDIA='+JSON.stringify(inline)+';\nconst __STANDALONE_THUMBS='+JSON.stringify(thumbs)+';\n'+source.replace(/file:`assets\/\$\{updated.has\(ex.id\)\?'v32':'v31'\}\/exercises\/\$\{ex.id\}\.webp`/,'file:__STANDALONE_MEDIA[ex.id]').replace(/thumbnail:`assets\/\$\{updated.has\(ex.id\)\?'v32':'v31'\}\/thumbs\/\$\{ex.id\}\.webp`/,'thumbnail:__STANDALONE_THUMBS[ex.id]');}
 if(!['legacy','config'].includes(name))source=source.replaceAll('SmartWorkout',BRAND.smart);
 const bindings=[...source.matchAll(/^export\s+(?:const|let|function|class)\s+([\w$]+)/gm)].map(m=>m[1]);
 source=source.replace(/^export\s*\{([^}]+)\};?/gm,(_,list)=>{bindings.push(...list.split(',').map(s=>s.trim()));return '';});
 source=source.replace(/^export /gm,'');
 source=source.replace(/^import \* as (\w+) from '\.\/([^']+)\.mjs';/gm,(_,binding,module)=>`const ${binding}=__modules[${JSON.stringify(module)}];`);
 source=source.replace(/^import \{([^}]+)\} from '\.\/([^']+)\.mjs';/gm,(_,binding,module)=>`const {${binding.replace(/\s+as\s+/g,':')}}=__modules[${JSON.stringify(module)}];`);
 if(name==='app'){source=source.replace('const LIVE=false;',`const LIVE=${live};`);if(standalone)source=source.split('\n').filter(line=>!line.startsWith("if('serviceWorker' in navigator")).join('\n');}
 bundle+=`__modules[${JSON.stringify(name)}]=(()=>{\n${source}\nreturn {${bindings.join(',')}};\n})();\n`;
}
const [html,baseCss,manifest,refinement]=await Promise.all([readFile(new URL('../src/shell.html',import.meta.url),'utf8'),readFile(new URL('../src/premium.css',import.meta.url),'utf8'),readFile(new URL('../manifest.webmanifest',import.meta.url),'utf8'),readFile(new URL('../src/refinement.css',import.meta.url),'utf8')]);
const css=baseCss+'\n'+refinement+'\n'+await readFile(new URL('../src/cycles.css',import.meta.url),'utf8')+'\n'+await readFile(new URL('../src/coaching.css',import.meta.url),'utf8')+'\n'+await readFile(new URL('../src/rir.css',import.meta.url),'utf8')+'\n'+await readFile(new URL('../src/patch.css',import.meta.url),'utf8');
let result=html.replace('<link rel="stylesheet" href="styles.css">',`<style>${css}</style>`).replace('<script type="module" src="app.mjs"></script>',`<script>\n${bundle.replace(/<\/script/gi,'<\\/script')}\n</script>`).replace('FORCE & MASSE · V2',live?'FORCE & MASSE · MULTIMODE':'MULTIMODE · EN TEST').replace('Mon entraînement</title>',`Mon entraînement${live?'':' · V3.2 en test'}</title>`);
if(live)result=result.replace('Version de développement · V3.2',`Version ${BRAND.version}`);
if(testSite)result=result.replaceAll('Version de développement · V3.2','V3.2 · Test iPhone séparé').replace('Mon entraînement · V3.2 en test</title>','Mon entraînement · Test iPhone V3.2</title>').replace('content="Musculation"','content="Muscu Test V3.2"');
result=result.replace('</body>','<dialog id="sheet"><div class="sheet-toolbar"><button data-action="close-sheet" aria-label="Fermer la fiche" class="secondary">Fermer</button></div><div id="sheet-error" class="error-banner" role="alert" hidden></div><div id="sheet-content"></div></dialog></body>');
if(standalone)result=result.replace(/\s*<link rel="(?:manifest|apple-touch-icon)"[^>]+>/g,'').replace('href="./"','href="#"');
async function assetFiles(directory,prefix=''){const entries=await readdir(directory,{withFileTypes:true});const result=[];for(const entry of entries){const relative=prefix+entry.name;if(entry.isDirectory())result.push(...await assetFiles(new URL(entry.name+'/',directory),relative+'/'));else if(/\.(webp|svg)$/.test(entry.name)&&(relative.startsWith('v31/')||relative.startsWith('v32/')||relative==='home-kit.webp'))result.push(relative);}return result.sort();}
const assets=await assetFiles(new URL('../assets/',import.meta.url));
if(standalone){for(const name of assets.filter(n=>n.endsWith('.webp'))){const bytes=await readFile(new URL('../assets/'+name,import.meta.url));result=result.replaceAll('assets/'+name,'data:image/webp;base64,'+bytes.toString('base64'));}}
await writeFile(path.join(output,standalone?'Apercu-multimode.html':'index.html'),result);
if(!standalone){const installManifest=testSite?JSON.stringify({...JSON.parse(manifest),id:'./?v32-test',name:'Mon entraînement — Test V3.2',short_name:'Muscu Test'},null,2):manifest;await writeFile(path.join(output,'manifest.webmanifest'),installManifest);for(const name of assets){await mkdir(path.dirname(path.join(output,'assets',name)),{recursive:true});await copyFile(new URL('../assets/'+name,import.meta.url),path.join(output,'assets',name));}for(const stale of await readdir(path.join(output,'assets/v31')))if(/^provenance.*\.json$/.test(stale))await unlink(path.join(output,'assets/v31',stale));const hash=createHash('sha256').update(result).update(installManifest);for(const name of assets)hash.update(await readFile(new URL('../assets/'+name,import.meta.url)));let sw=await readFile(new URL('./sw.js',import.meta.url),'utf8');if(testSite)sw=sw.replace("startsWith('musculation-v32-')","startsWith('musculation-v32-test-')");hash.update(sw);sw=sw.replace(/const CACHE=.*?;/,`const CACHE='musculation-v32-${testSite?'test-':''}${hash.digest('hex').slice(0,12)}';`).replace(/const ASSETS=.*?;/,`const ASSETS=${JSON.stringify(['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png',...assets.map(n=>'./assets/'+n)])};`);await writeFile(path.join(output,'sw.js'),sw);for(const name of ['icon-192.png','icon-512.png'])await copyFile(new URL(`../${name}`,import.meta.url),path.join(output,name));}
console.log(`${live?'Publication préparée (non envoyée)':'Aperçu isolé'} : ${output}`);
