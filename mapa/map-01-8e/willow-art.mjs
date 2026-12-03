// MAP-01.8E — weeping willow; deterministic half-pixel artwork, no PNG dependency.
// The bare winter branches and foliage curtains share the same curved paths.
export const WILLOW_PALETTES=Object.freeze({
 spring:['#233f25','#365a2a','#527e32','#79a743','#a4c75a','#d0dd80'],
 summer:['#183b26','#28552b','#3d7333','#58913d','#81b34f','#aacb67'],
 autumn:['#59351c','#86481d','#b96b24','#dc912e','#f1b94a','#ffdc7b']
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
   const u=(x-l)/(r-l),channel=hash(Math.floor(x*1.6),Math.floor(y/5),v+51);
   rect(c,u>.83||channel<.12?wood[0]:u<.28||channel>.88?wood[2]:wood[1],x,y,.5,.5);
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
 return [x*s.sx*(a?(near?1.12:.87):1)+(s.lean+a*2.3)*d,y*s.sy+(a?(near?1:-.8)*Math.abs(x)/29:0)*d];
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
  if(winter&&i%5!==3&&(!twig||t<.42))rect(c,'#e1e9db',u-w/2,v-w/2-.5,w,.5);
 }
}
// Variable curtain lengths, gaps, sideward arcs and different depth layers.
export function curtains(p,v=0){
 const list=[];
 for(let j=0;j<arches.length;j++)for(let i=0;i<5;i++){
  const t=.40+i*.125,[x,y]=curve(arches[j].p,t),q=k=>hash(j*11+i,v,k),side=x<0?-1:1;
  const len=18+q(70)*12+(j<2?3:0),sway=side*(1.4+q(71)*3.7);
  const end=Math.min(-6,y+len),pts=[[x,y],[x+sway*.3,y+4],[x+sway,y+len*.63],[x+sway*.55,end]];
  list.push({points:pts.map(q=>project(...q,p,v)),seed:j*37+i*11+v*117,depth:(j<2?0:j===4?2:1),width:1.65+q(72)*1.1});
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
function foliage(c,p,d,season){
 const pts=d.points,span=Math.hypot(pts[3][0]-pts[0][0],pts[3][1]-pts[0][1]),n=Math.ceil(span*1.65);
 for(let i=0;i<=n;i++){
  const t=i/n,[x,y]=curve(pts,t),k=d.seed+i*7,r=hash(k,2,89);
  if(t>.80&&r<.16)continue;
  const light=d.depth===0?1:d.depth===1?2:3,shade=clamp(light+(t<.2?1:0)+(r>.76?1:0),0,5);
  const width=Math.max(.5,d.width*(.85+.25*Math.sin(t*Math.PI))*(1-.52*t));
  rect(c,p[Math.max(0,shade-1)],snap(x-width/2),snap(y),Math.max(.5,snap(width)),1);
  if(r>.10)leaf(c,p,x-.45,y,k,-1,shade+(season==='spring'?1:0));
  if(r<.93)leaf(c,p,x+.45,y+.5,k,1,shade);
  if(r>.62&&t<.82)leaf(c,p,x+(r-.5)*3,y+1,k+3,r>.8?1:-1,shade);
 }
}
export function drawWillowUpper(c,season,wood,p,v=0){
 const winter=season==='winter',palette=WILLOW_PALETTES[season]||WILLOW_PALETTES.spring,list=curtains(p,v);
 if(!winter)for(const d of list.filter(d=>d.depth===0))foliage(c,palette,d,season);
 drawWillowTrunk(c,wood,p,v,'upper');
 for(const a of arches){
  const pts=a.p.map(q=>project(...q,p,v)),row=willowRow(p,a.p[0][1],v);pts[0]=[(row.left+row.right)/2,a.p[0][1]];
  stroke(c,pts,wood,a.w,winter);
 }
 for(const d of list)stroke(c,d.points,wood,.8,winter,true);
 if(winter)return;
 for(const depth of [1,2])for(const d of list.filter(d=>d.depth===depth))foliage(c,palette,d,season);
 // Short leafy sprays along the upper arches, connecting the separate hanging curtains.
 for(let j=0;j<arches.length;j++)for(let i=0;i<15;i++){
  const t=.28+i*.048,[x,y]=project(...curve(arches[j].p,t),p,v),k=j*71+i*13+v*127;
  for(let z=0;z<3;z++){const dx=(hash(k,z,91)-.5)*4.5,dy=(hash(k,z,92)-.8)*4;
   leaf(c,palette,x+dx,y+dy,k+z,z%2?1:-1,2+(z===0?1:0));}
 }
}
const cache=new Map();
export function paintWillowUpper(c,season,wood,p,v=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawWillowUpper(c,season,wood,p,v);
 const key=[season,v,p.pose||'front'].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=176;img.height=144;const g=img.getContext('2d');g.scale(2,2);g.translate(44,64);drawWillowUpper(g,season,wood,p,v);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-44,-64,88,72);
}
