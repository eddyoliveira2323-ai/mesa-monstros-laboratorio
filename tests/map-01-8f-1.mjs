import assert from 'node:assert/strict';
import * as old from '../mapa/map-01-8f/trees-drawn.mjs';
import {drawCherryUpper as oldUpper} from '../mapa/map-01-8f/cherry-art.mjs';
import * as next from '../mapa/map-01-8f-1/trees-drawn.mjs';
import {drawCherryUpper,drawCherryTrunk,cherryRow,CHERRY_PALETTES,BLOOM_COLORS,CHERRY_LAYERS,drawCherryCanopy} from '../mapa/map-01-8f-1/cherry-art.mjs';
import {drawPetals,MAX_PETALS} from '../mapa/map-01-8f/petals.mjs';
import {drawPetals as oakPetals} from '../mapa/map-01-8c-1/petals.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {findTestTree} from '../mapa/map-01-7/trees.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
let ops=[],draws=0,unchanged=0,frames=0,seams=0,spawnChecks=0,minFlowers=Infinity,maxFlowers=0,petalFrames=0,petalsSeen=0,layerChecks=0,baseChecks=0,winterChecks=0,minLayer=Infinity,maxLayer=0;
const c={fillStyle:'',globalAlpha:1,save(){ops.push(['save']);},restore(){ops.push(['restore']);},translate(...a){ops.push(['translate',...a]);},scale(...a){ops.push(['scale',...a]);},rotate(...a){ops.push(['rotate',...a]);},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const capture=f=>{ops=[];f();return JSON.stringify(ops);};
let r=null;for(let i=0;i<3;i++)r=next.strike(r,i*next.DURATION+next.CONTACT,1);
const settled=r.at+next.HIT_MS+next.FALL_MS+next.IMPACT_MS,a1=next.strike(r,settled,1,'stump'),a2=next.strike(a1,settled+next.DURATION,1,'stump');
const states=[[null,0],[r,r.at+100],[r,r.at+next.HIT_MS+410],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+next.STUMP_BREAK_MS]];
const designs=new Set();assert.equal(new Set(CHERRY_LAYERS.flat()).size,16);assert.equal(CHERRY_LAYERS.flat().length,16);
for(let v=0;v<3;v++)for(const pose of next.POSES){
 const p=next.profileFor('cherry-ornamental',v,pose),wood=next.BARK['cherry-ornamental'],a={x:100,y:100,species:'cherry-ornamental',variant:v,pose};
 assert.equal(p.roots.length,0);assert.equal(p.pose,pose);assert.deepEqual(p,old.profileFor(a.species,v,pose));
 for(const cut of [false,true]){assert.equal(capture(()=>next.drawBase(c,a.species,cut,v,pose)),capture(()=>old.drawBase(c,a.species,cut,v,pose)));baseChecks++;}
 assert.equal(capture(()=>drawCherryTrunk(c,wood,p,v,'whole')),capture(()=>{drawCherryTrunk(c,wood,p,v,'upper');drawCherryTrunk(c,wood,p,v,'lower');}));
 const b=JSON.parse(capture(()=>next.drawBase(c,a.species,false,v,pose))),cut=JSON.parse(capture(()=>next.drawBase(c,a.species,true,v,pose)));assert.deepEqual(cut.slice(0,b.length),b);assert.ok(cherryRow(p,-p.height,v).right>cherryRow(p,-p.height,v).left);seams++;
 for(const season of ['spring','summer','autumn','winter']){
  const img=capture(()=>drawCherryUpper(c,season,wood,p,v));assert.equal(img,capture(()=>drawCherryUpper(c,season,wood,p,v)));designs.add(img);
  const aops=JSON.parse(img),colors=new Set(aops.map(o=>o[0])),flowers=aops.filter(o=>o[0]===BLOOM_COLORS[4]).length;
  if(season==='spring'){assert.ok(flowers>=65&&flowers<=104);minFlowers=Math.min(minFlowers,flowers);maxFlowers=Math.max(maxFlowers,flowers);}
  else assert.equal(flowers,0);
  if(season==='winter'){assert.ok(colors.has('#eef2e7'));assert.ok(!Object.values(CHERRY_PALETTES).flat().some(x=>colors.has(x)));}
  else assert.ok(CHERRY_PALETTES[season].filter(x=>colors.has(x)).length>=4);
  if(season==='winter'){assert.equal(img,capture(()=>oldUpper(c,season,wood,p,v)));winterChecks++;}
  else{
   const mask=drawCherryCanopy(c,season,p,v),counts=[0,0,0],sums=[0,0,0],lobes=new Set();
   for(const q of mask.values()){counts[q.depth]++;sums[q.depth]+=q.tone;lobes.add(q.index);}
   assert.ok(counts.every(n=>n>50));assert.ok(lobes.size>=12);
   assert.ok(sums[2]/counts[2]>sums[0]/counts[0]);
   minLayer=Math.min(minLayer,...counts);maxLayer=Math.max(maxLayer,...counts);layerChecks++;
   assert.notEqual(capture(()=>next.drawTree(c,a,season,4,null,0)),capture(()=>old.drawTree(c,a,season,4,null,0)));
  }
  for(const [q,t] of states){
   const n=capture(()=>next.drawTree(c,a,season,4,q,t));assert.equal(next.phaseAt(q,t).phase,old.phaseAt(q,t).phase);if(next.cleared(q,t))assert.equal(n,'[]');else assert.ok(n.length>2);frames++;
   for(const species of ['oak','pine','birch','willow']){const b={...a,species};assert.equal(capture(()=>next.drawTree(c,b,season,4,q,t)),capture(()=>old.drawTree(c,b,season,4,q,t)));unchanged++;}
  }
 }
}
assert.equal(designs.size,36);
const trees=Array.from({length:60},(_,i)=>({id:'t'+i,species:'cherry-ornamental',cellX:i%10,cellY:Math.floor(i/10),x:120+i%10*8,y:120+Math.floor(i/10)*8}));
const oaks=trees.map(a=>({...a,species:'oak'})),records=new Map(),view={x:0,y:0,z:1};
for(let t=0;t<=12000;t+=100){
 const n=drawPetals(c,trees,records,next.phaseAt,view,400,400,t,4,'spring',true,'adult');assert.ok(n<=MAX_PETALS);petalsSeen+=n;petalFrames++;
 assert.ok(drawPetals(c,[...oaks,...trees],records,next.phaseAt,view,400,400,t,4,'spring',true,'adult')<=MAX_PETALS);
 assert.equal(capture(()=>drawPetals(c,oaks,records,next.phaseAt,view,400,400,t,4,'spring',true,'adult')),capture(()=>oakPetals(c,oaks,records,next.phaseAt,view,400,400,t,4,'spring',true,'adult')));
 assert.equal(drawPetals(c,trees,records,next.phaseAt,view,400,400,t,4,'winter',true,'adult'),0);
 assert.equal(drawPetals(c,trees,records,next.phaseAt,view,400,400,t,4,'spring',false,'adult'),0);
 assert.equal(drawPetals(c,trees,records,next.phaseAt,view,400,400,t,4,'spring',true,'sapling'),0);
 assert.equal(drawPetals(c,trees,new Map(trees.map(a=>[a.id,r])),next.phaseAt,view,400,400,settled+t,4,'spring',true,'adult'),0);
}
assert.ok(petalsSeen>0);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const o=buildRegions({east,forest}),g=groundRegions(o),nav=next.treeNavigation(o,g,true,false,false,new Map(),0);
 const ls=next.treeLayers(layersFor(o.forest),nav.forest).filter(a=>a.species==='cherry-ornamental');assert.ok(findTestTree(nav.forest,ls));spawnChecks++;
}
console.log(JSON.stringify({draws,designs:designs.size,frames,seams,unchanged,spawnChecks,minFlowers,maxFlowers,petalFrames,petalsSeen,layerChecks,baseChecks,winterChecks,minLayer,maxLayer}));
