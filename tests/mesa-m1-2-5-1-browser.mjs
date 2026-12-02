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
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port+'/personagens/mesa-m1-2-5-1.html');await page.waitForFunction(()=>document.querySelectorAll('[data-seat]').length===2);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),JSON.stringify(await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(e=>e.className||e.id||e.tagName)}))));checks++;
 const scene=await page.locator('#scene').evaluate(c=>{const r=c.getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return {w:r.width,h:r.height,area:c.width*c.height,pixels:d.filter((v,i)=>i%4===3&&v>0).length}});assert.ok(scene.w>200&&scene.h>100&&scene.pixels===scene.area);checks++;

 // New shell: closed by default, no document overflow, exact scene geometry unchanged by drawer.
 assert.ok(!(await page.locator('#labPanel').isVisible()));assert.equal(await page.locator('#labToggle').getAttribute('aria-expanded'),'false');checks+=2;
 assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'vertical overflow');checks++;
 const geometry=()=>page.locator('#scene').evaluate(c=>{const r=c.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
 const original=await geometry();assert.ok(await page.locator('#scene').evaluate(c=>{const r=c.getBoundingClientRect();return Math.abs(r.width/c.width-r.height/c.height)/Math.max(r.width/c.width,r.height/c.height)<.008;}));checks++;
 assert.ok(await page.evaluate(()=>{const c=document.querySelector('#scene').getBoundingClientRect(),a=document.querySelector('.arena').getBoundingClientRect();return Math.abs(c.left-a.left)<1&&Math.abs(c.right-a.right)<1&&Math.abs(c.top-a.top)<1&&Math.abs(c.bottom-a.bottom)<1;}),'scene clipped');checks++;
 await page.locator('#labToggle').click();assert.ok(await page.locator('#labPanel').isVisible());assert.equal(await page.locator('#labToggle').getAttribute('aria-expanded'),'true');assert.deepEqual(await geometry(),original);checks+=3;
 assert.ok(await page.locator('#labPanel').evaluate(d=>{const r=d.getBoundingClientRect();return Math.abs(r.right-innerWidth)<1&&r.left>=0&&r.width<=390&&r.height<=innerHeight+1;}));checks++;
 await page.locator('#labPanel summary').first().click();assert.ok(!(await page.locator('#region').isVisible()));await page.locator('#labPanel summary').first().click();assert.ok(await page.locator('#region').isVisible());checks+=2;
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('#labPanel').open&&document.querySelector('#labToggle').getAttribute('aria-expanded')==='false');assert.ok(!(await page.locator('#labPanel').isVisible()));assert.equal(await page.locator('#labToggle').getAttribute('aria-expanded'),'false');assert.ok(await page.locator('#labToggle').evaluate(e=>e===document.activeElement));checks+=3;
 await page.locator('#labToggle').click();
 for(const id of ['gm','player']){await page.locator('[data-seat="'+id+'"]').click();assert.equal(await page.locator('[data-seat="'+id+'"]').getAttribute('aria-pressed'),'true');checks++;}
 const data=await page.evaluate(async()=>{const {drawSeated,options,SEATS}=await import('./mesa-m1/scene.mjs');const make=()=>{const c=document.createElement('canvas');c.width=32;c.height=40;return c.getContext('2d')},s=make(),p=make();const results=[];for(const race of ['human','elf','dwarf'])for(const body of ['male','female'])for(const dir of ['down','right','left','up'])for(let frame=0;frame<4;frame++){drawSeated(p,s,dir,frame,options({race,body,hair:'long',shirt:4}));const d=p.getImageData(0,0,32,40).data;let count=0,min=40,max=-1;for(let i=3;i<d.length;i+=4)if(d[i]){count++;const y=Math.floor((i-3)/4/32);min=Math.min(min,y);max=Math.max(max,y)}results.push({race,body,dir,frame,count,min,max});}return results;});
 for(const p of data){assert.ok(p.count>100&&p.min>=0&&p.max===36,JSON.stringify(p));poses++;}
 await page.locator('#race').selectOption('dwarf');await page.locator('#body').selectOption('female');await page.locator('#dir').selectOption('down');assert.equal(await page.locator('#dir').inputValue(),'down');checks++;await page.locator('#reset').click();assert.equal(await page.locator('#race').inputValue(),'human');checks++;
 
// Same foreground, different region and campaign state.
const proof=await page.evaluate(async()=>{const {drawWorld,REGIONS,HOURS,SEASONS,WEATHER}=await import('./mesa-m1-1/world.mjs');const {PARTICIPANTS,HIRELINGS,buildParty}=await import('./mesa-m1-2/scene.mjs');const {drawIndividual}=await import('./mesa-m1-2-4-1/scene.mjs');const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')},world=make(384,238),fg=make(384,238),scratch={source:make(32,40),seated:make(32,40)};let cases=0,stable=true,opaque=true,rosters=0;const hashes=new Set;const expected=drawIndividual(fg,scratch);const fgImage=fg.canvas.toDataURL();for(const region of Object.keys(REGIONS))for(const hour of Object.keys(HOURS))for(const season of Object.keys(SEASONS))for(const weather of Object.keys(WEATHER)){drawWorld(world,{region,hour,season,weather});opaque&&=!world.getImageData(0,0,384,238).data.some((v,i)=>i%4===3&&v!==255);hashes.add(world.canvas.toDataURL());const stats=drawIndividual(fg,scratch);stable&&=fgImage===fg.canvas.toDataURL()&&stats.seats===2&&stats.tokens===1;cases++;}
for(let mask=0;mask<16;mask++)for(const show of [false,true]){const ids=HIRELINGS.filter((_,i)=>mask&(1<<i)).map(h=>h.id);const party=buildParty(show,ids);const stats=drawIndividual(fg,scratch,{show,hirelings:ids});if(stats.seats!==2||stats.tokens!==(show?1+ids.length:0)||party.some(x=>x.id==='gm'))throw Error('roster');rosters++;}
return {cases,distinct:hashes.size,opaque,stable,rosters};});assert.ok(proof.cases===256&&proof.distinct>=80&&proof.opaque&&proof.stable&&proof.rosters===32,JSON.stringify(proof));checks++;
assert.equal(await page.locator('#scene').getAttribute('data-seats'),'2');assert.equal(await page.locator('#scene').getAttribute('data-tokens'),'1');checks+=2;
const initial=await page.locator('#scene').evaluate(c=>c.toDataURL());
for(const id of ['a1','a2','a3','a5'])await page.locator('[data-hireling="'+id+'"]').check();
assert.equal(await page.locator('#scene').getAttribute('data-tokens'),'5');assert.equal(await page.locator('[data-seat]').count(),2);assert.notEqual(await page.locator('#scene').evaluate(c=>c.toDataURL()),initial);checks+=3;
await page.locator('#showParty').uncheck();assert.equal(await page.locator('#scene').getAttribute('data-tokens'),'0');assert.equal(await page.locator('#hirelings input:disabled').count(),4);checks+=2;
await page.locator('#showParty').check();assert.equal(await page.locator('#scene').getAttribute('data-tokens'),'5');checks++;
const before=await page.locator('#scene').evaluate(c=>c.toDataURL()),poseBefore=await page.locator('#pose').evaluate(c=>c.toDataURL());await page.locator('#region').selectOption('forest');assert.notEqual(await page.locator('#scene').evaluate(c=>c.toDataURL()),before);assert.equal(await page.locator('#pose').evaluate(c=>c.toDataURL()),poseBefore);checks+=2;
await page.locator('#hour').selectOption('night');await page.locator('#season').selectOption('autumn');await page.locator('#weather').selectOption('rain');assert.ok((await page.locator('#worldName').innerText()).includes('Chuva'));checks++;
await page.locator('#region').selectOption('dungeon');for(const k of ['hour','season','weather']){assert.ok(await page.locator('#'+k).isDisabled());checks++;}
await page.locator('#region').selectOption('mountains');for(const k of ['hour','season','weather']){assert.ok(await page.locator('#'+k).isEnabled());checks++;}assert.equal(await page.locator('#weather').inputValue(),'rain');checks++;

// HUD is synchronized with test scenario; default values are fixtures only.
await page.locator('details').filter({has:page.locator('summary', {hasText:'Indicadores da campanha (teste)'})}).locator('summary').click();
await page.locator('#hudPreset').selectOption('travel');assert.equal(await page.locator('#enValue').innerText(),'54/100');assert.equal(await page.locator('#pvMeter').evaluate(e=>e.value),76);checks+=2;
await page.locator('#hudDay').fill('30');await page.locator('#hudDay').press('Tab');await page.locator('#hudYear').fill('2');await page.locator('#hudYear').press('Tab');assert.equal(await page.locator('#calendarDate').innerText(),'Ano 2 · Outono · Dia 30');checks++;
assert.ok((await page.locator('#calendarTime').innerText()).includes('22:00'));checks++;
await page.locator('#hudGold').fill('12345');await page.locator('#hudGold').press('Tab');assert.equal(await page.locator('#goldValue').innerText(),'12.345');checks++;
await page.locator('#hudObjective').selectOption('mine');assert.equal(await page.locator('#objectiveTitle').innerText(),'Explorar a mina');checks++;
await page.locator('#hudPreset').selectOption('tired');assert.equal(await page.locator('#enMeter').evaluate(e=>e.value),0);checks++;
await page.locator('#hudReset').click();assert.equal(await page.locator('#enValue').innerText(),'100/100');assert.equal(await page.locator('#goldValue').innerText(),'0');assert.equal(await page.locator('#objectiveTitle').innerText(),'Conhecer sua fazenda');checks+=3;

// Calendar prominence and layout: actual computed sizes and bounds, including worst-case labels.
const clockCheck=()=>page.evaluate(()=>{const d=document.querySelector('#calendarDate'),t=document.querySelector('#calendarTime'),p=document.querySelector('.calendar-plaque'),g=document.querySelector('.gold'),bar=document.querySelector('.topbar');const r=e=>e.getBoundingClientRect();const dr=r(d),tr=r(t),pr=r(p),gr=r(g),br=r(bar);return {date:parseFloat(getComputedStyle(d).fontSize),time:parseFloat(getComputedStyle(t).fontSize),gold:parseFloat(getComputedStyle(g).fontSize),fit:[dr,tr].every(a=>a.left>=pr.left-1&&a.right<=pr.right+1&&a.top>=pr.top-1&&a.bottom<=pr.bottom+1)&&pr.right<=gr.left+1&&gr.right<=innerWidth+1&&pr.top>=br.top&&pr.bottom<=br.bottom,overflow:document.documentElement.scrollWidth>innerWidth};});
let clock=await clockCheck();assert.ok(clock.date>=13&&clock.time>=21&&clock.time>clock.date&&clock.date>=clock.gold&&clock.fit&&!clock.overflow,JSON.stringify(clock));checks++;
await page.locator('#hudYear').fill('999');await page.locator('#hudYear').press('Tab');await page.locator('#hudDay').fill('30');await page.locator('#hudDay').press('Tab');await page.locator('#hudGold').fill('999999');await page.locator('#hudGold').press('Tab');clock=await clockCheck();assert.ok(clock.fit&&!clock.overflow,JSON.stringify(clock));checks++;await page.locator('#hudReset').click();
await page.waitForTimeout(50);const preserved=await page.locator('#scene').evaluate(c=>c.toDataURL()),beforeClose=await geometry();await page.locator('#labClose').click();await page.waitForFunction(()=>!document.querySelector('#labPanel').open&&document.querySelector('#labToggle').getAttribute('aria-expanded')==='false');assert.ok(!(await page.locator('#labPanel').isVisible()));assert.deepEqual(await geometry(),beforeClose);assert.equal(await page.locator('#scene').evaluate(c=>c.toDataURL()),preserved);checks+=3;await page.locator('#labToggle').click();assert.equal(await page.locator('#region').inputValue(),'mountains');assert.equal(await page.locator('#weather').inputValue(),'rain');assert.equal(await page.locator('#scene').getAttribute('data-tokens'),'5');checks+=3;await page.locator('#labClose').click();
await page.waitForFunction(()=>!document.querySelector('#labPanel').open);
const summary=page.locator('#objective summary');await summary.click();assert.ok(!(await page.locator('#objectiveText').isVisible()));await summary.click();assert.ok(await page.locator('#objectiveText').isVisible());checks+=2;
assert.ok(await page.evaluate(()=>{const p=document.querySelector('.player-card').getBoundingClientRect(),o=document.querySelector('.objective').getBoundingClientRect();return p.left>=0&&o.right<=innerWidth+1&&p.bottom<=innerHeight&&o.bottom<=innerHeight&&p.right<=o.left+1;}),'HUD clipped or overlapping');checks++;

// Narrative: the three motivations and both destinations, with pause/resume, back and restart.
const narrative=page.locator('#narrativePanel'),talk=page.locator('#talkToggle');
assert.ok(!(await narrative.isVisible()));assert.equal(await talk.getAttribute('aria-expanded'),'false');checks+=2;
const unchanged=await page.evaluate(()=>({scene:document.querySelector('#scene').toDataURL(),date:document.querySelector('#calendarDate').textContent,time:document.querySelector('#calendarTime').textContent,gold:document.querySelector('#goldValue').textContent,pv:document.querySelector('#pvValue').textContent,pm:document.querySelector('#pmValue').textContent,en:document.querySelector('#enValue').textContent,goal:document.querySelector('#objectiveTitle').textContent,tokens:document.querySelector('#scene').dataset.tokens}));
const baseGeometry=await geometry();
await talk.click();assert.equal(await narrative.getAttribute('data-node'),'opening');assert.equal(await page.locator('#narrativeChoices button').count(),3);assert.ok(await page.locator('#narrativeBack').isDisabled());checks+=3;
const fit=()=>page.evaluate(()=>{const p=document.querySelector('#narrativePanel'),r=p.getBoundingClientRect(),s=p.querySelector('.narrative-scroll');return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&s.clientHeight>0&&s.scrollWidth<=s.clientWidth+1;});
assert.ok(await fit(),'narration clipped');assert.deepEqual(await geometry(),baseGeometry);checks+=2;
for(const motive of ['new-life','opportunity','wager'])for(const goal of ['farm','village']){
 await page.locator('#narrativeRestart').click();await page.locator('[data-choice="'+motive+'"]').click();assert.equal(await narrative.getAttribute('data-node'),motive);checks++;
 await page.locator('[data-choice="continue"]').click();assert.equal(await narrative.getAttribute('data-node'),'arrival');checks++;
 await page.locator('[data-choice="'+goal+'"]').click();assert.equal(await narrative.getAttribute('data-node'),goal);checks++;
 await page.locator('#narrativeBack').click();assert.equal(await narrative.getAttribute('data-node'),'arrival');checks++;
 await page.locator('[data-choice="'+goal+'"]').click();await page.locator('[data-choice="continue"]').click();assert.equal(await narrative.getAttribute('data-node'),'end');assert.ok(await fit());checks+=2;
 await page.locator('#narrativeFinish').click();await page.waitForFunction(()=>!document.querySelector('#narrativePanel').open&&document.querySelector('#talkToggle').getAttribute('aria-expanded')==='false');assert.ok(await talk.evaluate(e=>e===document.activeElement));checks++;
 await talk.click();assert.equal(await narrative.getAttribute('data-node'),'end');checks++;
}
await page.locator('#narrativeRestart').click();await page.locator('[data-choice="wager"]').click();await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('#narrativePanel').open&&document.querySelector('#talkToggle').getAttribute('aria-expanded')==='false');await talk.click();assert.equal(await narrative.getAttribute('data-node'),'wager');checks++;
await page.locator('#narrativeClose').click();await page.waitForFunction(()=>!document.querySelector('#narrativePanel').open&&document.querySelector('#talkToggle').getAttribute('aria-expanded')==='false');assert.deepEqual(await geometry(),baseGeometry);checks++;
assert.deepEqual(await page.evaluate(()=>({scene:document.querySelector('#scene').toDataURL(),date:document.querySelector('#calendarDate').textContent,time:document.querySelector('#calendarTime').textContent,gold:document.querySelector('#goldValue').textContent,pv:document.querySelector('#pvValue').textContent,pm:document.querySelector('#pmValue').textContent,en:document.querySelector('#enValue').textContent,goal:document.querySelector('#objectiveTitle').textContent,tokens:document.querySelector('#scene').dataset.tokens})),unchanged);checks++;

