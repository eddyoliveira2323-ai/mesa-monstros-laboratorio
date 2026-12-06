import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=resolve(root,'artifacts/il-01');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
try{b=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
const page=await b.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/il-01.html');const map=page.locator('#map');
await page.waitForFunction(()=>['ready','error'].includes(document.querySelector('#map').dataset.startup),null,{timeout:30000});
assert.equal(await map.getAttribute('data-startup'),'ready',errors.join('\n'));
assert.equal(await map.getAttribute('data-training-cells'),'100');
assert.equal(await map.getAttribute('data-building-count'),'13');
for(const mode of ['r','q','p','o','n','m','l','k','j','i','h','plan']){
 await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption(mode);await page.locator('#smithyVisit').click();
 await page.waitForFunction(mode=>document.querySelector('#map').dataset.smithyArt===mode,mode);
 assert.equal(await map.getAttribute('data-region'),'village');assert.equal(await map.getAttribute('data-x'),'98.500');assert.equal(await map.getAttribute('data-y'),'108.500');
 await page.screenshot({path:out+'/'+mode+'-'+width+'x'+height+'.png'});
}
await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption('q');await page.locator('#forgeLit').check();await page.locator('#forgeLight').check();await page.locator('#smithyVisit').click();
await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.forgeFireFrame)>=0);const initial=await map.getAttribute('data-forge-fire-frame');await page.waitForFunction(f=>document.querySelector('#map').dataset.forgeFireFrame!==f,initial);await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return Number(d.forgeLightFrame)>=0&&d.forgeLightFrame===d.forgeFireFrame;});await page.screenshot({path:out+'/fire-on-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#forgeLight').uncheck();await page.locator('#smithyVisit').click();await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.forgeLightFrame==='-1'&&Number(d.forgeFireFrame)>=0;});await page.screenshot({path:out+'/light-off-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#forgeLight').check();await page.locator('#forgeLit').uncheck();await page.locator('#smithyVisit').click();await page.waitForFunction(()=>document.querySelector('#map').dataset.forgeFireFrame==='-1'&&document.querySelector('#map').dataset.forgeLightFrame==='-1');await page.screenshot({path:out+'/fire-off-'+width+'x'+height+'.png'});await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption('r');await page.locator('#forgeLit').check();await page.locator('#ambientEnabled').check();await page.locator('[data-light-hour="1260"]').click();await page.locator('#lightWeather').selectOption('fog');await page.locator('#smithyVisit').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.lightMinute==='1260'&&d.lightWeather==='fog'&&Number(d.ambientOpacity)>.6&&Number(d.ambientReliefFrame)>=0;});
await page.screenshot({path:out+'/night-fog-'+width+'x'+height+'.png'});
// Pixel verification of the actual compositing algorithm, independent of camera/occlusion.
const probe=await page.evaluate(async()=>{const {paintAmbient,FORGE_SOURCE}=await import('/mapa/il-01/lighting.mjs');const {ambientState}=await import('/mapa/il-01/ambient.mjs');const c=document.createElement('canvas');c.width=120;c.height=100;const g=c.getContext('2d');const v={x:60-FORGE_SOURCE.x,y:45-FORGE_SOURCE.y,z:1};const read=(x,y)=>Array.from(g.getImageData(x,y,1,1).data).slice(0,3).reduce((a,b)=>a+b,0);const sample=(m,frame)=>{g.fillStyle='#b8a88a';g.fillRect(0,0,120,100);paintAmbient(g,120,100,v,ambientState({minuteOfDay:m},{today:{condition:'sun'}}),{frame,reflections:true});return [read(60,45),read(5,5)];};return {day:sample(780,-1),night:sample(1260,-1),lit:sample(1260,2)};});
assert.ok(probe.day[0]>probe.night[0]+100);assert.ok(probe.lit[0]>probe.night[0]+100);assert.equal(probe.lit[1],probe.night[1]);
await page.locator('#labToggle').click();await page.locator('#forgeLit').uncheck();await page.locator('#smithyVisit').click();await page.waitForFunction(()=>document.querySelector('#map').dataset.ambientReliefFrame==='-1');await page.screenshot({path:out+'/night-off-'+width+'x'+height+'.png'});
assert.deepEqual(errors,[]);await page.close();console.log('Compared silhouettes',width,height);
}}finally{await b?.close();server.close();}
