import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const f=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+sep))throw Error('path');const b=await readFile(f);res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'});res.end(b)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{browser=await chromium.launch({headless:true});const results=[];let checks=0;
for(const [width,height] of [[320,640],[390,780],[740,360],[1366,768],[1920,1080]]){const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});await page.goto('http://127.0.0.1:'+server.address().port+'/personagens/combate-c2-5-1.html');await page.waitForFunction(()=>document.querySelectorAll('.unit').length===8);
assert.equal(await page.locator('[data-side="ally"]').count(),5);assert.equal(await page.locator('[data-side="enemy"]').count(),3);checks+=2;
// Check actual rendered sprite dimensions and nontransparent pixels, not just DOM presence.
const visual=await page.evaluate(()=>[...document.querySelectorAll('.unit')].map(u=>{
 const f=u.querySelector('.figure'),c=f.querySelector('canvas'),p=f.querySelector('.pedestal'),r=c.getBoundingClientRect(),fr=f.getBoundingClientRect(),pr=p?.getBoundingClientRect(),style=getComputedStyle(c);
 const alpha=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let pixels=0;for(let i=3;i<alpha.length;i+=4)if(alpha[i])pixels++;
 return {id:u.dataset.id,w:r.width,h:r.height,fw:fr.width,fh:fr.height,pixels,visible:style.visibility==='visible'&&style.display!=='none'&&Number(style.opacity)>0,base:pr?{w:pr.width,h:pr.height}:null};
}));
assert.equal(visual.length,8);
for(const v of visual){assert.ok(v.visible&&v.w>=22&&v.h>=27&&v.fw>=22&&v.fh>=27&&v.pixels>40,JSON.stringify(v));if(v.base)assert.ok(v.base.w>15&&v.base.h>4,JSON.stringify(v));checks++;}
if(width>=901&&height>=650){assert.ok(await page.evaluate(()=>{const h=document.querySelector('.hud').getBoundingClientRect();return h.top>=0&&h.bottom<=innerHeight+1&&document.documentElement.scrollHeight<=innerHeight+1;}),'HUD outside viewport '+width+'x'+height);checks++;}
assert.equal(await page.locator('#hosts .screen').count(),0);checks++;
const hostLayout=await page.evaluate(()=>{const p=document.querySelector('#playerHost').getBoundingClientRect(),g=document.querySelector('#gmHost').getBoundingClientRect(),b=document.querySelector('#board').getBoundingClientRect();return {ordered:p.right<g.left,player:p.left>=b.left,gm:g.right<=b.right,shadows:[...document.querySelectorAll('.ground-shadow')].map(e=>{const s=e.getBoundingClientRect(),c=e.parentElement.querySelector('canvas').getBoundingClientRect();return {w:s.width,h:s.height,foot:Math.abs((s.top+s.height/2)-(c.top+c.height*.9))};})}});assert.ok(hostLayout.ordered&&hostLayout.player&&hostLayout.gm&&hostLayout.shadows.length===2&&hostLayout.shadows.every(s=>s.w>0&&s.h>0&&s.foot<3));checks++;
const composition=await page.evaluate(()=>{const b=document.querySelector('#board').getBoundingClientRect(),p=document.querySelector('#playerHost').getBoundingClientRect(),g=document.querySelector('#gmHost').getBoundingClientRect(),n=document.querySelector('.narration').getBoundingClientRect();return {gap:g.left-p.right,center:(p.left+g.right)/2,boardCenter:b.left+b.width/2,width:b.width,narrationRight:n.left>=g.right-1,narrationInside:n.right<=b.right+1,feetAligned:Math.abs(p.bottom-g.bottom)<2};});assert.ok(composition.gap>=0&&composition.gap<40&&Math.abs(composition.center-composition.boardCenter)<composition.width*.14&&composition.narrationRight&&composition.narrationInside&&composition.feetAligned,JSON.stringify(composition));checks++;
const frontal=await page.evaluate(async()=>{const {drawMestra}=await import('./combate-c2-2-3/hosts.mjs');const {drawSprite}=await import('./v1.0/renderer.mjs');const {DEFAULT_STATE}=await import('./v1.0/palette.mjs');const c=document.createElement('canvas');c.width=32;c.height=40;const x=c.getContext('2d');drawSprite(x,'down','idle',0,{...DEFAULT_STATE,race:'human',body:'male',hair:'swept',hairColor:0,shirt:0,scarf:true});const player=c.toDataURL()===document.querySelector('#player').toDataURL();drawMestra(x,1);return player&&c.toDataURL()===document.querySelector('#gm').toDataURL();});assert.ok(frontal);checks++;
const oldGM=await page.locator('#gm').evaluate(c=>c.toDataURL());await page.locator('#gmGesture').click();assert.notEqual(await page.locator('#gm').evaluate(c=>c.toDataURL()),oldGM);assert.ok(await page.locator('#gmGesture').isEnabled());checks++;
assert.equal(await page.locator('#board #hosts #gm').count(),1);assert.equal(await page.locator('#board #hosts #player').count(),1);assert.equal(await page.locator('#battleField [data-side="ally"] .pedestal').count(),5);assert.equal(await page.locator('#battleField [data-side="enemy"] .pedestal').count(),0);checks+=4;
assert.ok(await page.evaluate(()=>{const b=document.querySelector('#battleField').getBoundingClientRect();return [...document.querySelectorAll('.unit')].every(u=>{const r=u.getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1})}),'unit clipped '+width);checks++;
if(width>=1000){assert.ok(await page.locator('.shell').evaluate(el=>el.getBoundingClientRect().width/innerWidth>=.94));checks++;}
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));checks++;
assert.ok(await page.evaluate(()=>{const a=[...document.querySelectorAll('[data-side="ally"]')].map(x=>x.getBoundingClientRect().left);const e=[...document.querySelectorAll('[data-side="enemy"]')].map(x=>x.getBoundingClientRect().left);return Math.max(...a)<Math.min(...e)}));checks++;
assert.ok(await page.evaluate(()=>{const g=[...document.querySelectorAll('.unit')].map(e=>e.getBoundingClientRect());return g.every((a,i)=>g.every((b,j)=>i===j||a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1))}),'overlapping unit controls '+width);checks++;
await page.locator('[data-id="a2"]').click();assert.equal(await page.locator('#activeName').innerText(),'Lia');checks++;
await page.locator('[data-id="e3"]').click();assert.ok((await page.locator('#targetName').innerText()).includes('Xamã'));checks++;
await page.locator('[data-command="skills"]').click();assert.equal(await page.locator('#options button').count(),4);checks++;
await page.locator('[data-demo="heal"]').click();await page.locator('#preview').click();assert.ok(await page.locator('#preview').isEnabled());checks++;
await page.locator('[data-command="items"]').click();assert.ok(await page.locator('#preview').isDisabled());checks++;
// Normal-motion path: support remains fixed, sprite moves, hits target, returns.
await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('[data-id="a4"]').click();await page.locator('[data-id="e1"]').click();
const actor=page.locator('[data-id="a4"]'),base=actor.locator('.pedestal'),sprite=actor.locator('canvas');const home=await sprite.boundingBox(),support=await base.boundingBox();
await page.locator('[data-command="attack"]').click();await page.locator('#preview').click();await page.waitForFunction(()=>{const a=document.querySelector('[data-id="a4"]');return parseFloat(a.style.getPropertyValue('--move-x'))>8;});
assert.ok((await sprite.boundingBox()).x>home.x+5);assert.ok(Math.abs((await base.boundingBox()).x-support.x)<1);checks+=2;
await page.waitForFunction(()=>document.querySelector('[data-id="e1"]').dataset.impact==='true',{},{timeout:6000});checks++;
await page.waitForFunction(()=>document.querySelector('[data-id="a4"]').dataset.moving==='false',{},{timeout:7000});
assert.ok(Math.abs((await sprite.boundingBox()).x-home.x)<1&&Math.abs((await sprite.boundingBox()).y-home.y)<1);assert.ok(await page.locator('#preview').isEnabled());checks+=2;
await page.locator('#preview').click();await page.waitForFunction(()=>document.querySelector('[data-id="a4"]').dataset.moving==='true');await page.locator('[data-command="guard"]').click();assert.equal(await actor.getAttribute('data-moving'),'false');assert.ok(await page.locator('#preview').isEnabled());checks+=2;
// Swap normal motion: both figures move; positions commit only at completion.
await page.locator('[data-id="a4"]').click();await page.locator('[data-command="position"]').click();assert.ok(await page.locator('#preview').isDisabled());checks++;
await page.locator('[data-swap="a2"]').click();
const a4=page.locator('[data-id="a4"]'),a2=page.locator('[data-id="a2"]'),slotA=await a4.evaluate(e=>[e.style.left,e.style.top]),slotB=await a2.evaluate(e=>[e.style.left,e.style.top]);await page.locator('#preview').click();
await page.waitForFunction(()=>{const a=document.querySelector('[data-id="a4"]'),b=document.querySelector('[data-id="a2"]');return a.dataset.moving==='true'&&b.dataset.moving==='true'&&Math.hypot(parseFloat(a.style.getPropertyValue('--move-x')),parseFloat(a.style.getPropertyValue('--move-y')))>3&&Math.hypot(parseFloat(b.style.getPropertyValue('--move-x')),parseFloat(b.style.getPropertyValue('--move-y')))>3;});checks++;
assert.deepEqual(await a4.evaluate(e=>[e.style.left,e.style.top]),slotA);assert.deepEqual(await a2.evaluate(e=>[e.style.left,e.style.top]),slotB);checks+=2;
await page.waitForFunction(()=>document.querySelector('[data-id="a4"]').dataset.moving==='false'&&document.querySelector('[data-id="a2"]').dataset.moving==='false',{},{timeout:6000});
assert.deepEqual(await a4.evaluate(e=>[e.style.left,e.style.top]),slotB);assert.deepEqual(await a2.evaluate(e=>[e.style.left,e.style.top]),slotA);assert.equal(await page.locator('#activeRole').innerText(),'Retaguarda');checks+=3;
await page.locator('#preview').click();await page.waitForFunction(()=>document.querySelector('[data-id="a4"]').dataset.moving==='true');await page.locator('[data-command="guard"]').click();assert.deepEqual(await a4.evaluate(e=>[e.style.left,e.style.top]),slotB);assert.deepEqual(await a2.evaluate(e=>[e.style.left,e.style.top]),slotA);checks+=2;
await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-command="position"]').click();await page.locator('[data-swap="a2"]').click();await page.locator('#preview').click();assert.deepEqual(await a4.evaluate(e=>[e.style.left,e.style.top]),slotA);assert.deepEqual(await a2.evaluate(e=>[e.style.left,e.style.top]),slotB);checks+=2;
// Ranged, magic and healing: stationary base, release, flight, correct target, cleanup.
await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('[data-command="attack"]').click();await page.locator('[data-id="a4"]').click();await page.locator('[data-id="e3"]').click();await page.locator('[data-command="skills"]').click();
for(const [action,target] of [['arrow','e3'],['cast','e3'],['heal','a2']]){
 await page.locator('[data-demo="'+action+'"]').click();await page.locator('[data-id="'+target+'"]').click();
 const relative=()=>a4.evaluate(u=>{const field=document.querySelector('#battleField').getBoundingClientRect();return ['canvas','.pedestal'].map(sel=>{const r=u.querySelector(sel).getBoundingClientRect();return [r.left-field.left,r.top-field.top,r.width,r.height]})});const home=await relative();
 await page.locator('#preview').click();await page.waitForFunction(()=>document.querySelector('#effects').dataset.phase==='flight',{},{timeout:5000});
 assert.ok(await page.locator('#effects').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)));checks++;
 const during=await relative();for(let i=0;i<2;i++)assert.ok(during[i].every((x,j)=>Math.abs(x-home[i][j])<1.1),JSON.stringify({home,during}));checks+=2;
 await page.waitForFunction(({target,action})=>document.querySelector('[data-id="'+target+'"]').dataset[action==='heal'?'healing':'impact']==='true',{target,action},{timeout:5000});checks++;
 await page.waitForFunction(()=>document.querySelector('#effects').dataset.phase==='done',{},{timeout:5000});assert.ok(await page.locator('#preview').isEnabled());checks++;
}
await page.locator('[data-demo="cast"]').click();await page.locator('#preview').click();await page.locator('[data-command="guard"]').click();assert.equal(await page.locator('#effects').getAttribute('data-phase'),'idle');assert.ok(await page.locator('#preview').isEnabled());checks+=2;
await page.locator('[data-command="skills"]').click();await page.locator('[data-demo="cast"]').click();await page.locator('#slowEffects').check();await page.locator('#preview').click();await page.waitForFunction(()=>document.querySelector('#effects').dataset.phase==='flight',{},{timeout:6000});await page.locator('#slowEffects').uncheck();assert.equal(await page.locator('#effects').getAttribute('data-phase'),'idle');assert.ok(await page.locator('#preview').isEnabled());checks+=2;
assert.deepEqual(errors,[]);checks++;results.push({width,height,visual});await page.close();}
console.log(JSON.stringify({checks,results,browser:browser.version()}));
}finally{await browser?.close();await new Promise(r=>server.close(r));}