// Compare furniture against the approved baseline, in actual raster pixels.
const craft=await page.evaluate(async()=>{
 const {drawIndividual:old}=await import('./mesa-m1-2/scene.mjs');
 const {drawIndividual:next}=await import('./mesa-m1-2-4-1/scene.mjs');
 const {drawChair}=await import('./mesa-m1-2-4/furniture.mjs');
 const {chair}=await import('./mesa-m1/scene.mjs');
 const {PARTICIPANTS,HIRELINGS}=await import('./mesa-m1-2/scene.mjs');
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
 const a=make(384,238),b=make(384,238),scratch={source:make(32,40),seated:make(32,40)};
 const p=PARTICIPANTS[1];chair(a,p,true);drawChair(b,p,true);
 const band=c=>{const d=c.getImageData(p.x-12,p.y-12,24,12).data;return d.filter((v,i)=>i%4===3&&v>0).length};
 const oldCovered=band(a),newCovered=band(b);let cases=0,different=0,valid=true;
 for(let mask=0;mask<16;mask++)for(const show of [false,true])for(const race of ['human','elf','dwarf'])for(const body of ['male','female']){
  const hirelings=HIRELINGS.filter((_,i)=>mask&(1<<i)).map(h=>h.id);
  const opts={show,hirelings,appearances:{player:{...p,race,body}}};
  const stats=next(b,scratch,opts);old(a,scratch,opts);valid&&=stats.seats===2&&stats.tokens===(show?1+hirelings.length:0);
  const d=b.getImageData(0,0,384,238).data;valid&&=d[3]===0;
  if(a.canvas.toDataURL()!==b.canvas.toDataURL())different++;cases++;
 }
 return {oldCovered,newCovered,cases,different,valid};
});assert.ok(craft.oldCovered>0&&craft.newCovered<=craft.oldCovered*.25&&craft.cases===192&&craft.different===192&&craft.valid,JSON.stringify(craft));checks++;

