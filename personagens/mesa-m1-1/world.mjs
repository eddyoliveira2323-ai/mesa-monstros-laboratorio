// Independent, deterministic campaign scenery. All coordinates are logical pixels.
import {WIDTH as W,HEIGHT as H} from '../mesa-m1/scene.mjs';
export const REGIONS={village:'Vila',forest:'Bosque',dungeon:'Masmorra',mountains:'Montanhas nevadas'};
export const HOURS={morning:'Manhã',day:'Dia',dusk:'Entardecer',night:'Noite'};
export const SEASONS={spring:'Primavera',summer:'Verão',autumn:'Outono',winter:'Inverno'};
export const WEATHER={clear:'Limpo',cloudy:'Nublado',rain:'Chuva',snow:'Neve'};
export const DEFAULT_WORLD=Object.freeze({region:'village',hour:'day',season:'spring',weather:'clear'});
const sky={morning:['#83b3c4','#e9c6a2','#f8dc99'],day:['#71aebc','#b8d4c2','#fff0b1'],dusk:['#756986','#df9a76','#f9c18e'],night:['#222e4c','#4b5873','#e0e6d9']};
const seasons={spring:['#779954','#527d48','#406943','#b4c678'],summer:['#8b9e53','#647b3e','#48683a','#b8bb69'],autumn:['#a88c53','#ba8148','#805638','#d0ac60'],winter:['#b1c4c8','#728d9a','#536e7c','#d6e2df']};
const rect=(c,col,x,y,w,h)=>{if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
const random=seed=>()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
function oval(c,col,x,y,rx,ry){for(let j=-ry;j<=ry;j++){const a=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));rect(c,col,x-a,y+j,2*a+1,1);}}
function poly(c,col,pts){const ymin=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1])))),ymax=Math.min(H-1,Math.ceil(Math.max(...pts.map(p=>p[1]))));for(let y=ymin;y<=ymax;y++){const xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)rect(c,col,Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1);}}
function cloud(c,x,y,scale,col){oval(c,col,x,y,12*scale,3*scale);oval(c,col,x-7*scale,y-2*scale,5*scale,4*scale);oval(c,col,x+2*scale,y-4*scale,7*scale,5*scale);}
function tree(c,x,y,s,colors,pine=false,snow=false){const [,leaf,dark,light]=colors;rect(c,'#443a30',x-2*s,y-18*s,5*s,19*s);rect(c,'#75553b',x-s,y-16*s,2*s,16*s);
 if(pine){for(let i=0;i<3;i++){const yy=y-(31-i*8)*s,r=(8+i*3)*s;poly(c,dark,[[x,yy-8*s],[x-r,yy+9*s],[x+r,yy+9*s]]);poly(c,leaf,[[x,yy-8*s],[x-r+2*s,yy+7*s],[x+2*s,yy+6*s]]);if(snow)poly(c,'#d9e6e2',[[x,yy-8*s],[x-5*s,yy+1*s],[x,yy-s],[x+4*s,yy+2*s]]);}}
 else {oval(c,dark,x,y-27*s,15*s,15*s);oval(c,leaf,x-3*s,y-30*s,12*s,12*s);oval(c,light,x-6*s,y-34*s,6*s,4*s);if(snow)oval(c,'#e1e9e4',x-2*s,y-38*s,10*s,3*s);}
}
function house(c,x,y,s,lit,snow){const a=(col,dx,dy,w,h)=>rect(c,col,x+dx*s,y+dy*s,w*s,h*s);
 a('#514137',-14,-19,29,21);a('#bcaa81',-12,-18,25,18);a('#906a48',-12,-18,2,18);a('#805c42',11,-18,2,18);
 poly(c,'#4b3632',[[x-19*s,y-19*s],[x,y-35*s],[x+19*s,y-19*s]]);poly(c,snow?'#dbe5e3':'#99624a',[[x-16*s,y-21*s],[x,y-33*s],[x+16*s,y-21*s]]);
 a('#654733',-4,-10,8,12);a('#3e4143',-10,-13,6,6);a(lit?'#ffcc80':'#96b5ba',-9,-12,4,4);a('#3e4143',5,-13,6,6);a(lit?'#ffcc80':'#96b5ba',6,-12,4,4);a('#4b3b35',9,-31,4,8);
}
function dungeon(c){
 rect(c,'#252b33',0,0,W,H);
 for(let y=0;y<86;y+=12)for(let x=-(y%24?16:0);x<W;x+=32){rect(c,'#303740',x+1,y+1,30,10);rect(c,'#404650',x+1,y+1,30,1);}
 for(const x of [65,192,319]){oval(c,'#161c23',x,48,22,33);rect(c,'#161c23',x-22,48,45,40);for(let i=0;i<3;i++)rect(c,'#4a5056',x-28+i,35-i*3,5,51+i*3);}
 rect(c,'#42464a',0,85,W,H-85);
 for(let y=86;y<H;y+=15){rect(c,'#34383c',0,y,W,1);for(let x=-(y%30?18:0);x<W;x+=36)rect(c,'#35393c',x,y,1,15);}
 for(const x of [31,353]){oval(c,'#514537',x,48,24,23);rect(c,'#604530',x-2,44,4,19);rect(c,'#d98e49',x-3,36,7,12);rect(c,'#f3ca71',x-1,34,3,10);rect(c,'#ffefb8',x,36,1,5);}
 const rng=random(72);for(let i=0;i<240;i++)rect(c,i%3?'#494c4e':'#343a40',rng()*W,90+rng()*(H-90),2,1);
}
export function normalizeWorld(input={}){
 const state={...DEFAULT_WORLD,...input};
 for(const [key,choices] of Object.entries({region:REGIONS,hour:HOURS,season:SEASONS,weather:WEATHER}))if(!Object.hasOwn(choices,state[key]))throw Error('invalid world '+key);
 return state;
}
export function drawWorld(c,input){
 const s=normalizeWorld(input);c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false;
 if(s.region==='dungeon'){dungeon(c);return;}
 const night=s.hour==='night',snow=s.region==='mountains'||s.season==='winter'||s.weather==='snow',pal=snow?seasons.winter:seasons[s.season],sp=sky[s.hour],overcast=s.weather!=='clear';
 rect(c,overcast?(night?'#353c51':'#a1acb0'):sp[0],0,0,W,H);
 rect(c,overcast?(night?'#454c5e':'#bac4bf'):sp[1],0,33,W,31);
 if(!overcast){oval(c,sp[2],s.hour==='morning'?50:s.hour==='dusk'?330:300,s.hour==='day'?16:27,10,10);if(night){oval(c,sp[0],304,14,8,8);const rng=random(3);for(let i=0;i<37;i++)rect(c,'#c5d4d8',rng()*W,rng()*42,1,1);}}
 for(const [x,y,z] of [[36,18,1],[124,26,1],[249,13,1],[351,35,1]])cloud(c,x,y,z,overcast?(night?'#626879':'#d1d5ce'):(night?'#434e66':'#dae1d2'));
 if(s.region==='mountains'){
  for(const [x,y,r] of [[20,16,65],[91,9,80],[161,29,62],[253,4,93],[346,17,70]]){poly(c,'#586e83',[[x-r,74],[x,y],[x+r,74]]);poly(c,'#8096aa',[[x,y],[x-r,74],[x,74]]);poly(c,'#e1e8e6',[[x,y],[x-r*.42,y+(74-y)*.42],[x-8,y+(74-y)*.36],[x+4,y+(74-y)*.52],[x+r*.39,y+(74-y)*.39]]);}
 }else {poly(c,'#64877e',[[0,65],[0,50],[40,34],[90,48],[139,30],[201,52],[266,31],[331,46],[384,35],[384,73]]);}
 rect(c,pal[0],0,62,W,H-62);
 const rng=random(442);
 for(let i=0;i<1250;i++){const x=Math.floor(rng()*W),y=64+Math.floor(rng()*(H-64));rect(c,i%4===0?pal[2]:pal[3],x,y,1+(i%3===0?1:0),1);}
 if(s.region==='village'){
  poly(c,snow?'#ced8d6':'#b49b6a',[[165,62],[210,62],[300,H],[80,H]]);
  for(const [x,y,z] of [[34,85,1],[73,67,1],[130,61,1],[257,66,1],[314,75,1],[355,91,1]])house(c,x,y,z,night||s.hour==='dusk',snow);
  for(const x of [15,54,334,372])tree(c,x,114,1,pal,false,snow);
  for(const x of [4,22,40,344,362,380]){rect(c,'#72573e',x,151,3,17);rect(c,'#a18050',x-6,155,18,2);rect(c,'#a18050',x-6,162,18,2);}
 }else if(s.region==='forest'){
  for(let i=0;i<15;i++)tree(c,i*28-4,82+(i%3)*7,1,pal,snow,snow);
  for(const [x,y] of [[22,146],[45,102],[360,140],[336,102]])tree(c,x,y,2,pal,snow,snow);
  if(!snow){for(const [x,y] of [[35,190],[62,176],[316,188],[352,172]]){rect(c,'#e6c99b',x,y,1,3);rect(c,s.season==='autumn'?'#c16d48':'#e6b0aa',x-1,y-1,3,2);}}
 }else{
  for(const [x,y,z] of [[22,105,1],[49,125,1],[334,112,1],[368,144,2],[14,184,1]])tree(c,x,y,z,pal,true,true);
  for(const [x,y] of [[51,183],[320,174],[356,203]]){poly(c,'#758994',[[x-9,y],[x-5,y-7],[x+5,y-9],[x+11,y]]);rect(c,'#dce5e2',x-5,y-8,10,2);}
 }
 // Only the world receives environmental lighting and precipitation.
 if(night||s.hour==='dusk'||s.hour==='morning'){c.save();c.globalAlpha=night?.36:s.hour==='dusk'?.13:.06;rect(c,night?'#192843':s.hour==='dusk'?'#6b3d63':'#ffd1a1',0,0,W,H);c.restore();}
 if(s.weather==='rain'||s.weather==='snow'){const rng=random(705),rain=s.weather==='rain';for(let i=0;i<(rain?230:180);i++){const x=rng()*W,y=rng()*H;if(rain){rect(c,'#7b9ba8',x,y,1,5);rect(c,'#bacfd3',x-1,y+4,1,2);}else rect(c,'#edf2ed',x,y,i%6===0?2:1,i%6===0?2:1);}}
}
