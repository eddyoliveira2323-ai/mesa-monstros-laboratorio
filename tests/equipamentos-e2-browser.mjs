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
  await page.goto('http://127.0.0.1:'+server.address().port+'/personagens/equipamentos-e2.html');await page.waitForFunction(()=>document.querySelector('#toolIcons').children.length===6);
  for(const [id,count] of [['toolIcons',6],['materialIcons',5],['elementIcons',7],['rarityIcons',3]]){assert.equal(await page.locator('#'+id+' canvas').count(),count);checks++;}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);checks++;
  assert.ok(await page.locator('#toolIcons canvas').first().evaluate(c=>c.getContext('2d').getImageData(0,0,32,32).data.some((x,i)=>i%4===3&&x>0)));checks++;
  const snapshot=async()=>page.locator('#toolIcons canvas').first().evaluate(c=>c.toDataURL());
  const a=await snapshot();await page.locator('#materialId').selectOption('mithril');assert.notEqual(await snapshot(),a);checks++;
  await page.locator('#enchantmentId').selectOption('fire');const fire=await snapshot();await page.locator('#enchantmentId').selectOption('water');assert.notEqual(await snapshot(),fire);checks++;
  await page.locator('#rarityId').selectOption('special');assert.equal(await page.locator('#toolIcons canvas').first().evaluate(c=>c.style.borderStyle),'double');checks++;
  await page.locator('[data-tool-icon="fishing-rod"]').click();assert.equal(await page.locator('[data-action="fishing-rod"]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('#frames button').count(),6);checks++;
  await page.locator('#reduced').uncheck();await page.locator('#frames button').nth(2).click();await page.locator('#toolCompare').selectOption('e1');assert.ok((await page.locator('#comparison').innerText()).includes('E1 · anterior'));checks++;
  await page.locator('#race').selectOption('elf');await page.locator('#body').selectOption('female');assert.equal(await page.locator('#frames button').nth(2).getAttribute('aria-pressed'),'true');checks++;
  await page.locator('#reset').click();assert.equal(await page.locator('#materialId').inputValue(),'rustic');assert.equal(await page.locator('#enchantmentId').inputValue(),'none');assert.equal(await page.locator('#rarityId').inputValue(),'common');checks++;
  assert.deepEqual(errors,[]);checks++;results.push({width,height,status:'passed'});await page.close();
 }
 console.log(JSON.stringify({checks,results,browser:browser.version()}));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