// Verify prop placement against every miniature slot, even if currently vacant.
const props=await page.evaluate(async()=>{
 const {drawProps,drawScreen,drawMug,drawBook,PROP_LAYOUT}=await import('./mesa-m1-2-4-1/furniture.mjs');
 const {drawProps:previous}=await import('./mesa-m1-2-4/furniture.mjs');
 const {TOKEN_SLOTS,PARTICIPANTS}=await import('./mesa-m1-2/scene.mjs');
 const make=()=>{const c=document.createElement('canvas');c.width=384;c.height=238;return c.getContext('2d')};
 const mask=c=>{const d=c.getImageData(0,0,384,238).data;return Array.from({length:384*238},(_,i)=>i).filter(i=>d[i*4+3]>0);};
 const c=make(),old=make();previous(old);drawProps(c);
 const slots=TOKEN_SLOTS.map(([x,y])=>({left:x-6,right:x+6,top:y-14,bottom:y+3}));
 const hits=(i,r)=>i%384>=r.left&&i%384<=r.right&&Math.floor(i/384)>=r.top&&Math.floor(i/384)<=r.bottom;
 const collisions=mask(c).filter(i=>slots.some(r=>hits(i,r))).length;
 const parts=[];
 for(const [name,draw] of [['screen',()=>drawScreen(c)],['gmMug',()=>drawMug(c,PROP_LAYOUT.gmMug)],['playerMug',()=>drawMug(c,PROP_LAYOUT.playerMug)],['book',()=>drawBook(c,PROP_LAYOUT.book)]]){
  c.clearRect(0,0,384,238);draw();const px=mask(c);parts.push({name,count:px.length,xmin:Math.min(...px.map(i=>i%384)),xmax:Math.max(...px.map(i=>i%384)),ymin:Math.min(...px.map(i=>Math.floor(i/384))),ymax:Math.max(...px.map(i=>Math.floor(i/384)))});
 }
 c.clearRect(0,0,384,238);drawProps(c);
 return {collisions,parts,different:c.canvas.toDataURL()!==old.canvas.toDataURL(),seats:PARTICIPANTS.length};
});assert.equal(props.collisions,0,JSON.stringify(props));assert.ok(props.different&&props.seats===2&&props.parts.every(p=>p.count>35));assert.ok(props.parts.find(p=>p.name==='gmMug').ymax<100&&props.parts.find(p=>p.name==='playerMug').ymin>120&&props.parts.find(p=>p.name==='book').ymin>=134);checks+=3;

