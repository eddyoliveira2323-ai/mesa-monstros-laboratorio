// VIS-10.6 — restrained training yard, no new physical obstacles.
// Preserve the three existing occupied cells and the two entrances.
import {TRAINING} from '../vis-09-2e-1/urban.mjs';
import {TILE} from '../map-01-5-1/model.mjs';
import {trainingLayers as oldLayers,trainingNavigation as oldNav,paintTraining as oldGround,paintTarget as oldTarget} from '../hyb-02-4b/training.mjs';
export const YARD=TRAINING;
export const STATIONS=Object.freeze(oldLayers().map((a,i)=>Object.freeze({...a,exercise:i===0?'dummy':'archery'})));
export function trainingLayers(mode='refined'){return mode==='prior'?oldLayers():STATIONS;}
export const trainingNavigation=oldNav;
const r=(c,col,x,y,w=1,h=1)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
const hash=(x,y)=>((Math.imul(x+13,73856093)^Math.imul(y+31,19349663))>>>0);
const palettes={
 spring:['#c4a675','#c0a171','#b89a6c','#b09465','#cdb080'],
 summer:['#c8aa79','#c3a475','#bca070','#b39969','#d0b686'],
 autumn:['#c2a171','#bd9b6c','#b69767','#ad8f61','#ccad7d'],
 winter:['#c5c5b4','#c0c1b0','#b7b9a8','#abae9e','#d0d0c0']
};
export function paintTraining(c,season='spring',mode='refined'){
 if(mode==='prior')return oldGround(c,season);
 const {x,y,w,h}=YARD,X=x*TILE,Y=y*TILE,W=w*TILE,H=h*TILE,p=palettes[season]||palettes.spring;
 // Continuous dirt surface with subtle broad patches, not a fenced arena.
 r(c,p[0],X,Y,W,H);
 for(let j=0;j<H;j++)for(let k=0;k<W;k++){
  const edge=Math.min(k,j,W-1-k,H-1-j);
  const patch=hash(Math.floor(k/5),Math.floor(j/4))%19;
  if(edge<1&&hash(k,j)%5!==0)r(c,p[2],X+k,Y+j);
  else if(edge<3&&patch<5)r(c,p[1],X+k,Y+j);
  else if(patch===0)r(c,p[1],X+k,Y+j);
  else if(patch===1)r(c,p[4],X+k,Y+j);
 }
 // Only wear marks: one close-combat stance and two distant shooting positions.
 // They are flat and remain traversable; no painted lanes or extra props.
 const wear=(cx,cy,rx,ry)=>{
  for(let dy=-ry;dy<=ry;dy++)for(let dx=-rx;dx<=rx;dx++){
   const q=(dx/rx)**2+(dy/ry)**2;
   if(q<=1&&hash(dx+cx,dy+cy)%7!==0)r(c,q<.55?p[2]:p[1],X+cx+dx,Y+cy+dy);
  }
 };
 wear(20,26,7,4);wear(44,57,5,3);wear(68,57,5,3);
 return w*h;
}
export function paintTarget(c,a,season='spring',mode='refined'){
 if(mode==='prior')return oldTarget(c,a,season);
 const x=a.x,y=a.y,snow=season==='winter';
 // Shared ground-contact footprint remains strictly within its one occupied cell.
 r(c,'#77644255',x-4,y-2,8,2);
 r(c,'#59432f',x-1.5,y-16,3,16);r(c,'#ad8958',x-.5,y-15,1,15);
 if(a.exercise==='dummy'){
  // Straw-filled torso, wooden crossbar and head, no loose equipment.
  r(c,'#65492f',x-4,y-13,8,2);r(c,'#a17a49',x-3.5,y-13,7,.5);
  r(c,'#6d5133',x-3,y-15,6,9);r(c,'#bda16d',x-2.5,y-14.5,5,8);
  r(c,'#d2b982',x-2,y-14,1,6);r(c,'#97794c',x+1.5,y-14,1,6);
  r(c,'#71573a',x-2.5,y-10.5,5,1);r(c,'#866842',x-2.5,y-7,5,.5);
  r(c,'#795b39',x-2,y-20,4,5);r(c,'#c2a571',x-1.5,y-19.5,3,4);
  r(c,'#d7be88',x-1,y-19,1,2);if(snow)r(c,'#e2e9dc',x-1.5,y-20,3,1);
 }else{
  // Small round straw target, dark rim and readable concentric rings.
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<4;dx++){
   const q=Math.hypot(dx+.5,dy);
   if(q>4)continue;
   const col=q>3.4?'#775b3b':q>2.5?'#c7a86e':q>1.5?'#a56b4d':q>.65?'#d7bb82':'#754a35';
   r(c,col,x+dx,y-13+dy);
  }
  r(c,'#d6bd8c',x-1,y-16,2,.5);
  if(snow)r(c,'#e2e9dc',x-2,y-17,4,1);
 }
 return true;
}
