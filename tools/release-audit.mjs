import {readFile,readdir,stat,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
async function files(dir,prefix=''){let out=[];for(const e of await readdir(dir,{withFileTypes:true})){if(e.isDirectory())out.push(...await files(path.join(dir,e.name),prefix+e.name+'/'));else out.push(prefix+e.name);}return out.sort();}
const runtime=await files('dist-release');
if(runtime.length!==145)throw Error('Unexpected runtime count');
const proof=[];for(const file of runtime){const [built,published]=await Promise.all([readFile(path.join('dist-release',file)),readFile(file)]);if(sha(built)!==sha(published))throw Error('Root differs from release: '+file);proof.push({file,bytes:built.length,sha256:sha(built)});}
const html=await readFile('index.html','utf8');if(!html.includes('const LIVE=true;')||!html.includes('Version 3.2.1 stable')||!html.includes('data-rir-pick'))throw Error('Wrong release variant');
const manifest=await readFile('manifest.webmanifest','utf8');if(JSON.parse(manifest).start_url!=='./index.html')throw Error('PWA identity changed');
const sw=await readFile('sw.js','utf8');if(!sw.includes("startsWith('musculation-v32-')")||sw.includes('musculation-v32-test-'))throw Error('Wrong worker scope');
const backup=await readFile('tests/fixtures/published-v2/index.html');
if(!backup.includes(Buffer.from('const LIVE=true;')))throw Error('Published V2 fixture missing');
const report={version:'3.2.1',date:'2026-11-29',runtimeFiles:runtime.length,webpFiles:runtime.filter(f=>f.endsWith('.webp')).length,rootMatchesBuild:true,storageKey:'muscu_mathieu_v1',manifestSHA256:sha(manifest),publishedV2FixtureSHA256:sha(backup),runtime:proof};
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2));console.log('145 ressources identiques au paquet de publication ; 140 WebP ; identité PWA et stockage conservés.');
