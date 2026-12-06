// VIS-09.2E.2 — independent procedural roof layer, projected coordinates at 2x.
import {paintRoof,paintFlashing} from '../vis-09-2c/roofs.mjs';
export const ROOF_SPECS=Object.freeze({
 shop:Object.freeze({w:48,front:41,peak:21,rear:-16,backEave:4}),
 wood:Object.freeze({w:24,front:15,peak:8,rear:-4,backEave:3}),
 forge:Object.freeze({type:'shed',x:1,width:54,frontY:18,depth:13,rise:5,overhang:1,material:'slate',rowHeight:4,tileWidth:6,fascia:3})
});
export const FLUE=Object.freeze({axis:36,top:-10,bottom:12,width:12,capWidth:16});
const P=[['#273a46','#354d5d','#476373','#58778a','#6e8999'],['#202e39','#293d4c','#354b5b','#415b6c','#526f81']];
const r=(c,color,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=color;c.fillRect(x,y,w,h);}};
const hash=(x,y,s)=>((Math.imul(x+71,73856093)^Math.imul(y+37,19349663)^Math.imul(s+1,83492791))>>>0)%101;
export function gableBounds(spec,x){const t=Math.abs(x-spec.w/2)/(spec.w/2);return [spec.rear+(spec.backEave-spec.rear)*t,spec.peak+(spec.front-spec.peak)*t];}
export function paintGable(c,spec,season='spring'){
 const {w,peak,rear,front}=spec,mid=w/2,slope=front-peak;
 // Texture follows each plane in local slope coordinates; the two planes meet exactly.
 for(let x=0;x<w;x+=.5){const px=x+.25,side=px<mid?0:1,t=Math.abs(px-mid),[top,bottom]=gableBounds(spec,px),pal=P[side];
 for(let y=Math.floor(top*2)/2;y<bottom;y+=.5){const py=y+.25;if(py<top||py>=bottom)continue;
  const row=Math.floor(t/4),v=t-row*4,z=py-t*slope/mid+(row%2)*3.25,col=Math.floor(z/6.5),u=z-col*6.5,n=hash(row,col,side+7);
  let k=n<20?1:n>78?3:2;
  if(v>3.45||u<.65||u>6)k=0;else if(v>2.8)k=4;else if(u<1.1)k=3;
  const edge=py-top<.65||bottom-py<.65||x===0||x===w-.5;
  r(c,edge?pal[0]:season==='winter'&&v>2.8&&v<3.45&&n>65?'#c2d0d1':pal[k],x,y,.5,.5);
 }}
 // Ridge cap is clipped to the sloping outline, with an alternating row of seams.
 for(let x=mid-1.5;x<mid+1.5;x+=.5){const [top,bottom]=gableBounds(spec,x+.25);
  for(let y=Math.floor(top*2)/2;y<bottom;y+=.5){if(y+.25<top||y+.25>=bottom)continue;const v=((y-rear)%4.5+4.5)%4.5;
   r(c,v>=4?'#263a47':x<mid?'#7894a1':'#405d6d',x,y,.5,.5);
 }}
 // Rake boards along the front edges, wholly inside the same roof mask.
 for(let x=0;x<w;x+=.5){const [top,bottom]=gableBounds(spec,x+.25);for(let y=Math.floor((bottom-1.5)*2)/2;y<bottom;y+=.5)if(y+.25>=top&&y+.25<bottom)r(c,y+.25>bottom-.65?'#3b3029':'#a17a52',x,y,.5,.5);}
}
export function paintChimney(c,g,season='spring'){
 const {axis,top,bottom,width,capWidth}=FLUE,L=axis-width/2,R=axis+width/2;
 paintFlashing(c,g,{x:axis,y:bottom-3,width:18,height:6});
 r(c,'#51483d',L,top+3,width,bottom-top-3);
 for(let y=top+3,row=0;y<bottom;y+=4,row++){
  for(let x=L-(row%2)*2,col=0;x<R;x+=4.5,col++){
   const a=Math.max(L+.5,x),b=Math.min(R-.5,x+4);
   if(b<=a)continue;const h=Math.min(3.5,bottom-y),n=hash(row,col,19);
   r(c,['#877a68','#9f907a','#b1a089'][n%3],a,y,b-a,h);r(c,'#c2b19a',a,y,b-a,.5);
  }
 }
 r(c,'#62584d',R-2.5,top+3,2,bottom-top-3);
 r(c,'#443b33',axis-capWidth/2,top,capWidth,3.5);
 r(c,'#ab9b83',axis-capWidth/2+.5,top+.5,capWidth-1,2.5);
 r(c,'#352f29',axis-capWidth/2+2,top+.5,capWidth-4,1);
 if(season==='winter')r(c,'#d0d9d3',axis-capWidth/2+.5,top,capWidth-1,.5);
}
export function paintCover(c,id,season='spring'){
 if(id==='shop'||id==='wood')paintGable(c,ROOF_SPECS[id],season);
 else if(id==='forge'){const g=paintRoof(c,ROOF_SPECS.forge,season);paintChimney(c,g,season);}
 else throw Error('unknown roof module');
}
