import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=resolve(root,'artifacts/vis-09-2e-6-1');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
try{b=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
const page=await b.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/vis-09-2e-6-1.html');const map=page.locator('#map');
await page.waitForFunction(()=>['ready','error'].includes(document.querySelector('#map').dataset.startup),null,{timeout:30000});
assert.equal(await map.getAttribute('data-startup'),'ready',errors.join('\n'));
assert.equal(await map.getAttribute('data-training-cells'),'100');
assert.equal(await map.getAttribute('data-building-count'),'13');
for(const mode of ['q','p','o','n','m','l','k','j','i','h','plan']){
 await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption(mode);await page.locator('#smithyVisit').click();
 await page.waitForFunction(mode=>document.querySelector('#map').dataset.smithyArt===mode,mode);
 assert.equal(await map.getAttribute('data-region'),'village');assert.equal(await map.getAttribute('data-x'),'98.500');assert.equal(await map.getAttribute('data-y'),'108.500');
 await page.screenshot({path:out+'/'+mode+'-'+width+'x'+height+'.png'});
}
await page.locator('#labToggle').click();await page.locator('#smithyArt').selectOption('q');await page.locator('#forgeLit').check();await page.locator('#forgeLight').check();await page.locator('#smithyVisit').click();
await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.forgeFireFrame)>=0);const initial=await map.getAttribute('data-forge-fire-frame');await page.waitForFunction(f=>document.querySelector('#map').dataset.forgeFireFrame!==f,initial);await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return Number(d.forgeLightFrame)>=0&&d.forgeLightFrame===d.forgeFireFrame;});await page.screenshot({path:out+'/fire-on-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#forgeLight').uncheck();await page.locator('#smithyVisit').click();await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.forgeLightFrame==='-1'&&Number(d.forgeFireFrame)>=0;});await page.screenshot({path:out+'/light-off-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#forgeLight').check();await page.locator('#forgeLit').uncheck();await page.locator('#smithyVisit').click();await page.waitForFunction(()=>document.querySelector('#map').dataset.forgeFireFrame==='-1'&&document.querySelector('#map').dataset.forgeLightFrame==='-1');await page.screenshot({path:out+'/fire-off-'+width+'x'+height+'.png'});assert.deepEqual(errors,[]);await page.close();console.log('Compared silhouettes',width,height);
}}finally{await b?.close();server.close();}
