import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=resolve(root,'artifacts/vis-10-6');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
try{b=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
const page=await b.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/vis-10-6.html');const map=page.locator('#map');
await page.waitForFunction(()=>['ready','error'].includes(document.querySelector('#map').dataset.startup),null,{timeout:30000});
assert.equal(await map.getAttribute('data-startup'),'ready',errors.join('\n'));
assert.equal(await map.getAttribute('data-training-cells'),'100');
assert.equal(await map.getAttribute('data-building-count'),'13');
await page.locator('#labToggle').click();await page.locator('#trainingArt').selectOption('refined');await page.locator('#ambientEnabled').uncheck();await page.locator('#forgeLit').uncheck();await page.locator('#trainingVisit').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.trainingArt==='refined'&&d.trainingStations==='3'&&d.guardArt==='e'&&d.urbanView==='architecture';});
const sample=()=>page.evaluate(()=>{const c=document.querySelector('#map'),d=c.dataset,g=c.getContext('2d'),z=Number(d.zoom),left=Math.max(0,Math.floor(Number(d.cameraX)+816*z)),top=Math.max(0,Math.floor(Number(d.cameraY)+676*z)),right=Math.min(c.width,Math.ceil(Number(d.cameraX)+896*z)),bottom=Math.min(c.height,Math.ceil(Number(d.cameraY)+760*z));if(right-left<8||bottom-top<8)return null;return Array.from(g.getImageData(left,top,right-left,bottom-top).data);});
const next=await sample();assert.ok(next,'yard visible');await page.screenshot({path:out+'/yard-refined-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#trainingArt').selectOption('prior');await page.locator('#trainingVisit').click();
await page.waitForFunction(()=>document.querySelector('#map').dataset.trainingArt==='prior');
const old=await sample();assert.ok(old&&old.length===next.length);let changed=0;for(let j=0;j<old.length;j+=4)if(Math.abs(old[j]-next[j])+Math.abs(old[j+1]-next[j+1])+Math.abs(old[j+2]-next[j+2])>20)changed++;assert.ok(changed>=40,'actual yard pixels changed '+changed);await page.screenshot({path:out+'/yard-prior-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#trainingArt').selectOption('refined');await page.locator('#ambientEnabled').check();await page.locator('[data-light-hour="1260"]').click();await page.locator('#trainingVisit').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.trainingArt==='refined'&&d.ambientApplied==='true';});await page.screenshot({path:out+'/yard-night-'+width+'x'+height+'.png'});
assert.equal(await map.getAttribute('data-training-cells'),'100');assert.equal(await map.getAttribute('data-building-count'),'13');assert.deepEqual(errors,[]);await page.close();console.log('Training yard refined/prior/night',width,height,changed);
}}finally{await b?.close();server.close();}
