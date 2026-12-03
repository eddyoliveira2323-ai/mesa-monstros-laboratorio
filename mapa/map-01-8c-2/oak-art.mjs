// MAP-01.8C.2 — oak reconstructed from visual inspection of the original atlas.
// Authored geometry and deterministic pixel clusters; no source PNG pixels sampled.
export const OAK_PALETTES=Object.freeze({
 spring:['#203d22','#315a28','#4b802e','#70a33b','#96bc4b','#bcd96d'],
 summer:['#142e1b','#254b20','#3e7629','#619b35','#85b64a','#b3d46a'],
 autumn:['#653019','#98451a','#c7651d','#e88824','#f6ad39','#ffda70'],
 winter:['#485943','#71816b','#b8c8b6','#e8eee3','#f5f4e9','#ffffff']
});
const hash=(x,y,k)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const shape=[{sx:1,sy:1,lean:0},{sx:.94,sy:1.045,lean:-1},{sx:1.045,sy:.97,lean:1}];
const turn=p=>p==='left'?-1:p==='right'?1:0;
// 2.5D projection: nearer lobes are wider and lower, far lobes recede.
function project(x,y,pose){
 const a=turn(pose),depth=clamp((-y-9)/35),near=a*x>0;
 return [x*(a?(near?1.11:.84):1)+a*2.4*depth,y+(a?(near?1.6:-1.1)*Math.abs(x)/22:0)*depth];
}
export function oakRow(profile,y,variant=0){
 const w=profile.width,flare=clamp(1+y/5),taper=clamp((-y-4)/24),center=Math.round((shape[variant].lean+turn(profile.pose)*1.6)*clamp(-y/22)*2)/2;
 const half=Math.max(1,Math.round(w*(.60+.4*flare-.16*taper)*2)/2);
 return {left:center-half,right:center+half};
}
function polygon(c,col,points){
 const min=Math.floor(Math.min(...points.map(p=>p[1]))*2)/2,max=Math.ceil(Math.max(...points.map(p=>p[1]))*2)/2;
 for(let y=min;y<max;y+=.5){const xs=[];for(let i=0;i<points.length;i++){const [a,b]=points[i],[d,e]=points[(i+1)%points.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){const l=Math.ceil(xs[j]*2)/2,r=Math.floor(xs[j+1]*2)/2;if(r>l)rect(c,col,l,y,r-l,.5);}}
}
export function drawOakTrunk(c,wood,profile,variant=0,part='whole'){
 const h=profile.height,lo=part==='lower'?-h:-27,hi=part==='upper'?-h:.5;
 if(part!=='upper')for(const root of profile.roots){
  polygon(c,wood[0],root);polygon(c,wood[1],root.map(([x,y])=>[x*.86,y*.70]));
 }
 for(let y=lo;y<hi;y+=.5){
  const {left:l,right:r}=oakRow(profile,y,variant);
  rect(c,wood[0],l,y,r-l,.5);
  for(let x=l+.5;x<r-.5;x+=.5){
   const f=(x-l)/(r-l),n=hash(Math.round(x*2),Math.floor(y/3),variant+73);
   rect(c,f<.23?wood[2]:f>.78?wood[0]:n>.91?wood[2]:n<.13?wood[0]:wood[1],x,y,.5,.5);
  }
 }
}
export function drawOakCut(c,wood,profile,variant=0){
 const h=profile.height,{left,right}=oakRow(profile,-h,variant),cx=(left+right)/2,rx=(right-left)/2;
 for(let dy=-2;dy<=2;dy+=.5){
  const d=Math.floor(Math.sqrt(Math.max(0,1-(dy/2.2)**2))*rx*2)/2;
  if(d<=0)continue;rect(c,wood[0],cx-d,-h+dy,d*2,.5);
  if(d>.5)rect(c,wood[3],cx-d+.5,-h+dy,d*2-1,.5);
  if(d>1.5&&Math.abs(dy)<1.25)rect(c,wood[2],cx-d+1.5,-h+dy,d*2-3,.5);
  if(d>1.5&&Math.abs(dy)<.6)rect(c,wood[1],cx-.5,-h+dy,1,.5);
 }
}
function branch(c,wood,points,width,snow){
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[xx,yy]=points[i],n=Math.max(1,Math.ceil(Math.hypot(xx-x,yy-y)*2));
  for(let j=0;j<=n;j++){
   const t=j/n,u=Math.round((x+(xx-x)*t)*2)/2,v=Math.round((y+(yy-y)*t)*2)/2,w=Math.max(.5,Math.round(width*(1-(i-1)*.22-t*.16)*2)/2);
   rect(c,wood[0],u-w/2,v-w/2,w,w);
   if(w>=1.5)rect(c,wood[2],u-w/2,v-w/2,.5,w);
   if(snow&&j%3!==1)rect(c,'#e5ede2',u-w/2,v-w/2-.5,w,.5);
  }
 }
}
function limbs(c,wood,profile,variant,winter){
 const v=shape[variant],p=(x,y)=>project(x*v.sx+v.lean*clamp(-y/42),y*v.sy,profile.pose);
 // The principal scaffold reaches the same leaf-fan centers in every season.
 const groups=[
 {w:2.9,pts:[[0,-19],[-5,-25],[-11,-33],[-15,-39]],tips:[0,5,9]},
 {w:2.8,pts:[[0,-20],[5,-26],[11,-33],[15,-39]],tips:[3,4,8,12]},
 {w:2.4,pts:[[0,-24],[-2,-33],[-2,-42],[0,-49]],tips:[6,7,10,11,13]},
 {w:1.7,pts:[[0,-22],[-3,-27],[-8,-31]],tips:[1,2]}
 ];
 for(const g of groups){
  branch(c,wood,g.pts.map(q=>p(...q)),g.w,winter);
  for(let j=0;j<g.tips.length;j++){
   const i=g.tips[j],[x,y,rx,ry]=fans[i],root=g.pts[Math.min(2,1+j%2)],fork=[x*.78,(y+root[1])/2];
   branch(c,wood,[root,fork,[x,y]].map(q=>p(...q)),Math.max(.7,g.w*.48),winter);
   if(winter){
    for(const side of [-1,1]){
     const end=[x+side*rx*.63,y-ry*.64],mid=[x+side*rx*.27,y-ry*.32];
     branch(c,wood,[[x,y],mid,end].map(q=>p(...q)),.75,true);
     branch(c,wood,[mid,[mid[0]+side*rx*.54,mid[1]+ry*.08]].map(q=>p(...q)),.5,true);
    }
   }
  }
 }
}
// Compact crown: hand-placed leaf fans, darker undersides, small highlights on top.
// Each fan is irregular and overlapping, rather than a single noise-filled ellipse.
const fans=[
 [-15,-29,7,7],[-8,-29,9,8],[1,-28,9,7],[11,-28,8,7],[17,-33,6,6],
 [-19,-35,6,7],[-10,-36,9,8],[0,-35,9,9],[11,-36,8,8],
 [-14,-42,7,6],[-5,-44,8,7],[5,-45,8,7],[14,-42,7,6],[0,-49,6,4]
];
export const FLOWERS=['#fff0db','#f3c7be','#d99695','#f7dfb5'];
export const FLOWER_CENTER='#d9a647';
// Sample the final canopy, not hidden overlapping fans, so blooms sit on leaves.
function bloom(c,x,y,kind){
 const p=FLOWERS,petal=kind%3===0?p[3]:p[1],shadow=kind%3===0?'#d9a879':p[2];
 rect(c,shadow,x-.5,y-.5,2,2);
 rect(c,petal,x,y-1,1,1);
 rect(c,p[0],x-1,y,1,1);
 rect(c,petal,x+1,y,1,1);
 rect(c,shadow,x,y+1,1,1);
 rect(c,FLOWER_CENTER,x,y,.75,.75);
 rect(c,'#f5d887',x,y,.5,.5);
}
export function flowerSites(mask,variant,pose='front'){
 const a=turn(pose),sites=[],clusters=[];
 const candidates=[...mask.entries()].filter(([key,col])=>OAK_PALETTES.spring.slice(2).includes(col)).map(([key])=>key.split(',').map(Number));
 const salt=variant*97+(a+1)*19;
 const interior=(x,y)=>[[0,0],[-1,0],[1,0],[0,-1],[0,1]].every(([i,j])=>mask.has((x+i)+','+(y+j)));
 const score=([x,y])=>hash(x,y,311+salt);
 candidates.sort((a,b)=>score(a)-score(b));
 for(const [x,y] of candidates){
  if(clusters.length>=13)break;
  if(!interior(x,y)||clusters.some(([u,v])=>Math.hypot(x-u,y-v)<6.5))continue;
  clusters.push([x,y]);
  for(const [dx,dy] of [[0,0],[3,-2],[-3,2],[2,3]]){
   const xx=x+dx,yy=y+dy;
   if(!interior(xx,yy)||sites.some(q=>Math.hypot(xx-q.x,yy-q.y)<3.1))continue;
   if((dx||dy)&&hash(xx,yy,319+salt)<.28)continue;
   sites.push({x:xx,y:yy,kind:Math.floor(hash(xx,yy,321+salt)*3)});
  }
 }
 return sites;
}
// Continuous, isotropic patches: no repeating rows, veins or diagonal grid.
function patch(x,y,scale,k){
 const u=x/scale,v=y/scale,i=Math.floor(u),j=Math.floor(v);
 const smooth=t=>t*t*(3-2*t),a=smooth(u-i),b=smooth(v-j);
 const mix=(l,r,t)=>l+(r-l)*t;
 return mix(mix(hash(i,j,k),hash(i+1,j,k),a),mix(hash(i,j+1,k),hash(i+1,j+1,k),a),b);
}
export function springTone(x,y,cx,cy,rx,ry,d,k){
 const u=(x-cx)/rx,v=(y-cy)/ry;
 const broad=patch(x,y,4.7,k+81),small=patch(x,y,2.25,k+83);
 // Directional light on upper-left leaf masses, darker interiors and lower edges.
 let t=2.2-v*1.18-u*.52+(broad-.5)*2.0+(small-.5)*1.45+Math.max(0,d)*.55;
 if(v>.46)t-=.55;
 if(d<.12)t=Math.min(t,2.6);
 return Math.floor(clamp(t+.45,0,5));
}
function fan(c,p,cx,cy,rx,ry,k,season,mask=null){
 for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++){
  for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){
   const u=(x-cx)/rx,v=(y-cy)/ry,d=1-Math.hypot(u,v)+(hash(x,y,k)-.5)*(season==='spring'?.34:.26);
   if(d<=0)continue;
   const n=hash(Math.floor((x+Math.floor(y*.5))/2),Math.floor(y/2),k+9),grain=hash(x,y,k+10);
   const broad=hash(Math.floor(x/4),Math.floor(y/3),k+21);
   const light=season==='summer'?1.25:season==='autumn'?1.65:1.4;
   let tone=Math.floor(clamp(1.7-v*1.55-u*.65+n*1.15+broad*light+grain*.4+(d>.4?.45:0),0,5));
   if(d<.1)tone=Math.min(tone,2);if(v>.50)tone=Math.min(tone,2);
   if(season==='spring'){
    tone=springTone(x,y,cx,cy,rx,ry,d,k);
   }
   const col=p[tone];rect(c,col,x,y,1,1);
   if(mask)mask.set(x+','+y,col);
  }
 }
}
export function drawOakUpper(c,season,wood,profile,variant=0){
 const p=OAK_PALETTES[season]||OAK_PALETTES.spring,v=shape[variant],winter=season==='winter';
 drawOakTrunk(c,wood,profile,variant,'upper');limbs(c,wood,profile,variant,winter);
 if(winter)return;
 const mask=season==='spring'?new Map():null;
 // Back/lower fans first; upper foliage casts dark internal seams and overlaps.
 for(let i=0;i<fans.length;i++){
  const [x,y,rx,ry]=fans[i],k=variant*113+i*17+91;
  const [cx,cy]=project(x*v.sx+v.lean+(hash(i,variant,17)-.5)*2,y*v.sy+(hash(i,variant,18)-.5)*1.4,profile.pose);
  const a=turn(profile.pose),width=a?(a*x>0?1.09:.89):1;
  fan(c,p,cx,cy,rx*v.sx*width,ry*v.sy,k,season,mask);
 }
 if(mask)for(const f of flowerSites(mask,variant,profile.pose))bloom(c,f.x,f.y,f.kind);
}
const cache=new Map();
export function paintOakUpper(c,season,wood,profile,variant=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawOakUpper(c,season,wood,profile,variant);
 const key=season+':'+variant+':'+(profile.pose||'front');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=144;img.height=144;const g=img.getContext('2d');g.scale(2,2);g.translate(36,66);drawOakUpper(g,season,wood,profile,variant);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-36,-66,72,72);
}
