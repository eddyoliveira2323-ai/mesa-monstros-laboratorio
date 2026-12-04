// MAP-03.1C — warm dressed flagstones and earth paths, identical floor mask.
import {T,TILE} from '../map-01-5-1/model.mjs';
import {tile} from '../map-01-5-1/regions.mjs';
import {CORE,drawUrbanFloor as prior} from '../map-02-10/urban.mjs';
import {FAIR} from '../map-02-8-3/layout.mjs';
const r=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
const hash=(x,y,k=0)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const palette={
 earth:{path:['#c1a06e','#c5a573','#c9a978','#ceb180','#b99b6e'],square:['#c3ad89','#c8b490','#ceba96','#d4bf9b','#cdb28c','#d7c4a2'],edge:'#a28d6d',hi:'#dfc79e',joint:'#ac9b7d',shade:'#b6a284',light:'#e2d0ad',kerb:['#b8a17f','#c8b18e','#d2bd98']},
 stone:{path:['#b4aa98','#b9b09d','#bcb19f','#c0b7a5','#aaa18f'],square:['#b6aa96','#beb39e','#c5baa5','#cbc1ae','#c2b49f','#d0c6b4'],edge:'#8f8777',hi:'#dcd1bb',joint:'#9e9584',shade:'#a99f8d',light:'#ded4c1',kerb:['#a79b87','#b7aa95','#c9bea9']},
 winter:{path:['#c3c6b8','#c9cbbd','#cdcec0','#d0d1c5','#b8beaf'],square:['#c4c8ba','#cbd0c2','#d1d4c7','#d7d9ce','#c7cbbf','#dce0d5'],edge:'#a1a99b',hi:'#e2e7db',joint:'#adb5a7',shade:'#b8c0b2',light:'#e4e9de',kerb:['#b0b7aa','#c0c7ba','#d3d9cc']}
};
// Uneven widths and staggered joints; stone courses have a shallow bevel.
// Every row has deterministic boundaries; no random per-frame noise.
function paving(x,y,p,square){
 const h=square?6:5,row=Math.floor(y/h),v=y-row*h;
 const shift=Math.floor(hash(row,0,2)*8);
 const period=23,xx=x+shift,group=Math.floor(xx/period),u=((xx%period)+period)%period;
 const a=6+Math.floor(hash(group,row,3)*3),b=13+Math.floor(hash(group,row,4)*3);
 const begin=u<a?0:u<b?a:b,end=u<a?a:u<b?b:period;
 const local=u-begin,w=end-begin,stone=group*3+(u<a?0:u<b?1:2);
 const n=hash(stone,row,5),col=p.square[Math.floor(n*p.square.length)];
 // Broken corner pixels interrupt long regular grout lines.
 if(v===h-1||local===w-1&&v>0)return p.joint;
 if(v===0&&local>0&&local<w-1)return p.light;
 if(v===h-2&&local>0&&local<w-1)return p.shade;
 if(local===0&&v>0)return p.shade;
 if(hash(x,y,11)>.96&&v>1&&v<h-2)return p.square[(Math.floor(n*p.square.length)+1)%p.square.length];
 return col;
}
function edgeStone(x,y,p){
 const n=hash(Math.floor(x/5),Math.floor(y/4),8);
 return n<.18?p.edge:p.kerb[Math.floor(n*p.kerb.length)];
}
function earth(x,y,p){
 const n=hash(Math.floor(x/5),Math.floor(y/4),9);
 const d=hash(x,y,10);
 return d>.975?p.path[4]:d<.02?p.path[3]:p.path[Math.floor(n*3)];
}
function field(m,x,y,pred){
 const u=x-.5,v=y-.5,ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;
 const a=Number(pred(tile(m,ix,iy))),b=Number(pred(tile(m,ix+1,iy))),c=Number(pred(tile(m,ix,iy+1))),d=Number(pred(tile(m,ix+1,iy+1)));
 return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;
}
const isFloor=t=>t===T.path||t===T.plaza;

export function drawUrbanFloor(c,m,season,style='earth',mosaic=true,refined=true){
 if(!refined)return prior(c,m,season,style,mosaic);
 if(m.id!=='village')return 0;
 const p=season==='winter'?palette.winter:palette[style]||palette.earth;let count=0;
 for(let y=CORE.y;y<CORE.y+CORE.h;y++)for(let x=CORE.x;x<CORE.x+CORE.w;x++)if(isFloor(tile(m,x,y)))count++;
 // 1 world-pixel sampling, run-length grouped fills. No tile-sized stairs on diagonal streets.
 for(let py=CORE.y*TILE;py<(CORE.y+CORE.h)*TILE;py++){
  let last=null,start=0;
  for(let px=CORE.x*TILE;px<=(CORE.x+CORE.w)*TILE;px++){
   let col=null;
   if(px<(CORE.x+CORE.w)*TILE){
    const x=(px+.5)/TILE,y=(py+.5)/TILE,cell=tile(m,x,y);
    if([T.grass,T.path,T.plaza].includes(cell)){
     const a=field(m,x,y,isFloor);
     if(a>=.47){
      const sq=field(m,x,y,t=>t===T.plaza)>=.48;
      if(a<.57)col=p.edge;
      else if(a<.72)col=edgeStone(px,py,p);
      else if(a<.80)col=p.hi;
      else if(sq||style==='stone')col=paving(px,py,p,sq);
      else col=earth(px,py,p);
     }
    }
   }
   if(col!==last||px===(CORE.x+CORE.w)*TILE){if(last!==null&&px>start)r(c,last,start,py,px-start,1);start=px;last=col;}
  }
 }
 if(mosaic){
  const cx=(FAIR.x+FAIR.w/2)*TILE,cy=(FAIR.y+FAIR.h/2)*TILE,ink=p.edge;
  for(let y=-16;y<=16;y++)for(let x=-20;x<=20;x++){const q=Math.hypot(x/20,y/16);if(q>=.90&&q<=1||q>=.75&&q<=.80)r(c,ink,cx+x,cy+y,1,1);}
  // A restrained leaf shape, entirely flat on the event floor.
  for(let y=-11;y<=11;y++)for(let x=-9;x<=9;x++){const w=Math.max(0,9-Math.abs(y)*.63+1.7*Math.cos(y*1.1));if(Math.abs(x)<=w&&Math.abs(x)>=w-1)r(c,ink,cx+x,cy+y,1,1);}
  r(c,ink,cx,cy-11,1,25);
  for(let i=0;i<3;i++)for(const sign of [-1,1])for(let k=1;k<6;k++)r(c,ink,cx+sign*k,cy-5+i*5-k,1,1);
 }
 return count;
}
