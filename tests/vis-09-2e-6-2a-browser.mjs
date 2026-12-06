import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=resolve(root,'artifacts/vis-09-2e-6-2a');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
try{b=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
const page=await b.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/vis-09-2e-6-2a.html');const map=page.locator('#map');
await page.waitForFunction(()=>['ready','error'].includes(document.querySelector('#map').dataset.startup),null,{timeout:30000});
assert.equal(await map.getAttribute('data-startup'),'ready',errors.join('\n'));
assert.equal(await map.getAttribute('data-training-cells'),'100');
assert.equal(await map.getAttribute('data-building-count'),'13');
for(const mode of ['t','s','r','q','p','o','n','m','l','k','j','i','h','plan']){
 await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption(mode);await page.locator('#smithyVisit').click();
 await page.waitForFunction(mode=>document.querySelector('#map').dataset.smithyArt===mode,mode);
 assert.equal(await map.getAttribute('data-region'),'village');assert.equal(await map.getAttribute('data-x'),'98.500');assert.equal(await map.getAttribute('data-y'),'108.500');
 await page.screenshot({path:out+'/'+mode+'-'+width+'x'+height+'.png'});
}
await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption('q');await page.locator('#forgeLit').check();await page.locator('#forgeLight').check();await page.locator('#smithyVisit').click();
await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.forgeFireFrame)>=0);const initial=await map.getAttribute('data-forge-fire-frame');await page.waitForFunction(f=>document.querySelector('#map').dataset.forgeFireFrame!==f,initial);await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return Number(d.forgeLightFrame)>=0&&d.forgeLightFrame===d.forgeFireFrame;});await page.screenshot({path:out+'/fire-on-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#forgeLight').uncheck();await page.locator('#smithyVisit').click();await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.forgeLightFrame==='-1'&&Number(d.forgeFireFrame)>=0;});await page.screenshot({path:out+'/light-off-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#forgeLight').check();await page.locator('#forgeLit').uncheck();await page.locator('#smithyVisit').click();await page.waitForFunction(()=>document.querySelector('#map').dataset.forgeFireFrame==='-1'&&document.querySelector('#map').dataset.forgeLightFrame==='-1');await page.screenshot({path:out+'/fire-off-'+width+'x'+height+'.png'});await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption('r');await page.locator('#forgeLit').check();await page.locator('#ambientEnabled').check();await page.locator('[data-light-hour="1260"]').click();await page.locator('#lightWeather').selectOption('fog');await page.locator('#smithyVisit').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.lightMinute==='1260'&&d.lightWeather==='fog'&&Number(d.ambientOpacity)>.6&&Number(d.ambientReliefFrame)>=0&&d.ambientApplied==='true';});
await page.screenshot({path:out+'/night-fog-'+width+'x'+height+'.png'});
// Pixel verification of the actual compositing algorithm, independent of camera/occlusion.
const probe=await page.evaluate(async()=>{const {paintAmbient,FORGE_SOURCE}=await import('/mapa/il-01/lighting.mjs');const {ambientState}=await import('/mapa/il-01/ambient.mjs');const c=document.createElement('canvas');c.width=120;c.height=100;const g=c.getContext('2d');const v={x:60-FORGE_SOURCE.x,y:45-FORGE_SOURCE.y,z:1};const read=(x,y)=>Array.from(g.getImageData(x,y,1,1).data).slice(0,3).reduce((a,b)=>a+b,0);const sample=(m,frame)=>{g.fillStyle='#b8a88a';g.fillRect(0,0,120,100);paintAmbient(g,120,100,v,ambientState({minuteOfDay:m},{today:{condition:'sun'}}),{frame,reflections:true});return [read(60,45),read(5,5)];};return {day:sample(780,-1),night:sample(1260,-1),lit:sample(1260,2)};});
assert.ok(probe.day[0]>probe.night[0]+100);assert.ok(probe.lit[0]>probe.night[0]+100);assert.equal(probe.lit[1],probe.night[1]);
await page.locator('#labToggle').click();await page.locator('#forgeLit').uncheck();await page.locator('#smithyVisit').click();await page.waitForFunction(()=>document.querySelector('#map').dataset.ambientReliefFrame==='-1');await page.screenshot({path:out+'/night-off-'+width+'x'+height+'.png'});
// Verify pixels on the actual game canvas, not only a detached compositor.
await page.locator('#labToggle').click();await page.locator('#lightWeather').selectOption('sun');await page.locator('#smithyArt').selectOption('r');await page.locator('#ambientEnabled').check();await page.locator('#forgeLit').uncheck();await page.locator('[data-light-hour="780"]').click();await page.locator('#smithyVisit').click();
const sample=()=>page.evaluate(()=>{const c=document.querySelector('#map'),g=c.getContext('2d'),p=g.getImageData(0,0,c.width,c.height).data;let sum=0,n=0;for(let y=8;y<c.height-8;y+=8)for(let x=8;x<c.width-8;x+=8){const i=(y*c.width+x)*4;sum+=.2126*p[i]+.7152*p[i+1]+.0722*p[i+2];n++;}return sum/n;});
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.lightMinute==='780'&&d.ambientApplied==='false'&&d.urbanView==='architecture';});const day=await sample();
await page.locator('#labToggle').click();await page.locator('[data-light-hour="1260"]').click();await page.locator('#smithyVisit').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.lightMinute==='1260'&&d.ambientApplied==='true'&&d.urbanView==='architecture';});const night=await sample();
assert.ok(day-night>35,'Actual game canvas day/night luma: '+day+' / '+night);
await page.screenshot({path:out+'/actual-night-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#ambientEnabled').uncheck();await page.locator('#smithyVisit').click();
await page.waitForFunction(()=>document.querySelector('#map').dataset.ambientApplied==='false');const restored=await sample();assert.ok(Math.abs(restored-day)<12,'Restored daylight: '+restored+' / '+day);
console.log('Actual canvas luminance',width,height,day.toFixed(1),night.toFixed(1),restored.toFixed(1));
// Use a chimney inspection camera, not the close camera at the entrance (offscreen on short displays).
await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption('t');await page.locator('#forgeLit').check();await page.locator('#forgeSmoke').uncheck();await page.locator('#lightWeather').selectOption('sun');await page.locator('[data-light-hour="780"]').click();await page.locator('#chimneyVisit').click();
const crop=()=>page.evaluate(()=>{const c=document.querySelector('#map'),g=c.getContext('2d'),d=c.dataset,z=Number(d.zoom),cx=Number(d.cameraX)+836*z,cy=Number(d.cameraY)+774*z;
const x=Math.max(0,Math.floor(cx-6*z)),y=Math.max(0,Math.floor(cy-32*z)),right=Math.min(c.width,Math.ceil(cx+25*z)),bottom=Math.min(c.height,Math.floor(cy));if(right-x<8||bottom-y<8)return null;return Array.from(g.getImageData(x,y,right-x,bottom-y).data);});
await page.waitForFunction(()=>document.querySelector('#map').dataset.smokeRects==='0');const off=await crop();assert.ok(off,'chimney crop visible');
await page.locator('#labToggle').click();await page.locator('#forgeSmoke').check();await page.locator('#chimneyVisit').click();await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.smokeRects)>0);
const on=await crop();assert.ok(on&&on.length===off.length,'same chimney crop');let changed=0;for(let j=0;j<on.length;j+=4){if(Math.abs(on[j]-off[j])+Math.abs(on[j+1]-off[j+1])+Math.abs(on[j+2]-off[j+2])>65)changed++;}assert.ok(changed>=8,'smoke changed actual canvas pixels: '+changed);
await page.screenshot({path:out+'/smoke-on-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption('s');await page.locator('#chimneyVisit').click();await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.smokeRects)>0);await page.screenshot({path:out+'/smoke-original-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption('t');await page.locator('#forgeSmoke').uncheck();await page.locator('#chimneyVisit').click();await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.smokeRects==='0'&&Number(d.forgeFireFrame)>=0;});
await page.locator('#labToggle').click();await page.locator('#forgeSmoke').check();await page.locator('#forgeLit').uncheck();await page.locator('#chimneyVisit').click();await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.smokeRects==='0'&&d.forgeFireFrame==='-1';});
await page.screenshot({path:out+'/smoke-off-'+width+'x'+height+'.png'});console.log('Chimney pixels changed',width,height,changed);
assert.deepEqual(errors,[]);await page.close();console.log('Compared silhouettes',width,height);
}}finally{await b?.close();server.close();}
