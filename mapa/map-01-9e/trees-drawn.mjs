// MAP-01.9E — pixel-art trees, drawn with Canvas; no PNG dependency.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {SPECIES,treeLayers as previousLayers,treeNavigation as baseNavigation} from '../map-01-7/trees.mjs';
import {paintUpper} from '../map-01-7c-1/tree-art.mjs';
import {paintPineUpper,drawPineTrunk,drawPineCut} from '../map-01-8c/pine-art.mjs';
import {paintOakUpper,drawOakTrunk,drawOakCut} from '../map-01-8c-2/oak-art.mjs';
import {paintBirchUpper,drawBirchTrunk,drawBirchCut,birchRow} from '../map-01-8d-4/birch-art.mjs';
import {paintWillowUpper,drawWillowTrunk,drawWillowCut,willowRow} from '../map-01-8e-3/willow-art.mjs';
import {paintCherryUpper,drawCherryTrunk,drawCherryCut,cherryRow} from '../map-01-8f-1/cherry-art.mjs';
import {paintAppleUpper,drawAppleTrunk,drawAppleCut,appleRow,appleFruitSites,drawAppleSeed,drawAppleSapling} from '../map-01-9a/apple-art.mjs';
import {paintOrangeUpper,drawOrangeTrunk,drawOrangeCut,orangeRow,orangeFruitSites,drawOrangeSeed,drawOrangeSapling} from '../map-01-9b/orange-art.mjs';
import {paintPearUpper,drawPearTrunk,drawPearCut,pearRow,pearFruitSites,drawPearSeed,drawPearSapling} from '../map-01-9c/pear-art.mjs';
import {paintPlumUpper,drawPlumTrunk,drawPlumCut,plumRow,plumFruitSites,drawPlumSeed,drawPlumSapling} from '../map-01-9d/plum-art.mjs';
import {paintPeachUpper,drawPeachTrunk,drawPeachCut,peachRow,peachFruitSites,drawPeachSeed,drawPeachSapling} from './peach-art.mjs';
import {FRUIT_SPECIES,fruitStage,drawFruitOverlay,drawHarvest} from './orchard.mjs';
import {TOOL_SPECS} from '../../personagens/v1.0/tools.mjs';
export const AXE_TIMES=TOOL_SPECS.axe.times, CONTACT=AXE_TIMES[0]+AXE_TIMES[1], DURATION=AXE_TIMES.reduce((a,b)=>a+b,0);
export function axeFrame(elapsed){if(elapsed<0||elapsed>=DURATION)return -1;let t=elapsed;for(let i=0;i<AXE_TIMES.length;i++){if(t<AXE_TIMES[i])return i;t-=AXE_TIMES[i];}return -1;}

