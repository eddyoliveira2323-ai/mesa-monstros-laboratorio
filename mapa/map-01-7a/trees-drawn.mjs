// MAP-01.7A — pixel-art trees, drawn with Canvas; no PNG dependency.
import {TILE} from '../map-01-5-1/model.mjs';
import {SPECIES,treeLayers as previousLayers,phaseAt as oldPhase,strike as oldStrike} from '../map-01-7/trees.mjs';
import {TOOL_SPECS} from '../../personagens/v1.0/tools.mjs';
export const AXE_TIMES=TOOL_SPECS.axe.times, CONTACT=AXE_TIMES[0]+AXE_TIMES[1], DURATION=AXE_TIMES.reduce((a,b)=>a+b,0);
export function axeFrame(elapsed){if(elapsed<0||elapsed>=DURATION)return -1;let t=elapsed;for(let i=0;i<AXE_TIMES.length;i++){if(t<AXE_TIMES[i])return i;t-=AXE_TIMES[i];}return -1;}
export function phaseAt(record,now){return oldPhase(record,now);}
export function strike(record,now,direction){return oldStrike(record,now,direction);}
export function treeLayers(layers,map){return previousLayers(layers,map).map(a=>({...a,species:SPECIES.indexOf(a.species)<5?a.species:'oak'}));}
const colors={oak:['#355539','#527640','#73954d','#95b365'],pine:['#294b39','#3e6743','#5c8250','#81a365'],birch:['#536c39','#719245','#94b659','#b7cd7e'],willow:['#3a5f3b','#577d41','#7b9b4c','#a3b961'],'cherry-ornamental':['#70534e','#a36e6b','#cc9b91','#e6bcb0']};
const wood=['#503b2c','#755136','#a77b49','#c49b64'];
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
// Integer/half-pixel raster ellipses, rather than antialiased vector blobs.
function oval(c,col,x,y,rx,ry){for(let j=-Math.floor(ry*2);j<=Math.floor(ry*2);j++){const dy=j/2,dx=Math.floor(Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)))*rx*2)/2;if(dx>0)rect(c,col,x-dx,y+dy,dx*2,.5);}}
function poly(c,col,pts){const min=Math.min(...pts.map(p=>p[1])),max=Math.max(...pts.map(p=>p[1]));for(let y=min;y<max;y+=.5){const q=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[x,z]=pts[(i+1)%pts.length];if((b<=y+.25&&z>y+.25)||(z<=y+.25&&b>y+.25))q.push(a+(x-a)*(y+.25-b)/(z-b));}q.sort((a,b)=>a-b);for(let i=0;i+1<q.length;i+=2){const l=Math.ceil(q[i]*2)/2,r=Math.floor(q[i+1]*2)/2;if(r>l)rect(c,col,l,y,r-l,.5);}}}
function crown(c,p,x,y,rx,ry){oval(c,p[0],x,y,rx,ry);oval(c,p[1],x-.6,y-1,rx-1,ry-1);oval(c,p[2],x-1.5,y-2.5,rx*.72,ry*.62);oval(c,p[3],x-rx*.3,y-ry*.45,rx*.35,ry*.22);}
function standing(c,species,season){let p=colors[species]||colors.oak;if(season==='autumn'&&species!=='pine')p=['#695436','#9a7039','#c29348','#dfb66a'];if(season==='winter')p=['#4d6351','#687e6a','#a5b9ad','#e0e6da'];if(season!=='spring'&&species==='cherry-ornamental'&&season!=='winter'&&season!=='autumn')p=colors.oak;
 const birch=species==='birch',trunk=birch?['#655b4b','#c9c4a8','#e6dfc3','#f1ead2']:wood;
 poly(c,trunk[0],[[-5,0],[-3,-5],[-2,-25],[3,-25],[3,-5],[5,0]]);poly(c,trunk[1],[[-3,-1],[-1,-24],[2,-24],[2,-4],[3,-1]]);rect(c,trunk[2],-1,-23,1,21);
 if(birch)for(let y=-19;y<-2;y+=4)rect(c,'#736855',y%3-1,y,2,.5);
 poly(c,trunk[0],[[-1,-16],[-10,-24],[-8,-27],[2,-20],[9,-29],[11,-26],[3,-15]]);
 if(species==='pine'){
  for(const [y,w,h] of [[-28,15,17],[-37,12,17],[-46,8,15]]){poly(c,p[0],[[0,y-h],[-w,y],[w,y],[w-3,y+2],[-w+3,y+2]]);poly(c,p[1],[[0,y-h+3],[-w+2,y-1],[w-3,y-1],[2,y-5]]);poly(c,p[2],[[0,y-h+4],[-w*.65,y-3],[0,y-4]]);rect(c,p[3],-1,y-h+6,1,2);}
 }else if(species==='willow'){
  crown(c,p,-8,-30,10,13);crown(c,p,8,-30,10,13);crown(c,p,0,-39,13,13);
  for(let i=0;i<10;i++){const x=-16+i*3.5,h=10+(i*7%9);poly(c,p[i%2+1],[[x,-30],[x+2,-31],[x+1,-30+h],[x-1,-29+h]]);rect(c,p[2],x,-27,.5,h-3);}
 }else{
  const b=birch?.78:1;
  for(const [x,y,rx,ry] of [[-10,-26,11,11],[10,-28,12,12],[0,-41,13,13],[-11,-37,10,11],[8,-39,11,11],[0,-28,13,11]])crown(c,p,x*b,y*b-5*(1-b),rx*b,ry*b);
  for(const [x,y] of [[-12,-35],[-7,-43],[4,-47],[11,-33],[2,-28]]){rect(c,p[3],x*b,y*b,2,1);rect(c,p[2],x*b+2,y*b+1,2,.5);}
 }
}
function stump(c){oval(c,'#48513645',1,0,6,2);rect(c,wood[0],-4,-6,8,6);rect(c,wood[1],-3,-5,6,5);rect(c,wood[2],-2,-5,1,4);oval(c,wood[2],0,-6,4,2);oval(c,wood[3],0,-6,3,1.5);oval(c,wood[1],0,-6,1,.5);}
function log(c,sign){c.save();c.scale(sign,1);oval(c,'#48513645',16,1,13,2.5);rect(c,wood[0],6,-5,24,6);rect(c,wood[1],6,-4,23,4);rect(c,wood[2],8,-4,18,1);oval(c,wood[3],6,-2,2.5,3);oval(c,wood[1],6,-2,1,1.5);c.restore();}
export function drawTree(c,a,season,scale,record,now,stage='adult'){
 const f=phaseAt(record,now),s=scale/4;
 c.save();c.translate(a.x,a.y);c.scale(s,s);
 oval(c,'#384b333b',3,1,16,4);
 if(f.phase==='stump'){stump(c);log(c,record.direction);}
 else if(stage==='stump-aged')stump(c);
 else if(stage==='seed'){oval(c,wood[1],0,-.5,1.5,1);}
 else if(stage==='sapling'){rect(c,wood[1],-.5,-7,1,7);oval(c,'#73954d',-1,-6,2.5,2);oval(c,'#95b365',2,-9,2.5,2);}
 else{c.save();c.translate(f.shake,0);if(f.phase==='fall')c.rotate(f.angle);if(stage==='young')c.scale(.52,.52);standing(c,a.species,season);c.restore();}
 if(f.phase==='hit'||f.phase==='fall'&&now-record.at<180){const t=Math.max(0,now-record.at)/240;for(let i=0;i<6;i++){const d=record.direction*(i+1)*1.6*t;rect(c,i%2?wood[2]:wood[3],-record.direction*3-d,-8-i%3*2-5*Math.sin(t*Math.PI),1.5,1);}}
 c.restore();return true;
}
