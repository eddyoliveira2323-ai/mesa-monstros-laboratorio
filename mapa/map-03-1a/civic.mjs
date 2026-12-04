// MAP-03.1A — reference-led civic garden and pavement inlay. Paint only.
import {TILE} from '../map-01-5-1/model.mjs';
import {gardenCells,wall,gate,FLOWERS,BOUNDS,HEIGHT} from '../map-02-3/garden.mjs';
import {FAIR,drawGardenGround as priorGarden} from '../map-02-10-1/decor.mjs';
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const hash=(x,y,k=0)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const plants={
 spring:{leaf:['#34543a','#53783c','#83a34d','#a9bf63'],flowers:['#e3a1ad','#f6cfda','#fff0cd','#e3b6d0','#dcb76b']},
 summer:{leaf:['#304e32','#50713a','#789747','#a4b858'],flowers:['#f2dca7','#f3b7a6','#fff3d4','#c4a1cb','#e2b75b']},
 autumn:{leaf:['#555a32','#777c3c','#a4a04e','#c9b763'],flowers:['#e1ad65','#e9c98b','#f6dfaf','#c58c72','#b88fa4']},
 winter:{leaf:['#54685b','#819489','#a5b5aa','#dce6dc'],flowers:[]}
};
const stone=['#827663','#9e917a','#b6a58b','#c8b79b','#e3d2b2','#f1e0c4'];
export const GARDEN_ART=Object.freeze({wallCells:gardenCells().filter(([x,y])=>wall(x,y)).length,gateCells:gardenCells().filter(([x,y])=>gate(x,y)).length,flowerCells:FLOWERS.length});
export function paintGardenDetail(c,season){
 const pal=plants[season]||plants.spring;
 // Warm dressed stone, connected capstones, two offset courses and a dark plinth.
 for(const [x,y] of gardenCells())if(wall(x,y)){
  const px=x*TILE,py=y*TILE-HEIGHT,n=hash(x,y,4),k=n>.55?3:2;
  r(c,stone[0],px,py,8,8);r(c,stone[k],px+.5,py+.5,7,2);
  r(c,stone[4],px+.5,py+.5,7,.5);r(c,stone[1],px,py+2.5,8,.5);
  for(let row=0;row<2;row++){
   const yy=py+3+row*2.5,joint=(row+(x+y)%2)%2?2.5:5;
   for(const [a,b] of [[.5,joint],[joint+.5,7.5]])if(b>a){
    r(c,stone[k],px+a,yy,b-a,2);r(c,stone[4],px+a,yy,b-a,.5);
    if(b-a>=2.5)r(c,stone[2],px+a+.5,yy+1,b-a-1,.5);
   }
  }
  if(y===BOUNDS.bottom){
   r(c,stone[0],px,py+8,8,3);
   r(c,stone[1],px+.5,py+8.5,7,2);r(c,stone[3],px+.5,py+8.5,7,.5);
  }
  if(season==='winter')r(c,'#e6eee4',px+.5,py,7,1.5);
  else if(n>.75){r(c,'#788451',px+1,py+6,2.5,1);r(c,'#a4a26a',px+1.5,py+5.5,1.5,.5);}
 }
 // One continuous stair across the three gate tiles; risers follow the existing ramp.
 for(const y of [BOUNDS.top,BOUNDS.bottom]){
  const px=86*TILE,py=y*TILE;
  for(let k=0;k<4;k++){
   const lift=y===BOUNDS.top?Math.round(k*HEIGHT/3):Math.round((3-k)*HEIGHT/3),yy=py+k*2-lift;
   r(c,stone[0],px,yy,24,4);r(c,stone[3],px,yy,24,2);
   r(c,stone[5],px+.5,yy,23,.5);r(c,stone[2],px+.5,yy+1.5,23,.5);
   for(let j=5+(k%2)*3;j<24;j+=8)r(c,stone[1],px+j,yy+.5,.5,1);
  }
 }
 // Densely planted, authored flower cells only. No new footprint or harvestable plants.
 for(const {x,y} of FLOWERS){
  const px=x*TILE,py=y*TILE-HEIGHT;
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const dx=(i-7.5)/8,dy=(j-8)/7.5,n=hash(x*16+i,y*16+j,11);
   if(dx*dx+dy*dy>1+(n-.5)*.17)continue;
   const tone=dy>.5?0:n>.84?3:n>.37?2:1;
   r(c,pal.leaf[tone],px+i/2,py+j/2,.5,.5);
  }
  if(season==='winter'){for(let i=0;i<3;i++)r(c,'#e7eee5',px+1+i*2,py+2+(i%2),1.5,1);continue;}
  for(const [i,[dx,dy]] of [[1.5,2],[4,1.5],[6.5,3],[2.5,5],[5.5,5.5]].entries()){
   const col=pal.flowers[(x+y+i)%pal.flowers.length],xx=px+dx,yy=py+dy;
   r(c,pal.leaf[0],xx,yy+.5,.5,1.5);r(c,pal.leaf[2],xx-.5,yy+1,1.5,.5);
   r(c,col,xx-.5,yy,1.5,.5);r(c,col,xx,yy-.5,.5,1.5);
   r(c,'#fff0b2',xx,yy,.5,.5);
  }
 }
 return GARDEN_ART;
}
export function drawGardenGround(c,season,refined=true,civic=true){
 const count=priorGarden(c,season,refined);
 if(civic)paintGardenDetail(c,season);
 return count;
}
// A flat stone medallion, centered on the preserved fair rectangle. No obstacle.
export function paintMedallion(c,season){
 const cx=(FAIR.x+FAIR.w/2)*TILE,cy=(FAIR.y+FAIR.h/2)*TILE;
 const rx=23,ry=17,ink=season==='winter'?'#a6a698':'#a58b65',light=season==='winter'?'#dce2d9':'#ead3aa',mid=season==='winter'?'#b8baac':'#c3a67d';
 let count=0;
 const pixel=(color,x,y)=>{r(c,color,cx+x,cy+y,.5,.5);count++;};
 for(let j=-36;j<=36;j++)for(let i=-48;i<=48;i++){
  const x=i/2,y=j/2,d=Math.hypot(x/rx,y/ry);
  if(d>.99&&d<1.035)pixel(ink,x,y);
  else if(d>.86&&d<=.99){
   const a=Math.atan2(y/ry,x/rx),joint=Math.abs(Math.sin(a*12))<.12;
   pixel(joint?ink:Math.sin(a)<-.15?light:mid,x,y);
  }else if(d>.81&&d<=.86)pixel(ink,x,y);
 }
 // Stylized oak leaf as an inlaid civic mark, not a finalized heraldic asset.
 for(let j=-22;j<=22;j++)for(let i=-20;i<=20;i++){
  const x=i/2,y=j/2,w=Math.max(0,8.5-Math.abs(y)*.58+1.1*Math.cos(y*1.18));
  if(Math.abs(x)<=w&&Math.abs(x)>=w-.7)pixel(ink,x,y);
  else if(Math.abs(x)<w-.7&&x<0)pixel(mid,x,y);
 }
 r(c,ink,cx-.25,cy-10,.5,23);count++;
 for(const side of [-1,1])for(let k=0;k<3;k++)for(let j=1;j<=10;j++)pixel(ink,side*j/2,5-k*5-j*.4);
 for(const [dx,dy] of [[0,-21],[0,21],[-28,0],[28,0]])for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
  const d=Math.abs(i)+Math.abs(j);if(d<=6&&d>=4)pixel(ink,dx+i/2,dy+j/2);else if(d<4)pixel(light,dx+i/2,dy+j/2);
 }
 return count;
}
