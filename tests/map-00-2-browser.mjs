import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=resolve(fileURLToPath(new URL('..',import.meta.url))),mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const f=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+sep))throw Error('path');const data=await readFile(f);res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,checks=0;
try{browser=await chromium.launch({headless:true});for(const [width,height] of [[1366,768],[1920,1080],[390,780],[740,360],[320,640]]){const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/map-00-2.html');const c=page.locator('#map');await page.waitForFunction(()=>document.querySelector('#map').dataset.region==='village');
 assert.equal(await c.getAttribute('data-zoom'),'5');assert.equal(await c.getAttribute('data-ground-height'),'888');checks+=2;
 const sample=async(id)=>{await page.locator('#labToggle').click();await page.locator('#sample').selectOption(id);await page.waitForFunction(()=>!document.querySelector('#labPanel').open);};
 const cross=async(key,id)=>{await page.keyboard.down(key);await page.waitForFunction(id=>document.querySelector('#map').dataset.region===id,id);await page.keyboard.up(key);checks++;};
 await sample('farm-east');assert.equal(await c.getAttribute('data-ground-width'),'352');checks++;await cross('ArrowRight','village');
 await sample('village-west');await cross('ArrowLeft','farm');await sample('village-north');await cross('ArrowUp','forest');assert.equal(await c.getAttribute('data-ground-height'),'312');checks++;await sample('forest-south');await cross('ArrowDown','village');
 assert.equal(await c.getAttribute('data-transitions'),'4');assert.equal(await c.getAttribute('data-zoom'),'5');checks+=2;
 await page.locator('#overview').click();assert.equal(await c.getAttribute('data-overview'),'true');await page.locator('#follow').click();assert.equal(await c.getAttribute('data-overview'),'false');checks+=2;
 await page.locator('#zoomQuick').click();assert.equal(await c.getAttribute('data-zoom'),'6.25');checks++;
 await sample('mine');assert.equal(await c.getAttribute('data-region'),'forest');await sample('beach');assert.equal(await c.getAttribute('data-region'),'village');checks+=2;
 await page.locator('#reset').click();assert.equal(await c.getAttribute('data-region'),'farm');assert.equal(await c.getAttribute('data-x'),'39.500');checks+=2;
 assert.deepEqual(errors,[]);checks++;await page.close();}
 console.log(JSON.stringify({checks}));}finally{await browser?.close();server.close();}
