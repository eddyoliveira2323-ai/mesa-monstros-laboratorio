import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=resolve(new URL('..',import.meta.url).pathname);
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const file=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!file.startsWith(root+sep))throw Error('path');res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const base='http://127.0.0.1:'+server.address().port+'/personagens/';
 let checks=0;const results=[];
 for(const [width,height] of [[320,640],[390,780],[740,360],[1366,768]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto(base+'v1.0.html');await page.locator('#readout').waitFor();await page.waitForFunction(()=>document.querySelector('#bodyComparison').children.length===6);
  assert.ok(await page.locator('#reduced').isChecked());checks++;
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'horizontal overflow '+width);checks++;
  assert.equal(await page.locator('#frames button').count(),4);checks++;
  assert.ok(await page.locator('#zoom').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===3&&x>0)));checks++;
  await page.locator('#reduced').uncheck();await page.locator('#race').selectOption('elf');await page.locator('#body').selectOption('female');await page.locator('#hair').selectOption('braid');
  await page.locator('[data-dir="up"]').click();
  for(const [act,count] of [['hoe',4],['axe',4],['pickaxe',4],['sickle',4],['watering-can',4],['fishing-rod',6]]){
   await page.locator('[data-action="'+act+'"]').click();assert.equal(await page.locator('#frames button').count(),count);checks++;
   await page.locator('#frames button').nth(2).click();assert.equal(await page.locator('#frames button').nth(2).getAttribute('aria-pressed'),'true');checks++;
   assert.ok(await page.locator('#travel').isDisabled());checks++;
  }
  await page.locator('#toolCompare').selectOption('v093');assert.ok((await page.locator('#comparison').innerText()).includes('v0.9.3'));checks++;
  await page.locator('#grid').check();assert.ok(await page.locator('#grid').isChecked());checks++;
  await page.locator('#reset').click();assert.equal(await page.locator('#race').inputValue(),'dwarf');assert.equal(await page.locator('#hair').inputValue(),'short');checks++;
  assert.deepEqual(errors,[]);checks++;
  // Real Canvas pixel comparison; no network dependencies within the lab.
  const measure=await page.evaluate(async()=>{
   const {drawSprite}=await import('./v1.0/renderer.mjs');const {DEFAULT_STATE}=await import('./v1.0/palette.mjs');const {TOOL_SPECS}=await import('./v1.0/tools.mjs');
   const legacy=await fetch('./v0.9.4.html').then(r=>r.text());const old=legacy.split('<script>')[1].split('</script>')[0];
   const oldDraw=new Function('matchMedia',old.slice(old.indexOf("'use strict';"),old.indexOf('const sprite=document.createElement'))+';return drawSprite;')(()=>({matches:false}));
   const canvas=()=>{let c=document.createElement('canvas');c.width=32;c.height=40;return c.getContext('2d',{willReadFrequently:true})};
   const a=canvas(),b=canvas();let n=0;const t0=performance.now();
   for(const race of ['human','elf','dwarf'])for(const body of ['male','female'])for(const dir of ['down','up','left','right'])for(const action of ['idle','walk','run',...Object.keys(TOOL_SPECS)])for(let f=0;f<(TOOL_SPECS[action]?.times.length??(action==='run'?6:4));f++){
    const opts={...DEFAULT_STATE,race,body};oldDraw(a,dir,action,f,opts);drawSprite(b,dir,action,f,opts);
    const x=a.getImageData(0,0,32,40).data,y=b.getImageData(0,0,32,40).data;if(!x.every((v,i)=>v===y[i]))throw Error('Canvas regression '+[race,body,dir,action,f]);n++;
   }
   const compareMs=performance.now()-t0;const t1=performance.now();for(let i=0;i<1000;i++)drawSprite(b,'right','hoe',i%4,DEFAULT_STATE);const drawMs=performance.now()-t1;
   return {frames:n,compareMs,draw1000Ms:drawMs};
  });
  assert.equal(measure.frames,960);checks++;
  results.push({width,height,...measure});await page.close();
 }
 console.log(JSON.stringify({checks,results,browser:browser.version()},null,2));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