export function variantFor(x,y){let n=Math.imul(x+17,374761393)^Math.imul(y+53,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)%3;}
export const POSES=['front','left','right'];
export function poseFor(x,y){let n=Math.imul(x+109,1597334677)^Math.imul(y+67,3812015801);n=Math.imul(n^(n>>>15),2246822519);return POSES[(n>>>0)%3];}
export function treeLayers(layers,map){return previousLayers(layers,map).map(a=>({...a,species:SPECIES.indexOf(a.species)<5||FRUIT_SPECIES.includes(a.species)?a.species:'oak',variant:variantFor(a.cellX,a.cellY),pose:poseFor(a.cellX,a.cellY)}));}
const colors={oak:['#355539','#527640','#73954d','#95b365'],pine:['#294b39','#3e6743','#5c8250','#81a365'],birch:['#536c39','#719245','#94b659','#b7cd7e'],willow:['#3a5f3b','#577d41','#7b9b4c','#a3b961'],'cherry-ornamental':['#70534e','#a36e6b','#cc9b91','#e6bcb0']};
export const BARK=Object.freeze({oak:['#4c2e1c','#85502a','#ba803e','#deb674'],pine:['#4b2e1c','#80502a','#b57a3c','#d9ad68'],birch:['#49463b','#d0cbb0','#f2edd6','#e5cba0'],willow:['#4b3523','#80603a','#b08b54','#d6b882'],'cherry-ornamental':['#4b2924','#85503d','#b77c55','#d3a479'],apple:['#4d2f1e','#82502c','#b67a44','#d9b279'],orange:['#514024','#806437','#b48d50','#dbbc82'],pear:['#51402d','#866039','#b88c53','#dcc08a'],plum:['#49302b','#785044','#ad7859','#d3a980'],peach:['#4d3025','#8b573b','#bc8457','#e0b58b']});
export const TREE_HITS=3,STUMP_HITS=2,HIT_MS=210,FALL_MS=820,IMPACT_MS=190,STUMP_BREAK_MS=280;
export const PROFILES=Object.freeze({
 oak:{width:4.5,height:7,roots:[[[-3,0],[-6,2],[-4,2.5],[-.5,0]],[[2,-1],[6.5,1.5],[4.5,2.5],[.5,0]],[[-1,0],[-2,2.5],[1,2.5],[2,0]]]},
 pine:{width:3.2,height:5.5,roots:[]},birch:{width:4.0,height:6,roots:[[[-3,-3],[-5,0],[-8,1],[-4,1.5],[-1,0]],[[2,-3],[5,0],[8,1.2],[4,1.5],[1,0]],[[-1,-1],[-2,2],[1,2],[2,0]]]},
 willow:{width:4.9,height:8,roots:[[[-3,-2],[-9,2],[-7,3],[-1,0]],[[3,-2],[10,1.5],[8,3],[1,0]],[[-1,-1],[-3,3],[1,3.5],[3,0]]]},
 'cherry-ornamental':{width:4.5,height:7,roots:[]},apple:{width:3.5,height:6,roots:[]},orange:{width:3.3,height:6,roots:[]},pear:{width:3.2,height:6.5,roots:[]},plum:{width:3.6,height:6,roots:[]},peach:{width:3.4,height:5.5,roots:[]}
});
export function profileFor(species,variant=0,pose='front'){
 const p=PROFILES[species]||PROFILES.oak,scale=[1,.92,1.09][variant]||1,side=[1,.86,1.12][variant]||1;
 const a=['oak','pine','birch','willow','cherry-ornamental','apple','orange','pear','plum','peach'].includes(species)?(pose==='left'?-1:pose==='right'?1:0):0;
 return {width:p.width*scale,height:p.height,pose:a?pose:'front',roots:p.roots.map((root,i)=>root.map(([x,y])=>[x*scale*(i===0?side:1/side)*(a?(a*x>0?1.13:.83):1),y*(i===1?side:1)*(a?(a*x>0?1.13:.88):1)]))};
}
function part(hits,at,limit,breakMs,now){
 if(!hits)return {phase:'idle',progress:0,shake:0};
 const dt=Math.max(0,now-at),breaking=hits>=limit,p=Math.min(1,dt/(breaking?breakMs:HIT_MS));
 return {phase:p>=1?(breaking?'removed':'idle'):(breaking?'break':'hit'),progress:p,shake:breaking?0:Math.sin(p*4*Math.PI)*(1-p)};
}
export function phaseAt(r,now){
 const hits=r?.hits||0,stumpHits=r?.stumpHits||0;
 const q={hits,stumpHits,angle:0,shake:0,progress:0,stumpPhase:'absent',stumpProgress:0,stumpShake:0};
 if(!r)return {...q,phase:'adult'};
 const dt=Math.max(0,now-r.at);
 if(hits<TREE_HITS||dt<HIT_MS)return {...q,phase:dt<HIT_MS?'hit':'adult',shake:dt<HIT_MS?Math.sin(dt/HIT_MS*4*Math.PI)*1.2*(1-dt/HIT_MS):0,progress:Math.min(1,dt/HIT_MS)};
 const p=Math.min(1,(dt-HIT_MS)/FALL_MS);
 if(p<1)return {...q,phase:'fall',angle:r.direction*Math.PI/2*p*p,progress:p,stumpPhase:'idle'};
 const impact=dt-HIT_MS-FALL_MS,st=part(stumpHits,r.stumpAt,STUMP_HITS,STUMP_BREAK_MS,now);
 return {...q,phase:impact<IMPACT_MS?'impact':st.phase==='removed'?'removed':st.phase==='break'?'stump-break':st.phase==='hit'?'stump-hit':'stump',angle:r.direction*Math.PI/2,progress:Math.min(1,impact/IMPACT_MS),stumpPhase:st.phase,stumpProgress:st.progress,stumpShake:st.shake};
}
export function strike(r,now,direction=1,kind='tree'){
 const f=phaseAt(r,now);
 if(kind==='tree'&&f.phase==='adult')return {hits:f.hits+1,stumpHits:0,at:now,direction:direction<0?-1:1,cause:'player'};
 if(kind==='stump'&&f.phase==='stump')return {...r,stumpHits:f.stumpHits+1,stumpAt:now};
 return r;
}
export function cleared(r,now){return phaseAt(r,now).phase==='removed';}
export function treeNavigation(original,ground,active,volumes,collision,records,now){
 const nav=baseNavigation(original,ground,active,volumes,collision);
 if(!records?.size||!active)return nav;
 const result={...nav};
 for(const [id,m] of Object.entries(nav)){
  let cells=null;for(const [key,r] of records){if(!cleared(r,now))continue;const match=/^tree-(\d+)-(\d+)$/.exec(key);if(!match)continue;const x=Number(match[1]),y=Number(match[2]);if(!m.owns(x,y))continue;
  if(!cells)cells=m.cells.slice();const i=(y-m.y)*m.w+x-m.x;if(cells[i]===T.tree)cells[i]=T.grass;
  }if(cells)result[id]={...m,cells};
 }return result;
}
export function targetPoints(a,r,now){
 const f=phaseAt(r,now),x=a.cellX+.5,y=a.cellY+.5;
 return f.phase==='adult'?[{x,y,kind:'tree'}]:f.phase==='stump'?[{x,y,kind:'stump'}]:[];
}
export function selectTarget(trees,records,now,pos,scale=4,preferred=null){
 const options=[];for(const a of trees)for(const p of targetPoints(a,records.get(a.id),now,pos,scale)){
 const d=Math.hypot(p.x-pos.x,p.y-pos.y);if(d<=1.85)options.push({tree:a,point:p,d});}
 return options.sort((a,b)=>(a.tree.id===preferred?-1:0)-(b.tree.id===preferred?-1:0)||a.d-b.d||a.tree.id.localeCompare(b.tree.id))[0]||null;
}

