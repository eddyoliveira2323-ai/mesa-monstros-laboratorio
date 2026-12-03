// MAP-01.8F.1 — ornamental cherry; procedural pixel art inspired by row five of the atlas.
// Shared trunk/cut mesh and branches supporting the same canopy in every season.
export const CHERRY_PALETTES=Object.freeze({
 spring:['#742c35','#aa4148','#d16b70','#ee9e9a','#fbd2c8','#fff4e7'],
 summer:['#254622','#426c28','#629236','#85b343','#b0ce56','#d3e17f'],
 autumn:['#73391e','#a75024','#d77b2b','#eea13a','#ffc256','#ffe08d']
});
export const BLOOM_COLORS=['#a84a50','#e79892','#ffd9cb','#fff3e4','#dba575'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const hash=(x,y,k)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const snap=x=>Math.round(x*2)/2,rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const turn=p=>p==='left'?-1:p==='right'?1:0;
const shapes=[{sx:1,sy:1,lean:0},{sx:.94,sy:1.04,lean:-1},{sx:1.055,sy:.97,lean:1.1}];
function project(x,y,p,v){
 const s=shapes[v],a=turn(p.pose),d=clamp((-y-7)/39),near=a*x>0;
 return [x*s.sx*(a?(near?1.12:.86):1)+(s.lean+a*2.3)*d,y*s.sy+(a?(near?1:-.9)*Math.abs(x)/22:0)*d];
}
function noise(x,y,scale,k){
 const u=x/scale,v=y/scale,i=Math.floor(u),j=Math.floor(v),f=t=>t*t*(3-2*t),a=f(u-i),b=f(v-j),m=(p,q,t)=>p+(q-p)*t;
 return m(m(hash(i,j,k),hash(i+1,j,k),a),m(hash(i,j+1,k),hash(i+1,j+1,k),a),b);
}
export function cherryRow(p,y,v=0){
 const s=shapes[v],a=turn(p.pose),flare=clamp(1+y/5),taper=clamp((-y-9)/22),half=Math.max(1,snap(p.width*(.73+.27*flare-.43*taper)));
 const cx=snap((s.lean+a*1.6)*clamp(-y/25)+Math.sin(y*.19)*.38);
 return {left:cx-half,right:cx+half};
}
export function drawCherryTrunk(c,wood,p,v=0,part='whole'){
 const h=p.height,lo=part==='lower'?-h:-30,hi=part==='upper'?-h:.5;
 for(let y=lo;y<hi;y+=.5){
  const {left:l,right:r}=cherryRow(p,y,v);rect(c,wood[0],l,y,r-l,.5);
  for(let x=l+.5;x<r-.25;x+=.5){
   const u=(x-l)/(r-l),n=noise(x*1.5+.28*Math.sin(y*.43),y*.6,1.8,v+57);
   let col=u>.85||n<.19?wood[0]:u<.28||n>.77?wood[2]:wood[1];
   if(y<-2&&u<.55&&n>.86)col=wood[3];
   rect(c,col,x,y,.5,.5);
  }
  // Small irregular horizontal lenticels on reddish bark.
  for(let i=0;i<10;i++){
   const yy=-29+i*2.9+hash(i,v,95)*1.1;
   if(y<yy||y>=yy+.5)continue;
   const len=Math.max(.5,snap((r-l)*(.18+.20*hash(i,v,96))));
   rect(c,wood[0],hash(i,v,97)>.5?l+.5:r-len-.5,y,len,.5);
  }
 }
}
export function drawCherryCut(c,wood,p,v=0){
 const {left,right}=cherryRow(p,-p.height,v),cx=(left+right)/2,rx=(right-left)/2;
 for(let dy=-1.75;dy<=1.75;dy+=.5){
  const a=Math.floor(Math.sqrt(Math.max(0,1-(dy/2.05)**2))*rx*2)/2;
  if(a<=0)continue;rect(c,wood[0],cx-a,-p.height+dy,2*a,.5);
  if(a>.5)rect(c,'#d6b07b',cx-a+.5,-p.height+dy,2*a-1,.5);
  if(a>1.25&&Math.abs(dy)<1.1)rect(c,'#a87651',cx-a+1.25,-p.height+dy,2*a-2.5,.5);
  if(a>1.75&&Math.abs(dy)<.7)rect(c,'#e4c694',cx-.5,-p.height+dy,1,.5);
 }
}
function limb(c,wood,pts,width,winter){
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[a,b]=pts[i],n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)*2));
  for(let j=0;j<=n;j++){
   const t=j/n,u=snap(x+(a-x)*t),v=snap(y+(b-y)*t),w=Math.max(.5,snap(width*(1-.68*(i-1+t)/(pts.length-1))));
   rect(c,wood[0],u-w/2,v-w/2,w,w);
   if(w>=1.5)rect(c,wood[2],u-w/2+.25,v-w/2,Math.max(.5,snap(w*.35)),w);
   if(winter&&w>=1&&j%5!==3)rect(c,'#eef2e7',u-w/2,v-w/2-.5,w,.5);
  }
 }
}
// Low spreading, asymmetrical rounded canopy, not a recolored oak.
const fans=[[-19,-29,7.6,6.5],[-10,-28,8,7],[0,-28,8,6.8],[11,-29,8,7],[20,-33,6,6],
 [-19,-37,7.5,7],[-9,-37,8.6,8],[1,-36,8,8],[12,-37,8.2,8],[-13,-43,7,6.5],[-3,-47,7.8,6.5],
 [7,-45,8.1,7],[16,-42,6.2,6.5],[1,-51,5.9,4.5],[-23,-34,4.8,5],[23,-38,4.5,5]];
