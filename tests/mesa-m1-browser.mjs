import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=resolve(fileURLToPath(new URL('..',import.meta.url))),mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const f=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+sep))throw Error('path');res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'});res.end(await readFile(f))}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,checks=0,poses=0;
try{browser=await chromium.launch({headless:true});for(const [width,height] of [[320,640],[390,780],[740,360],[1366,768],[1920,1080]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port+'/personagens/mesa-m1.html');await page.waitForFunction(()=>document.querySelectorAll('[data-seat]').length===6);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));checks++;
 const scene=await page.locator('#scene').evaluate(c=>{const r=c.getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return {w:r.width,h:r.height,pixels:d.filter((v,i)=>i%4===3&&v>0).length}});assert.ok(scene.w>200&&scene.h>100&&scene.pixels===384*238);checks++;
 for(const id of ['gm','a1','a2','a3','a4','a5']){await page.locator('[data-seat="'+id+'"]').click();assert.equal(await page.locator('[data-seat="'+id+'"]').getAttribute('aria-pressed'),'true');checks++;}
 const data=await page.evaluate(async()=>{const {drawSeated,options,SEATS}=await import('./mesa-m1/scene.mjs');const make=()=>{const c=document.createElement('canvas');c.width=32;c.height=40;return c.getContext('2d')},s=make(),p=make();const results=[];for(const race of ['human','elf','dwarf'])for(const body of ['male','female'])for(const dir of ['down','right','left','up'])for(let frame=0;frame<4;frame++){drawSeated(p,s,dir,frame,options({race,body,hair:'long',shirt:4}));const d=p.getImageData(0,0,32,40).data;let count=0,min=40,max=-1;for(let i=3;i<d.length;i+=4)if(d[i]){count++;const y=Math.floor((i-3)/4/32);min=Math.min(min,y);max=Math.max(max,y)}results.push({race,body,dir,frame,count,min,max});}return results;});
 for(const p of data){assert.ok(p.count>100&&p.min>=0&&p.max===36,JSON.stringify(p));poses++;}
 await page.locator('#race').selectOption('dwarf');await page.locator('#body').selectOption('female');await page.locator('#dir').selectOption('down');assert.equal(await page.locator('#dir').inputValue(),'down');checks++;await page.locator('#reset').click();assert.equal(await page.locator('#race').inputValue(),'elf');checks++;
 assert.deepEqual(errors,[]);checks++;await page.close();
 }console.log(JSON.stringify({checks,poses,browser:browser.version()}));}finally{await browser?.close();await new Promise(r=>server.close(r));}
