import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=resolve(fileURLToPath(new URL('..',import.meta.url))),mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const f=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+sep))throw Error('path');res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'});res.end(await readFile(f))}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,checks=0;
try{browser=await chromium.launch({headless:true});for(const [width,height] of [[320,640],[390,780],[740,360],[1366,768],[1920,1080]]){const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/map-00.html');await page.waitForFunction(()=>document.querySelector('#map').dataset.x==='39.500');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1));checks++;
const canvas=page.locator('#map');assert.equal(await canvas.getAttribute('data-overview'),'true');assert.ok(!(await page.locator('#labPanel').isVisible()));checks+=2;
await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.x)>40.5);await page.keyboard.up('ArrowRight');assert.equal(await canvas.getAttribute('data-overview'),'false');checks++;
const before=Number(await canvas.getAttribute('data-y'));const b=page.locator('[data-dir="down"]');const bb=await b.boundingBox();await page.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await page.mouse.down();await page.waitForFunction(y=>Number(document.querySelector('#map').dataset.y)>y+.5,before);await page.mouse.up();checks++;
await page.locator('#reset').click();await page.locator('#labToggle').click();await page.locator('#destination').selectOption('east');await page.locator('#measure').click();assert.match(await page.locator('#routeStats').innerText(),/Sem acesso/);checks++;
await page.locator('#eastBridge').check();assert.equal(await canvas.getAttribute('data-east'),'true');assert.match(await page.locator('#routeStats').innerText(),/células/);checks+=2;
await page.locator('#forestBridge').selectOption('restored');assert.equal(await canvas.getAttribute('data-forest'),'restored');checks++;
await page.locator('#eastBridge').uncheck();await page.locator('#destination').selectOption('pier');await page.locator('#measure').click();assert.match(await page.locator('#routeStats').innerText(),/células/);checks++;
await page.locator('#scale').selectOption('1.35');assert.match(await page.locator('#routeStats').innerText(),/31,3 s/);checks++;
await page.locator('#destination').selectOption('farmpond');await page.locator('#go').click();await page.waitForFunction(()=>document.querySelector('#routeStats').textContent.includes('Chegou ao destino.'),{},{timeout:15000});assert.ok(Math.abs(Number(await canvas.getAttribute('data-x'))-36.5)<.1);checks++;
await page.locator('#overview').click();await page.setViewportSize({width:height,height:width});await page.waitForFunction(()=>{const c=document.querySelector('#map'),r=c.getBoundingClientRect();return Math.abs(c.width-r.width)<2&&Math.abs(c.height-r.height)<2;});assert.deepEqual(errors,[]);checks++;await page.close();}
console.log(JSON.stringify({checks}));}finally{await browser?.close();server.close();}