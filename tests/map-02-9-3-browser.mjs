import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=resolve(root,'artifacts/map-02-9-3');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;const results=[];
try{b=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
 const page=await b.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400&&/\.(mjs|js)(\?|$)/.test(r.url()))errors.push(r.status()+' '+r.url());});
 await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/map-02-9-3.html');const map=page.locator('#map');
 await page.waitForFunction(()=>['ready','error'].includes(document.querySelector('#map').dataset.startup),null,{timeout:15000});assert.equal(await map.getAttribute('data-startup'),'ready',errors.join('\n'));await page.waitForFunction(()=>document.querySelector('#map').dataset.historicOak==='true');assert.ok(Number(await map.getAttribute('data-drawn'))>1);assert.equal(await map.getAttribute('data-region'),'village');assert.ok(Number(await map.getAttribute('data-plaza-tiles'))>100);
 const open=()=>page.locator('#labToggle').click(),close=()=>page.locator('#labClose').click();
 assert.equal(await map.getAttribute('data-volumes'),'true');assert.equal(await map.getAttribute('data-urban-view'),'base');assert.equal(await map.getAttribute('data-plan-lots'),'13');assert.ok(Number(await map.getAttribute('data-plan-square'))<550);assert.deepEqual(JSON.parse(await map.getAttribute('data-portal-ids')).sort(),['village-north','village-south','village-west']);await open();assert.equal(await page.locator('#sample option[value="village-rural"]').count(),0);assert.equal(await page.locator('#destination option[value="village-rural"]').count(),0);await close();assert.equal(await map.getAttribute('data-visible-buildings'),'0');assert.ok(Number(await map.getAttribute('data-plan-yards'))>0);await open();await page.locator('#urbanView').selectOption('floor');await close();assert.equal(await map.getAttribute('data-urban-view'),'floor');assert.equal(await map.getAttribute('data-visible-buildings'),'0');if(width===1366)await page.screenshot({path:out+'/floor-only.png'});await open();await page.locator('#urbanView').selectOption('base');await close();assert.ok(Number(await map.getAttribute('data-urban-floor'))>0);if(width===1366)await page.screenshot({path:out+'/ground-layer.png'});await open();await page.locator('#urbanView').selectOption('volumes');await close();assert.equal(await map.getAttribute('data-visible-buildings'),'13');assert.ok(Number(await map.getAttribute('data-building-count'))===13);await open();await page.locator('#buildingLabels').check();await page.locator('#townView').click();assert.equal(await map.getAttribute('data-plan-frame'),'true');if(width===1366)await page.screenshot({path:out+'/town-labelled.png'});await open();await page.locator('#buildingLabels').uncheck();await page.locator('#planFrame').uncheck();await close();assert.equal(await map.getAttribute('data-plan-frame'),'false');
 assert.equal(await map.getAttribute('data-historic-art'),'refined');
 await open();await page.locator('#historicArt').selectOption('previous');await close();assert.equal(await map.getAttribute('data-historic-art'),'previous');if(width===1366)await page.screenshot({path:out+'/oak-previous.png'});
 await open();await page.locator('#historicArt').selectOption('refined');await close();assert.equal(await map.getAttribute('data-historic-art'),'refined');if(width===1366)await page.screenshot({path:out+'/oak-refined.png'});
 for(const season of ['spring','summer','autumn','winter']){await open();await page.locator('#treeSeason').selectOption(season);await close();assert.equal(await map.getAttribute('data-tree-season'),season);if(width===1366)await page.screenshot({path:out+'/plaza-'+season+'.png'});}
 await open();await page.locator('#conceptDecor').uncheck();await close();assert.equal(await map.getAttribute('data-concept-decor'),'false');await open();await page.locator('#conceptDecor').check();await close();assert.equal(await map.getAttribute('data-concept-decor'),'true');assert.ok(Number(await map.getAttribute('data-road-trim'))>0);
 await open();await page.locator('#plazaStyle').selectOption('stone');await page.locator('#fairZone').check();await close();assert.equal(await map.getAttribute('data-plaza-style'),'stone');assert.equal(await map.getAttribute('data-fair-zone'),'true');
 await open();await page.locator('#plazaEnabled').uncheck();await close();assert.equal(await map.getAttribute('data-historic-oak'),'false');
 await open();await page.locator('#plazaEnabled').check();await page.locator('#plazaStyle').selectOption('earth');await page.locator('#treeSeason').selectOption('spring');await page.locator('#fairZone').uncheck();await page.locator('#plazaVisit').click();assert.equal(await map.getAttribute('data-historic-oak'),'true');
 // Actual per-layer pixel masks, not a bounding-box-only trigger.
 await open();await page.locator('#oak-crown').click();await page.waitForFunction(()=>document.querySelector('#map').dataset.oakOcclusion==='true'&&Object.values(JSON.parse(document.querySelector('#map').dataset.oakAlpha)).some(x=>x<.4));
 if(width===1366)await page.screenshot({path:out+'/behind-crown.png'});
 await open();await page.locator('#oak-trunk').click();await page.waitForFunction(()=>JSON.parse(document.querySelector('#map').dataset.oakAlpha).wood<.4);
 if(width===1366)await page.screenshot({path:out+'/behind-trunk.png'});
 await open();await page.locator('#oakFade').uncheck();await close();assert.equal(await map.getAttribute('data-oak-occlusion'),'false');assert.ok(Object.values(JSON.parse(await map.getAttribute('data-oak-alpha'))).every(x=>x===1));
 await open();await page.locator('#oakFade').check();await page.locator('#oak-front').click();await page.waitForFunction(()=>Object.values(JSON.parse(document.querySelector('#map').dataset.oakAlpha)).every(x=>x===1));
 await open();await page.locator('#oak-side').click();await page.waitForFunction(()=>document.querySelector('#map').dataset.oakOcclusion==='false'&&Object.values(JSON.parse(document.querySelector('#map').dataset.oakAlpha)).every(x=>x===1));
 await open();await page.locator('#plazaVisit').click();
 await open();await page.locator('#garden-lower').click();assert.equal(Number(await map.getAttribute('data-elevation')),0);
 await page.keyboard.down('ArrowUp');await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.elevation)>=4.9);await page.keyboard.up('ArrowUp');
 assert.ok(Number(await map.getAttribute('data-elevation'))>4.5);
 if(width===1366)await page.screenshot({path:out+'/garden-raised.png'});
 await open();await page.locator('#garden-upper').click();assert.equal(Number(await map.getAttribute('data-elevation')),5);
 await page.keyboard.down('ArrowUp');await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.elevation)===0);await page.keyboard.up('ArrowUp');
 await open();await page.locator('#gardenEnabled').uncheck();await close();assert.equal(await map.getAttribute('data-garden-tiles'),'0');assert.equal(Number(await map.getAttribute('data-elevation')),0);
 await open();await page.locator('#gardenEnabled').check();await page.locator('#plazaVisit').click();assert.ok(Number(await map.getAttribute('data-garden-tiles'))>0);
 await open();await page.locator('#eventVisit').click();assert.equal(Number(await map.getAttribute('data-event-cells')),91);assert.equal(Number(await map.getAttribute('data-elevation')),0);
 if(width===1366)await page.screenshot({path:out+'/event-area.png'});
 await open();await page.locator('#plazaVisit').click();
 await page.locator('#chop').click();assert.equal(await map.getAttribute('data-tree-hits'),'0');
 for(const [sample,region,ids] of [['marina','beach',['marina']],['bento','rural',['bento','marta']],['kael','forest',['kael','mine']]]){
  await open();await page.locator('#sample').selectOption(sample);assert.equal(await map.getAttribute('data-region'),region);assert.deepEqual(JSON.parse(await map.getAttribute('data-building-ids')).sort(),ids.sort());if(width===1366)await page.screenshot({path:out+'/'+region+'.png'});
 }
 await page.locator('#reset').click();assert.equal(await map.getAttribute('data-region'),'farm');assert.equal(await map.getAttribute('data-historic-oak'),'false');
 await open();await page.locator('#plazaVisit').click();assert.equal(await map.getAttribute('data-region'),'village');
 await open();await page.locator('#urbanView').selectOption('base');await close();assert.equal(await map.getAttribute('data-visible-buildings'),'0');assert.equal(await map.getAttribute('data-plan-lots'),'13');await page.waitForFunction(()=>JSON.parse(document.querySelector('#map').dataset.frameMetrics||'{}').samples>=60);const metrics=JSON.parse(await map.getAttribute('data-frame-metrics'));assert.ok(metrics.fps>0);assert.deepEqual(errors,[]);results.push({width,height,metrics});await page.screenshot({path:out+'/map-'+width+'x'+height+'.png'});await page.close();
 }await writeFile(out+'/metrics.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await b?.close();server.close();}
