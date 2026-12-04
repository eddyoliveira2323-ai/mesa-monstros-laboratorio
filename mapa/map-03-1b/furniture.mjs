// MAP-03.1B — authored public furniture, high-resolution pixel raster, unchanged anchors.
import {drawPlazaObject as prior} from '../map-02-10-1/decor.mjs';
export const TYPES=Object.freeze(['bench','lantern','banner','planter','well','board']);
export const SIZE=Object.freeze({w:48,h:52,ox:24,oy:46,scale:2});
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const wood=['#493323','#795033','#a36c3b','#c99552','#e1b477'];
const stone=['#665d50','#8d8475','#b2a28a','#d0bfa2','#e7d6b6'];
const metal=['#42392d','#6e5940','#a78a54','#d4b477','#f0d18b'];
const blue=['#203b54','#315878','#416d91','#6188a1'];
function ellipse(c,col,x,y,rx,ry){for(let j=-ry;j<=ry;j+=.5){const k=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2))*2)/2;r(c,col,x-k,y+j,2*k+.5,.5);}}
function poly(c,col,pts){for(let y=Math.floor(Math.min(...pts.map(p=>p[1]))*2)/2;y<Math.max(...pts.map(p=>p[1]));y+=.5){let xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const l=Math.ceil(xs[i]*2)/2,rr=Math.ceil(xs[i+1]*2)/2;if(rr>l)r(c,col,l,y,rr-l,.5);}}}
function block(c,x,y,w,h){r(c,stone[0],x,y,w,h);r(c,stone[2],x+.5,y+.5,w-1,h-1);r(c,stone[4],x+.5,y+.5,w-1,.5);r(c,stone[1],x+.5,y+h-1,w-1,.5);}
function plank(c,x,y,w,h){r(c,wood[0],x,y,w,h);r(c,wood[2],x+.5,y+.5,w-1,h-1);r(c,wood[4],x+.5,y+.5,w-1,.5);if(h>=2)r(c,wood[1],x+.5,y+h-1,w-1,.5);for(let i=2;i<w-2;i+=4)r(c,wood[3],x+i,y+1,1.5,.5);}
function shadow(c,x,y,w){ellipse(c,'#423c2c32',x+.5,y,w,1.5);}
function post(c,x,y,h){r(c,metal[0],x-1,y-h,2.5,h);r(c,metal[2],x-.5,y-h+.5,.5,h-1);r(c,metal[1],x+.5,y-h+.5,.5,h-1);}
function lamp(c,x,y,season){
 shadow(c,x,y,4.5);block(c,x-3.5,y-3,7,3);block(c,x-2.5,y-5,5,2);post(c,x,y-5,21);
 for(const z of [y-8,y-20,y-25]){r(c,metal[0],x-2,z,4.5,1.5);r(c,metal[3],x-1.5,z,3.5,.5);}
 // Amber glass: inset frame, brighter center and separate dark metal roof.
 poly(c,metal[0],[[x-4.5,y-35],[x+4.5,y-35],[x+3.5,y-26],[x-3.5,y-26]]);
 for(let j=0;j<7;j++){const cols=['#be7734','#dc973e','#f4c35f','#ffe5a0','#ffda79','#e8a746','#be7734'];r(c,cols[j],x-3.5+j*.15,y-34+j,7-j*.3,1);}
 r(c,'#fff1ba',x-2.5,y-32,1,3);r(c,metal[0],x,y-34,.5,7.5);
 r(c,metal[3],x-3.5,y-27,7,.5);r(c,metal[0],x-4.5,y-26,9,1.5);
 poly(c,metal[0],[[x-5.5,y-35],[x-3.5,y-37],[x-1.5,y-40],[x+1.5,y-40],[x+3.5,y-37],[x+5.5,y-35]]);
 r(c,metal[2],x-2,y-38,4,.5);r(c,metal[3],x-4,y-36,8,.5);
 r(c,metal[0],x-.75,y-42,1.5,2);r(c,metal[3],x-.5,y-42,.5,1);
 if(season==='winter')r(c,'#e6ece2',x-3,y-37.5,4,.5);
}
function flag(c,x,y){
 const pts=[[x-3.5,y],[x+3.5,y],[x+3.5,y+12],[x,y+15],[x-3.5,y+12]];
 poly(c,metal[3],pts);poly(c,blue[0],[[x-3,y+.5],[x+3,y+.5],[x+3,y+11.5],[x,y+14],[x-3,y+11.5]]);
 for(let i=-2.5;i<=2.5;i+=.5)r(c,i<-.5?blue[2]:i<1?blue[1]:blue[0],x+i,y+1,.5,10.5-Math.max(0,Math.abs(i)-1));
 // Gold oak sprig, mirrored leaves and stem.
 r(c,metal[4],x-.25,y+3,.5,8);
 for(let j=0;j<3;j++)for(const s of [-1,1]){
  r(c,metal[3],x+s*(1+j%2)-.25,y+3+j*2,.5,1.5);
  r(c,metal[4],x+s*1.5-.25,y+3.5+j*2,.5,1);
 }
 r(c,metal[4],x-.5,y+2,1,1);
}
function banner(c,x,y,season){
 shadow(c,x,y,4);block(c,x-3.5,y-3,7,3);post(c,x,y-3,28);
 r(c,metal[0],x-10,y-29,20,2);r(c,metal[3],x-9.5,y-29,19,.5);
 for(const s of [-1,1]){ellipse(c,metal[0],x+s*10,y-28,1.5,1.5);ellipse(c,metal[3],x+s*10-.5,y-28.5,.75,.75);flag(c,x+s*5.5,y-26);}
 ellipse(c,metal[0],x,y-32,1.5,1.5);ellipse(c,metal[3],x-.5,y-32.5,1,1);
 if(season==='winter')r(c,'#e6ece2',x-9,y-29.5,18,.5);
}
function bench(c,x,y,season){
 shadow(c,x,y,9);
 for(const s of [-1,1]){const u=x+s*6.5;post(c,u,y,11);r(c,metal[0],u-1.5,y-1,3,1.5);r(c,metal[2],u-1,y-1,2,.5);}
 plank(c,x-8.5,y-12,17,2.5);plank(c,x-8.5,y-9,17,2.5);
 poly(c,wood[0],[[x-8.5,y-6],[x+8.5,y-6],[x+10,y-3],[x-9.5,y-3]]);
 plank(c,x-8.5,y-5.5,17.5,2);r(c,wood[0],x-9.5,y-3,19.5,1.5);
 r(c,wood[3],x-9,y-3,18.5,.5);
 for(const s of [-1,1]){const u=x+s*7.5;r(c,metal[0],u-.5,y-7,1.5,4);r(c,metal[2],u-1.5,y-7.5,3,1);r(c,metal[4],u-1,y-7.5,2,.5);}
 if(season==='winter')r(c,'#e5ece3',x-8,y-12,16,1);
}
function planter(c,x,y,season){
 shadow(c,x,y,7);for(const s of [-1,1])r(c,wood[0],x+s*5-1,y-2,2,2);
 plank(c,x-7,y-5.5,14,5);r(c,wood[0],x-7.5,y-6,15,1.5);r(c,wood[4],x-7,y-6,14,.5);
 for(const s of [-1,1]){r(c,metal[0],x+s*5-.5,y-4.5,1,4);r(c,metal[3],x+s*5-.5,y-4,1,.5);}
 const greens=season==='winter'?['#5c7560','#96a997','#d8e3d6']:season==='autumn'?['#626637','#909747','#b9b45e']:['#385b35','#648a43','#a5ba61'];
 for(let i=0;i<7;i++){const xx=x-5.5+i*1.8,yy=y-7-(i%3)*.5;ellipse(c,greens[0],xx,yy,2,2);ellipse(c,greens[1],xx-.25,yy-.75,1.5,1.5);r(c,greens[2],xx-.75,yy-1.5,1,.5);}
 if(season!=='winter')for(let i=0;i<9;i++){const xx=x-5.5+i*1.4,yy=y-8.5-(i%3)*.8,cl=(season==='autumn'?['#e1aa69','#efd8ab','#c18b6e']:['#fff0d4','#f1cad9','#e4a0b3','#d8bbdf'])[i%(season==='autumn'?3:4)];r(c,cl,xx-1,yy,2,.75);r(c,cl,xx-.25,yy-.75,.75,2);r(c,'#e0aa58',xx,yy,.5,.5);}
 else r(c,'#e4ebe2',x-5,y-9,10,1);
}
function well(c,x,y,season){
 shadow(c,x,y,9);for(let j=0;j<10;j+=.5){const half=j<8?8:7.5;const yy=y-10+j;r(c,stone[0],x-half,yy,half*2,.5);if(Math.floor(j*2)%7===6)continue;for(let i=-half+.5;i<half-.5;i+=.5){const seam=(Math.floor((i+16+Math.floor(j/3.5)*2)*2)%9===0);r(c,seam?stone[0]:i<-3?stone[3]:i>3?stone[1]:stone[2],x+i,yy,.5,.5);}}
 ellipse(c,stone[0],x,y-10,9,4);ellipse(c,stone[4],x,y-11,8.5,3.5);ellipse(c,'#425c5e',x,y-11,6.5,2.5);ellipse(c,'#397e9a',x,y-10.5,5.5,1.5);r(c,'#9dd1cf',x-4,y-11,5,.5);
 for(const s of [-1,1]){const u=x+s*6.5;plank(c,u-1,y-29,2.5,18);r(c,wood[0],u-1.5,y-12,3.5,1.5);}
 plank(c,x-7,y-25,14,2);r(c,'#bca47c',x-.25,y-23,.5,9);r(c,wood[0],x-1.5,y-15,3.5,3);r(c,wood[3],x-1,y-14.5,2.5,2);
 // Triangular gabled roof like the concept's well, with offset shingles.
 poly(c,wood[0],[[x-12,y-25],[x,y-39],[x+12,y-25]]);
 poly(c,wood[2],[[x-10.5,y-26],[x,y-37.5],[x+10.5,y-26]]);
 for(let j=0;j<11;j+=.5){const half=Math.floor((j+1)*.85*2)/2;const yy=y-37+j; if(j%3===2.5)r(c,wood[1],x-half,yy,half*2,.5);else for(let i=-half+.5;i<half-.5;i+=3)r(c,i<0?wood[3]:wood[1],x+i,yy,1.5,.5);}
 r(c,wood[4],x-10.5,y-26,21,.5);r(c,wood[0],x-12,y-25,24,1.5);
 if(season==='winter')poly(c,'#e6ece2',[[x-9,y-29],[x,y-39],[x+9,y-29],[x+6,y-30],[x,y-36],[x-6,y-30]]);
}
function board(c,x,y,season){
 shadow(c,x,y,6);for(const s of [-1,1])plank(c,x+s*5-1,y-19,2.5,19);
 plank(c,x-8.5,y-24,17,15);r(c,wood[1],x-7,y-22.5,14,11.5);
 for(const [dx,dy,w,h] of [[-6,-21.5,5,8],[.5,-21,5.5,7.5],[-1.5,-15,4,3.5]]){r(c,'#aa8b61',x+dx+.5,y+dy+.5,w,h);r(c,'#f0e0ba',x+dx,y+dy,w,h);for(let k=2;k<h-1;k+=1.5)r(c,'#a89172',x+dx+.75,y+dy+k,w-1.5,.5);r(c,metal[0],x+dx+w/2,y+dy,.5,.5);}
 poly(c,wood[0],[[x-10,y-24],[x,y-33],[x+10,y-24]]);
 poly(c,wood[2],[[x-8,y-25],[x,y-31.5],[x+8,y-25]]);
 r(c,wood[4],x-8,y-25,16,.5);r(c,wood[0],x-10,y-24,20,1.5);
 if(season==='winter')r(c,'#e3eae1',x-6,y-27,12,.5);
}
export function paintFurniture(c,a,season){const {x,y}=a;switch(a.type){case 'bench':bench(c,x,y,season);break;case 'lantern':lamp(c,x,y,season);break;case 'banner':banner(c,x,y,season);break;case 'planter':planter(c,x,y,season);break;case 'well':well(c,x,y,season);break;case 'board':board(c,x,y,season);break;default:return false;}return true;}
const cache=new Map();
export function cacheStats(){return {sprites:cache.size,bytes:cache.size*SIZE.w*SIZE.h*SIZE.scale**2*4};}
export function drawPlazaObject(c,a,season,alpha,raised=true,oakArt='refined',refined=true,enabled=true){
 if(!enabled||!refined||!TYPES.includes(a.type))return prior(c,a,season,alpha,raised,oakArt,refined);
 if(typeof document==='undefined'||!c.drawImage)return paintFurniture(c,a,season);
 const key=season+':'+a.type;let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=SIZE.w*SIZE.scale;img.height=SIZE.h*SIZE.scale;const g=img.getContext('2d');g.scale(SIZE.scale,SIZE.scale);paintFurniture(g,{...a,x:SIZE.ox,y:SIZE.oy},season);cache.set(key,img);}
 c.drawImage(img,a.x-SIZE.ox,a.y-SIZE.oy,SIZE.w,SIZE.h);return true;
}
