import assert from 'node:assert/strict';
import * as old from '../mapa/map-01-8d-3/trees-drawn.mjs';
import {drawBirchUpper as oldUpper} from '../mapa/map-01-8d-3/birch-art.mjs';
import * as next from '../mapa/map-01-8d-4/trees-drawn.mjs';
import {drawBirchUpper,drawBirchTrunk,birchRow,BIRCH_PALETTES,ROOT_COLORS} from '../mapa/map-01-8d-4/birch-art.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {findTestTree} from '../mapa/map-01-7/trees.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
let ops=[],draws=0,unchanged=0,frames=0,seams=0,spawnChecks=0,coverageChecks=0,basePreserved=0,minGain=Infinity,maxGain=0,lowerChecks=0,barkBefore=0,barkAfter=0;
const c={fillStyle:'',globalAlpha:1,save(){ops.push(['save']);},restore(){ops.push(['restore']);},translate(...a){ops.push(['translate',...a]);},scale(...a){ops.push(['scale',...a]);},rotate(...a){ops.push(['rotate',...a]);},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const capture=f=>{ops=[];f();return JSON.stringify(ops);};
let r=null;for(let i=0;i<3;i++)r=next.strike(r,i*next.DURATION+next.CONTACT,1);
const settled=r.at+next.HIT_MS+next.FALL_MS+next.IMPACT_MS,a1=next.strike(r,settled,1,'stump'),a2=next.strike(a1,settled+next.DURATION,1,'stump');
const states=[[null,0],[r,r.at+100],[r,r.at+next.HIT_MS+410],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+next.STUMP_BREAK_MS]];
const designs=new Set();
// Rasterize actual final layering at half-unit resolution; count visible foliage
// and visible white bark within the crown, rather than counting overdraw calls.
function coverage(q,season,wood){
 const pixels=new Map();
 for(const [col,x,y,w,h] of JSON.parse(q)){
  for(let j=Math.max(-150,Math.ceil(y*2));j<Math.min(-96,Math.ceil((y+h)*2));j++)
   for(let i=Math.max(-80,Math.ceil(x*2));i<Math.min(80,Math.ceil((x+w)*2));i++)pixels.set(j*200+i,col);
 }
 let leaf=0,bark=0;for(const col of pixels.values()){if(BIRCH_PALETTES[season].includes(col))leaf++;if(wood.includes(col)||col==='#aaa695')bark++;}
 return {leaf,bark};
}
for(let v=0;v<3;v++)for(const pose of next.POSES){
 const p=next.profileFor('birch',v,pose),wood=next.BARK.birch,a={x:100,y:100,species:'birch',variant:v,pose};
 assert.equal(p.roots.length,3);
 const full=JSON.parse(capture(()=>drawBirchTrunk(c,wood,p,v,'whole'))),split=JSON.parse(capture(()=>{drawBirchTrunk(c,wood,p,v,'upper');drawBirchTrunk(c,wood,p,v,'lower');}));
 assert.deepEqual(full.map(JSON.stringify).sort(),split.map(JSON.stringify).sort());assert.ok(full.some(o=>ROOT_COLORS.includes(o[0])));
 assert.deepEqual(p,old.profileFor('birch',v,pose));
 for(const cut of [false,true]){assert.equal(capture(()=>next.drawBase(c,'birch',cut,v,pose)),capture(()=>old.drawBase(c,'birch',cut,v,pose)));basePreserved++;}
 const b=JSON.parse(capture(()=>next.drawBase(c,'birch',false,v,pose))),cut=JSON.parse(capture(()=>next.drawBase(c,'birch',true,v,pose)));assert.deepEqual(cut.slice(0,b.length),b);assert.ok(birchRow(p,-p.height,v).right>birchRow(p,-p.height,v).left);seams++;
 for(const season of ['spring','summer','autumn','winter']){
  const img=capture(()=>drawBirchUpper(c,season,wood,p,v));assert.equal(img,capture(()=>drawBirchUpper(c,season,wood,p,v)));designs.add(img);
  const colors=new Set(JSON.parse(img).map(o=>o[0]));
  assert.ok(colors.has(wood[2]));assert.notEqual(capture(()=>next.drawTree(c,a,season,4,null,0)),capture(()=>old.drawTree(c,a,season,4,null,0)));
  // Exact operations below the top refinement zone remain unchanged.
  const lower=q=>JSON.parse(q).filter(o=>o[2]>=-39);
  assert.deepEqual(lower(img),lower(capture(()=>oldUpper(c,season,wood,p,v))));lowerChecks++;
  if(season==='winter'){assert.ok(colors.has('#eef2e5'));assert.ok(!Object.values(BIRCH_PALETTES).flat().some(x=>colors.has(x)));}
  else{
   assert.ok(BIRCH_PALETTES[season].filter(x=>colors.has(x)).length>=4);
   const a=coverage(img,season,wood),b=coverage(capture(()=>oldUpper(c,season,wood,p,v)),season,wood),gain=a.leaf/b.leaf;
   assert.ok(gain>1.025);assert.ok(a.bark<=b.bark+8);barkBefore+=b.bark;barkAfter+=a.bark;minGain=Math.min(minGain,gain);maxGain=Math.max(maxGain,gain);coverageChecks++;
  }
  for(const [q,t] of states){
   const n=capture(()=>next.drawTree(c,a,season,4,q,t));assert.equal(next.phaseAt(q,t).phase,old.phaseAt(q,t).phase);if(next.cleared(q,t))assert.equal(n,'[]');else assert.ok(n.length>2);frames++;
   for(const species of ['oak','pine','willow','cherry-ornamental']){const b={...a,species};assert.equal(capture(()=>next.drawTree(c,b,season,4,q,t)),capture(()=>old.drawTree(c,b,season,4,q,t)));unchanged++;}
  }
 }
}
assert.equal(designs.size,36);assert.ok(barkAfter<barkBefore);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const o=buildRegions({east,forest}),g=groundRegions(o),nav=next.treeNavigation(o,g,true,false,false,new Map(),0);
 const ls=next.treeLayers(layersFor(o.forest),nav.forest).filter(a=>a.species==='birch');assert.ok(findTestTree(nav.forest,ls));spawnChecks++;
}
console.log(JSON.stringify({draws,designs:designs.size,frames,seams,unchanged,spawnChecks,coverageChecks,basePreserved,minGain,maxGain,lowerChecks,barkBefore,barkAfter}));
