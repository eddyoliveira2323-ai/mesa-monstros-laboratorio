import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=resolve(process.argv[2]??'.');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{
 const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!p.startsWith(root+sep))throw Error('Path outside preview root');
 const bytes=await readFile(p);res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(bytes);
}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true});console.log('Chromium',browser.version());
 await Promise.all([[1366,768],[740,360],[390,780],[320,640]].map(async([width,height])=>{
 const page=await browser.newPage({viewport:{width,height}}),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url());});
 const map=page.locator('#map'),open=()=>page.locator('#labToggle').click();
 const shown=async()=>((await map.getAttribute('data-residents'))||'').split(',').filter(Boolean);
 await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/vis-10-7.html');
 await page.locator('#map[data-startup=ready]').waitFor({timeout:15000});
 assert.deepEqual(await shown(),[]);
 const expected={'dona-cora':['65.500','74.500'],'helena':['119.500','95.500'],'toren':['98.500','108.500'],'lidia':['61.500','95.500'],'elysia':['74.500','106.500']};
 for(const [id,[x,y]] of Object.entries(expected)){
  await open();await page.locator('#rp0ResidentChoice').selectOption(id);await page.locator('#rp0ResidentVisit').click();
  assert.equal(await map.getAttribute('data-region'),'village');
  assert.equal(await map.getAttribute('data-x'),x);assert.equal(await map.getAttribute('data-y'),y);
  assert.ok((await shown()).includes(id),id+' not visible at '+width+'×'+height);
  if(process.env.NPC_SCREENSHOT&&width===740&&id==='dona-cora')await page.screenshot({path:process.env.NPC_SCREENSHOT});
  await open();await page.locator('#rp0Residents').uncheck();await page.locator('#labClose').click();
  assert.deepEqual(await shown(),[]);
  assert.equal(await map.getAttribute('data-x'),x);assert.equal(await map.getAttribute('data-y'),y);
  if(id==='helena'){
   await open();await page.locator('#rp0Residents').check();await page.locator('#labClose').click();assert.ok((await shown()).includes(id));
   await page.locator('#overview').click();assert.deepEqual(await shown(),[]);
   await page.locator('#follow').click();assert.ok((await shown()).includes(id));
  }
 }
 await open();await page.locator('#rp0Residents').check();await page.locator('#treeTest').click();
 assert.equal(await map.getAttribute('data-region'),'forest');assert.deepEqual(await shown(),[]);
 assert.deepEqual(errors,[]);await page.close();
 console.log(width+'×'+height+': 5 visits; toggle, overview, and region isolation OK.');
 }));
}finally{await browser?.close();server.close();}
