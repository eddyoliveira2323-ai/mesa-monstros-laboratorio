import assert from 'node:assert/strict';
import * as old from '../mapa/map-01-8c-1/trees-drawn.mjs';
import * as next from '../mapa/map-01-8c-2/trees-drawn.mjs';
import {drawOakUpper,FLOWER_CENTER,FLOWERS,springTone} from '../mapa/map-01-8c-2/oak-art.mjs';
import {petalAt,drawPetals,MAX_PETALS} from '../mapa/map-01-8c-1/petals.mjs';
let ops=[],draws=0,designs=0,unchanged=0,petalFrames=0,minFlowers=Infinity,maxFlowers=0;
const c={fillStyle:'',globalAlpha:1,save(){ops.push(['save']);},restore(){ops.push(['restore']);},translate(...a){ops.push(['translate',...a]);},scale(...a){ops.push(['scale',...a]);},rotate(...a){ops.push(['rotate',...a]);},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const capture=f=>{ops=[];f();return JSON.stringify(ops);};
let r=null;for(let i=0;i<3;i++)r=next.strike(r,i*next.DURATION+next.CONTACT,1);
const settled=r.at+next.HIT_MS+next.FALL_MS+next.IMPACT_MS,a1=next.strike(r,settled,1,'stump'),a2=next.strike(a1,settled+next.DURATION,1,'stump');
const states=[[null,0],[r,r.at+100],[r,r.at+next.HIT_MS+410],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+next.STUMP_BREAK_MS]];
for(let v=0;v<3;v++)for(const pose of next.POSES){
 const a={x:100,y:100,species:'oak',variant:v,pose},p=next.profileFor('oak',v,pose);
 const img=capture(()=>drawOakUpper(c,'spring',next.BARK.oak,p,v));assert.equal(img,capture(()=>drawOakUpper(c,'spring',next.BARK.oak,p,v)));
 const flowers=JSON.parse(img).filter(o=>o[0]===FLOWER_CENTER);assert.ok(flowers.length>=15&&flowers.length<=52);minFlowers=Math.min(minFlowers,flowers.length);maxFlowers=Math.max(maxFlowers,flowers.length);designs++;
 assert.notEqual(capture(()=>next.drawTree(c,a,'spring',4,null,0)),capture(()=>old.drawTree(c,a,'spring',4,null,0)));
 for(const species of ['oak','pine','birch','willow','cherry-ornamental'])for(const season of ['spring','summer','autumn','winter'])for(const [q,t] of states){
  if(species==='oak'&&season==='spring'&&!['stump','stump-hit','stump-break','impact','removed'].includes(next.phaseAt(q,t).phase))continue;
  const b={...a,species};assert.equal(capture(()=>next.drawTree(c,b,season,4,q,t)),capture(()=>old.drawTree(c,b,season,4,q,t)));unchanged++;
 }
}
const trees=Array.from({length:100},(_,i)=>({id:'t'+i,species:'oak',cellX:i%10,cellY:Math.floor(i/10),x:120+i%10*8,y:120+Math.floor(i/10)*8}));
const records=new Map(),view={x:0,y:0,z:1};
let total=0;
for(let t=0;t<=12000;t+=100){
 const n=drawPetals(c,trees,records,next.phaseAt,view,400,400,t,4,'spring',true,'adult');assert.ok(n<=MAX_PETALS);total+=n;petalFrames++;
 assert.equal(drawPetals(c,trees,records,next.phaseAt,view,400,400,t,4,'winter',true,'adult'),0);
 assert.equal(drawPetals(c,trees,records,next.phaseAt,view,400,400,t,4,'spring',false,'adult'),0);
 assert.equal(drawPetals(c,trees,records,next.phaseAt,view,400,400,t,4,'spring',true,'sapling'),0);
 assert.equal(drawPetals(c,trees,new Map(trees.map(a=>[a.id,r])),next.phaseAt,view,400,400,settled+t,4,'spring',true,'adult'),0);
}
assert.ok(total>0);
// No fixed phase in the shade field. Across hundreds of fans, adjacent rows
// should not show a systematic dark band every third row.
const sums=[0,0,0],nums=[0,0,0];let paletteChecks=0;
for(let k=0;k<100;k++)for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){
 const d=1-Math.hypot(x/12,y/12);if(d<.15)continue;
 const tone=springTone(x,y,0,0,12,12,d,k);
 assert.ok(Number.isInteger(tone)&&tone>=0&&tone<=5);
 const phase=(y+12)%3;sums[phase]+=tone;nums[phase]++;paletteChecks++;
}
const means=sums.map((v,i)=>v/nums[i]);assert.ok(Math.max(...means)-Math.min(...means)<.18);

console.log(JSON.stringify({draws,designs,unchanged,petalFrames,minFlowers,maxFlowers,paletteChecks,rowPhaseMeans:means}));
