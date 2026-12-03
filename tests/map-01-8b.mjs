import assert from 'node:assert/strict';
import * as old from '../mapa/map-01-7c-2c/trees-drawn.mjs';
import * as next from '../mapa/map-01-8b/trees-drawn.mjs';
import {drawOakUpper,drawOakTrunk,drawOakCut,oakRow,OAK_PALETTES} from '../mapa/map-01-8b/oak-art.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {findTestTree} from '../mapa/map-01-7/trees.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
let ops=[],draws=0,unchanged=0,frames=0,baseChecks=0,spawnChecks=0,changed=0,seams=0;
const c={fillStyle:'',globalAlpha:1,save(){ops.push(['save']);},restore(){ops.push(['restore']);},translate(...a){ops.push(['translate',...a]);},scale(...a){ops.push(['scale',...a]);},rotate(...a){ops.push(['rotate',...a]);},fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);ops.push([this.fillStyle,x,y,w,h]);draws++;}};
const capture=f=>{ops=[];f();return JSON.stringify(ops);};
let r=null;for(let i=0;i<3;i++)r=next.strike(r,i*next.DURATION+next.CONTACT,1);
const settled=r.at+next.HIT_MS+next.FALL_MS+next.IMPACT_MS,a1=next.strike(r,settled,1,'stump'),a2=next.strike(a1,settled+next.DURATION,1,'stump');
const states=[[null,0],[r,r.at+100],[r,r.at+next.HIT_MS+410],[r,settled],[a1,settled],[a2,a2.stumpAt],[a2,a2.stumpAt+next.STUMP_BREAK_MS]];
const hashes=new Set();
for(const season of ['spring','summer','autumn','winter'])for(let variant=0;variant<3;variant++){
 const a={x:100,y:100,species:'oak',variant},profile=next.profileFor('oak',variant),wood=next.BARK.oak;
 const p=capture(()=>drawOakUpper(c,season,wood,profile,variant));assert.equal(p,capture(()=>drawOakUpper(c,season,wood,profile,variant)));hashes.add(p);
 const cols=new Set(JSON.parse(p).map(op=>op[0]));
 if(season==='winter'){assert.ok(cols.has('#e5ede2'));assert.ok(!OAK_PALETTES.summer.some(x=>cols.has(x)));}else assert.ok(OAK_PALETTES[season].filter(x=>cols.has(x)).length>=4);
 assert.notEqual(capture(()=>next.drawTree(c,a,season,4,null,0)),capture(()=>old.drawTree(c,a,season,4,null,0)));changed++;
 for(const [q,t] of states){const n=capture(()=>next.drawTree(c,a,season,4,q,t));assert.equal(next.phaseAt(q,t).phase,old.phaseAt(q,t).phase);if(next.cleared(q,t))assert.equal(n,'[]');else assert.ok(n.length>2);frames++;}
 ops=[];next.drawBase(c,'oak',false,variant);const base=ops.slice();ops=[];next.drawBase(c,'oak',true,variant);assert.deepEqual(ops.slice(0,base.length),base);assert.ok(profile.roots.length>0);baseChecks++;
 for(const species of ['pine','birch','willow','cherry-ornamental'])for(const [q,t] of states){const b={...a,species};assert.equal(capture(()=>next.drawTree(c,b,season,4,q,t)),capture(()=>old.drawTree(c,b,season,4,q,t)));unchanged++;}
}
for(let v=0;v<3;v++){
 const p=next.profileFor('oak',v),wood=next.BARK.oak;
 // Check exact shared cut geometry and that upper/lower slices cover every bark row.
 const a=JSON.parse(capture(()=>drawOakTrunk(c,wood,p,v,'whole')));
 const b=JSON.parse(capture(()=>{drawOakTrunk(c,wood,p,v,'upper');drawOakTrunk(c,wood,p,v,'lower');}));
 assert.deepEqual(a.map(JSON.stringify).sort(),b.map(JSON.stringify).sort());
 const row=oakRow(p,-p.height,v);assert.ok(row.right>row.left);seams++;
}
assert.equal(hashes.size,12);assert.equal(next.phaseAt(r,settled).phase,'stump');assert.equal(next.phaseAt(a2,a2.stumpAt+next.STUMP_BREAK_MS).phase,'removed');
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const o=buildRegions({east,forest}),g=groundRegions(o),nav=next.treeNavigation(o,g,true,false,false,new Map(),0);
 const ls=next.treeLayers(layersFor(o.forest),nav.forest).filter(a=>a.species==='oak');assert.ok(findTestTree(nav.forest,ls));spawnChecks++;
}
console.log(JSON.stringify({draws,unchanged,frames,baseChecks,designs:hashes.size,spawnChecks,changed,seams}));