// New viewport-aware backgrounds: opaque across entire arena, same furniture pixels.
const adaptive=await page.evaluate(async()=>{
 const {fitViewport,drawWorld,REGIONS,HOURS,SEASONS,WEATHER}=await import('./mesa-m1-2-5/world.mjs');
 const {drawIndividual}=await import('./mesa-m1-2-4-1/scene.mjs');
 const canvas=document.querySelector('#scene'),arena=canvas.parentElement.getBoundingClientRect(),v=fitViewport(arena.width,arena.height);
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
 const fg=make(384,238),scratch={source:make(32,40),seated:make(32,40)};drawIndividual(fg,scratch);const pixels=fg.getImageData(0,0,384,238).data;
 const bg=make(v.w,v.h);let cases=0,opaque=true,stable=true;const hashes=new Set;
 for(const region of Object.keys(REGIONS))for(const hour of Object.keys(HOURS))for(const season of Object.keys(SEASONS))for(const weather of Object.keys(WEATHER)){
  drawWorld(bg,{region,hour,season,weather},v);const data=bg.getImageData(0,0,v.w,v.h).data;opaque&&=!data.some((x,i)=>i%4===3&&x!==255);
  // Sample background fingerprints without encoding hundreds of large PNGs.
  let hash=2166136261;for(let i=0;i<data.length;i+=16)hash=Math.imul(hash^data[i]^data[i+1]*257^data[i+2]*65537,16777619);hashes.add(hash>>>0);
  bg.drawImage(fg.canvas,v.ox,v.oy);const actual=bg.getImageData(v.ox,v.oy,384,238).data;
  for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]===255&&(pixels[i]!==actual[i]||pixels[i+1]!==actual[i+1]||pixels[i+2]!==actual[i+2])){stable=false;break;}cases++;
 }
 return {cases,opaque,stable,distinct:hashes.size,v,actual:[canvas.width,canvas.height]};
});assert.ok(adaptive.cases===448&&adaptive.opaque&&adaptive.stable&&adaptive.distinct>=150&&adaptive.actual[0]===adaptive.v.w&&adaptive.actual[1]===adaptive.v.h,JSON.stringify(adaptive));checks++;
await page.locator('#labToggle').click();
for(const region of ['farm','fishing','mine']){await page.locator('#region').selectOption(region);assert.equal(await page.locator('#region').inputValue(),region);assert.ok((await page.locator('#worldName').innerText()).includes({farm:'Fazenda',fishing:'Área de pesca',mine:'Entrada da mina'}[region]));checks+=2;}
await page.locator('#labClose').click();await page.waitForFunction(()=>!document.querySelector('#labPanel').open);
const sizes=[[width,height],[height,width],[width,height]];
for(const [rw,rh] of sizes){await page.setViewportSize({width:rw,height:rh});await page.waitForFunction(()=>{const c=document.querySelector('#scene'),r=c.getBoundingClientRect(),scale=Math.min(r.width/384,r.height/238);return c.width===Math.max(384,Math.ceil(r.width/scale-1e-9))&&c.height===Math.max(238,Math.ceil(r.height/scale-1e-9));});assert.ok(await page.locator('#scene').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return !d.some((v,i)=>i%4===3&&v!==255);}));checks++;}

