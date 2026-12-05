// HYB-02.4B — fully procedural, no external raster. Training is visual only.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {TRAINING} from './urban.mjs';
const r=(c,col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const slots=Object.freeze([104,107,110].map(x=>Object.freeze({x,y:86})));
export function trainingLayers(){return slots.map(({x,y})=>({id:'training-target-'+x,kind:'plaza',training:true,cellX:x,cellY:y,x:(x+.5)*TILE,y:(y+1)*TILE,base:(y+1)*TILE,w:8}));}
export function trainingNavigation(nav,enabled=true){if(!enabled)return nav;const m=nav.village,cells=m.cells.slice();for(const {x,y} of slots)cells[(y-m.y)*m.w+x-m.x]=T.building;return {...nav,village:{...m,cells}};}
export function paintTraining(c,season='spring'){
 const {x,y,w,h}=TRAINING,X=x*TILE,Y=y*TILE,W=w*TILE,H=h*TILE,winter=season==='winter';
 const p=winter?['#b3b5a4','#c7c5b3','#a9aa98']:['#b99a69','#c4a675','#ac8c60'];
 r(c,p[1],X,Y,W,H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=((Math.imul(i+19,73856093)^Math.imul(j+31,19349663))>>>0)%31;if(n<3)r(c,p[n===0?2:0],X+i,Y+j);}
 for(let i=0;i<W;i+=5){r(c,p[2],X+i,Y,Math.min(3,W-i),1);r(c,p[2],X+i,Y+H-1,Math.min(3,W-i),1);}
 for(let j=0;j<H;j+=5){r(c,p[2],X,Y+j,1,Math.min(3,H-j));r(c,p[2],X+W-1,Y+j,1,Math.min(3,H-j));}
 // Flat scuffed stance markings, not collision objects.
 for(const sx of [104,107,110])for(let d=-3;d<=3;d++){r(c,p[2],(sx+.5)*TILE+d,(y+6)*TILE,1,1);}
 return w*h;
}
export function paintTarget(c,a,season='spring'){
 const x=a.x,y=a.y;
 r(c,'#77644255',x-4,y-1,8,2);r(c,'#543b28',x-1.5,y-17,3,17);r(c,'#a67c4a',x-.5,y-16,1,15);
 r(c,'#63482e',x-5,y-15,10,2);r(c,'#a68450',x-4,y-14,8,9);
 r(c,'#d0b578',x-3,y-13,6,7);r(c,'#9b5a40',x-2,y-12,4,5);r(c,'#ddc38b',x-1,y-11,2,3);
 if(season==='winter')r(c,'#e2e9dc',x-4,y-15,8,1);return true;
}
