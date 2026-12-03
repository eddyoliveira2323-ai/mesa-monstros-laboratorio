// MAP-01.8B — oak reconstructed from visual inspection of the original atlas.
// Authored geometry and deterministic pixel clusters; no source PNG pixels sampled.
export const OAK_PALETTES=Object.freeze({
 spring:['#183820','#285323','#40722a','#649337','#8bb54b','#b9d66c'],
 summer:['#15331b','#21491e','#356626','#518c30','#7cb044','#a6cc5d'],
 autumn:['#532e16','#80401a','#ad551c','#d97b22','#f0a033','#ffd064'],
 winter:['#485943','#71816b','#b8c8b6','#e8eee3','#f5f4e9','#ffffff']
});
const hash=(x,y,k)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const shape=[{sx:1,sy:1,lean:0},{sx:.94,sy:1.045,lean:-1},{sx:1.045,sy:.97,lean:1}];
export function oakRow(profile,y,variant=0){
 const w=profile.width,flare=clamp(1+y/5),taper=clamp((-y-4)/24),center=Math.round(shape[variant].lean*clamp(-y/22)*2)/2;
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
 const v=shape[variant],p=(x,y)=>[x*v.sx+v.lean*clamp(-y/42),y*v.sy];
 for(const [width,pts] of [
 [2.5,[[0,-19],[-5,-26],[-11,-34],[-15,-39]]],
 [2.7,[[0,-20],[6,-28],[12,-35],[16,-40]]],
 [1.5,[[-6,-28],[-12,-28],[-17,-32],[-21,-35]]],
 [1.4,[[7,-29],[14,-30],[20,-34]]],
 [2,[[0,-26],[-2,-35],[-5,-46]]],
 [1.7,[[2,-27],[5,-36],[8,-45]]],
 [.9,[[-11,-34],[-11,-43],[-14,-47]]],
 [.9,[[12,-35],[12,-43],[16,-46]]],
 [.8,[[-5,-37],[-10,-41],[-13,-44]]],
 [.8,[[5,-36],[10,-39],[13,-42]]],
 [.6,[[-17,-32],[-20,-39],[-23,-40]]],
 [.6,[[16,-40],[20,-42],[22,-45]]]
 ])branch(c,wood,pts.map(q=>p(...q)),width,winter);
}
// Compact crown: hand-placed leaf fans, darker undersides, small highlights on top.
// Each fan is irregular and overlapping, rather than a single noise-filled ellipse.
const fans=[
 [-15,-29,7,7],[-8,-29,9,8],[1,-28,9,7],[11,-28,8,7],[17,-33,6,6],
 [-19,-35,6,7],[-10,-36,9,8],[0,-35,9,9],[11,-36,8,8],
 [-14,-42,7,6],[-5,-44,8,7],[5,-45,8,7],[14,-42,7,6],[0,-49,6,4]
];
function fan(c,p,cx,cy,rx,ry,k,season){
 for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++){
  for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){
   const u=(x-cx)/rx,v=(y-cy)/ry,d=1-Math.hypot(u,v)+(hash(x,y,k)-.5)*.26;
   if(d<=0)continue;
   const n=hash(Math.floor((x+Math.floor(y*.5))/2),Math.floor(y/2),k+9),grain=hash(x,y,k+10);
   let tone=Math.floor(clamp(1.8-v*1.55-u*.6+n*1.7+grain*.55+(d>.4?.4:0),0,5));
   if(d<.1)tone=Math.min(tone,2);if(v>.50)tone=Math.min(tone,2);
   let col=p[tone];
   // The reference has scattered small clusters of spring flowers, not white noise.
   if(season==='spring'&&tone>=3&&n>.72&&grain>.67)col=grain>.88?'#f4e9c8':'#e3b9ad';
   rect(c,col,x,y,1,1);
  }
 }
}
export function drawOakUpper(c,season,wood,profile,variant=0){
 const p=OAK_PALETTES[season]||OAK_PALETTES.spring,v=shape[variant],winter=season==='winter';
 drawOakTrunk(c,wood,profile,variant,'upper');limbs(c,wood,profile,variant,winter);
 if(winter)return;
 // Back/lower fans first; upper foliage casts dark internal seams and overlaps.
 for(let i=0;i<fans.length;i++){
  const [x,y,rx,ry]=fans[i],k=variant*113+i*17+91;
  fan(c,p,x*v.sx+v.lean+(hash(i,variant,17)-.5)*2,y*v.sy+(hash(i,variant,18)-.5)*1.4,rx*v.sx,ry*v.sy,k,season);
 }
}
const cache=new Map();
export function paintOakUpper(c,season,wood,profile,variant=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawOakUpper(c,season,wood,profile,variant);
 const key=season+':'+variant;let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=120;img.height=126;const g=img.getContext('2d');g.scale(2,2);g.translate(30,59);drawOakUpper(g,season,wood,profile,variant);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-30,-59,60,63);
}
