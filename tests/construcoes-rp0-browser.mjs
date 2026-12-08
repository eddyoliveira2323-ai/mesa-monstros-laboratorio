import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import {regionAt} from '../mapa/map-01-5-1/regions.mjs';
import {BUILDINGS} from '../mapa/vis-09-2e-1/urban.mjs';
const root=process.cwd(),out=resolve(root,'artifacts/construcoes-rp0');
const base='/mesa-monstros-laboratorio',types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const sites=['elysia','lidia','home-a','home-b','torenhome','farm','bento','marta','kael','mine','marina'].map(id=>BUILDINGS.find(lot=>lot.id===id));
await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(!pathname.startsWith(base+'/'))throw Error();
 const p=resolve(root,'.'+pathname.slice(base.length));
 if(!p.startsWith(root+sep))throw Error();
 const bytes=await readFile(p);
 res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(bytes);
}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true});
 console.log(process.version,browser.version());
 await Promise.all([[1366,768,'spring'],[740,360,'winter'],[390,780,'spring']].map(async([width,height,season])=>{
  const page=await browser.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto('http://127.0.0.1:'+server.address().port+base+'/mapa/vis-10-7.html');
  await page.waitForFunction(()=>document.getElementById('map')?.dataset.startup==='ready',null,{timeout:45000});
  for(const lot of sites){
   await page.locator('#labToggle').click();
   await page.locator('#rp0Building').selectOption(lot.id);
   await page.locator('#treeSeason').selectOption(season);
   await page.locator('#rp0BuildingVisit').click();
   const get=()=>page.locator('#map').evaluate(c=>({...c.dataset}));
   const state=await get();
   const region=regionAt(lot.ex,lot.ey);
   assert.equal(state.region,region);assert.equal(state.treeSeason,season);
   assert.equal(Number(state.x),lot.ex+.5);assert.equal(Number(state.y),lot.ey+.5);
   assert.equal(Number(state.buildingCount),BUILDINGS.filter(l=>regionAt(l.x,l.y)===region).length);
   assert.ok(JSON.parse(state.rp0Buildings).includes(lot.id),'Original detail not painted: '+lot.id);
   assert.equal(state.inspectionFits,'true','Lot or entrance outside frame: '+lot.id+' '+width+'x'+height);
   await page.screenshot({path:out+'/'+lot.id+'-'+width+'x'+height+'.png',timeout:45000});
   // Walk towards the door: exterior remains walkable, solid lot remains solid.
   const east=lot.ex>=lot.x+lot.w,west=lot.ex<lot.x,north=lot.ey<lot.y;
   const key=east?'ArrowLeft':west?'ArrowRight':north?'ArrowDown':'ArrowUp';
   const axis=east||west?'x':'y',origin=east||west?lot.ex+.5:lot.ey+.5;
   const toward=east||(!west&&!north)?-1:1;
   const boundary=east?lot.x+lot.w:west?lot.x:north?lot.y:lot.y+lot.h;
   await page.keyboard.down(key);
   try{
    await page.waitForFunction(({axis,origin,toward})=>(Number(document.querySelector('#map').dataset[axis])-origin)*toward>.25,{axis,origin,toward},{timeout:10000});
    await page.waitForTimeout(1400);
    const stop=Number((await get())[axis]);
    assert.ok((stop-boundary)*toward<=0,JSON.stringify({id:lot.id,stop,boundary}));
   }finally{await page.keyboard.up(key);}
   console.log(width+'x'+height,lot.id,'rendered original art and preserved solid lot/entry');
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }));
}finally{await browser?.close();server.close();}
