import assert from 'node:assert/strict';
import * as old from '../mapa/map-01-8d/trees-drawn.mjs';
import {birchRow as oldRow,drawBirchUpper as oldUpper} from '../mapa/map-01-8d/birch-art.mjs';
import * as next from '../mapa/map-01-8d-1/trees-drawn.mjs';
import {drawBirchUpper,drawBirchTrunk,birchRow,BIRCH_PALETTES} from '../mapa/map-01-8d-1/birch-art.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {findTestTree} from '../mapa/map-01-7/trees.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
let ops=[],draws=0,unchanged=0,frames=0,seams=0,spawnChecks=0,widthChecks=0,foliageChecks=0,minRatio=Infinity,maxRatio=0;
const c={fillStyle:'',globalAlpha:1,save(){ops.push(['save']);},restore(){ops.push(['restore']);},translate(...a){ops.push(['translate',...a]);},scale(...a){ops.push(['scale',...a]);},rotate(...a){ops.push(['rotate',...a]);},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const capture=f=>{ops=[];f();return JSON.stringify(ops);};
let r=null;for(let i=0;i<3;i++)r=next.strike(r,i*next.DURATION+next.CONTACT,1);
const settled=r.at+next.HIT_MS+next.FALL_MS+next.IMPACT_MS,a1=next.strike(r,settled,1,'stump'),a2=next.strike(a1,settled+next.DURATION,1,'stump');
const states=[[null,0],[r,r.at+100],[r,r.at+next.HIT_MS+410],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+next.STUMP_BREAK_MS]];
const designs=new Set();
for(let v=0;v<3;v++)for(const pose of next.POSES){
 const p=next.profileFor('birch',v,pose),wood=next.BARK.birch,a={x:100,y:100,species:'birch',variant:v,pose};
 assert.equal(p.roots.length,0);
 const prev=old.profileFor('birch',v,pose);assert.equal(p.height,prev.height);
 for(let y=-20;y<=0;y+=.5){
  const a=birchRow(p,y,v),b=oldRow(prev,y,v),ratio=(a.right-a.left)/(b.right-b.left);
  assert.ok(ratio>1);minRatio=Math.min(minRatio,ratio);maxRatio=Math.max(maxRatio,ratio);widthChecks++;
 }
 assert.equal(capture(()=>drawBirchTrunk(c,wood,p,v,'whole')),capture(()=>{drawBirchTrunk(c,wood,p,v,'upper');drawBirchTrunk(c,wood,p,v,'lower');}));
 const b=JSON.parse(capture(()=>next.drawBase(c,'birch',false,v,pose))),cut=JSON.parse(capture(()=>next.drawBase(c,'birch',true,v,pose)));assert.deepEqual(cut.slice(0,b.length),b);assert.ok(birchRow(p,-p.height,v).right>birchRow(p,-p.height,v).left);seams++;
 for(const season of ['spring','summer','autumn','winter']){
  const img=capture(()=>drawBirchUpper(c,season,wood,p,v));assert.equal(img,capture(()=>drawBirchUpper(c,season,wood,p,v)));designs.add(img);
  const colors=new Set(JSON.parse(img).map(o=>o[0]));
  // Non-wood artwork (leaf and branch scaffold) must remain identical.
  const cols=season==='winter'?['#eef2e5','#857d60']:BIRCH_PALETTES[season];
  const foliage=q=>JSON.parse(q).filter(o=>cols.includes(o[0]));
  assert.deepEqual(foliage(img),foliage(capture(()=>oldUpper(c,season,old.BARK.birch,prev,v))));foliageChecks++;
  if(season==='winter'){assert.ok(colors.has('#eef2e5'));assert.ok(!Object.values(BIRCH_PALETTES).flat().some(x=>colors.has(x)));}
  else assert.ok(BIRCH_PALETTES[season].filter(x=>colors.has(x)).length>=4);
  for(const [q,t] of states){
   const n=capture(()=>next.drawTree(c,a,season,4,q,t));assert.equal(next.phaseAt(q,t).phase,old.phaseAt(q,t).phase);if(next.cleared(q,t))assert.equal(n,'[]');else assert.ok(n.length>2);frames++;
   for(const species of ['oak','pine','willow','cherry-ornamental']){const b={...a,species};assert.equal(capture(()=>next.drawTree(c,b,season,4,q,t)),capture(()=>old.drawTree(c,b,season,4,q,t)));unchanged++;}
  }
 }
}
assert.equal(designs.size,36);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const o=buildRegions({east,forest}),g=groundRegions(o),nav=next.treeNavigation(o,g,true,false,false,new Map(),0);
 const ls=next.treeLayers(layersFor(o.forest),nav.forest).filter(a=>a.species==='birch');assert.ok(findTestTree(nav.forest,ls));spawnChecks++;
}
console.log(JSON.stringify({draws,designs:designs.size,frames,seams,unchanged,spawnChecks,widthChecks,foliageChecks,minRatio,maxRatio}));