const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
// Integer/half-pixel raster ellipses, rather than antialiased vector blobs.
function oval(c,col,x,y,rx,ry){for(let j=-Math.floor(ry*2);j<=Math.floor(ry*2);j++){const dy=j/2,dx=Math.floor(Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)))*rx*2)/2;if(dx>0)rect(c,col,x-dx,y+dy,dx*2,.5);}}
function poly(c,col,pts){const min=Math.min(...pts.map(p=>p[1])),max=Math.max(...pts.map(p=>p[1]));for(let y=min;y<max;y+=.5){const q=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[x,z]=pts[(i+1)%pts.length];if((b<=y+.25&&z>y+.25)||(z<=y+.25&&b>y+.25))q.push(a+(x-a)*(y+.25-b)/(z-b));}q.sort((a,b)=>a-b);for(let i=0;i+1<q.length;i+=2){const l=Math.ceil(q[i]*2)/2,r=Math.floor(q[i+1]*2)/2;if(r>l)rect(c,col,l,y,r-l,.5);}}}
function crown(c,p,x,y,rx,ry){oval(c,p[0],x,y,rx,ry);oval(c,p[1],x-.6,y-1,rx-1,ry-1);oval(c,p[2],x-1.5,y-2.5,rx*.72,ry*.62);oval(c,p[3],x-rx*.3,y-ry*.45,rx*.35,ry*.22);}
// The adult and stump share exactly the same lower trunk and root mesh.
export function drawBase(c,species,cut=false,variant=0,pose='front'){
 const wood=BARK[species]||BARK.oak,profile=profileFor(species,variant,pose),{width:w,height:h,roots}=profile;
 if(species==='peach'){drawPeachTrunk(c,wood,profile,variant,'lower');if(cut)drawPeachCut(c,wood,profile,variant);return;}
 if(species==='plum'){drawPlumTrunk(c,wood,profile,variant,'lower');if(cut)drawPlumCut(c,wood,profile,variant);return;}
 if(species==='pear'){drawPearTrunk(c,wood,profile,variant,'lower');if(cut)drawPearCut(c,wood,profile,variant);return;}
 if(species==='orange'){drawOrangeTrunk(c,wood,profile,variant,'lower');if(cut)drawOrangeCut(c,wood,profile,variant);return;}
 if(species==='apple'){drawAppleTrunk(c,wood,profile,variant,'lower');if(cut)drawAppleCut(c,wood,profile,variant);return;}
 if(species==='cherry-ornamental'){drawCherryTrunk(c,wood,profile,variant,'lower');if(cut)drawCherryCut(c,wood,profile,variant);return;}
 if(species==='willow'){drawWillowTrunk(c,wood,profile,variant,'lower');if(cut)drawWillowCut(c,wood,profile,variant);return;}
 if(species==='birch'){drawBirchTrunk(c,wood,profile,variant,'lower');if(cut)drawBirchCut(c,wood,profile,variant);return;}
 if(species==='oak'){drawOakTrunk(c,wood,profile,variant,'lower');if(cut)drawOakCut(c,wood,profile,variant);return;}
 if(species==='pine'){drawPineTrunk(c,wood,profile,variant,'lower');if(cut)drawPineCut(c,wood,profile,variant);return;}
 for(const root of roots){poly(c,wood[0],root);poly(c,wood[1],root.map(([x,y])=>[x*.87,y*.78]));}
 poly(c,wood[0],[[-w,0],[-w*.76,-h*.35],[-w*.64,-h],[w*.64,-h],[w*.75,-h*.48],[w,0],[w*.35,.5],[-w*.4,.5]]);
 poly(c,wood[1],[[-w+.7,-.5],[-w*.54,-h*.44],[-w*.48,-h],[w*.45,-h],[w*.52,-h*.44],[w-.8,-.5]]);
 // Short, staggered bark streaks; same mesh and markings in the stump.
 for(let j=0;j<3;j++){
  const yy=-h+1+j*(h-2)/3;
  rect(c,wood[2],-w*.42+(j%2)*.5,yy,.5,Math.max(.5,(h-2)/3-.4));
  rect(c,wood[0],w*.28-(j%2)*.5,yy+.5,.5,Math.max(.5,(h-2)/3-1));
 }
 if(species==='birch'){rect(c,wood[0],-w*.48,-h*.75,w*.65,.55);rect(c,wood[0],.2,-h*.38,w*.55,.5);}
 if(cut){
  oval(c,wood[0],0,-h,w*.73,2.5);oval(c,wood[3],0,-h,w*.61,1.95);
  oval(c,wood[2],.15,-h,w*.46,1.45);oval(c,wood[3],-.1,-h-.05,w*.34,1.05);
  oval(c,wood[1],0,-h,w*.19,.65);oval(c,wood[3],0,-h,.5,.45);
 }
}
function standing(c,species,season,upperOnly=false,variant=0,pose='front',fruit='empty') {
 if(!upperOnly)drawBase(c,species,false,variant,pose);
 if(species==='peach'){const p=profileFor(species,variant,pose);paintPeachUpper(c,season,BARK.peach,p,variant);drawFruitOverlay(c,peachFruitSites(p,variant,season),fruit,species);}
 else if(species==='plum'){const p=profileFor(species,variant,pose);paintPlumUpper(c,season,BARK.plum,p,variant);drawFruitOverlay(c,plumFruitSites(p,variant,season),fruit,species);}
 else if(species==='pear'){const p=profileFor(species,variant,pose);paintPearUpper(c,season,BARK.pear,p,variant);drawFruitOverlay(c,pearFruitSites(p,variant,season),fruit,species);}
 else if(species==='orange'){const p=profileFor(species,variant,pose);paintOrangeUpper(c,season,BARK.orange,p,variant);drawFruitOverlay(c,orangeFruitSites(p,variant,season),fruit,species);}
 else if(species==='apple'){const p=profileFor(species,variant,pose);paintAppleUpper(c,season,BARK.apple,p,variant);drawFruitOverlay(c,appleFruitSites(p,variant,season),fruit);}
 else if(species==='cherry-ornamental')paintCherryUpper(c,season,BARK['cherry-ornamental'],profileFor(species,variant,pose),variant);
 else if(species==='willow')paintWillowUpper(c,season,BARK.willow,profileFor(species,variant,pose),variant);
 else if(species==='birch')paintBirchUpper(c,season,BARK.birch,profileFor(species,variant,pose),variant);
 else if(species==='oak')paintOakUpper(c,season,BARK.oak,profileFor(species,variant,pose),variant);
 else if(species==='pine')paintPineUpper(c,season,BARK.pine,profileFor(species,variant,pose),variant);
 else paintUpper(c,species,season,BARK[species]||BARK.oak,profileFor(species,variant),variant);
}
function chips(c,wood,x,y,sign,p,count=8){
 for(let i=0;i<count;i++){const a=(i/count)*Math.PI*2,dist=(4+i%3*3)*p;rect(c,i%2?wood[2]:wood[3],x+Math.cos(a)*dist*sign,y+Math.sin(a)*dist-8*Math.sin(p*Math.PI),1.5,1);}
}
function cutMark(c,wood,species,hits,sign=1,variant=0,pose='front'){
 if(!hits)return;
 if(species==='birch'||species==='willow'||species==='cherry-ornamental'||species==='apple'||species==='orange'||species==='pear'||species==='plum'||species==='peach'){
  const p=profileFor(species,variant,pose),h=p.height,{left,right}=(species==='willow'?willowRow:species==='cherry-ornamental'?cherryRow:species==='apple'?appleRow:species==='orange'?orangeRow:species==='pear'?pearRow:species==='plum'?plumRow:species==='peach'?peachRow:birchRow)(p,-h+2,variant);
  const edge=sign===1?left:right,d=Math.min((right-left)*.4,1+hits*.85);
  poly(c,wood[0],[[edge,-h+1],[edge+sign*d,-h+2],[edge,-h+4]]);
  rect(c,wood[3],sign===1?edge+.25:edge-d,-h+2,Math.max(.25,d-.25),.5);
  return;
 }
 const {width:w,height:h}=profileFor(species,variant),d=Math.min(w*.8,1+hits*.85);
 c.save();c.scale(sign,1);poly(c,wood[0],[[-w,-h+1],[-w+d,-h+2],[-w,-h+4]]);rect(c,wood[3],-w+.5,-h+2,d-.4,.5);c.restore();
}
function fragments(c,wood,x,y,sign,p){
 for(let i=0;i<6;i++){const u=(i-2.5)*3.5,dx=x+u*sign*(.7+p),dy=y+(i%2?1:-2)*p-5*Math.sin(Math.PI*p);
 c.save();c.globalAlpha=1-p;rect(c,wood[0],dx,dy,3.5,2);rect(c,wood[2],dx+.5,dy,2.5,.5);c.restore();}
}
export function drawTree(c,a,season,scale,record,now,stage='adult',fruit={}){
 const f=phaseAt(record,now),s=scale/4,wood=BARK[a.species]||BARK.oak,variant=Math.abs(a.variant||0)%3,pose=POSES.includes(a.pose)?a.pose:'front',{width:w,height:h}=profileFor(a.species,variant,pose);
 const fs=FRUIT_SPECIES.includes(a.species)?fruitStage(season,fruit.mode,stage,fruit.harvestAt):'empty';
 if(f.phase==='removed')return true;
 c.save();c.translate(a.x,a.y);c.scale(s,s);
 if(['stump','stump-hit','stump-break','impact'].includes(f.phase)){
  c.save();c.translate(f.stumpShake*.7,0);
  if(f.stumpPhase==='break'){fragments(c,wood,0,-3,1,f.stumpProgress);chips(c,wood,0,-h,1,f.stumpProgress,12);}
  else{oval(c,'#48513645',1,1,w+3,2.5);drawBase(c,a.species,true,variant,pose);cutMark(c,wood,a.species,f.stumpHits,1,variant,pose);if(f.stumpPhase==='hit')chips(c,wood,0,-h,1,f.stumpProgress);}
  c.restore();
  if(f.phase==='impact')chips(c,wood,record.direction*18,-h,record.direction,f.progress,12);
 }else{
  const p=f.phase==='fall'?f.progress:0;
  const spread=({oak:18,pine:12,birch:17,willow:31,'cherry-ornamental':19,apple:16,orange:15,pear:14,plum:18,peach:18})[a.species]||18,dx=3+(record?.direction||1)*18*p;
  oval(c,'#384b3325',dx,1,spread+7*p,4.7);
  oval(c,'#384b3324',dx-3,1.5,spread*.62+4*p,3.1);
  oval(c,'#384b3332',0,.5,w+2,2);
  if(stage==='stump-aged')drawBase(c,a.species,true,variant,pose);
  else if(stage==='seed'){if(a.species==='peach')drawPeachSeed(c,wood);else if(a.species==='plum')drawPlumSeed(c,wood);else if(a.species==='pear')drawPearSeed(c,wood);else if(a.species==='orange')drawOrangeSeed(c,wood);else if(a.species==='apple')drawAppleSeed(c,wood);else oval(c,wood[1],0,-.5,1.5,1);}
  else if(stage==='sapling'){if(a.species==='peach')drawPeachSapling(c,wood,season);else if(a.species==='plum')drawPlumSapling(c,wood,season);else if(a.species==='pear')drawPearSapling(c,wood,season);else if(a.species==='orange')drawOrangeSapling(c,wood,season);else if(a.species==='apple')drawAppleSapling(c,wood,season);else{rect(c,wood[1],-.5,-7,1,7);oval(c,'#73954d',-1,-6,2.5,2);oval(c,'#95b365',2,-9,2.5,2);}}
  else if(f.phase==='fall'){
   drawBase(c,a.species,true,variant,pose);c.save();c.translate(0,-h);c.rotate(f.angle);c.translate(0,h);standing(c,a.species,season,true,variant,pose,fs);c.restore();
  }else{
   if(stage==='young')c.scale(.52,.52);drawBase(c,a.species,false,variant,pose);
   c.save();if(a.species==='pine'||a.species==='oak'||a.species==='birch'||a.species==='willow'||a.species==='cherry-ornamental'||a.species==='apple'||a.species==='orange'||a.species==='pear'||a.species==='plum'||a.species==='peach'){c.translate(0,-h);c.rotate(f.shake*.021);c.translate(0,h);}else c.translate(f.shake,0);standing(c,a.species,season,true,variant,pose,fs);c.restore();cutMark(c,wood,a.species,f.hits,record?.direction||1,variant,pose);
  }
  if(FRUIT_SPECIES.includes(a.species)&&stage==='adult'&&f.phase==='adult')drawHarvest(c,(a.species==='peach'?peachFruitSites:a.species==='plum'?plumFruitSites:a.species==='pear'?pearFruitSites:a.species==='orange'?orangeFruitSites:appleFruitSites)(profileFor(a.species,variant,pose),variant,season),fruit.harvestAt,now,a.species);
  if(f.phase==='hit')chips(c,wood,-record.direction*3,-h,record.direction,f.progress);
 }
 c.restore();return true;
}
