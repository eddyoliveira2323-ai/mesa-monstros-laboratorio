import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const file=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!file.startsWith(root+sep))throw Error('path');const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({headless:true});let checks=0;const results=[];
 for(const [width,height] of [[320,640],[390,780],[740,360],[1366,768]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.goto('http://127.0.0.1:'+server.address().port+'/personagens/combate-c1.html');await page.waitForFunction(()=>document.querySelector('#bodyComparison').children.length===6);
 assert.equal(await page.locator('#frames button').count(),5);checks++;
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);checks++;
 assert.ok(await page.locator('#zoom').evaluate(c=>c.getContext('2d').getImageData(0,0,32,40).data.some((x,i)=>i%4===3&&x>0)));checks++;
 for(const [id,n] of [['strike',5],['cast',5],['guard',4],['hurt',4],['heal',5],['defeat',4]]){await page.locator('[data-action="'+id+'"]').click();assert.equal(await page.locator('#frames button').count(),n);checks++;}
 await page.locator('#reduced').uncheck();await page.locator('#frames button').nth(2).click();
 await page.locator('#race').selectOption('elf');await page.locator('#body').selectOption('female');assert.equal(await page.locator('#frames button').nth(2).getAttribute('aria-pressed'),'true');checks++;
 await page.locator('[data-dir="up"]').click();assert.equal(await page.locator('[data-dir="up"]').getAttribute('aria-pressed'),'true');checks++;
 await page.locator('#effects').uncheck();assert.equal(await page.locator('#effects').isChecked(),false);checks++;
 await page.locator('#loopCombat').check();await page.locator('#replay').click();
 await page.waitForFunction(()=>document.querySelector('#play').textContent==='Reproduzir',{},{timeout:6000});
 assert.equal(await page.locator('#frames button').last().getAttribute('aria-pressed'),'true');checks++;
 await page.locator('#reset').click();assert.equal(await page.locator('#race').inputValue(),'dwarf');assert.equal(await page.locator('#effects').isChecked(),true);assert.equal(await page.locator('#loopCombat').isChecked(),false);checks++;
 assert.deepEqual(errors,[]);checks++;results.push({width,height,status:'passed'});await page.close();
 }console.log(JSON.stringify({checks,results,browser:browser.version()}));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
