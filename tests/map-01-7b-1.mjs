import assert from 'node:assert/strict';
import {CONTACT,DURATION,axeFrame,phaseAt,strike,drawTree,drawBase,BARK,PROFILES,profileFor,TREE_HITS,LOG_HITS,STUMP_HITS,HIT_MS,FALL_MS,IMPACT_MS,LOG_BREAK_MS,STUMP_BREAK_MS,cleared,selectTarget,treeNavigation} from '../mapa/map-01-7b-1/trees-drawn.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
assert.equal(CONTACT,360);assert.equal(DURATION,640);assert.equal(axeFrame(CONTACT),2);
let frames=0,draws=0,navChecks=0,orders=0,rootChecks=0;
let colors=new Set(),ops=[];
const c={save(){},restore(){},translate(){},scale(){},rotate(){},fillStyle:'',globalAlpha:1,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);colors.add(this.fillStyle);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
let r=null;for(let i=0;i<TREE_HITS;i++)r=strike(r,i*DURATION+CONTACT,1);
const fallAt=r.at+HIT_MS,landAt=fallAt+FALL_MS,settled=landAt+IMPACT_MS;
assert.equal(phaseAt(r,fallAt).phase,'fall');assert.equal(phaseAt(r,landAt).phase,'impact');assert.equal(phaseAt(r,settled).phase,'fallen');assert.equal(cleared(r,settled),false);
for(const order of [['stump','log'],['log','stump']]){
 let rec=r,now=settled;
 for(const kind of order){for(let i=0;i<2;i++){rec=strike(rec,now,-1,kind);now+=DURATION;}
 assert.equal(phaseAt(rec,now)[kind+'Phase'],'removed');assert.equal(rec.direction,1);assert.equal(cleared(rec,now),order[0]==='stump'||kind==='stump');
 if(kind===order[0])assert.equal(phaseAt(rec,now)[order[1]+'Phase'],'idle');
 }assert.equal(phaseAt(rec,now).phase,'removed');orders++;
}
for(const species of Object.keys(BARK)){
 const p=profileFor(species);assert.equal(p.roots.length>0,['oak','willow'].includes(species));
 ops=[];drawBase(c,species,false);const base=ops.slice();ops=[];drawBase(c,species,true);assert.deepEqual(ops.slice(0,base.length),base);assert.ok(ops.length>base.length);rootChecks++;
 for(const season of ['spring','summer','autumn','winter'])for(const scale of [3,4,5]){
 const a={id:'tree-12-10',cellX:12,cellY:10,x:100,y:88,species};colors.clear();drawTree(c,a,season,scale,null,0);assert.ok(colors.has(BARK[species][1]));frames++;
 for(const t of [0,100,HIT_MS,HIT_MS+400,HIT_MS+FALL_MS,settled-r.at]){colors.clear();drawTree(c,a,season,scale,r,r.at+t);assert.ok(colors.has(BARK[species][1]));frames++;}
 const m=new Map([[a.id,r]]),pos={x:12.5,y:11.5};
 assert.equal(selectTarget([a],m,settled,pos,scale,a.id,'stump').point.kind,'stump');assert.equal(selectTarget([a],m,settled,pos,scale,a.id,'log').point.kind,'log');
 const a1=strike(r,settled,1,'stump'),a2=strike(a1,settled+DURATION,1,'stump'),b1=strike(a2,settled+2*DURATION,1,'log'),b2=strike(b1,settled+3*DURATION,1,'log');
 for(const q of [a1,a2,b1,b2])for(const t of [0,100,300]){drawTree(c,a,season,scale,q,Math.max(q.stumpAt||0,q.logAt||0)+t);frames++;}
 colors.clear();drawTree(c,a,season,scale,b2,b2.logAt+LOG_BREAK_MS);assert.equal(colors.size,0);ops=[];
 }}
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const original=buildRegions({east,forest}),ground=groundRegions(original),a=layersFor(original.forest).find(a=>a.kind==='tree'),x=Math.floor(a.x/TILE),y=Math.ceil(a.y/TILE)-1;
 const a1=strike(r,settled,1,'stump'),a2=strike(a1,settled+DURATION,1,'stump');
 for(const [rec,now,expected] of [[r,settled,T.tree],[a2,a2.stumpAt+STUMP_BREAK_MS,T.grass]]){
 const nav=treeNavigation(original,ground,true,false,false,new Map([[a.id,rec]]),now);assert.equal(tile(nav.forest,x,y),expected);assert.equal(tile(original.forest,x,y),T.tree);navChecks+=2;
 }}
console.log(JSON.stringify({frames,draws,navChecks,orders,rootChecks}));
