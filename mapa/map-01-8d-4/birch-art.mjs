// MAP-01.8D.4 — birch, drawn procedurally from the user's reference photograph and original atlas.
// The canopy and winter branching share a scaffold. No PNG sampling.
export const BIRCH_PALETTES=Object.freeze({
 spring:['#2c4026','#455f2d','#657d38','#859c45','#b1c368','#d3d987'],
 summer:['#243b25','#3e572d','#56733a','#789546','#9cb65c','#bccb78'],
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
 const flare=clamp(1+y/5),taper=clamp((-y-12)/19);
 const half=Math.max(.75,Math.round(w*(.76+.24*flare-.43*taper)*2)/2);
 const cx=Math.round((s.lean+a*1.7)*clamp(-y/24)*2)/2;
 return {left:cx-half,right:cx+half};
}
function rootPolygon(c,col,pts){
 for(let y=Math.floor(Math.min(...pts.map(p=>p[1]))*2)/2;y<Math.max(...pts.map(p=>p[1]));y+=.5){
  const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.ceil(xs[i]*2)/2,r=Math.floor(xs[i+1]*2)/2;if(r>l)rect(c,col,l,y,r-l,.5);}
 }
}
export const ROOT_COLORS=['#3c342c','#685747','#8a7662'];
export function drawBirchTrunk(c,wood,profile,v=0,part='whole'){
 const h=profile.height,lo=part==='lower'?-h:-29,hi=part==='upper'?-h:.5;
 // Roots and dark basal bark belong to the lower mesh in both adult and stump.
 if(part!=='upper')for(const root of profile.roots){
  rootPolygon(c,ROOT_COLORS[0],root);
  rootPolygon(c,ROOT_COLORS[1],root.map(([x,y])=>[x*.82,y*.72]));
  rootPolygon(c,ROOT_COLORS[2],root.map(([x,y])=>[x*.52,y*.48]));
 }
 for(let y=lo;y<hi;y+=.5){
  const {left:l,right:r}=birchRow(profile,y,v);
  rect(c,wood[0],l,y,r-l,.5);
  for(let x=l+.5;x<r-.25;x+=.5){
   const u=(x-l)/(r-l);
   const dark=y>-3.8+(hash(Math.floor(x*2),v,147)-.5)*2.1;
   const col=dark?(u<.35?ROOT_COLORS[2]:ROOT_COLORS[1]):u<.30?wood[2]:u>.81?'#aaa695':wood[1];
   rect(c,col,x,y,.5,.5);
  }
  // Natural lenticels and dark bark scars: irregular heights, lengths and sides.
  // Shared world coordinates ensure the cut never introduces a seam.
  for(let k=0;k<12;k++){
   const yy=-28+k*2.35+hash(k,v,92)*1.5;
   const side=hash(k,v,93)<.5,thick=hash(k,v,94)>.75?1:.5;
   if(y<-3.5&&y>=yy&&y<yy+thick){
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
// Fine, tapered white limbs, partially occluded by the foreground foliage.
function twig(c,wood,pts,width,winter){
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[xx,yy]=pts[i],n=Math.max(1,Math.ceil(Math.hypot(xx-x,yy-y)*2));
  for(let j=0;j<=n;j++){
   const t=j/n,u=Math.round((x+(xx-x)*t)*2)/2,v=Math.round((y+(yy-y)*t)*2)/2,w=Math.max(.5,Math.round(width*Math.pow(1-(i-1+t)/(pts.length-.15),1.35)*2)/2);
   rect(c,w>=1?wood[0]:'#8b8772',u-w/2,v-w/2,w,w);
   if(w>=1){rect(c,wood[1],u-w/2+.25,v-w/2,Math.max(.5,w-.5),w);if(w>=2)rect(c,wood[2],u-w/2+.25,v-w/2,.5,w);}
   if(w>=1.5&&hash(Math.floor(v*1.5),i,91)>.83)rect(c,wood[0],u-w/2,v-w/2,Math.max(.5,w*.48),.5);
   if(winter&&j%4!==2)rect(c,'#eef2e5',u-w/2,v-w/2-.5,w,.5);
  }
 }
}
// Broad, asymmetric clusters distributed along one dominant leader and a shorter fork.
// Foreground clusters hide much of the wood without closing every gap.
const fans=[
 [-19,-31,7,8],[-15,-25,5.5,7],[18,-29,7,8],[22,-35,5.5,7],
 [-17,-42,7,9],[15,-43,6.5,10],[-9,-47,7,10],[-8,-55,6.5,9],
 [1,-49,7,10],[9,-53,6.5,9],[10,-60,5.5,7],[-5,-61,6,6.5],
 [-24,-35,4.5,6],[22,-25,4.5,5],
 [-6,-37,6.5,8],[5,-34,6.5,8],[-11,-40,5.5,8],[10,-44,6,8],
 [-1,-58,6.5,7],[2,-43,6,7],[-13,-51,4.5,7],[15,-51,5,7],
 [-19,-23,3.5,5],[18,-22,3.5,5],
 // Four small overlapping crown lobes soften the summit without changing the lower canopy.
 [-12,-60,5.8,5.8],[2,-63,5.7,5.2],[15,-57,5.3,6.4],[-1,-53,5.8,6.2]
];
const scaffold=[
 {w:2.65,pts:[[0,-17],[-1,-26],[-4,-36],[-4,-46],[-6,-55],[-5,-62]],tips:[4,6,7,11,14,16,18,20,24,25,27]},
 {w:1.95,pts:[[1,-23],[4,-30],[7,-38],[8,-48],[10,-58]],tips:[5,8,9,10,17,19,21,26]},
 {w:1.55,pts:[[-1,-19],[-5,-24],[-11,-28],[-17,-33],[-22,-35]],tips:[0,1,12,22]},
 {w:1.45,pts:[[1,-24],[6,-29],[12,-31],[18,-34],[22,-36]],tips:[2,3,13,15,23]}
];
function limbs(c,wood,p,v,winter){
 const proj=q=>project(...q,p,v);
 for(const g of scaffold){
  // Anchor each fork to the actual stem centre at its root.
  const pts=g.pts.map(proj),row=birchRow(p,g.pts[0][1],v);pts[0]=[(row.left+row.right)/2,g.pts[0][1]];
  twig(c,wood,pts,g.w,winter);
  for(const i of g.tips){
   const [x,y,rx,ry]=fans[i],root=g.pts.reduce((best,q)=>Math.abs(q[1]-y)<Math.abs(best[1]-y)?q:best,g.pts[1]),mid=[(root[0]+x)*.5,(root[1]+y)*.5-1];
   twig(c,wood,[root,mid,[x,y]].map(proj),i>=24?.6:.85,winter);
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
  const v=(y-cy)/ry,u=(x-cx)/rx*(v>0?1+v*.28:1),d=1-Math.hypot(u,v)+(noise(x,y,1.6,k)-.5)*.48;
  if(d<=0)continue;
  // Small open spaces at the edges, coherent shadows rather than periodic lines.
  if(d<.23&&noise(x,y,1.8,k+12)<.30)continue;
  if(d<.14&&hash(x,y,k+16)<.28)continue;
  const light=2.4-v*1.35-u*.57+(noise(x,y,3.9,k+8)-.5)*2.05+(noise(x,y,1.65,k+9)-.5)*1.5+d*.48;
  let t=Math.floor(clamp(light+(season==='spring'?.2:0)+((noise(x,y,1.15,k+27)-.5)*1.2),0,5));if(d<.12||v>.65)t=Math.min(t,2);
  rect(c,p[t],x,y,1,1);
  // Small hanging leaf tips at irregular lower edges; no periodic hatching.
  if(v>.36&&d<.27&&hash(x,y,k+38)>.75)rect(c,p[Math.max(1,t-1)],x+.5,y+1,.5,1.5);
 }
}
export function drawBirchUpper(c,season,wood,profile,v=0){
 const winter=season==='winter',s=shapes[v],a=turn(profile.pose);
 const p=BIRCH_PALETTES[season]||BIRCH_PALETTES.spring;
 const drawFan=i=>{
  const [x,y,rx,ry]=fans[i],k=v*113+i*17+171,[cx,cy]=project(x+(hash(i,v,51)-.5)*1.7,y+(hash(i,v,52)-.5),profile,v);
  const w=a?(a*x>0?1.08:.9):1;
  fan(c,p,cx,cy,rx*s.sx*w*(season==='spring'?.96:1),ry*s.sy,k,season);
 };
 // Rear foliage first; the central and upper foreground leaves conceal exposed forks.
 if(!winter)for(const i of [4,5,6,7,8,9,10,11,20,21])drawFan(i);
 drawBirchTrunk(c,wood,profile,v,'upper');limbs(c,wood,profile,v,winter);
 if(!winter)for(const i of [0,1,2,3,12,13,14,15,16,17,18,19,22,23,24,25,26,27])drawFan(i);
}
const cache=new Map();
export function paintBirchUpper(c,season,wood,profile,v=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawBirchUpper(c,season,wood,profile,v);
 const key=[season,v,profile.pose||'front'].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=160;img.height=174;const g=img.getContext('2d');g.scale(2,2);g.translate(40,80);drawBirchUpper(g,season,wood,profile,v);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-40,-80,80,87);
}
