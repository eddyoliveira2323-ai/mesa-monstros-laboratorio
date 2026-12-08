import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const base='/mesa-monstros-laboratorio';
const root=process.cwd(),out=resolve(root,'artifacts/vis-10-7');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const urlPath=new URL(req.url,'http://localhost').pathname;if(!urlPath.startsWith(base+'/'))throw Error();const p=resolve(root,'.'+urlPath.slice(base.length));if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;
try{b=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
const page=await b.newPage({viewport:{width,height}}),errors=[],failed=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+r.url());});
await page.goto('http://127.0.0.1:'+server.address().port+base+'/mapa/vis-10-7.html');const map=page.locator('#map');
await page.waitForFunction(()=>['ready','error'].includes(document.querySelector('#map').dataset.startup),null,{timeout:30000});
assert.equal(await map.getAttribute('data-startup'),'ready',errors.join('\n'));
assert.equal(await map.getAttribute('data-training-cells'),'100');
assert.equal(await map.getAttribute('data-building-count'),'13');
const data=()=>page.evaluate(()=>({...document.querySelector('#map').dataset}));
assert.ok(await map.evaluate(c=>c.width>0&&c.height>0));
await page.locator('#labToggle').click();await page.locator('#warehouseVisit').click();
const at=async(x,y)=>page.waitForFunction(([x,y])=>{const d=document.querySelector('#map').dataset;return Math.abs(Number(d.x)-x)<.08&&Math.abs(Number(d.y)-y)<.08;},[x,y],{timeout:90000});
await at(115.5,59.5);assert.equal(await map.getAttribute('data-warehouse-drawn'),'true');
await page.screenshot({path:out+'/warehouse-'+width+'x'+height+'.png'});
if(width===1366||width===390||width===740){
 const go=async(id)=>{await page.locator('#labToggle').click();await page.locator('#destination').selectOption(id);await page.locator('#go').click();};
 await go('helena');await at(119.5,95.5);
 await go('training');await at(107.5,94.5);
 await go('warehouse');await at(115.5,59.5);
}

await page.locator('#labToggle').click();await page.locator('#forgeLit').uncheck();await page.locator('#ambientEnabled').check();await page.locator('#lightWeather').selectOption('sun');await page.locator('[data-light-hour="780"]').click();await page.locator('#guardVisit').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.guardArt==='e'&&d.guardDrawn==='true'&&d.trainingArt==='refined'&&d.trainingStations==='3'&&d.urbanView==='architecture';});
for(const season of ['spring','summer','autumn','winter']){
 await page.locator('#labToggle').click();await page.locator('#treeSeason').selectOption(season);await page.locator('#guardVisit').click();
 await page.waitForFunction(s=>{const d=document.querySelector('#map').dataset;return d.treeSeason===s&&d.guardDrawn==='true'&&d.trainingStations==='3';},season);
 await page.screenshot({path:out+'/guard-'+season+'-'+width+'x'+height+'.png'});
}
await page.locator('#labToggle').click();await page.locator('#treeSeason').selectOption('spring');await page.locator('#trainingVisit').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.x==='107.500'&&d.y==='92.500';});
await page.locator('#labToggle').click();await page.locator('#destination').selectOption('helena');await page.locator('#go').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return Math.abs(Number(d.x)-119.5)<.08&&Math.abs(Number(d.y)-95.5)<.08;},null,{timeout:45000});
await page.screenshot({path:out+'/arrived-guard-'+width+'x'+height+'.png'});
await page.locator('#labToggle').click();await page.locator('#destination').selectOption('training');await page.locator('#go').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return Math.abs(Number(d.x)-107.5)<.08&&Math.abs(Number(d.y)-94.5)<.08;},null,{timeout:45000});
await page.locator('#labToggle').click();await page.locator('[data-light-hour="1260"]').click();await page.locator('#guardVisit').click();
await page.waitForFunction(()=>{const d=document.querySelector('#map').dataset;return d.guardDrawn==='true'&&d.ambientApplied==='true';});await page.screenshot({path:out+'/guard-night-'+width+'x'+height+'.png'});
const d=await data();assert.equal(d.trainingCells,'100');assert.equal(d.trainingStations,'3');assert.equal(d.buildingCount,'13');assert.equal(d.guardArt,'e');assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);await page.close();console.log('VIS-10.7 seasons, round-trip navigation and night',width,height);
}}finally{await b?.close();server.close();}
