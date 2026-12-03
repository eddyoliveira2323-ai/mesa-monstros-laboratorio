import assert from 'node:assert/strict';
import * as old from '../mapa/map-01-9a/trees-drawn.mjs';
import * as next from '../mapa/map-01-9b/trees-drawn.mjs';
import {drawOrangeUpper,drawOrangeTrunk,orangeRow,orangeFruitSites,ORANGE_PALETTES,ORANGE_BLOOM_COLORS} from '../mapa/map-01-9b/orange-art.mjs';
import {fruitStage,canHarvest,harvestRecord,drawFruitOverlay,drawHarvest,HARVEST_MS} from '../mapa/map-01-9b/orchard.mjs';
let ops=[],draws=0,unchanged=0,frames=0,seams=0,fruitChecks=0,lifecycleChecks=0,harvestFrames=0,minFlowers=Infinity,maxFlowers=0;
const c={fillStyle:'',globalAlpha:1,save(){ops.push(['save']);},restore(){ops.push(['restore']);},translate(...a){ops.push(['translate',...a]);},scale(...a){ops.push(['scale',...a]);},rotate(...a){ops.push(['rotate',...a]);},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const capture=f=>{ops=[];f();return JSON.stringify(ops);};
let r=null;for(let i=0;i<3;i++)r=next.strike(r,i*next.DURATION+next.CONTACT,1);
const settled=r.at+next.HIT_MS+next.FALL_MS+next.IMPACT_MS,a1=next.strike(r,settled,1,'stump'),a2=next.strike(a1,settled+next.DURATION,1,'stump');
const states=[[null,0],[r,r.at+100],[r,r.at+next.HIT_MS+410],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+next.STUMP_BREAK_MS]];
const designs=new Set();
for(let v=0;v<3;v++)for(const pose of next.POSES){
 const p=next.profileFor('orange',v,pose),wood=next.BARK.orange,a={x:100,y:100,species:'orange',variant:v,pose};assert.equal(p.pose,pose);
 assert.equal(capture(()=>drawOrangeTrunk(c,wood,p,v,'whole')),capture(()=>{drawOrangeTrunk(c,wood,p,v,'upper');drawOrangeTrunk(c,wood,p,v,'lower');}));
 const b=JSON.parse(capture(()=>next.drawBase(c,'orange',false,v,pose))),cut=JSON.parse(capture(()=>next.drawBase(c,'orange',true,v,pose)));assert.deepEqual(cut.slice(0,b.length),b);assert.ok(orangeRow(p,-p.height,v).right>orangeRow(p,-p.height,v).left);seams++;
 for(const season of ['spring','summer','autumn','winter']){
  const img=capture(()=>drawOrangeUpper(c,season,wood,p,v));assert.equal(img,capture(()=>drawOrangeUpper(c,season,wood,p,v)));designs.add(img);
  const colors=new Set(JSON.parse(img).map(o=>o[0])),flowers=JSON.parse(img).filter(o=>o[0]===ORANGE_BLOOM_COLORS[4]).length;
  if(season==='spring'){assert.ok(flowers>=28&&flowers<=34);minFlowers=Math.min(minFlowers,flowers);maxFlowers=Math.max(maxFlowers,flowers);}else assert.equal(flowers,0);
  assert.ok(ORANGE_PALETTES[season].filter(x=>colors.has(x)).length>=4);if(season==='winter')assert.ok(!colors.has('#eef2e7'));
  const sites=orangeFruitSites(p,v,season),available=['summer','autumn'].includes(season);assert.equal(sites.length,available?5:0);assert.deepEqual(sites,orangeFruitSites(p,v,season));
  for(const mode of ['auto','empty','green','ripe'])for(const stage of ['seed','sapling','young','adult','stump-aged']){
   const f=fruitStage(season,mode,stage,null),expect=available&&stage==='adult'&&mode!=='empty'?(mode==='green'?'green':'ripe'):'empty';
   assert.equal(f,expect);assert.equal(canHarvest('orange',season,mode,stage,'adult',null),expect==='ripe');assert.equal(fruitStage(season,mode,stage,0),'empty');fruitChecks++;
  }
  for(const stage of ['seed','sapling','young','adult','stump-aged']){
   const empty=capture(()=>next.drawTree(c,a,season,4,null,0,stage,{mode:'empty'})),ripe=capture(()=>next.drawTree(c,a,season,4,null,0,stage,{mode:'ripe'}));
   if(available&&stage==='adult'){assert.notEqual(empty,ripe);assert.notEqual(ripe,capture(()=>next.drawTree(c,a,season,4,null,0,stage,{mode:'green'})));assert.equal(empty,capture(()=>next.drawTree(c,a,season,4,null,HARVEST_MS+1,stage,{mode:'ripe',harvestAt:0})));}
   else assert.equal(empty,ripe);lifecycleChecks++;
  }
  if(available){
   const at=harvestRecord('orange',season,'ripe','adult','adult',null,100);assert.equal(at,100);assert.equal(harvestRecord('orange',season,'ripe','adult','adult',at,1200),at);
   for(let t=0;t<=800;t+=40){const n=drawHarvest(c,sites,100,100+t,'orange');assert.equal(n,t<HARVEST_MS?5:0);harvestFrames++;}
  }
  for(const [q,t] of states){
   const n=capture(()=>next.drawTree(c,a,season,4,q,t));assert.equal(next.phaseAt(q,t).phase,old.phaseAt(q,t).phase);if(next.cleared(q,t))assert.equal(n,'[]');else assert.ok(n.length>2);frames++;
   for(const species of ['oak','pine','birch','willow','cherry-ornamental','apple']){const b={...a,species};assert.equal(capture(()=>next.drawTree(c,b,season,4,q,t)),capture(()=>old.drawTree(c,b,season,4,q,t)));unchanged++;}
  }
 }
}
assert.equal(designs.size,36);
assert.notEqual(capture(()=>drawFruitOverlay(c,[{x:0,y:0}],'ripe','orange')),capture(()=>drawFruitOverlay(c,[{x:0,y:0}],'ripe','apple')));
assert.equal(canHarvest('oak','summer','ripe','adult','adult',null),false);
assert.equal(canHarvest('orange','summer','ripe','adult','fall',null),false);
console.log(JSON.stringify({draws,designs:designs.size,frames,seams,unchanged,fruitChecks,lifecycleChecks,harvestFrames,minFlowers,maxFlowers}));
