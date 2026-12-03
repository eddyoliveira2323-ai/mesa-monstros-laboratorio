import assert from 'node:assert/strict';
import * as old from '../mapa/map-01-8e-2/trees-drawn.mjs';
import {drawWillowUpper as oldUpper,WILLOW_PALETTES as OLD_PALETTES} from '../mapa/map-01-8e-2/willow-art.mjs';
import * as next from '../mapa/map-01-8e-3/trees-drawn.mjs';
import {drawWillowUpper,drawWillowTrunk,willowRow,curtains,WILLOW_PALETTES} from '../mapa/map-01-8e-3/willow-art.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {findTestTree} from '../mapa/map-01-7/trees.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
let ops=[],draws=0,unchanged=0,frames=0,seams=0,spawnChecks=0,curtainChecks=0,canopyChecks=0,basePreserved=0,coverageChecks=0,minGain=Infinity,maxGain=0,minTopGain=Infinity,maxTopGain=0,detailChecks=0,minDetails=Infinity,maxDetails=0,seasonChecks=0,snowChecks=0,minWidth=Infinity,maxWidth=0;
const c={fillStyle:'',globalAlpha:1,save(){ops.push(['save']);},restore(){ops.push(['restore']);},translate(...a){ops.push(['translate',...a]);},scale(...a){ops.push(['scale',...a]);},rotate(...a){ops.push(['rotate',...a]);},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const capture=f=>{ops=[];f();return JSON.stringify(ops);};
let r=null;for(let i=0;i<3;i++)r=next.strike(r,i*next.DURATION+next.CONTACT,1);
const settled=r.at+next.HIT_MS+next.FALL_MS+next.IMPACT_MS,a1=next.strike(r,settled,1,'stump'),a2=next.strike(a1,settled+next.DURATION,1,'stump');
const states=[[null,0],[r,r.at+100],[r,r.at+next.HIT_MS+410],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+next.STUMP_BREAK_MS]];
const designs=new Set();
function coverage(q,season,palettes=WILLOW_PALETTES){
 const pixels=new Map();for(const [col,x,y,w,h] of JSON.parse(q)){
  for(let j=Math.max(-136,Math.ceil(y*2));j<Math.min(8,Math.ceil((y+h)*2));j++)
   for(let i=Math.max(-112,Math.ceil(x*2));i<Math.min(112,Math.ceil((x+w)*2));i++)pixels.set(j*240+i,{col,j,i});
 }
 let leaf=0,top=0,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(const {col,j,i} of pixels.values())if(palettes[season].includes(col)){leaf++;if(j<-72)top++;minX=Math.min(minX,i);maxX=Math.max(maxX,i);minY=Math.min(minY,j);maxY=Math.max(maxY,j);}
 return {leaf,top,width:maxX-minX,height:maxY-minY,minY,maxY};
}
for(let v=0;v<3;v++)for(const pose of next.POSES){
 const p=next.profileFor('willow',v,pose),wood=next.BARK.willow,a={x:100,y:100,species:'willow',variant:v,pose};
 assert.equal(p.roots.length,3);assert.equal(p.pose,pose);assert.deepEqual(p,old.profileFor('willow',v,pose));
 for(const cut of [false,true]){
  const geometry=q=>JSON.parse(q).map(o=>o.slice(1));
  assert.deepEqual(geometry(capture(()=>next.drawBase(c,'willow',cut,v,pose))),geometry(capture(()=>old.drawBase(c,'willow',cut,v,pose))));basePreserved++;
 }
 const full=JSON.parse(capture(()=>drawWillowTrunk(c,wood,p,v,'whole'))),split=JSON.parse(capture(()=>{drawWillowTrunk(c,wood,p,v,'upper');drawWillowTrunk(c,wood,p,v,'lower');}));
 assert.deepEqual(full.map(JSON.stringify).sort(),split.map(JSON.stringify).sort());
 const b=JSON.parse(capture(()=>next.drawBase(c,'willow',false,v,pose))),cut=JSON.parse(capture(()=>next.drawBase(c,'willow',true,v,pose)));assert.deepEqual(cut.slice(0,b.length),b);assert.ok(willowRow(p,-p.height,v).right>willowRow(p,-p.height,v).left);seams++;
 const d=curtains(p,v);assert.equal(d.length,25);assert.deepEqual(d,curtains(p,v));
 const lengths=d.map(q=>q.points[3][1]-q.points[0][1]);assert.ok(Math.max(...lengths)-Math.min(...lengths)>8);
 for(const q of d){assert.ok(q.points[3][1]-q.points[0][1]>5);curtainChecks++;}
 const spring=coverage(capture(()=>drawWillowUpper(c,'spring',wood,p,v)),'spring'),summer=coverage(capture(()=>drawWillowUpper(c,'summer',wood,p,v)),'summer');assert.ok(summer.leaf>spring.leaf);seasonChecks++;
 for(const season of ['spring','summer','autumn','winter']){
  const img=capture(()=>drawWillowUpper(c,season,wood,p,v));assert.equal(img,capture(()=>drawWillowUpper(c,season,wood,p,v)));designs.add(img);
  const aops=JSON.parse(img),colors=new Set(aops.map(o=>o[0]));
  assert.notEqual(capture(()=>next.drawTree(c,a,season,4,null,0)),capture(()=>old.drawTree(c,a,season,4,null,0)));
  if(season==='winter'){assert.ok(colors.has('#e1e9db'));assert.ok(colors.has('#f4f8ee'));assert.ok(colors.has('#cbd9ce'));assert.ok(!Object.values(WILLOW_PALETTES).flat().some(x=>colors.has(x)));snowChecks++;}
  else{const leaves=aops.filter(o=>WILLOW_PALETTES[season].includes(o[0]));assert.ok(WILLOW_PALETTES[season].filter(x=>colors.has(x)).length>=4);
   assert.ok(Math.max(...leaves.map(o=>o[1]))-Math.min(...leaves.map(o=>o[1]))>45);assert.ok(leaves.some(o=>o[2]>-20));canopyChecks++;
   const details=leaves.filter(o=>o[3]===.5&&o[4]===.5).length;
   assert.ok(details>100);minDetails=Math.min(minDetails,details);maxDetails=Math.max(maxDetails,details);detailChecks++;
   const a=coverage(img,season),b=coverage(capture(()=>oldUpper(c,season,wood,p,v)),season,OLD_PALETTES),gain=a.leaf/b.leaf,top=a.top/b.top;
   assert.ok(a.width>b.width);assert.ok(a.minY>b.minY);assert.ok(a.maxY>b.maxY-4);assert.ok(gain>.85);minWidth=Math.min(minWidth,a.width/b.width);maxWidth=Math.max(maxWidth,a.width/b.width);minGain=Math.min(minGain,gain);maxGain=Math.max(maxGain,gain);minTopGain=Math.min(minTopGain,top);maxTopGain=Math.max(maxTopGain,top);coverageChecks++;}
  for(const [q,t] of states){
   const n=capture(()=>next.drawTree(c,a,season,4,q,t));assert.equal(next.phaseAt(q,t).phase,old.phaseAt(q,t).phase);if(next.cleared(q,t))assert.equal(n,'[]');else assert.ok(n.length>2);frames++;
   for(const species of ['oak','pine','birch','cherry-ornamental']){const b={...a,species};assert.equal(capture(()=>next.drawTree(c,b,season,4,q,t)),capture(()=>old.drawTree(c,b,season,4,q,t)));unchanged++;}
  }
 }
}
assert.equal(designs.size,36);
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const o=buildRegions({east,forest}),g=groundRegions(o),nav=next.treeNavigation(o,g,true,false,false,new Map(),0);
 const ls=next.treeLayers(layersFor(o.forest),nav.forest).filter(a=>a.species==='willow');assert.ok(findTestTree(nav.forest,ls));spawnChecks++;
}
console.log(JSON.stringify({draws,designs:designs.size,frames,seams,unchanged,spawnChecks,curtainChecks,canopyChecks,basePreserved,coverageChecks,minGain,maxGain,minTopGain,maxTopGain,detailChecks,minDetails,maxDetails,seasonChecks,snowChecks,minWidth,maxWidth}));
