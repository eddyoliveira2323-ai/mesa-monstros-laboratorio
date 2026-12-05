// VIS-09.2C — orthographic, half-pixel procedural roofs; no asset loading.
// x and frontY describe the wall plate. depth and rise are projected logical pixels.
export const MATERIALS=Object.freeze({
 slate:Object.freeze(['#273a46','#384d5c','#4b6374','#607d8d','#8099a5']),
 clay:Object.freeze(['#4c322d','#77463b','#a2604c','#b8795c','#d59b72']),
 wood:Object.freeze(['#41352c','#69503a','#886a48','#a68358','#c3a16d'])
});
const TYPES=new Set(['gable','hip','shed']);
const snap=v=>Math.round(v*2)/2;
const p=(x,y)=>[snap(x),snap(y)];
const face=(id,points,shade)=>({id,points,shade});
const hash=(a,b,c)=>((Math.imul(a+71,73856093)^Math.imul(b+37,19349663)^Math.imul(c+1,83492791))>>>0)%101;
export function roofGeometry(spec){
 const {type,x,frontY,width,depth,rise,overhang=0,material='slate',hipInset=depth/2}=spec;
 if(!TYPES.has(type)||!MATERIALS[material]||![x,frontY,width,depth,rise,overhang,hipInset].every(Number.isFinite)||width<=2||depth<=0||rise<0||overhang<0||hipInset<0)throw Error('invalid roof geometry');
 const L=snap(x-overhang),R=snap(x+width+overhang),F=snap(frontY+overhang),D=snap(depth+2*overhang),B=F-D;
 const FL=p(L,F),FR=p(R,F),BL=p(L,B),BR=p(R,B);
 let faces=[],edges=[],ridge;
 if(type==='shed'){
  const TL=p(L,B-rise),TR=p(R,B-rise);ridge=[TL,TR];
  faces=[face('front',[TL,TR,FR,FL],0)];
 }else{
  const Y=snap(F-D/2-rise),I=type==='hip'?Math.min(snap(hipInset),snap((R-L)/2-.5)):0;
  const RL=p(L+I,Y),RR=p(R-I,Y);ridge=[RL,RR];
  // Rear plane is visible only if the back plate projects above the ridge.
  if(B<Y)faces.push(face('back',[BL,BR,RR,RL],-1));
  if(type==='hip'){
   faces.push(face('left',[BL,RL,FL],0),face('right',[RR,BR,FR],-1));
   edges.push([RL,FL],[RR,FR]);
   if(B<Y)edges.push([BL,RL],[BR,RR]);
  }
  faces.push(face('front',[RL,RR,FR,FL],0));
 }
 edges.push(ridge);
 const all=faces.flatMap(f=>f.points),top=Math.min(...all.map(q=>q[1]));
 return {type,material,faces,edges,ridge,L,R,F,top,width:R-L};
}
function inside(x,y,pts){let b=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,p]=pts[i],[d,q]=pts[j];if((p>y)!==(q>y)&&x<(d-a)*(y-p)/(q-p)+a)b=!b;}return b;}
const distance=(x,y,[a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
export function paintRoof(c,spec,season='spring'){
 const g=roofGeometry(spec),pal=MATERIALS[g.material],winter=season==='winter';
 const rowH=spec.rowHeight??4,tileW=spec.tileWidth??6,fascia=spec.fascia??3;
 if(![rowH,tileW,fascia].every(Number.isFinite)||rowH<2||tileW<2||fascia<0||fascia>8)throw Error('invalid roof detail');
 // One ownership decision per subpixel; all faces share edges and never overpaint one another.
 for(let y=g.top;y<g.F;y+=.5)for(let x=g.L;x<g.R;x+=.5){
  const px=x+.25,py=y+.25,f=[...g.faces].reverse().find(f=>inside(px,py,f.points));if(!f)continue;
  const ftop=Math.min(...f.points.map(q=>q[1])),j=Math.floor((y-ftop)/rowH),v=(y-ftop)%rowH,u=(x-g.L+(j%2)*tileW/2)%tileW,n=hash(Math.floor((x-g.L+(j%2)*tileW/2)/tileW),j,7);
  let k=v>=rowH-.5||u>=tileW-.5?1:v===.5?3:n<14?1:n>86?3:2;
  k=clamp(k+f.shade,0,4);
  const border=f.points.some((a,i)=>distance(px,py,[a,f.points[(i+1)%f.points.length]])<.48);
  const seam=g.edges.some(e=>distance(px,py,e)<.65);
  let col=seam?pal[0]:border?pal[1]:pal[k];
  if(seam&&g.ridge&&distance(px,py,g.ridge)<.30)col=pal[3];
  if(winter&&!border&&!seam&&v<1&&n>65)col='#c3d1ce';
  r(c,col,x,y,.5,.5);
 }
 // Eave/fascia in the same footprint; no floating or excessive lateral projection.
 if(fascia>0){r(c,'#332d29',g.L,g.F,g.width,fascia);r(c,'#71503a',g.L+.5,g.F+.5,g.width-1,Math.max(.5,fascia-1.5));r(c,'#b18b61',g.L+.5,g.F+.5,g.width-1,.5);}
 return g;
}
export function paintFlashing(c,g,{x,y,width=10,height=3}){
 // Flashing conforms to the roof mask; chimney masonry may then be painted over it.
 for(let j=y;j<y+height;j+=.5)for(let i=x-width/2;i<x+width/2;i+=.5){
 if(g.faces.some(f=>inside(i+.25,j+.25,f.points)))r(c,j===y?'#8e999c':'#353e44',i,j,.5,.5);
 }
}
