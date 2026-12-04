import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=resolve(root,'artifacts/map-01-9f');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(root+sep))throw Error();const body=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'});res.end(body);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const evidence=[];
try{browser=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/map-01-9f.html');const c=page.locator('#map');
 await page.waitForFunction(()=>document.querySelector('#map').dataset.region==='farm');assert.equal(await page.locator('#treeSpecies').inputValue(),'auto');
 const regions={};for(const [sample,id] of [['farm','farm'],['forestlake','forest'],['plaza','village'],['bento','rural'],['beachshore','beach']]){
  await page.locator('#labToggle').click();await page.locator('#sample').selectOption(sample);
  // A point may be on an original obstacle: use accessible portal fallback.
  if(await page.locator('#labPanel').evaluate(p=>p.open)){const fallback={farm:'farm-east',forest:'forest-south',village:'village-west',rural:'rural-east',beach:'beach-north'}[id];await page.locator('#sample').selectOption(fallback);}
  await page.waitForFunction(id=>document.querySelector('#map').dataset.region===id,id);assert.equal(await page.locator('#labPanel').evaluate(p=>p.open),false);
  await page.waitForTimeout(350);regions[id]=JSON.parse(await c.getAttribute('data-species-counts'));const b=await c.boundingBox();assert.ok(b.width>0&&b.height>0);
 }
 await page.locator('#labToggle').click();await page.locator('#treeGallery').click();assert.equal(await page.locator('#galleryGrid canvas').count(),10);
 const gallery=[];for(const season of ['spring','summer','autumn','winter']){await page.locator('#gallerySeason').selectOption(season);await page.locator('#galleryStage').selectOption('adult');gallery.push({season,ms:Number(await page.locator('#gallery').getAttribute('data-draw-ms'))});if(width===1366)await page.locator('#gallery').screenshot({path:out+'/'+season+'.png'});}
 for(const stage of ['seed','sapling','young','stump-aged'])await page.locator('#galleryStage').selectOption(stage);
 await page.locator('#galleryClose').click();
 const harvest=[];for(const s of ['apple','orange','pear','plum','peach']){
  await page.locator('#labToggle').click();await page.locator('#treeSpecies').selectOption(s);await page.locator('#treeSeason').selectOption('summer');await page.locator('#fruitMode').selectOption('green');await page.locator('#treeTest').click();await page.waitForFunction(()=>!document.querySelector('#labPanel').open);assert.equal(await c.getAttribute('data-test-species'),s);
  await page.locator('#harvest').click();assert.equal(await c.getAttribute('data-fruit-harvested'),'false');
  await page.locator('#labToggle').click();await page.locator('#fruitMode').selectOption('ripe');await page.locator('#labClose').click();await page.locator('#harvest').click();await page.waitForFunction(()=>document.querySelector('#map').dataset.fruitHarvested==='true');await page.waitForFunction(()=>document.querySelector('#map').dataset.fruitHarvesting==='false');assert.equal(await c.getAttribute('data-fruit-count'),'0');await page.locator('#harvest').click();assert.equal(await c.getAttribute('data-fruit-count'),'0');harvest.push(s);
 }
 await page.locator('#labToggle').click();await page.locator('#treeSpecies').selectOption('auto');await page.locator('#treeSeason').selectOption('spring');await page.locator('#labClose').click();await page.waitForFunction(()=>JSON.parse(document.querySelector('#map').dataset.frameMetrics||'{}').samples>=60);
 const metrics=JSON.parse(await c.getAttribute('data-frame-metrics'));assert.ok(Number.isFinite(metrics.fps)&&metrics.fps>0);assert.deepEqual(errors,[]);evidence.push({width,height,regions,gallery,harvest,metrics});await page.screenshot({path:out+'/map-'+width+'x'+height+'.png'});await page.close();
 }console.log(JSON.stringify(evidence));await writeFile(out+'/metrics.json',JSON.stringify(evidence,null,2));
}finally{await browser?.close();server.close();}
