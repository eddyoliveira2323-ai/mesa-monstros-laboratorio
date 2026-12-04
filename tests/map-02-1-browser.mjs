import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=resolve(root,'artifacts/map-02-1');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;const results=[];
try{b=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
 const page=await b.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/map-02-1.html');const map=page.locator('#map');
 await page.waitForFunction(()=>document.querySelector('#map').dataset.historicOak==='true');assert.equal(await map.getAttribute('data-region'),'village');assert.ok(Number(await map.getAttribute('data-plaza-tiles'))>100);
 const open=()=>page.locator('#labToggle').click(),close=()=>page.locator('#labClose').click();
 for(const season of ['spring','summer','autumn','winter']){await open();await page.locator('#treeSeason').selectOption(season);await close();assert.equal(await map.getAttribute('data-tree-season'),season);if(width===1366)await page.screenshot({path:out+'/plaza-'+season+'.png'});}
 await open();await page.locator('#plazaStyle').selectOption('stone');await page.locator('#fairZone').check();await close();assert.equal(await map.getAttribute('data-plaza-style'),'stone');assert.equal(await map.getAttribute('data-fair-zone'),'true');
 await open();await page.locator('#plazaEnabled').uncheck();await close();assert.equal(await map.getAttribute('data-historic-oak'),'false');
 await open();await page.locator('#plazaEnabled').check();await page.locator('#plazaStyle').selectOption('earth');await page.locator('#treeSeason').selectOption('spring');await page.locator('#fairZone').uncheck();await page.locator('#plazaVisit').click();assert.equal(await map.getAttribute('data-historic-oak'),'true');
 await page.locator('#chop').click();assert.equal(await map.getAttribute('data-tree-hits'),'0');
 await page.locator('#reset').click();assert.equal(await map.getAttribute('data-region'),'farm');assert.equal(await map.getAttribute('data-historic-oak'),'false');
 await open();await page.locator('#plazaVisit').click();assert.equal(await map.getAttribute('data-region'),'village');
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#map').dataset.frameMetrics||'{}').samples>=60);const metrics=JSON.parse(await map.getAttribute('data-frame-metrics'));assert.ok(metrics.fps>0);assert.deepEqual(errors,[]);results.push({width,height,metrics});await page.screenshot({path:out+'/map-'+width+'x'+height+'.png'});await page.close();
 }await writeFile(out+'/metrics.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await b?.close();server.close();}
