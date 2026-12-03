// MAP-01.8D.1 — birch, drawn procedurally from visual reference to the original atlas.
// The canopy and winter branching share a scaffold. No PNG sampling.
export const BIRCH_PALETTES=Object.freeze({
 spring:['#29401d','#426021','#66862a','#91ad39','#b4ce58','#d5e587'],
 summer:['#20391b','#365821','#577b2b','#7a9d36','#9fbd49','#c3d96e'],
 autumn:['#68401a','#94541d','#bd7624','#e89c30','#f5bf49','#ffdf83']
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const hash=(x,y,k)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const turn=p=>p==='left'?-1:p==='right'?1:0;
const shapes=[{sx:1,sy:1,lean:0},{sx:.93,sy:1.05,lean:-1.1},{sx:1.06,sy:.97,lean:.9}];
function project(x,y,profile,v){
 const a=turn(profile.pose),s=shapes[v],d=clamp((-y-6)/45),near=a*x>0;
 return [x*s.sx*(a?(near?1.13:.85):1)+(s.lean+a*2.5)*d,y*s.sy+(a?(near?1:-.9)*Math.abs(x)/20:0)*d];
}
export function birchRow(profile,y,v=0){
 const a=turn(profile.pose),s=shapes[v],w=profile.width;
 // Solid middle section; a modest basal flare and gradual taper only near the crown.
 const flare=clamp(1+y/4.5),taper=clamp((-y-13)/19);
 const half=Math.max(.75,Math.round(w*(.80+.20*flare-.34*taper)*2)/2);
 const cx=Math.round((s.lean+a*1.7)*clamp(-y/24)*2)/2;
 return {left:cx-half,right:cx+half};
}
export function drawBirchTrunk(c,wood,profile,v=0,part='whole'){
 const h=profile.height,lo=part==='lower'?-h:-32,hi=part==='upper'?-h:.5;
 for(let y=lo;y<hi;y+=.5){
  const {left:l,right:r}=birchRow(profile,y,v);
  rect(c,wood[0],l,y,r-l,.5);
  for(let x=l+.5;x<r-.25;x+=.5){
   const u=(x-l)/(r-l);
   rect(c,u<.35?wood[2]:wood[1],x,y,.5,.5);
  }
  // Natural lenticels and dark bark scars: irregular heights, lengths and sides.
  // Shared world coordinates ensure the cut never introduces a seam.
  for(let k=0;k<12;k++){
   const yy=-30+k*2.65+hash(k,v,92)*1.4;
   const side=hash(k,v,93)<.5,thick=hash(k,v,94)>.75?1:.5;
   if(y>=yy&&y<yy+thick){
    const len=Math.max(.5,Math.floor((r-l)*(.32+.4*hash(k,v,95))*2)/2);
    rect(c,wood[0],side?l:r-len,y,len,.5);
   }
  }
 }
}
export function drawBirchCut(c,wood,profile,v=0){
 const {left,right}=birchRow(profile,-profile.height,v),cx=(left+right)/2,rx=(right-left)/2;
 for(let dy=-1.5;dy<=1.5;dy+=.5){
  const a=Math.floor(Math.sqrt(Math.max(0,1-(dy/1.75)**2))*rx*2)/2;
  if(a<=0)continue;
  rect(c,wood[0],cx-a,-profile.height+dy,2*a,.5);
  if(a>.5)rect(c,wood[3],cx-a+.5,-profile.height+dy,2*a-1,.5);
  if(a>1&&Math.abs(dy)<.75)rect(c,'#b49a72',cx-.5,-profile.height+dy,1,.5);
 }
}
function twig(c,wood,pts,width,winter){
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[xx,yy]=pts[i],n=Math.max(1,Math.ceil(Math.hypot(xx-x,yy-y)*2));
  for(let j=0;j<=n;j++){
   const t=j/n,u=Math.round((x+(xx-x)*t)*2)/2,v=Math.round((y+(yy-y)*t)*2)/2,w=Math.max(.5,Math.round(width*(1-(i-1)*.18-t*.16)*2)/2);
   rect(c,w>=1.5?wood[0]:'#857d60',u-w/2,v-w/2,w,w);
   if(w>=1.5)rect(c,wood[2],u-w/2+.25,v-w/2,.5,w);
   if(winter&&j%4!==2)rect(c,'#eef2e5',u-w/2,v-w/2-.5,w,.5);
  }
 }
}
// An upright, airy crown, with fine branches reaching the individual leaf masses.
const fans=[[-12,-31,6,6],[-6,-29,6,6],[4,-29,6,6],[12,-32,6,7],[-15,-38,6,7],[-6,-37,7,8],[3,-38,8,8],[13,-41,6,7],[-9,-45,7,7],[1,-47,7,8],[8,-48,6,7],[-1,-53,5,5]];
const scaffold=[
 {w:1.8,pts:[[0,-22],[-4,-29],[-9,-36]],tips:[0,1,4,8]},
 {w:1.7,pts:[[0,-25],[4,-31],[10,-39]],tips:[2,3,7,10]},
 {w:1.6,pts:[[0,-29],[-1,-39],[0,-49]],tips:[5,6,9,11]}
];
function limbs(c,wood,p,v,winter){
 const proj=q=>project(...q,p,v);
 for(const g of scaffold){
  twig(c,wood,g.pts.map(proj),g.w,winter);
  for(const i of g.tips){
   const [x,y,rx,ry]=fans[i],root=g.pts[i%2?1:2],mid=[(root[0]+x)*.5,(root[1]+y)*.5-1.2];
   twig(c,wood,[root,mid,[x,y]].map(proj),1.15,winter);
   if(winter)for(const sign of [-1,1]){
    const q=[x+sign*rx*.34,y-ry*.42];
    twig(c,wood,[[x,y],q,[x+sign*rx*.77,y-ry*.84]].map(proj),.6,true);
    twig(c,wood,[q,[q[0]+sign*rx*.48,q[1]+ry*.12]].map(proj),.5,true);
   }
  }
 }
}
function noise(x,y,scale,k){
 const u=x/scale,v=y/scale,i=Math.floor(u),j=Math.floor(v),f=t=>t*t*(3-2*t),a=f(u-i),b=f(v-j),m=(p,q,t)=>p+(q-p)*t;
 return m(m(hash(i,j,k),hash(i+1,j,k),a),m(hash(i,j+1,k),hash(i+1,j+1,k),a),b);
}
function fan(c,p,cx,cy,rx,ry,k,season){
 for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){
  const u=(x-cx)/rx,v=(y-cy)/ry,d=1-Math.hypot(u,v)+(noise(x,y,1.8,k)-.5)*.35;
  if(d<=0)continue;
  // Small open spaces at the edges, coherent shadows rather than periodic lines.
  if(d<.23&&noise(x,y,2.2,k+12)<.26)continue;
  const light=2.4-v*1.35-u*.57+(noise(x,y,3.9,k+8)-.5)*2.05+(noise(x,y,1.65,k+9)-.5)*1.5+d*.48;
  let t=Math.floor(clamp(light+(season==='spring'?.2:0),0,5));if(d<.12||v>.65)t=Math.min(t,2);
  rect(c,p[t],x,y,1,1);
 }
}
export function drawBirchUpper(c,season,wood,profile,v=0){
 const winter=season==='winter',s=shapes[v],a=turn(profile.pose);
 drawBirchTrunk(c,wood,profile,v,'upper');limbs(c,wood,profile,v,winter);
 if(winter)return;
 const p=BIRCH_PALETTES[season]||BIRCH_PALETTES.spring;
 for(let i=0;i<fans.length;i++){
  const [x,y,rx,ry]=fans[i],k=v*113+i*17+171,[cx,cy]=project(x+(hash(i,v,51)-.5)*1.7,y+(hash(i,v,52)-.5),profile,v);
  const w=a?(a*x>0?1.08:.9):1;
  fan(c,p,cx,cy,rx*s.sx*w*(season==='spring'?.95:1),ry*s.sy,k,season);
 }
}
const cache=new Map();
export function paintBirchUpper(c,season,wood,profile,v=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawBirchUpper(c,season,wood,profile,v);
 const key=[season,v,profile.pose||'front'].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=120;img.height=140;const g=img.getContext('2d');g.scale(2,2);g.translate(30,65);drawBirchUpper(g,season,wood,profile,v);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-30,-65,60,70);
}