// Confirm initial elf/short/blond profile, exact portrait and seated sprites, and reset.
await page.locator('#labToggle').click();await page.locator('[data-seat="gm"]').click();
assert.equal(await page.locator('#race').inputValue(),'elf');assert.equal(await page.locator('#body').inputValue(),'female');checks+=2;
const verifyMestra=()=>page.evaluate(async()=>{
 const {MESTRA,initialAppearance}=await import('./mesa-m1-2-5-1/profile.mjs');const {getMestraAppearance}=await import('./mesa-m1-2-5-1/lab.mjs');
 const {drawSprite}=await import('./v1.0/renderer.mjs');const {drawSeated}=await import('./mesa-m1/scene.mjs');
 const {hairPal}=await import('./v1.0/palette.mjs');const {PARTICIPANTS}=await import('./mesa-m1-2/scene.mjs');
 const {drawIndividual:previous}=await import('./mesa-m1-2-4-1/scene.mjs');const {drawIndividual:next}=await import('./mesa-m1-2-5-1/scene.mjs');
 const make=(w=32,h=40)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
 const a=make(),s=make(),p=make(),app=getMestraAppearance();
 drawSprite(a,'down','idle',0,app);drawSeated(p,s,'down',0,app);
 const actual=document.querySelector('#narrativePortrait'),pose=document.querySelector('#pose');
 const rgba=hairPal[2].map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
 let blond=0;const pix=a.getImageData(0,0,32,40).data;for(let i=0;i<pix.length;i+=4)if(pix[i+3]&&rgba.some(v=>v[0]===pix[i]&&v[1]===pix[i+1]&&v[2]===pix[i+2]))blond++;
 const old=make(384,238),now=make(384,238),scratch={source:make(),seated:make()};previous(old,scratch);next(now,scratch);
 const x=old.getImageData(0,0,384,238).data,y=now.getImageData(0,0,384,238).data;let changes=0,outside=0;
 for(let i=0;i<x.length;i+=4)if(x[i]!==y[i]||x[i+1]!==y[i+1]||x[i+2]!==y[i+2]||x[i+3]!==y[i+3]){changes++;const px=i/4%384,py=Math.floor(i/4/384);if(px<176||px>207||py<42||py>81)outside++;}
 return {profile:[MESTRA.race,MESTRA.body,MESTRA.hair,MESTRA.hairColor],app:[app.race,app.body,app.hair,app.hairColor],portrait:a.canvas.toDataURL()===actual.toDataURL(),pose:p.canvas.toDataURL()===pose.toDataURL(),blond,changes,outside,oldRace:PARTICIPANTS[0].race};
});
let gm=await verifyMestra();assert.deepEqual(gm.profile,['elf','female','short',2]);assert.deepEqual(gm.app,gm.profile);assert.ok(gm.portrait&&gm.pose&&gm.blond>0&&gm.changes>0&&gm.outside===0&&gm.oldRace==='human',JSON.stringify(gm));checks+=3;
await page.locator('#race').selectOption('human');gm=await verifyMestra();assert.ok(gm.app[0]==='human'&&gm.portrait&&gm.pose);checks++;
await page.locator('#reset').click();gm=await verifyMestra();assert.deepEqual(gm.app,gm.profile);assert.ok(gm.portrait&&gm.pose);checks+=2;
await page.locator('[data-seat="player"]').click();await page.locator('#race').selectOption('dwarf');assert.deepEqual(await page.evaluate(async()=>{const {getMestraAppearance}=await import('./mesa-m1-2-5-1/lab.mjs');return [getMestraAppearance().race,getMestraAppearance().hairColor]}),['elf',2]);checks++;
await page.locator('#labClose').click();await page.waitForFunction(()=>!document.querySelector('#labPanel').open);
assert.deepEqual(errors,[]);checks++;await page.close();
 }console.log(JSON.stringify({checks,poses,browser:browser.version()}));}finally{await browser?.close();await new Promise(r=>server.close(r));}
