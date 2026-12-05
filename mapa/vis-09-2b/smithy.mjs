// VIS-09.2B — three volumes, procedural pixel art. No external image dependency.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {BUILDINGS} from '../hyb-02-4b/urban.mjs';
import {drawSmithy as earlier} from '../vis-09-2a/silhouette.mjs';
export const SPEC=Object.freeze({width:88,depth:80,top:-18,doorX:44,hearthX:76,woodWidth:16,woodTop:40});
const P={ink:'#332d29',timber:['#49362b','#71503a','#a77b4d','#d0a06a'],stone:['#514b45','#75695b','#978873','#b6a58b','#d0c1a2'],roof:['#263b49','#3b5364','#4c697b','#648093','#8ba2ae'],glass:['#664229','#d8953b','#f4c574','#ffe3a1']};
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const hash=(x,y,s=0)=>((Math.imul(x+71,73856093)^Math.imul(y+37,19349663)^Math.imul(s+1,83492791))>>>0)%101;
function inside(x,y,pts){let b=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,p]=pts[i],[d,q]=pts[j];if((p>y)!==(q>y)&&x<(d-a)*(y-p)/(q-p)+a)b=!b;}return b;}
function poly(c,col,pts){const ymin=Math.min(...pts.map(p=>p[1])),ymax=Math.max(...pts.map(p=>p[1]));for(let y=ymin;y<ymax;y+=.5){const xs=[];for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const x=Math.ceil(xs[i]*2)/2,z=Math.ceil(xs[i+1]*2)/2;r(c,col,x,y,z-x,.5);}}}
function line(c,col,a,b,w=1){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);for(let i=0;i<=n;i++){const t=i/n;r(c,col,Math.round((a[0]+(b[0]-a[0])*t)*2)/2,Math.round((a[1]+(b[1]-a[1])*t)*2)/2,w,w);}}
function beam(c,x,y,w,h){const p=P.timber;r(c,P.ink,x,y,w,h);r(c,p[1],x+.5,y+.5,w-1,h-1);r(c,p[2],x+.5,y+.5,w-1,.5);if(h>3)r(c,p[0],x+w-1,y+1,.5,h-2);if(w>4)for(let i=2;i<w-1;i+=5)r(c,p[0],x+i,y+h-1,2,.5);}
function stone(c,x,y,w,h,seed=0){const p=P.stone;r(c,p[0],x,y,w,h);for(let j=1;j<h-1;j+=3.5){const off=(Math.floor(j/3.5)%2)*2.5;for(let i=1-off;i<w-1;i+=5){const a=Math.max(1,i),b=Math.min(w-1,i+4.5),hh=Math.min(3,h-j-.5);if(b<=a||hh<=0)continue;const k=hash(Math.floor(x+i),Math.floor(y+j),seed);r(c,p[1+k%3],x+a,y+j,b-a,hh);r(c,p[4],x+a,y+j,b-a,.5);}}}
function slate(c,pts,season,dark=false){const p=P.roof;poly(c,p[0],pts);const xmin=Math.floor(Math.min(...pts.map(a=>a[0]))),xmax=Math.ceil(Math.max(...pts.map(a=>a[0]))),ymin=Math.floor(Math.min(...pts.map(a=>a[1]))),ymax=Math.ceil(Math.max(...pts.map(a=>a[1])));for(let y=ymin;y<ymax;y+=.5)for(let x=xmin;x<xmax;x+=.5){if(!inside(x+.25,y+.25,pts))continue;const j=Math.floor((y-ymin)/4),v=(y-ymin)%4,u=(x-xmin+(j%2)*3)%6,n=hash(Math.floor((x+(j%2)*3)/6),j,9);let k=v>=3.5||u>=5.5?1:v===.5?3:n<18?1:n>78?3:2;if(dark)k=Math.max(0,k-1);let col=p[k];if(season==='winter'&&v<1&&n>57)col='#c4d0cf';r(c,col,x,y,.5,.5);}}
function eave(c,x,y,w){r(c,P.ink,x,y,w,3);r(c,P.timber[1],x+.5,y+.5,w-1,1.5);r(c,P.timber[3],x+.5,y+.5,w-1,.5);}
function logEnd(c,x,y,rad){const p=P.timber;for(let j=-rad;j<=rad;j+=.5){const q=Math.floor(Math.sqrt(Math.max(0,rad*rad-j*j))*2)/2;r(c,p[0],x-q,y+j,2*q+.5,.5);if(q>1)r(c,p[3],x-q+.5,y+j,2*q-.5,.5);}r(c,p[2],x-.5,y-.5,1.5,1.5);}
function arch(c,x,y,w,h){for(let j=0;j<h;j+=.5){const mid=x+w/2,rr=w/2,span=j<rr?Math.sqrt(Math.max(0,rr*rr-(j-rr)**2)):rr;r(c,P.ink,mid-span,y+j,2*span,.5);const ir=Math.max(1,rr-2.5),j2=j-2.5;if(j2<0)continue;const inner=j2<ir?Math.sqrt(Math.max(0,ir*ir-(j2-ir)**2)):ir;if(inner>0)r(c,'#33241f',mid-inner,y+j,inner*2,.5);if(span-inner>.5){r(c,P.stone[3],mid-span+.5,y+j,Math.max(.5,span-inner-1),.5);r(c,P.stone[2],mid+inner+.5,y+j,Math.max(.5,span-inner-1),.5);}}}
export function paintSmithy(c,season='spring'){
 const winter=season==='winter';
 // Continuous grounded foundation, recessed timber log bay at left, stone shop and work bay.
 r(c,'#46503a55',0,78,88,2);
 stone(c,16,24,43,55,2);r(c,'#9d8262',20,41,35,29);stone(c,16,69,43,10,4);
 r(c,'#3e3027',0,48,18,30);r(c,'#624831',1,52,15,25);
 stone(c,56,36,32,41,5);r(c,'#483c33',57,42,29,30);r(c,'#342e29',59,43,25,24);
 stone(c,56,69,32,10,8);
 // Front facade: timber framing, amber window, door centred on x44.
 beam(c,16,38,4,37);beam(c,55,38,4,37);beam(c,16,39,43,4);
 beam(c,33,43,3,29);line(c,P.timber[0],[20,45],[28,42],2);line(c,P.timber[0],[54,45],[48,42],2);
 r(c,P.ink,21,47,11,15);r(c,P.timber[1],22,48,9,13);r(c,P.glass[1],23,49,7,10);r(c,P.glass[2],23,49,7,3);r(c,P.glass[0],26,49,1,10);r(c,P.glass[0],23,53,7,1);beam(c,20,61,13,2);
 r(c,P.ink,37,48,14,28);beam(c,38,49,12,26);for(let i=40;i<49;i+=2)r(c,P.timber[0],i,51,.5,22);
 beam(c,39,53,10,2);beam(c,39,70,10,2);r(c,'#252c2d',47,62,1.5,2);r(c,'#c9a365',47,62,1,.5);
 stone(c,36,76,16,3,6);
 // Chimney: continuous axis x76 directly above the arched furnace.
 stone(c,71,-16,10,61,11);stone(c,69,-18,14,4,12);r(c,P.stone[0],69,-18,14,1);
 // Main roof: simple trapezoidal front slope and right hip, no dormer or intersecting valleys.
 slate(c,[[14,38],[24,-6],[48,-6],[58,13],[58,38]],season);
 slate(c,[[48,-6],[58,13],[58,38],[48,-6]],season,true);
 line(c,P.roof[0],[14,37],[24,-6]);line(c,P.roof[0],[48,-6],[58,13]);
 r(c,P.roof[0],24,-7,24,2);r(c,P.roof[3],24,-7,24,.5);eave(c,14,37,45);
 // Low wood shed roof, separate one-plane lean-to (no valleys).
 slate(c,[[0,51],[10,40],[16,40],[18,51]],season);eave(c,0,51,18);
 for(const x of [1,14])beam(c,x,54,3,23);
 for(const [y,xs] of [[73,[4,8,12]],[68,[5,9,13]],[63,[4,8,12]],[58,[5,9,13]]])for(const x of xs)logEnd(c,x,y,2);
 // Workshop roof: single clear front slope, independent of shop ridge.
 slate(c,[[56,41],[60,14],[82,14],[88,41]],season);
 slate(c,[[82,14],[88,41],[84,41]],season,true);
 r(c,P.roof[0],60,13,22,2);r(c,P.roof[3],60,13,22,.5);eave(c,56,41,32);
 for(const x of [56,85]){beam(c,x,44,3,32);stone(c,x,75,3,4,3);}
 beam(c,59,44,26,3);line(c,P.timber[1],[59,47],[65,43],2);line(c,P.timber[1],[83,47],[78,43],2);
 // Furnace masonry and fire; no chimney offset. Opening and flue share x76.
 stone(c,67,49,18,20,13);arch(c,68,50,16,17);r(c,'#682d24',71,62,10,4);
 for(const [x,y,h] of [[72,59,6],[74,56,9],[77,58,7],[79,60,5]]){poly(c,'#e38434',[[x,y+h],[x+.5,y],[x+2.5,y+h]]);r(c,'#ffd17c',x+.5,y+2,1,Math.max(1,h-2));}
 stone(c,67,67,18,3,17);
 // Small anvil, tool rack, charcoal container: broad shapes, not noisy ornament.
 beam(c,60,49,2,13);beam(c,63,49,2,13);r(c,'#aab4b2',60,49,5,1);r(c,'#adb5b0',63,52,3,1);
 r(c,'#4a3629',61,73,7,5);r(c,'#323a3d',59,69,12,3);r(c,'#87979b',59,69,12,1);r(c,'#3d474a',63,72,5,2);
 beam(c,80,72,5,6);r(c,'#35312c',81,72,3,2);
 if(winter){r(c,'#d8e0d9',70,-18,12,1);r(c,'#d5ded6',24,-7,23,1);r(c,'#d5ded6',60,13,21,1);}
}
const cache=new Map();
export function drawSmithy(c,lot,season='spring',mode='c'){
 if(mode!=='c')return earlier(c,lot,season,mode);
 const x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){c.save();c.translate(x,y);paintSmithy(c,season);c.restore();return true;}
 let img=cache.get(season);if(!img){img=document.createElement('canvas');img.width=176;img.height=196;const g=img.getContext('2d');g.scale(2,2);g.translate(0,18);paintSmithy(g,season);cache.set(season,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,x,y-18,88,98);c.restore();return true;
}
// Clear just the old invisible building cells behind the low left wood shed.
export function smithyNavigation(nav,original,mode,enabled=true){
 if(mode!=='c'||!enabled)return nav;
 const l=BUILDINGS.find(a=>a.id==='toren'),m=nav.village,o=original.village,cells=m.cells.slice();
 for(let y=l.y;y<l.y+SPEC.woodTop/TILE;y++)for(let x=l.x;x<l.x+SPEC.woodWidth/TILE;x++){
 const i=(y-m.y)*m.w+x-m.x,j=(y-o.y)*o.w+x-o.x;
 if(m.owns(x,y)&&cells[i]===T.building&&o.cells[j]===T.building)cells[i]=T.grass;
 }
 return {...nav,village:{...m,cells}};
}
