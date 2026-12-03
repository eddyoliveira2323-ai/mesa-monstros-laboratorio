import assert from 'node:assert/strict';
import * as old from '../mapa/map-01-8b/trees-drawn.mjs';
import * as next from '../mapa/map-01-8c/trees-drawn.mjs';
import {drawOakUpper,drawOakTrunk,oakRow,FLOWERS} from '../mapa/map-01-8c/oak-art.mjs';
import {drawPineUpper,drawPineTrunk,trunkRow} from '../mapa/map-01-8c/pine-art.mjs';
let ops=[],draws=0,poses=0,seams=0,frames=0,unchanged=0;
const c={fillStyle:'',globalAlpha:1,save(){ops.push(['save']);},restore(){ops.push(['restore']);},translate(...a){ops.push(['translate',...a]);},scale(...a){ops.push(['scale',...a]);},rotate(...a){ops.push(['rotate',...a]);},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const capture=f=>{ops=[];f();return JSON.stringify(ops);};
const seasons=['spring','summer','autumn','winter'];
let r=null;for(let i=0;i<3;i++)r=next.strike(r,i*next.DURATION+next.CONTACT,1);
const settled=r.at+next.HIT_MS+next.FALL_MS+next.IMPACT_MS,a1=next.strike(r,settled,1,'stump'),a2=next.strike(a1,settled+next.DURATION,1,'stump');
const states=[[null,0],[r,r.at+100],[r,r.at+next.HIT_MS+410],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+next.STUMP_BREAK_MS]];
for(const species of ['oak','pine'])for(let v=0;v<3;v++){
 const wood=next.BARK[species],upper=species==='oak'?drawOakUpper:drawPineUpper,trunk=species==='oak'?drawOakTrunk:drawPineTrunk,row=species==='oak'?oakRow:trunkRow;
 for(const season of seasons){
  const signatures=new Set();
  for(const pose of next.POSES){
   const p=next.profileFor(species,v,pose),a={x:100,y:100,species,variant:v,pose};
   const img=capture(()=>upper(c,season,wood,p,v));assert.equal(img,capture(()=>upper(c,season,wood,p,v)));signatures.add(img);
   if(species==='oak'&&season==='spring')assert.ok(JSON.parse(img).filter(o=>FLOWERS.includes(o[0])).length>40);
   for(const [q,t] of states){const n=capture(()=>next.drawTree(c,a,season,4,q,t));assert.equal(next.phaseAt(q,t).phase,old.phaseAt(q,t).phase);if(next.cleared(q,t))assert.equal(n,'[]');else assert.ok(n.length>2);frames++;}
   if(season==='spring'){
    const full=JSON.parse(capture(()=>trunk(c,wood,p,v,'whole'))),split=JSON.parse(capture(()=>{trunk(c,wood,p,v,'upper');trunk(c,wood,p,v,'lower');}));
    assert.deepEqual(full.map(JSON.stringify).sort(),split.map(JSON.stringify).sort());
    const b=JSON.parse(capture(()=>next.drawBase(c,species,false,v,pose))),cut=JSON.parse(capture(()=>next.drawBase(c,species,true,v,pose)));assert.deepEqual(cut.slice(0,b.length),b);
    assert.ok(row(p,-p.height,v).right>row(p,-p.height,v).left);seams++;
   }
  }assert.equal(signatures.size,3);poses+=3;
 }
}
for(const species of ['birch','willow','cherry-ornamental'])for(const season of seasons)for(let v=0;v<3;v++)for(const [q,t] of states){
 const a={x:100,y:100,species,variant:v,pose:'left'};assert.equal(capture(()=>next.drawTree(c,a,season,4,q,t)),capture(()=>old.drawTree(c,a,season,4,q,t)));unchanged++;
}
const distribution=new Set();for(let x=0;x<180;x++)for(let y=0;y<39;y++){const p=next.poseFor(x,y);assert.equal(p,next.poseFor(x,y));distribution.add(p);}assert.equal(distribution.size,3);
console.log(JSON.stringify({draws,poses,seams,frames,unchanged,coordinateChecks:180*39}));
