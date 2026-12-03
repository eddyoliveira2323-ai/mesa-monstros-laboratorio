// MAP-01.8A — visual seasonal environment; no gameplay or saved state.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {seed} from '../map-01-5-3/natural.mjs';
import {noise} from '../map-01-2/surface.mjs';
import {decoration,eligible,drawDecoration,drawVegetation} from '../map-01-6/vegetation.mjs';
export const SEASONS=['spring','summer','autumn','winter'];
const grass=t=>[T.grass,T.tree,T.building,T.reserve].includes(t);
const wet=t=>t===T.river||t===T.sea;
const modes={off:0,light:.55,balanced:1,dense:1.48};
const tint={spring:[151,184,86,.17],summer:[85,132,56,.13],autumn:[182,154,83,.27],winter:[163,178,165,.43]};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const rgba=(p,a)=>'rgba('+p.slice(0,3).join(',')+','+a.toFixed(3)+')';
function near(sample,x,y,fn,r=1){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(fn(sample(x+i,y+j)))return true;return false;}
function weight(sample,x,y){
 const i=Math.floor(x-.5),j=Math.floor(y-.5),u=x-.5-i,v=y-.5-j;
 const f=(a,b)=>grass(sample(a,b))?1:0;
 return (f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v;
}
export function groundCell(c,sample,x,y,season){
 if(!grass(sample(x,y))||near(sample,x,y,wet))return 0;
 const p=tint[season]||tint.spring;let n=0;
 // Fade toward paths/plazas and keep the rounded water banks untouched.
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const xx=x+(i+.5)/4,yy=y+(j+.5)/4,w=weight(sample,xx,yy),a=p[3]*clamp((w-.35)/.65);
  if(a>.01){rect(c,rgba(p,a),x*TILE+i*2,y*TILE+j*2,2,2);n++;}
  if(season==='winter'&&w>.92){
   const snow=noise(xx,yy,4.7,851)*.72+noise(xx,yy,1.45,852)*.28;
   if(snow>.52){rect(c,snow>.66?'#e3eae2':'#c7d6ce',x*TILE+i*2,y*TILE+j*2,2,2);n++;}
   if(snow>.63&&seed(x*4+i,y*4+j,853)>.58){rect(c,'#f0f2e7',x*TILE+i*2,y*TILE+j*2,1,.5);n++;}
  }
 }
 return n;
}
export function drawSeasonGround(c,map,sample,season,enabled=true){
 let cells=0,draws=0;if(!enabled)return {cells,draws};
 for(let y=map.y;y<map.y+map.h;y++)for(let x=map.x;x<map.x+map.w;x++){
  if(!map.owns(x,y))continue;const n=groundCell(c,sample,x,y,season);if(n){cells++;draws+=n;}
 }return {cells,draws};
}
function litter(c,d,season){
 const {x,y,variant}=d;
 if(season==='autumn'){
  const p=['#a96d36','#c89b49','#8c7639'][variant];rect(c,p,x-1,y-1,1.5,.5);rect(c,p,x-.5,y-.5,1.5,.5);rect(c,'#e1b56c',x,y-1,.5,.5);return 3;
 }
 if(season==='winter'){rect(c,'#d3e0da',x-1,y-.5,2.5,1);rect(c,'#eef1e9',x-.5,y-1,1.5,.5);return 2;}
 return 0;
}
export function seasonDecoration(sample,x,y,mode,season){
 const original=decoration(sample,x,y,mode),f=modes[mode]||0;
 if(!f||sample(x,y)!==T.grass)return original;
 const safe=eligible(sample,x,y)&&!near(sample,x,y,wet);
 if(original){
  if(original.kind==='flower'&&season==='autumn')return {...original,kind:'leaf'};
  if(season==='winter'&&['flower','fern','grass'].includes(original.kind))return {...original,kind:'snow'};
  if(original.kind==='flower'&&season==='summer')return {...original,kind:'grass'};
  return original;
 }
 // Add deterministic detail clusters, avoiding routes, event spaces and banks.
 const d={variant:Math.floor(seed(x,y,856)*3),x:x*TILE+3.5,y:y*TILE+5.5,region:'forest'};
 const q=seed(x,y,854),cluster=noise(x,y,3.8,855),treeNear=near(sample,x,y,t=>t===T.tree,2);
 if(season==='autumn'&&treeNear&&!near(sample,x,y,t=>wet(t)||[T.path,T.plaza,T.field,T.bridge,T.pier,T.building].includes(t))&&q<f*.27*(.5+cluster))return {...d,kind:'leaf'};
 if(!safe)return null;
 if(season==='spring'&&q<f*.08*(.4+cluster))return {...d,kind:'flower'};
 if(season==='summer'&&q<f*.045*(.5+cluster))return {...d,kind:'grass'};
 if(season==='autumn'&&q<f*.07*(.4+cluster))return {...d,kind:'leaf'};
 if(season==='winter'&&q<f*.045*(.4+cluster))return {...d,kind:'snow'};
 return null;
}
export function drawSeasonVegetation(c,map,sample,mode,season,enabled=true){
 if(!enabled)return drawVegetation(c,map,sample,mode);
 const counts={grass:0,flower:0,reed:0,fern:0,dune:0,pebble:0,shell:0,leaf:0,snow:0};let total=0,draws=0;
 if(mode==='off')return {counts,total,draws};
 for(let y=map.y;y<map.y+map.h;y++)for(let x=map.x;x<map.x+map.w;x++){
  if(!map.owns(x,y))continue;const d=seasonDecoration(sample,x,y,mode,season);if(!d)continue;
  counts[d.kind]++;total++;draws+=['leaf','snow'].includes(d.kind)?litter(c,d,season):drawDecoration(c,d);
 }return {counts,total,draws};
}
const leafColors={spring:['#9ac653','#6eaa3e','#b7d36d'],summer:['#588838','#3f7131','#86ad49'],autumn:['#b8984c','#a7733e','#788139'],winter:['#edf3ea','#c8ddd8','#81a69a']};
export const MAX_AGE=1100;
export function makeBurst(a,season,scale,at,hit=1){
 const pine=a.species==='pine',bare=season==='winter'&&!['pine','willow'].includes(a.species),snow=season==='winter',count=bare?5:snow?12:8,s=scale/4;
 const col=leafColors[season]||leafColors.spring;
 return {at,region:a.region,particles:Array.from({length:count},(_,i)=>{
  const q=k=>seed(a.cellX*17+i,a.cellY*13+hit,k);
  const x=(q(861)-.5)*(pine?21:28)*s,y=-(21+q(862)*25)*s;
  return {x:a.x+x,y:a.y+y,ground:a.y+(q(863)-.5)*6*s,vx:(q(864)-.5)*22*s,vy:5+q(865)*7,kind:snow&&(i%4!==0||bare)?'snow':pine?'needle':'leaf',
   col:snow&&i%4===0&&!bare?'#49764b':a.species==='cherry-ornamental'&&season==='spring'?'#ecc0bc':col[i%3],s};
 })};
}
export function particleAt(p,elapsed){
 if(elapsed<0||elapsed>=MAX_AGE)return null;const t=elapsed/1000;
 return {x:p.x+p.vx*t+Math.sin(t*8+p.x)*1.3*p.s,y:Math.min(p.ground,p.y+(p.vy*t+45*t*t)*p.s),alpha:clamp((MAX_AGE-elapsed)/240),kind:p.kind,col:p.col,s:p.s};
}
export function drawBursts(c,bursts,view,now,region){
 let n=0;for(const b of bursts){if(b.region!==region)continue;for(const p of b.particles){const q=particleAt(p,now-b.at);if(!q)continue;
 const z=view.z,u=q.s*z,x=view.x+q.x*z,y=view.y+q.y*z;c.save();c.globalAlpha=q.alpha;
 rect(c,q.col,x,y,q.kind==='needle'?1.5*u:u,.5*u);
 if(q.kind!=='needle')rect(c,q.col,x+.5*u,y+.5*u,.5*u,.5*u);
 c.restore();n++;
 }}return n;
}