const scaffold=[
 {w:2.7,pts:[[0,-18],[-4,-25],[-11,-33],[-20,-38]],tips:[0,1,5,9,14]},
 {w:2.5,pts:[[0,-20],[5,-27],[12,-33],[21,-38]],tips:[3,4,8,12,15]},
 {w:2.3,pts:[[0,-24],[-1,-34],[-3,-44],[-2,-50]],tips:[2,6,7,10,13]},
 {w:1.7,pts:[[1,-27],[4,-35],[8,-45]],tips:[11]}
];
function branches(c,wood,p,v,winter){
 const proj=q=>project(...q,p,v);
 for(const g of scaffold){
  const pts=g.pts.map(proj),row=cherryRow(p,g.pts[0][1],v);pts[0]=[(row.left+row.right)/2,g.pts[0][1]];
  limb(c,wood,pts,g.w,winter);
  for(const i of g.tips){
   const [x,y,rx,ry]=fans[i],root=g.pts.reduce((best,q)=>Math.abs(q[1]-y)<Math.abs(best[1]-y)?q:best,g.pts[1]),mid=[(root[0]+x)*.5,(root[1]+y)*.5-1];
   limb(c,wood,[root,mid,[x,y]].map(proj),1.1,winter);
   if(winter)for(const sign of [-1,1]){
    const a=[x+sign*rx*.48,y-ry*.37];
    limb(c,wood,[[x,y],a,[x+sign*rx*.88,y-ry*.85]].map(proj),.7,true);
    limb(c,wood,[a,[a[0]+sign*rx*.38,a[1]-ry*.13]].map(proj),.5,true);
   }
  }
 }
}
function fan(c,palette,cx,cy,rx,ry,k,season,mask,depth,index){
 for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){
  const u=(x-cx)/rx,v=(y-cy)/ry,d=1-Math.hypot(u,v)+(noise(x,y,1.9,k)-.5)*.43;
  if(d<=0||d<.18&&hash(x,y,k+9)<.16)continue;
  // Local volume: upper-left light, dark underside and irregular occlusion rim.
  const broad=noise(x,y,4.3,k+11),fine=noise(x,y,1.6,k+12);
  const lit=season==='spring'?.52:0;
  let light=1.95+depth*.62-v*1.48-u*.66+(broad-.5)*2.25+(fine-.5)*1.15+lit;
  if(v>.35)light-=.7+Math.max(0,v-.55);
  if(d<.23&&v>-.10)light-=.55;
  if(d>.3&&v<-.15&&broad>.64)light+=.48;
  let tone=Math.floor(clamp(light,0,5));if(d<.12||v>.78)tone=Math.min(tone,2);
  rect(c,palette[tone],x,y,1,1);mask.set(x+','+y,{x,y,tone,depth,index});
  if(season!=='spring'&&d>.22&&tone>=2&&hash(x,y,k+43)>.84)rect(c,palette[Math.min(5,tone+1)],x+.5,y,.5,.5);
 }
}
// Distinct small blossoms in clusters on the final visible pink/red mask.
export function blossomSites(mask,v=0){
 const sites=[],candidates=[...mask.values()].filter(q=>q.tone>=1&&[[1,0],[-1,0],[0,1],[0,-1]].every(([dx,dy])=>mask.has((q.x+dx)+','+(q.y+dy))));
 // Favor coherent illuminated flower clusters and leave rose-colored shadow pockets.
 const score=q=>noise(q.x,q.y,4.4,v+301)*.70+q.tone*.085+q.depth*.06+hash(q.x,q.y,v+302)*.28;
 candidates.sort((a,b)=>score(b)-score(a));
 for(const q of candidates){
  if(sites.length>=104)break;
  if(sites.some(a=>Math.hypot(a.x-q.x,a.y-q.y)<2.55))continue;
  sites.push(q);
 }
 return sites;
}
function bloom(c,q,k){
 const {x,y,tone}=q,h=hash(x,y,k),p=BLOOM_COLORS,light=tone>=3||tone>=2&&h>.45?p[3]:p[2];
 rect(c,tone>=3?p[1]:p[0],x-.5,y-.5,2,2);
 rect(c,p[1],x-.5,y,.75,.75);rect(c,light,x+.5,y-.5,.75,.75);
 rect(c,light,x+1,y+.25,.75,.75);rect(c,p[2],x+.25,y+1,.75,.75);
 rect(c,p[4],x+.5,y+.5,.5,.5);
}
// The same branch attachment points are sorted into three overlapping depth planes.
// Upper rear lobes peek over the middle plane; foreground lobes have irregular seams.
export const CHERRY_LAYERS=Object.freeze([
 Object.freeze([5,9,10,11,12,13,15]),
 Object.freeze([14,6,7,8,4]),
 Object.freeze([0,1,2,3])
]);
export function drawCherryCanopy(c,season,p,v=0){
 const palette=CHERRY_PALETTES[season],mask=new Map(),s=shapes[v],a=turn(p.pose);
 if(!palette)return mask;
 for(let depth=0;depth<CHERRY_LAYERS.length;depth++){
  const order=[...CHERRY_LAYERS[depth]].sort((i,j)=>a*(fans[i][0]-fans[j][0])*.08+fans[i][1]-fans[j][1]);
  for(const i of order){
   const [x,y,rx,ry]=fans[i],k=v*127+i*23+173;
   const [cx,cy]=project(x+(hash(i,v,51)-.5)*1.6,y+(hash(i,v,52)-.5)*1.3,p,v);
   const w=a?(a*x>0?1.08:.9):1,density=season==='summer'?1.055:season==='autumn'?.99:1;
   const lobe=depth===2?.94:depth===0?.98:1;
   fan(c,palette,cx,cy,rx*s.sx*w*density*lobe,ry*s.sy*(depth===2?.94:1)*density,k,season,mask,depth,i);
  }
 }
 return mask;
}
export function drawCherryUpper(c,season,wood,p,v=0){
 const winter=season==='winter';
 drawCherryTrunk(c,wood,p,v,'upper');branches(c,wood,p,v,winter);
 if(winter)return;
 const mask=drawCherryCanopy(c,season,p,v);
 if(season==='spring')for(const q of blossomSites(mask,v))bloom(c,q,400+v);
}
const cache=new Map();
export function paintCherryUpper(c,season,wood,p,v=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawCherryUpper(c,season,wood,p,v);
 const key=[season,v,p.pose||'front'].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=152;img.height=142;const g=img.getContext('2d');g.scale(2,2);g.translate(38,64);drawCherryUpper(g,season,wood,p,v);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-38,-64,76,71);
}
