import assert from 'node:assert/strict';
import {CONTACT,DURATION,axeFrame,phaseAt,strike,drawTree,drawBase,BARK,profileFor,TREE_HITS,STUMP_HITS,HIT_MS,FALL_MS,IMPACT_MS,STUMP_BREAK_MS,cleared,selectTarget,treeNavigation,treeLayers,variantFor} from '../mapa/map-01-7c-1/trees-drawn.mjs';
import {ART_SPECIES,ART_SEASONS,drawUpper,foliagePalette,leafSample} from '../mapa/map-01-7c-1/tree-art.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,canStand} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {findTestTree} from '../mapa/map-01-7/trees.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
assert.equal(CONTACT,360);assert.equal(DURATION,640);assert.equal(axeFrame(CONTACT),2);
let frames=0,draws=0,navChecks=0,rootChecks=0,spawnChecks=0;
let colors=new Set(),ops=[];
const c={save(){},restore(){},translate(){},scale(){},rotate(){},fillStyle:'',globalAlpha:1,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);colors.add(this.fillStyle);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
let r=null;for(let i=0;i<TREE_HITS;i++)r=strike(r,i*DURATION+CONTACT,1);
const fallAt=r.at+HIT_MS,landAt=fallAt+FALL_MS,settled=landAt+IMPACT_MS;
assert.equal(phaseAt(r,fallAt).phase,'fall');assert.equal(phaseAt(r,landAt).phase,'impact');assert.equal(phaseAt(r,settled).phase,'stump');assert.equal(cleared(r,settled),false);
assert.equal(strike(r,settled,1,'log'),r);assert.equal(strike(r,settled,1,'tree'),r);
const a1=strike(r,settled,1,'stump'),a2=strike(a1,settled+DURATION,1,'stump');
assert.equal(phaseAt(a1,settled).phase,'stump-hit');assert.equal(phaseAt(a2,a2.stumpAt).phase,'stump-break');assert.equal(cleared(a2,a2.stumpAt),false);assert.equal(cleared(a2,a2.stumpAt+STUMP_BREAK_MS),true);
for(const species of Object.keys(BARK)){
 const p=profileFor(species);assert.equal(p.roots.length>0,['oak','willow'].includes(species));
 ops=[];drawBase(c,species,false);const base=ops.slice();ops=[];drawBase(c,species,true);assert.deepEqual(ops.slice(0,base.length),base);assert.ok(ops.length>base.length);rootChecks++;
 for(const season of ['spring','summer','autumn','winter'])for(const scale of [3,4,5]){
 const a={id:'tree-12-10',cellX:12,cellY:10,x:100,y:88,species},pos={x:12.5,y:11.5};
 for(const [q,now] of [[null,0],[r,fallAt],[r,fallAt+400],[r,landAt],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+100]]){
  colors.clear();drawTree(c,a,season,scale,q,now);assert.ok(colors.size>0);frames++;
 }
 colors.clear();drawTree(c,a,season,scale,a2,a2.stumpAt+STUMP_BREAK_MS);assert.equal(colors.size,0);
 assert.equal(selectTarget([a],new Map(),0,pos,scale,a.id).point.kind,'tree');
 assert.equal(selectTarget([a],new Map([[a.id,r]]),settled,pos,scale,a.id).point.kind,'stump');
 assert.equal(selectTarget([a],new Map([[a.id,a2]]),a2.stumpAt+STUMP_BREAK_MS,pos,scale,a.id),null);ops=[];
 }}
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const original=buildRegions({east,forest}),ground=groundRegions(original),nav=treeNavigation(original,ground,true,false,false,new Map(),0);
 const ls=treeLayers(layersFor(original.forest),nav.forest),q=findTestTree(nav.forest,ls);assert.ok(q,'accessible tree');assert.equal(q.pos.region,'forest');assert.ok(canStand(nav.forest,q.pos.x,q.pos.y));assert.ok(selectTarget(ls,new Map(),0,q.pos,4,q.tree.id));spawnChecks++;
 const a=q.tree,x=a.cellX,y=a.cellY;
 for(const [rec,now,expected] of [[r,settled,T.tree],[a1,settled+DURATION,T.tree],[a2,a2.stumpAt+STUMP_BREAK_MS,T.grass]]){
 const n=treeNavigation(original,ground,true,false,false,new Map([[a.id,rec]]),now);assert.equal(tile(n.forest,x,y),expected);assert.equal(tile(original.forest,x,y),T.tree);navChecks+=2;
 }}
let artChecks=0;const hashes=new Set();
for(const species of ART_SPECIES)for(const season of ART_SEASONS)for(let variant=0;variant<3;variant++){
 const run=()=>{ops=[];colors.clear();drawUpper(c,species,season,BARK[species],profileFor(species),variant);const out=JSON.stringify(ops);assert.ok(ops.length>80);assert.ok(colors.has(BARK[species][0]));return out;};
 const a=run(),b=run();assert.equal(a,b);hashes.add(a);artChecks++;
 if(season==='winter'&&!['pine','willow'].includes(species))assert.ok(!foliagePalette(species,season).slice(0,5).some(p=>colors.has(p)));
}
assert.ok(hashes.size>=45);
let silhouettes=0,variantChecks=0;
for(const species of ART_SPECIES){
 const shapes=new Set();
 for(let v=0;v<3;v++){
  let mask='';for(let y=-68;y<=-6;y++)for(let x=-30;x<=30;x++)mask+=leafSample(species,x,y,v).d>0?'1':'0';
  shapes.add(mask);
  ops=[];drawBase(c,species,false,v);const base=ops.slice();ops=[];drawBase(c,species,true,v);assert.deepEqual(ops.slice(0,base.length),base);
  assert.equal(profileFor(species,v).roots.length,profileFor(species,0).roots.length);variantChecks++;
 }
 assert.equal(shapes.size,3);silhouettes+=shapes.size;
}
const distribution=new Set();for(let x=0;x<180;x++)for(let y=0;y<39;y++){const v=variantFor(x,y);assert.equal(v,variantFor(x,y));distribution.add(v);}
assert.equal(distribution.size,3);
console.log(JSON.stringify({frames,draws,navChecks,rootChecks,spawnChecks,artChecks,unique:hashes.size,silhouettes,variantChecks}));
