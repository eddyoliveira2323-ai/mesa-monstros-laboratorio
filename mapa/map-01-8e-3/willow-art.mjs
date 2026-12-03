// MAP-01.8E.3 — weeping willow; deterministic half-pixel artwork, no PNG dependency.
// The bare winter branches and foliage curtains share the same curved paths.
export const WILLOW_PALETTES=Object.freeze({
 spring:['#213b1c','#355721','#5b812a','#85a73a','#b2c94b','#e1e779'],
 summer:['#16371f','#244e24','#3e702c','#619437','#8cb749','#b7d16a'],
 autumn:['#643219','#99451d','#c96b26','#e99532','#ffc34d','#ffe28a']
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const hash=(x,y,k)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const snap=x=>Math.round(x*2)/2;
const turn=p=>p==='left'?-1:p==='right'?1:0;
const shapes=[{sx:1,sy:1,lean:0},{sx:.94,sy:1.035,lean:-1.3},{sx:1.07,sy:.965,lean:1.1}];
export function willowRow(p,y,v=0){
 const a=turn(p.pose),s=shapes[v],flare=clamp(1+y/6),taper=clamp((-y-10)/24);
 const half=Math.max(1,snap(p.width*(.70+.30*flare-.37*taper)));
 const center=snap((s.lean+a*1.5)*clamp(-y/28));
 return {left:center-half,right:center+half};
}
function polygon(c,col,pts){
 for(let y=Math.floor(Math.min(...pts.map(p=>p[1]))*2)/2;y<Math.max(...pts.map(p=>p[1]));y+=.5){
  const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.ceil(xs[i]*2)/2,r=Math.floor(xs[i+1]*2)/2;if(r>l)rect(c,col,l,y,r-l,.5);}
 }
}
export function drawWillowTrunk(c,wood,p,v=0,part='whole'){
 const h=p.height,lo=part==='lower'?-h:-34,hi=part==='upper'?-h:.5;
 if(part!=='upper')for(const root of p.roots){
  polygon(c,wood[0],root);polygon(c,wood[1],root.map(([x,y])=>[x*.85,y*.72]));polygon(c,wood[2],root.map(([x,y])=>[x*.49,y*.43]));
 }
 for(let y=lo;y<hi;y+=.5){
  const {left:l,right:r}=willowRow(p,y,v);rect(c,wood[0],l,y,r-l,.5);
  for(let x=l+.5;x<r-.25;x+=.5){
   const u=(x-l)/(r-l),k=v*97+41;
   // Continuous twisting grain, with interrupted short scars, rather than rectangular strips.
   const bend=.42*Math.sin(y*.27+v)+.22*Math.sin(y*.63+v);
   const channel=noise(x+bend,y,3.4,k),fine=noise(x*1.9+bend,y*.32,1.6,k+7);
   let col=u>.87||fine<.23?wood[0]:u<.30||fine>.72?wood[2]:wood[1];
   if(channel>.67&&u<.65&&fine>.68)col=wood[3];
   if(noise(x*1.1,y*2.4,2.1,k+11)<.20&&u>.2&&u<.82)col=wood[0];
   rect(c,col,x,y,.5,.5);
  }
 }
}
export function drawWillowCut(c,wood,p,v=0){
 const {left,right}=willowRow(p,-p.height,v),cx=(left+right)/2,rx=(right-left)/2;
 for(let dy=-2;dy<=2;dy+=.5){
  const a=Math.floor(Math.sqrt(Math.max(0,1-(dy/2.2)**2))*rx*2)/2;if(a<=0)continue;
  rect(c,wood[0],cx-a,-p.height+dy,2*a,.5);
  if(a>.5)rect(c,wood[3],cx-a+.5,-p.height+dy,2*a-1,.5);
  if(a>1.5&&Math.abs(dy)<1.3)rect(c,wood[2],cx-a+1.5,-p.height+dy,2*a-3,.5);
  if(a>2&&Math.abs(dy)<.7)rect(c,wood[3],cx-.7,-p.height+dy,1.4,.5);
 }
}
function project(x,y,p,v){
 const a=turn(p.pose),s=shapes[v],d=clamp((-y-5)/40),near=a*x>0;
 return [x*1.13*s.sx*(a?(near?1.12:.87):1)+(s.lean+a*2.3)*d,(-8+(y+8)*.84)*s.sy+(a?(near?1:-.8)*Math.abs(x)/29:0)*d];
}
// Cubic curves produce organic arches and hanging shoots.
function curve(points,t){
 const [a,b,c,d]=points,u=1-t;
 return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]];
}
const arches=[
 {w:3.2,p:[[0,-17],[-5,-36],[-20,-50],[-29,-36]]},
 {w:3.0,p:[[0,-19],[5,-40],[19,-49],[29,-35]]},
 {w:2.6,p:[[0,-25],[-2,-41],[-12,-51],[-19,-43]]},
 {w:2.4,p:[[0,-27],[3,-43],[12,-51],[20,-43]]},
 {w:1.9,p:[[0,-30],[-2,-49],[3,-56],[7,-47]]}
];
function stroke(c,points,wood,width,winter,twig=false){
 const length=points.slice(1).reduce((sum,q,i)=>sum+Math.hypot(q[0]-points[i][0],q[1]-points[i][1]),0),n=Math.max(2,Math.ceil(length*2));
 for(let i=0;i<=n;i++){
  const t=i/n,[x,y]=curve(points,t),u=snap(x),v=snap(y),w=Math.max(.5,snap(width*(1-.78*t)));
  rect(c,twig?'#8e7952':wood[0],u-w/2,v-w/2,w,w);
  if(w>=1.5)rect(c,wood[2],u-w/2+.25,v-w/2,Math.max(.5,w*.32),w);
  if(!twig&&w>=1.5&&hash(i,Math.floor(width*10),93)>.84)rect(c,wood[1],u-w/2+w*.58,v-w/2+.5,.5,Math.max(.5,w-.5));
  if(winter&&i%5!==3&&(!twig||t<.42))rect(c,'#e1e9db',u-w/2,v-w/2-.5,w,.5);
 }
}
// Variable curtain lengths, gaps, sideward arcs and different depth layers.
export function curtains(p,v=0){
 const list=[];
 for(let j=0;j<arches.length;j++)for(let i=0;i<5;i++){
  const q=k=>hash(j*11+i,v,k),t=clamp(.32+i*.149+(q(68)-.5)*.12,.25,1),[x,y]=curve(arches[j].p,t),side=x<0?-1:1;
  const outer=j<2, len=18+q(70)*19+(outer?9:0),sway=side*(1.5+q(71)*4.8),bend=(q(73)-.5)*5;
  const end=Math.min(outer?-2:-9,y+len),drop=end-y,pts=[[x,y],[x+sway*.65,y+drop*.20],[x+sway+bend,y+drop*.67],[x+sway*.7+bend*.4,end]];
  list.push({points:pts.map(q=>project(...q,p,v)),seed:j*37+i*11+v*117,depth:(j<2?0:j===4?2:1),width:3.1+q(72)*2.7});
 }
 return list;
}
function leaf(c,p,x,y,k,side,light){
 const xx=snap(x),yy=snap(y),w=hash(k,side,80)>.48?1.5:1;
 const shade=clamp(light+Math.floor(hash(k,side,81)*3)-1,0,5);
 rect(c,p[Math.max(0,shade-1)],xx-(side<0?w:0),yy,w,1.5);
 rect(c,p[shade],xx+side*.5-.25,yy-.5,.75,1.5);
 if(hash(k,side,82)>.69)rect(c,p[Math.min(5,shade+1)],xx+side*.5,yy-.5,.5,.75);
}
// Contiguous but irregular leaf lobes, shaded in small patches instead of striped rows.
function noise(x,y,scale,k){
 const u=x/scale,v=y/scale,i=Math.floor(u),j=Math.floor(v),f=t=>t*t*(3-2*t),a=f(u-i),b=f(v-j),m=(p,q,t)=>p+(q-p)*t;
 return m(m(hash(i,j,k),hash(i+1,j,k),a),m(hash(i,j+1,k),hash(i+1,j+1,k),a),b);
}
function mass(c,p,cx,cy,rx,ry,k,depth,season,lean=0){
 for(let y=Math.floor(cy-ry-2);y<=Math.ceil(cy+ry+2);y++)for(let x=Math.floor(cx-rx-3);x<=Math.ceil(cx+rx+3);x++){
  const v=(y-cy)/ry,u=(x-cx-lean*v)/rx*(v>0?1+v*.35:1);
  const d=1-Math.hypot(u,v)+(noise(x,y,1.8,k)-.5)*.43;
  if(d<=0||d<.18&&hash(x,y,k+9)<.20)continue;
  const broad=noise(x,y,4.6,k+7),small=noise(x,y,1.6,k+11);
  const light=1.8+depth*.68-v*.92-u*.70+(broad-.5)*2.65+(small-.5)*1.30+(season==='spring'?.42:0);
  let t=Math.floor(clamp(light,0,5));if(d<.12||v>.8)t=Math.min(t,3);
  rect(c,p[t],x,y,1,1);
  // Small paired, lanceolate highlights within the existing leaf mask.
  // Different clusters receive different amounts of direct light.
  const detail=hash(x,y,k+37);
  if(d>.23&&detail>.76&&t>=2){
   const sign=noise(x,y,3.2,k+43)>.5?1:-1;
   rect(c,p[Math.min(5,t+1)],x+(sign>0?.5:0),y,.5,.5);
   rect(c,p[Math.min(5,t+1)],x+(sign>0?0:.5),y+.5,.5,.5);
  }else if(d>.2&&detail<.14&&t>=1){
   rect(c,p[t-1],x+.5,y+.5,.5,.5);
  }
  if(v>.3&&d<.22&&hash(x,y,k+24)>.84)rect(c,p[Math.max(0,t-1)],x+.5,y+1,.5,1.5);
 }
}
// Upper dome is deliberately irregular and composed of overlapping, descending lobes.
// All positions are attached to the same branch arches that form the winter silhouette.
function crownMasses(p,v){
 const defs=[[0,.54,7.5,5.5],[0,.78,8.2,6],[0,.94,6.5,6],[1,.52,7.8,5.5],[1,.77,8,6.3],[1,.93,6.2,5.8],
 [2,.54,8,5.8],[2,.79,8.2,6.3],[3,.56,8,6],[3,.84,8.2,6.4],[4,.60,8.2,5.5],[4,.81,8.1,6.2]];
 return defs.map(([j,t,rx,ry],i)=>{const [x,y]=curve(arches[j].p,t),[cx,cy]=project(x,y-1.2,p,v),s=shapes[v],a=turn(p.pose);
  return {x:cx,y:cy,rx:rx*s.sx*(a&&a*x<0?.91:1),ry:ry*s.sy,k:501+i*23+v*109,depth:i<6?0:2};});
}
function foliage(c,p,d,season){
 const pts=d.points,k=d.seed,depth=d.depth;
 // Two to three elongated overlapping lobes on each curtain, with irregular gaps
 // and finer terminal sprays. This is a drooping volume, not a continuous stripe.
 const n=season==='summer'?4:3;
 for(let i=0;i<n;i++){
  const t=.12+i*.84/(n-1)+(hash(k,i,47)-.5)*.07,[x,y]=curve(pts,clamp(t));
  const density=season==='summer'?1.16:season==='autumn'?1.04:.99;
  const rx=d.width*(.93-.15*i)*(depth===0?1.08:1)*density,ry=(5.0+hash(k,i,48)*3.4)*(season==='summer'?1.12:1);
  mass(c,p,x+(hash(k,i,49)-.5)*1.6,y,rx,ry,k+i*37,depth,season,(pts[3][0]-pts[0][0])*.12);
 }
 // Leaves follow the curved twig, most visible at the tapering free end.
 const span=Math.hypot(pts[3][0]-pts[0][0],pts[3][1]-pts[0][1]),steps=Math.ceil(span*1.15);
 for(let i=0;i<=steps;i++){
  const t=i/steps,[x,y]=curve(pts,t),seed=k+i*7,r=hash(seed,2,89);
  if(t<.40&&r<.72||t>.84&&r<(season==='autumn'?.38:.18))continue;
  const shade=clamp(depth+1+(r>.75?1:0)+(t<.55?1:0),0,5),side=r>.48?1:-1;
  leaf(c,p,x+side*(.5+r*.8),y,seed,side,shade);
  if(r>.65&&t<.85)leaf(c,p,x-side*.8,y+.5,seed+3,-side,shade);
  // Fine, short leaflets give the curtain edges more botanical definition.
  if(r>.81&&t>.32&&t<.92){
   const xx=snap(x+side*1.5),yy=snap(y+.5);
   rect(c,p[Math.min(5,shade+1)],xx,yy,.5,1);
   rect(c,p[shade],xx+side*.5,yy+1,.5,1);
  }
 }
}
export function drawWillowUpper(c,season,wood,p,v=0){
 const winter=season==='winter',palette=WILLOW_PALETTES[season]||WILLOW_PALETTES.spring,list=curtains(p,v),crown=crownMasses(p,v);
 const drawMass=m=>mass(c,palette,m.x,m.y,m.rx*(season==='summer'?1.10:1),m.ry,m.k,m.depth,season);
 if(!winter){
  for(const m of crown.filter(m=>m.depth===0))drawMass(m);
  for(const d of list.filter(d=>d.depth===0))foliage(c,palette,d,season);
 }
 drawWillowTrunk(c,wood,p,v,'upper');
 for(const a of arches){
  const pts=a.p.map(q=>project(...q,p,v)),row=willowRow(p,a.p[0][1],v);pts[0]=[(row.left+row.right)/2,a.p[0][1]];
  stroke(c,pts,wood,a.w,winter);
 }
 // Rear twigs are hidden by the foliage except in winter.
 for(const d of list.filter(d=>winter||d.depth!==0))stroke(c,d.points,wood,winter?.65:.5,winter,true);
 if(winter){
  // Snow rests on the upper arches and on the first curved portion of the
  // hanging branches. Lower twigs remain exposed, as in the winter atlas.
  for(const a of arches){
   const pts=a.p.map(q=>project(...q,p,v));
   for(let i=0;i<30;i++){
    const t=.34+i*.66/29,[x,y]=curve(pts,t),k=Math.floor(a.w*100)+i+v*41;
    const rx=1.4+hash(k,8,74)*2,ry=.7+hash(k,9,75)*1.2;
    for(let yy=Math.floor(y-ry-1);yy<=Math.ceil(y);yy++)for(let xx=Math.floor(x-rx);xx<=Math.ceil(x+rx);xx++){
     if(((xx-x)/rx)**2+((yy-y+1)/ry)**2>1.06)continue;
     rect(c,yy<y-1?'#f4f8ee':'#cbd9ce',xx,yy,1,1);
    }
   }
  }
  for(const d of list){
   for(let i=0;i<9;i++){
    const t=i*.042,[x,y]=curve(d.points,t),rr=hash(d.seed,i,97);
    if(rr<.21)continue;
    rect(c,'#dce9df',snap(x)-.5,snap(y)-.5,1.5,1.5);
    rect(c,'#f4f8ee',snap(x)-.5,snap(y)-.5,1,.5);
   }
   const q=curve(d.points,.48),e=curve(d.points,.78),side=hash(d.seed,9,71)>.5?1:-1;
   stroke(c,[q,[q[0]+side*2,q[1]+2],[e[0]+side*2.5,e[1]-1],[e[0]+side*3,e[1]+2]],wood,.5,true,true);
  }
  return;
 }
 for(const depth of [1,2])for(const d of list.filter(d=>d.depth===depth))foliage(c,palette,d,season);
 for(const m of crown.filter(m=>m.depth===2))drawMass(m);
 // Short, scattered sprays break the outline of the upper canopy.
 for(let j=0;j<arches.length;j++)for(let i=0;i<10;i++){
  const t=.40+i*.055,[x,y]=project(...curve(arches[j].p,t),p,v),k=j*71+i*13+v*127;
  const dx=(hash(k,1,91)-.5)*9,dy=(hash(k,1,92)-.65)*8;
  leaf(c,palette,x+dx,y+dy,k,i%2?1:-1,3);
 }
}
const cache=new Map();
export function paintWillowUpper(c,season,wood,p,v=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawWillowUpper(c,season,wood,p,v);
 const key=[season,v,p.pose||'front'].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=224;img.height=152;const g=img.getContext('2d');g.scale(2,2);g.translate(56,68);drawWillowUpper(g,season,wood,p,v);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-56,-68,112,76);
}
