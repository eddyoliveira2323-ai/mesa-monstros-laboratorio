import assert from 'node:assert/strict';
import {AXE_TIMES,CONTACT,DURATION,axeFrame,phaseAt,strike,drawTree} from '../mapa/map-01-7a/trees-drawn.mjs';
import {TOOL_SPECS,toolPose} from '../personagens/v1.0/tools.mjs';
import {DEFAULT_STATE} from '../personagens/v1.0/palette.mjs';
assert.equal(AXE_TIMES,TOOL_SPECS.axe.times);assert.equal(CONTACT,360);assert.equal(DURATION,640);assert.equal(axeFrame(359),1);assert.equal(axeFrame(360),2);assert.equal(axeFrame(640),-1);
let poses=0,draws=0,frames=0;
for(const dir of ['up','down','left','right'])for(let f=0;f<4;f++){assert.equal(toolPose(dir,'axe',f,DEFAULT_STATE).contact,f===2);poses++;}
let rec=null;for(let i=0;i<3;i++)rec=strike(rec,i*DURATION+CONTACT,1);
assert.equal(rec.hits,3);assert.equal(phaseAt(rec,rec.at+760).phase,'stump');
const c={save(){},restore(){},translate(){},scale(){},rotate(){},fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);draws++;}};
for(const species of ['oak','pine','birch','willow','cherry-ornamental'])for(const season of ['spring','summer','autumn','winter'])for(const scale of [3,4,5]){
 const a={x:100,y:100,species};for(const stage of ['seed','sapling','young','adult','stump-aged']){drawTree(c,a,season,scale,null,0,stage);frames++;}
 for(const t of [0,120,240,480,759,760,900]){drawTree(c,a,season,scale,rec,rec.at+t);frames++;}
}
console.log(JSON.stringify({poses,frames,draws}));
