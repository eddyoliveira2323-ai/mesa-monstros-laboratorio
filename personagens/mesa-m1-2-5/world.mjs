// M1.2.5 — an expandable pixel-art world; independent from the 384×238 furniture layer.
import {HOURS,SEASONS,WEATHER,DEFAULT_WORLD} from '../mesa-m1-1/world.mjs';
export {HOURS,SEASONS,WEATHER,DEFAULT_WORLD};
export const REGIONS=Object.freeze({village:'Vila',farm:'Fazenda',fishing:'Área de pesca',mine:'Entrada da mina',forest:'Bosque',dungeon:'Masmorra',mountains:'Montanhas nevadas'});
export function fitViewport(width,height){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('invalid viewport');
 const scale=Math.min(width/384,height/238);
 const w=Math.max(384,Math.ceil(width/scale-1e-9)),h=Math.max(238,Math.ceil(height/scale-1e-9));
 return {w,h,ox:Math.floor((w-384)/2),oy:Math.floor((h-238)/2),scale};
}
const rect=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}};
const palettes={spring:['#809b60','#6e8a50','#4b7047','#a9bc78'],summer:['#969e59','#7d8c43','#4e703d','#c0c17a'],autumn:['#a99960','#b1814c','#855c3b','#d3b16b'],winter:['#bbcacc','#91a9ad','#627b83','#e0e7df']};
const skies={morning:['#85afbd','#e9c9a6','#fae2a5'],day:['#70a9bb','#b9d4c9','#fff0b6'],dusk:['#776681','#dc9b79','#ffd09a'],night:['#232e4c','#53627d','#e1e6db']};
function rand(x,y,seed=17){let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+seed*1274126177;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function oval(c,col,x,y,rx,ry){for(let j=-ry;j<=ry;j++){const dx=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));rect(c,col,x-dx,y+j,2*dx+1,1);}}
function poly(c,col,p){const lo=Math.floor(Math.min(...p.map(a=>a[1]))),hi=Math.ceil(Math.max(...p.map(a=>a[1])));for(let y=lo;y<=hi;y++){const xs=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)rect(c,col,Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1);}}
function tree(c,x,y,size,p,snow=false,pine=false){
 const s=size;oval(c,p[1],x+3*s,y+1,12*s,4*s);
 rect(c,'#4e3c2d',x-2*s,y-22*s,5*s,23*s);rect(c,'#896245',x-1*s,y-20*s,2*s,20*s);
 if(pine){for(let i=0;i<3;i++){const yy=y-(33-i*9)*s,rx=(8+i*4)*s;poly(c,p[2],[[x,yy-10*s],[x-rx,yy+11*s],[x+rx,yy+11*s]]);poly(c,p[1],[[x,yy-9*s],[x-rx+2*s,yy+9*s],[x+2*s,yy+9*s]]);if(snow)poly(c,p[3],[[x,yy-10*s],[x-5*s,yy+1*s],[x,yy-s],[x+5*s,yy+2*s]]);}}
 else{
 for(const [dx,dy,rx,ry] of [[-8,-22,11,12],[8,-24,11,13],[0,-32,13,14],[0,-22,15,12]])oval(c,p[2],x+dx*s,y+dy*s,rx*s,ry*s);
 for(const [dx,dy,rx,ry] of [[-9,-25,8,9],[6,-30,8,10],[-2,-35,9,10]]){oval(c,p[1],x+dx*s,y+dy*s,rx*s,ry*s);oval(c,p[3],x+(dx-2)*s,y+(dy-4)*s,4*s,3*s);}
 if(snow)oval(c,'#e3eae5',x,y-40*s,10*s,3*s);
 }
}
function house(c,x,y,s,lit,snow,style=0){
 const a=(col,dx,dy,w,h)=>rect(c,col,x+dx*s,y+dy*s,w*s,h*s);
 oval(c,'#6b7651',x+4*s,y+2,23*s,5*s);
 a('#554336',-18,-24,37,26);a(style===1?'#ab987a':'#c5b08a',-16,-23,33,23);a('#b59b71',-15,-22,15,21);
 for(const dx of [-16,0,15])a('#77553d',dx,-23,2,23);
 a('#8b7258',-16,-4,33,4);
 poly(c,'#493733',[[x-23*s,y-24*s],[x,y-43*s],[x+24*s,y-24*s]]);
 const roof=snow?'#e0e8e5':style===1?'#65766e':'#a06950';
 poly(c,roof,[[x-20*s,y-26*s],[x,y-40*s],[x+20*s,y-26*s]]);
 for(let dy=-36;dy<=-27;dy+=3){const rx=Math.floor(20*(dy+40)/14);a(snow?'#b6c8c8':'#815541',-rx,dy,rx*2,1);}
 a('#563d31',-5,-15,10,17);a('#926842',-3,-14,6,15);a('#d7b46b',2,-7,1,1);
 for(const dx of [-13,7]){a('#443f39',dx,-17,8,9);a(lit?'#f6c878':'#90b3b7',dx+1,-16,6,6);a('#82674f',dx+3,-16,1,6);a('#82674f',dx+1,-13,6,1);a('#d4b28a',dx-1,-8,10,1);}
 a('#514139',10,-40,5,11);a('#857063',9,-41,7,2);
 if(style===1){a('#76513b',-10,-25,20,4);a('#c8b286',-8,-24,16,2);}
}
function fence(c,x,y,len){rect(c,'#846042',x,y-11,len,2);rect(c,'#ae8959',x,y-10,len,1);rect(c,'#79573e',x,y-5,len,2);for(let dx=0;dx<=len;dx+=13){rect(c,'#634931',x+dx,y-14,3,16);rect(c,'#b58b56',x+dx,y-14,2,13);}}
function stone(c,x,y,s=1){poly(c,'#616963',[[x-7*s,y],[x-4*s,y-7*s],[x+3*s,y-9*s],[x+8*s,y-3*s],[x+7*s,y]]);poly(c,'#929a8d',[[x-4*s,y-7*s],[x+3*s,y-9*s],[x+6*s,y-4*s],[x-2*s,y-4*s]]);}
function groundDetail(c,L,R,T,B,p,snow,seed){for(let y=Math.max(65,Math.floor(T/5)*5);y<B;y+=5)for(let x=Math.floor(L/5)*5;x<R;x+=5){
 const n=rand(x,y,seed);if(n<.24){const dx=Math.floor(rand(x,y,31)*4);rect(c,n<.11?p[1]:p[3],x+dx,y,1+(n<.08?1:0),1);if(!snow&&n<.045){rect(c,p[2],x+dx,y-2,1,3);rect(c,p[3],x+dx-1,y-1,1,1);}}
 }}
