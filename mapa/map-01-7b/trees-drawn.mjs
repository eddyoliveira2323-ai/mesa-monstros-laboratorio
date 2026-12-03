// MAP-01.7B — pixel-art trees, drawn with Canvas; no PNG dependency.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {SPECIES,treeLayers as previousLayers,treeNavigation as baseNavigation} from '../map-01-7/trees.mjs';
import {TOOL_SPECS} from '../../personagens/v1.0/tools.mjs';
export const AXE_TIMES=TOOL_SPECS.axe.times, CONTACT=AXE_TIMES[0]+AXE_TIMES[1], DURATION=AXE_TIMES.reduce((a,b)=>a+b,0);
export function axeFrame(elapsed){if(elapsed<0||elapsed>=DURATION)return -1;let t=elapsed;for(let i=0;i<AXE_TIMES.length;i++){if(t<AXE_TIMES[i])return i;t-=AXE_TIMES[i];}return -1;}

export function treeLayers(layers,map){return previousLayers(layers,map).map(a=>({...a,species:SPECIES.indexOf(a.species)<5?a.species:'oak'}));}
const colors={oak:['#355539','#527640','#73954d','#95b365'],pine:['#294b39','#3e6743','#5c8250','#81a365'],birch:['#536c39','#719245','#94b659','#b7cd7e'],willow:['#3a5f3b','#577d41','#7b9b4c','#a3b961'],'cherry-ornamental':['#70534e','#a36e6b','#cc9b91','#e6bcb0']};
export const BARK=Object.freeze({oak:['#503b2c','#755136','#a77b49','#c49b64'],pine:['#4f392b','#815339','#ac794a','#d5aa72'],birch:['#655b4b','#c9c4a8','#e6dfc3','#f1ead2'],willow:['#4a4934','#6b6748','#999064','#c0ad7d'],'cherry-ornamental':['#503b39','#76524d','#a77866','#cf9d81']});
export const TREE_HITS=3,LOG_HITS=2,HIT_MS=210,FALL_MS=820,IMPACT_MS=190,LOG_BREAK_MS=250;
export function phaseAt(r,now){
 if(!r)return {phase:'adult',hits:0,logHits:0,angle:0,shake:0,progress:0};
 const dt=Math.max(0,now-r.at),hits=r.hits,logHits=r.logHits||0,sign=r.direction;
 if(logHits>=LOG_HITS)return {phase:dt<LOG_BREAK_MS?'log-break':'removed',hits,logHits,angle:0,shake:0,progress:Math.min(1,dt/LOG_BREAK_MS)};
 if(logHits)return {phase:dt<HIT_MS?'log-hit':'log',hits,logHits,angle:0,shake:dt<HIT_MS?Math.sin(dt/HIT_MS*4*Math.PI)*(1-dt/HIT_MS):0,progress:Math.min(1,dt/HIT_MS)};
 if(hits<TREE_HITS||dt<HIT_MS)return {phase:dt<HIT_MS?'hit':'adult',hits,logHits,angle:0,shake:dt<HIT_MS?Math.sin(dt/HIT_MS*4*Math.PI)*1.2*(1-dt/HIT_MS):0,progress:Math.min(1,dt/HIT_MS)};
 const p=Math.min(1,(dt-HIT_MS)/FALL_MS);
 if(p<1)return {phase:'fall',hits,logHits,angle:sign*Math.PI/2*p*p,shake:0,progress:p};
 const t=dt-HIT_MS-FALL_MS;
 return {phase:t<IMPACT_MS?'impact':'log',hits,logHits,angle:sign*Math.PI/2,shake:0,progress:Math.min(1,t/IMPACT_MS)};
}
export function strike(r,now,direction=1){
 const f=phaseAt(r,now);
 if(f.phase==='adult')return {hits:f.hits+1,logHits:0,at:now,direction:direction<0?-1:1,cause:'player'};
 if(f.phase==='log')return {...r,logHits:f.logHits+1,at:now};
 return r;
}
export function cleared(r,now){return ['impact','log','log-hit','log-break','removed'].includes(phaseAt(r,now).phase);}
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
export function targetPoint(a,r,now,pos,scale=4){
 const f=phaseAt(r,now),x=a.cellX+.5,y=a.cellY+.5;
 if(!['adult','log'].includes(f.phase))return null;
 if(f.phase==='adult')return {x,y,kind:'tree'};
 const end=x+r.direction*25*(scale/4)/TILE,lo=Math.min(x,end),hi=Math.max(x,end);
 return {x:Math.max(lo,Math.min(hi,pos.x)),y,kind:'log'};
}
export function selectTarget(trees,records,now,pos,scale=4,preferred=null){
 const options=[];for(const a of trees){const r=records.get(a.id),p=targetPoint(a,r,now,pos,scale);if(!p)continue;const d=Math.hypot(p.x-pos.x,p.y-pos.y);if(d<=1.65)options.push({tree:a,point:p,d});}
 return options.sort((a,b)=>(a.tree.id===preferred?-1:0)-(b.tree.id===preferred?-1:0)||a.d-b.d||a.tree.id.localeCompare(b.tree.id))[0]||null;
}

