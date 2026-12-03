import assert from 'node:assert/strict';
import {AXE_TIMES,CONTACT,DURATION,axeFrame,phaseAt,strike,drawTree,BARK,TREE_HITS,LOG_HITS,HIT_MS,FALL_MS,IMPACT_MS,LOG_BREAK_MS,cleared,selectTarget,treeNavigation} from '../mapa/map-01-7b/trees-drawn.mjs';
import {T,TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
assert.equal(CONTACT,360);assert.equal(DURATION,640);assert.equal(axeFrame(CONTACT),2);
let rec=null;for(let i=0;i<TREE_HITS;i++)rec=strike(rec,i*DURATION+CONTACT,1);
const last=rec.at;assert.equal(phaseAt(rec,last).phase,'hit');assert.equal(phaseAt(rec,last+HIT_MS).phase,'fall');assert.equal(phaseAt(rec,last+HIT_MS+FALL_MS).phase,'impact');assert.ok(cleared(rec,last+HIT_MS+FALL_MS));const logAt=last+HIT_MS+FALL_MS+IMPACT_MS;assert.equal(phaseAt(rec,logAt).phase,'log');
let log1=strike(rec,logAt, -1);assert.equal(log1.direction,1);assert.equal(log1.logHits,1);assert.equal(strike(log1,logAt+1),log1);let log2=strike(log1,logAt+DURATION);assert.equal(phaseAt(log2,log2.at).phase,'log-break');assert.equal(phaseAt(log2,log2.at+LOG_BREAK_MS).phase,'removed');assert.equal(strike(log2,log2.at+LOG_BREAK_MS),log2);
let frames=0,draws=0,colors=new Set();
const c={save(){},restore(){},translate(){},scale(){},rotate(){},fillStyle:'',globalAlpha:1,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);colors.add(this.fillStyle);draws++;}};
for(const species of Object.keys(BARK))for(const season of ['spring','summer','autumn','winter'])for(const scale of [3,4,5]){
 const a={id:'tree-12-10',cellX:12,cellY:10,x:100,y:88,species};
 colors.clear();drawTree(c,a,season,scale,null,0);assert.ok(colors.has(BARK[species][0])&&colors.has(BARK[species][1]));frames++;
 for(const t of [0,100,HIT_MS,HIT_MS+400,HIT_MS+FALL_MS-1,HIT_MS+FALL_MS,HIT_MS+FALL_MS+IMPACT_MS]){colors.clear();drawTree(c,a,season,scale,rec,last+t);if(t===HIT_MS+FALL_MS+IMPACT_MS)assert.ok(colors.has(BARK[species][0])&&colors.has(BARK[species][1]));frames++;}
 colors.clear();drawTree(c,a,season,scale,log2,log2.at+LOG_BREAK_MS);assert.equal(colors.size,0);
 assert.ok(selectTarget([a],new Map([[a.id,rec]]),logAt,{x:12.5,y:11.5},scale));assert.equal(selectTarget([a],new Map([[a.id,log2]]),log2.at+LOG_BREAK_MS,{x:12.5,y:11.5},scale),null);
}
let navChecks=0;for(const east of [false,true])for(const forest of ['improvised','restored']){
 const original=buildRegions({east,forest}),ground=groundRegions(original),a=layersFor(original.forest).find(a=>a.kind==='tree'),x=Math.floor(a.x/TILE),y=Math.ceil(a.y/TILE)-1;
 const records=new Map([[a.id,rec]]);const before=treeNavigation(original,ground,true,false,false,records,last);const after=treeNavigation(original,ground,true,false,false,records,logAt);
 assert.equal(tile(before.forest,x,y),T.tree);assert.equal(tile(after.forest,x,y),T.grass);assert.equal(tile(original.forest,x,y),T.tree);navChecks+=3;
}
console.log(JSON.stringify({frames,draws,navChecks}));