function interior(c,L,R,T,B){
 rect(c,'#262c33',L,T,R-L,B-T);
 for(let y=Math.floor(T/13)*13;y<86;y+=13)for(let x=Math.floor(L/32)*32-(y%26?16:0);x<R;x+=32){rect(c,'#343c43',x+1,y+1,30,11);rect(c,'#485057',x+1,y+1,30,1);if(rand(x,y)<.25)rect(c,'#2c3339',x+4,y+5,10,1);}
 for(let x=64+Math.floor((L-64)/128)*128;x<R+30;x+=128){
  oval(c,'#171d24',x,49,24,33);rect(c,'#171d24',x-24,49,49,37);
  for(const dx of [-29,25]){rect(c,'#51575b',x+dx,35,5,51);rect(c,'#6b6e69',x+dx,35,1,51);}
  oval(c,'#4c4538',x-38,48,15,15);rect(c,'#6a4a32',x-39,46,3,15);rect(c,'#e69b50',x-41,38,7,9);rect(c,'#ffe19b',x-39,36,3,9);
 }
 rect(c,'#4a4e4e',L,86,R-L,B-86);
 for(let y=86;y<B;y+=15){rect(c,'#383d40',L,y,R-L,1);for(let x=Math.floor(L/36)*36-(y%30?18:0);x<R;x+=36)rect(c,'#393d3e',x,y,1,15);}
 for(let y=95;y<B;y+=6)for(let x=Math.floor(L/6)*6;x<R;x+=6)if(rand(x,y,72)<.15)rect(c,'#5d605e',x,y,2,1);
}
export function drawWorld(c,input,view={w:384,h:238,ox:0,oy:0}){
 const s={...DEFAULT_WORLD,...input};for(const [k,choices] of Object.entries({region:REGIONS,hour:HOURS,season:SEASONS,weather:WEATHER}))if(!Object.hasOwn(choices,s[k]))throw Error('invalid world '+k);
 const {w,h,ox,oy}=view,L=-ox,R=w-ox,T=-oy,B=h-oy;
 c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;c.save();c.translate(ox,oy);
 if(s.region==='dungeon'){interior(c,L,R,T,B);c.restore();return;}
 const night=s.hour==='night',lit=night||s.hour==='dusk',snow=s.region==='mountains'||s.season==='winter'||s.weather==='snow',p=snow?palettes.winter:palettes[s.season],sky=skies[s.hour],overcast=s.weather!=='clear';
 rect(c,overcast?(night?'#374158':'#a3b1b7'):sky[0],L,T,R-L,B-T);
 rect(c,overcast?(night?'#515b70':'#c1c9c1'):sky[1],L,30,R-L,35);
 if(!overcast){oval(c,sky[2],s.hour==='morning'?52:300,18,10,10);if(night){oval(c,sky[0],304,15,8,8);for(let y=Math.floor(T/8)*8;y<32;y+=8)for(let x=Math.floor(L/8)*8;x<R;x+=8)if(rand(x,y,19)<.1)rect(c,'#d5dcdc',x,y,1,1);}}
 for(let x=36+Math.floor((L-36)/96)*96;x<R+24;x+=96){const y=8+Math.floor(rand(x,5)*22);oval(c,overcast?'#bfc9c6':night?'#46536b':'#dce4d7',x,y,15,4);oval(c,overcast?'#c9d1ce':night?'#53617a':'#e6ebdb',x-5,y-4,8,5);}
 for(let x=Math.floor(L/76)*76-76;x<R+76;x+=76){
  const peak=(s.region==='mountains'?0:23)+Math.floor(rand(x,4)*19);
  poly(c,s.region==='mountains'?'#657b8c':'#78948b',[[x-20,68],[x+37,peak],[x+111,68]]);
  poly(c,s.region==='mountains'?'#8b9faf':'#86a096',[[x-20,68],[x+37,peak],[x+37,68]]);
  if(s.region==='mountains')poly(c,'#e1e9e5',[[x+37,peak],[x+12,peak+24],[x+33,peak+16],[x+44,peak+24],[x+63,peak+23]]);
 }
 rect(c,p[0],L,62,R-L,B-62);groundDetail(c,L,R,T,B,p,snow,442);
 const path=snow?'#cbd7d4':'#b9a273';
 if(s.region==='village'||s.region==='farm'||s.region==='mine')poly(c,path,[[168,62],[211,62],[211+(B-62)*.42,B],[168-(B-62)*.48,B]]);
 if(s.region==='village'){
  for(const [x,y,size,style] of [[36,99,1,0],[96,76,1,1],[140,63,.8,0],[253,65,.85,0],[308,82,1,1],[359,101,1,0]])house(c,x,y,size,lit,snow,style);
  for(let x=-28;x>L-60;x-=72)house(c,x,81+(Math.abs(x)%27),1,lit,snow,Math.abs(x)%2);
  for(let x=420;x<R+60;x+=72)house(c,x,84+(x%23),1,lit,snow,x%2);
  for(const [x,y] of [[17,144],[68,124],[318,130],[374,143]])tree(c,x,y,1,p,snow);
  for(let x=Math.floor(L/85)*85;x<R;x+=85)if(x<90||x>285)fence(c,x,174,48);
 }else if(s.region==='farm'){
  house(c,78,109,1.45,lit,snow,0);house(c,312,94,1,lit,snow,1);
  for(const [x,y] of [[35,133],[106,130],[277,128],[350,131]])tree(c,x,y,1,p,snow);
  for(const [x,y] of [[24,164],[278,161]]){rect(c,'#68503c',x,y,80,53);rect(c,snow?'#a8b9b9':'#966b43',x+2,y+2,76,49);
   for(let dy=5;dy<48;dy+=8){rect(c,'#6f5039',x+3,y+dy,74,2);for(let dx=8;dx<76;dx+=8)if(!snow){rect(c,'#496e44',x+dx,y+dy-3,2,4);rect(c,s.season==='autumn'?'#d4ac62':'#96b65e',x+dx-2,y+dy-3,5,2);}}
   fence(c,x,y-2,77);
  }
  for(let x=Math.floor(L/78)*78;x<R;x+=78)if(x<0||x>384)tree(c,x,119,1,p,snow);
 }else if(s.region==='fishing'){
  // Shore and water stay outside the table clearing, expanding with the viewport.
  poly(c,snow?'#cddbdc':'#b7b591',[[255,62],[R+20,62],[R+20,B],[281,B],[292,179],[272,130]]);
  poly(c,snow?'#93b9c6':'#6498a6',[[268,62],[R+20,62],[R+20,B],[292,B],[304,180],[284,130]]);
  for(let y=72;y<B;y+=8)for(let x=285;x<R;x+=11)if((x>310||y<125)&&rand(x,y,7)<.4)rect(c,'#96bdc4',x,y,5+Math.floor(rand(x,y)*6),1);
  rect(c,'#594a39',273,108,46,15);rect(c,'#a38257',275,109,43,12);for(let x=278;x<317;x+=6)rect(c,'#71583e',x,109,1,12);
  for(const [x,y] of [[24,121],[65,90],[107,115]])tree(c,x,y,1,p,snow);
  for(let x=Math.floor(L/75)*75;x<0;x+=75)tree(c,x,135,1,p,snow);
  for(const [x,y] of [[275,145],[286,188],[296,215]])for(let i=0;i<4;i++){rect(c,'#637e4c',x+i*2,y-i%2*3,1,6);rect(c,'#b1b278',x+i*2,y-1-i%2*3,1,2);}
 }else if(s.region==='mine'){
  poly(c,'#6b746e',[[L,120],[25,59],[51,34],[94,41],[137,76],[151,120]]);
  poly(c,'#939b8d',[[L,101],[51,34],[75,49],[97,88],[42,99]]);
  oval(c,'#30353a',83,87,22,27);rect(c,'#30353a',61,86,45,30);
  for(const x of [58,104]){rect(c,'#4c392c',x,63,6,54);rect(c,'#9b7650',x+1,65,3,50);}rect(c,'#674b32',56,62,55,7);rect(c,'#b38b5a',57,62,53,2);
  poly(c,'#a39a7c',[[77,114],[89,114],[116,B],[85,B]]);
  for(let y=118;y<B;y+=8){const x=81+Math.round((y-118)*.12);rect(c,'#6a513c',x-7,y,19,3);rect(c,'#6a777b',x-4,y,2,8);rect(c,'#6a777b',x+7,y,2,8);}
  for(const [x,y,z] of [[23,150,2],[121,144,1],[309,104,2],[350,147,2],[325,185,1]])stone(c,x,y,z);
  for(let x=Math.floor(L/67)*67;x<R;x+=67)if(x<0||x>384)stone(c,x,148,2);
 }else if(s.region==='forest'){
  for(let x=Math.floor(L/30)*30-30;x<R+30;x+=30)tree(c,x,81+Math.floor(rand(x,14)*22),1,p,snow,snow);
  for(const [x,y,z] of [[19,146,2],[64,117,1],[112,91,1],[277,99,1],[335,121,1],[372,151,2]])tree(c,x,y,z,p,snow,snow);
  for(let x=Math.floor(L/67)*67;x<R;x+=67)if(x<0||x>384)tree(c,x,145,2,p,snow,snow);
 }else{
  for(let x=Math.floor(L/60)*60;x<R+30;x+=60)if(x<120||x>264)tree(c,x,110+Math.floor(rand(x,17)*55),1,p,true,true);
  for(const [x,y,z] of [[37,183,2],[94,201,1],[324,174,1],[365,208,2]])stone(c,x,y,z);
 }
 if(night||s.hour==='dusk'||s.hour==='morning'){c.save();c.globalAlpha=night?.34:s.hour==='dusk'?.13:.06;rect(c,night?'#192843':s.hour==='dusk'?'#713e60':'#ffd1a1',L,T,R-L,B-T);c.restore();}
 if(s.weather==='rain'||s.weather==='snow'){const rain=s.weather==='rain';for(let y=Math.floor(T/7)*7;y<B;y+=7)for(let x=Math.floor(L/7)*7;x<R;x+=7)if(rand(x,y,705)<.12){const dx=Math.floor(rand(x,y,52)*5);rect(c,rain?'#87aab3':'#edf2ed',x+dx,y,1,rain?5:1);}}
 c.restore();
}