const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
// Integer/half-pixel raster ellipses, rather than antialiased vector blobs.
function oval(c,col,x,y,rx,ry){for(let j=-Math.floor(ry*2);j<=Math.floor(ry*2);j++){const dy=j/2,dx=Math.floor(Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)))*rx*2)/2;if(dx>0)rect(c,col,x-dx,y+dy,dx*2,.5);}}
function poly(c,col,pts){const min=Math.min(...pts.map(p=>p[1])),max=Math.max(...pts.map(p=>p[1]));for(let y=min;y<max;y+=.5){const q=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[x,z]=pts[(i+1)%pts.length];if((b<=y+.25&&z>y+.25)||(z<=y+.25&&b>y+.25))q.push(a+(x-a)*(y+.25-b)/(z-b));}q.sort((a,b)=>a-b);for(let i=0;i+1<q.length;i+=2){const l=Math.ceil(q[i]*2)/2,r=Math.floor(q[i+1]*2)/2;if(r>l)rect(c,col,l,y,r-l,.5);}}}
function crown(c,p,x,y,rx,ry){oval(c,p[0],x,y,rx,ry);oval(c,p[1],x-.6,y-1,rx-1,ry-1);oval(c,p[2],x-1.5,y-2.5,rx*.72,ry*.62);oval(c,p[3],x-rx*.3,y-ry*.45,rx*.35,ry*.22);}
function standing(c,species,season){let p=colors[species]||colors.oak;if(season==='autumn'&&species!=='pine')p=['#695436','#9a7039','#c29348','#dfb66a'];if(season==='winter')p=['#4d6351','#687e6a','#a5b9ad','#e0e6da'];if(season!=='spring'&&species==='cherry-ornamental'&&season!=='winter'&&season!=='autumn')p=colors.oak;
 const birch=species==='birch',trunk=BARK[species]||BARK.oak;
 poly(c,trunk[0],[[-5,0],[-3,-5],[-2,-25],[3,-25],[3,-5],[5,0]]);poly(c,trunk[1],[[-3,-1],[-1,-24],[2,-24],[2,-4],[3,-1]]);rect(c,trunk[2],-1,-23,1,21);
 if(birch)for(let y=-19;y<-2;y+=4)rect(c,'#736855',y%3-1,y,2,.5);
 if(species!=='pine')poly(c,trunk[0],[[-1,-16],[-10,-24],[-8,-27],[2,-20],[9,-29],[11,-26],[3,-15]]);
 if(species==='pine'){
  for(const [y,w,h] of [[-23,15,24],[-34,12,22],[-45,8,17]]){poly(c,p[0],[[0,y-h],[-w,y],[w,y],[w-3,y+2],[-w+3,y+2]]);poly(c,p[1],[[0,y-h+3],[-w+2,y-1],[w-3,y-1],[2,y-5]]);poly(c,p[2],[[0,y-h+4],[-w*.65,y-3],[0,y-4]]);rect(c,p[3],-1,y-h+6,1,2);}
 }else if(species==='willow'){
  crown(c,p,-8,-30,10,13);crown(c,p,8,-30,10,13);crown(c,p,0,-39,13,13);
  for(let i=0;i<10;i++){const x=-16+i*3.5,h=10+(i*7%9);poly(c,p[i%2+1],[[x,-30],[x+2,-31],[x+1,-30+h],[x-1,-29+h]]);rect(c,p[2],x,-27,.5,h-3);}
 }else{
  const b=birch?.78:1;
  for(const [x,y,rx,ry] of [[-10,-26,11,11],[10,-28,12,12],[0,-41,13,13],[-11,-37,10,11],[8,-39,11,11],[0,-28,13,11]])crown(c,p,x*b,y*b-5*(1-b),rx*b,ry*b);
  for(const [x,y] of [[-12,-35],[-7,-43],[4,-47],[11,-33],[2,-28]]){rect(c,p[3],x*b,y*b,2,1);rect(c,p[2],x*b+2,y*b+1,2,.5);}
 }
}
function stump(c,wood){rect(c,wood[0],-4,-6,8,6);rect(c,wood[1],-3,-5,6,5);oval(c,wood[3],0,-6,4,2);oval(c,wood[1],0,-6,1,.5);}
function log(c,sign,wood,species){
 c.save();c.scale(sign,1);oval(c,'#48513645',13,1,14,2.5);
 poly(c,wood[0],[[0,-4],[2,-6],[25,-5],[27,-3],[26,1],[2,1],[0,-1]]);
 rect(c,wood[1],1,-4,25,4);rect(c,wood[2],3,-4,21,1);
 if(species==='birch')for(let x=5;x<25;x+=5)rect(c,wood[0],x,-3,.5,2);
 else for(let x=6;x<24;x+=6)rect(c,wood[0],x,-1,3,.5);
 oval(c,wood[0],0,-2,2.5,3.5);oval(c,wood[3],0,-2,2,2.5);oval(c,wood[1],0,-2,1,1.5);c.restore();
}
function chips(c,wood,x,y,sign,p,count=8){
 for(let i=0;i<count;i++){const a=(i/count)*Math.PI*2,dist=(4+i%3*3)*p;rect(c,i%2?wood[2]:wood[3],x+Math.cos(a)*dist*sign,y+Math.sin(a)*dist-8*Math.sin(p*Math.PI),1.5,1);}
}
export function drawTree(c,a,season,scale,record,now,stage='adult'){
 const f=phaseAt(record,now),s=scale/4,wood=BARK[a.species]||BARK.oak;
 if(f.phase==='removed')return true;
 c.save();c.translate(a.x,a.y);c.scale(s,s);
 if(['log','log-hit','log-break','impact'].includes(f.phase)){
  c.save();c.translate(f.shake, f.phase==='impact'?-1.6*Math.sin(Math.PI*f.progress):0);
  if(f.phase==='log-break')c.globalAlpha=1-f.progress;
  log(c,record.direction,wood,a.species);c.restore();
  if(f.phase==='impact'||f.phase==='log-hit'||f.phase==='log-break')chips(c,wood,record.direction*12,-3,record.direction,f.progress,f.phase==='log-break'?14:8);
 }else{
  const p=f.phase==='fall'?f.progress:0;
  oval(c,'#384b333b',3+((record?.direction||1)*18*p),1,16+7*p,4);
  if(stage==='stump-aged')stump(c,wood);
  else if(stage==='seed')oval(c,wood[1],0,-.5,1.5,1);
  else if(stage==='sapling'){rect(c,wood[1],-.5,-7,1,7);oval(c,'#73954d',-1,-6,2.5,2);oval(c,'#95b365',2,-9,2.5,2);}
  else{
   c.save();c.translate(f.shake,0);
   if(f.phase==='fall')c.rotate(f.angle);
   if(stage==='young')c.scale(.52,.52);
   if(f.phase==='fall'&&p>.72){
    // As the crown meets the ground, fade it into the recovered length of wood.
    c.save();c.globalAlpha=Math.max(0,(1-p)/.28);standing(c,a.species,season);c.restore();
   }else standing(c,a.species,season);
   c.restore();
   if(f.phase==='fall'&&p>.72){c.save();c.globalAlpha=(p-.72)/.28;log(c,record.direction,wood,a.species);c.restore();}
  }
  if(f.phase==='hit')chips(c,wood,-record.direction*3,-8,record.direction,f.progress);
 }
 c.restore();return true;
}
