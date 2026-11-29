import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../dist-preview/',import.meta.url)),port=Number(process.argv[2])||4192,prefix=process.argv[3]||'/';
if(!/^\/(?:[a-z0-9_-]+\/)*$/i.test(prefix))throw Error('Invalid local preview prefix.');
http.createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!pathname.startsWith(prefix)){res.writeHead(404);res.end('Introuvable');return;}let target=path.resolve(root,'.'+pathname.slice(prefix.length-1));if(path.relative(root,target).startsWith('..')||path.relative(root,target).split(path.sep).some(s=>s.startsWith('.'))){res.writeHead(403);res.end();return;}if((await stat(target)).isDirectory())target=path.join(target,'index.html');const bytes=await readFile(target);res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'})[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);}catch{res.writeHead(404);res.end('Introuvable');}}).listen(port,'127.0.0.1',()=>console.log(`Aperçu V3.2 : http://127.0.0.1:${port}${prefix}`));
