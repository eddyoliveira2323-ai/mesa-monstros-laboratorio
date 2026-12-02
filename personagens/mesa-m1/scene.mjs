// Mesa M1: independent chairs, modular seated figures and table occlusion.
import {drawSprite} from '../v1.0/renderer.mjs';
import {DEFAULT_STATE,rect,I,pantsPal,wood,skinPal} from '../v1.0/palette.mjs';
export const WIDTH=384,HEIGHT=238;
export const SEATS=Object.freeze([
 {id:'gm',name:'Mestra',x:192,y:64,dir:'down',race:'human',body:'female',hair:'long',hairColor:6,shirt:4},
 {id:'a1',name:'Bran',x:79,y:122,dir:'right',race:'dwarf',body:'male',hairColor:1,shirt:1,beard:'short'},
 {id:'a2',name:'Lia',x:305,y:122,dir:'left',race:'elf',body:'female',hair:'long',hairColor:2,shirt:4},
 {id:'a3',name:'Nara',x:139,y:172,dir:'up',race:'human',body:'female',hair:'braid',shirt:2},
 {id:'a4',name:'Toren',x:192,y:179,dir:'up',race:'human',body:'male',shirt:0},
 {id:'a5',name:'Ivo',x:245,y:172,dir:'up',race:'elf',body:'male',shirt:3}
]);
export const options=u=>({...DEFAULT_STATE,scarf:false,blink:false,...u});
export function seatedGeometry(race,dir){
 const waist=race==='dwarf'?30:race==='elf'?27:29;
 return {waist,hip:28,shift:29-waist,side:dir==='left'||dir==='right',back:dir==='up',foot:36};
}
export function drawSeated(c,source,dir,frame,u){
 const o=options(u),g=seatedGeometry(o.race,dir),[pa,ph,pd]=pantsPal[o.pants];
 drawSprite(source,dir,'idle',frame,o);
 c.clearRect(0,0,32,40);c.imageSmoothingEnabled=false;
 const r=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
 // Knees and boots are authored independently; torso retains original art.
 const leg=(x,y,w,h,far)=>{r(I,x,y,w,h);r(far?pd:pa,x+1,y+1,w-2,h-2);r(ph,x+1,y+1,1,Math.max(1,h-3));};
 const boot=(x,y,w)=>{r(I,x,y,w,3);r(wood[0],x+1,y,w-2,2);r(wood[1],x+1,y,w-2,1);};
 if(g.side){
  const mirror=dir==='left';c.save();if(mirror){c.translate(32,0);c.scale(-1,1);}
  leg(13,27,10,5,true);leg(18,30,5,6,true);boot(18,34,8);
  leg(10,28,11,5,false);leg(16,31,6,5,false);boot(16,34,8);c.restore();
 }else{leg(9,27,7,8,false);leg(17,27,7,8,true);boot(9,34,7);boot(17,34,7);}
 // Keep head, hair, outfit, arms and facial detail pixel-for-pixel; no scaling.
 // Clip the original standing legs below waist and place the hips at the chair anchor.
 c.drawImage(source.canvas,0,0,32,g.waist,0,g.shift,32,g.waist);
}
function ellipse(c,x,y,rx,ry,col){for(let dy=-ry;dy<=ry;dy++){const dx=Math.floor(rx*Math.sqrt(Math.max(0,1-(dy/ry)**2)));rect(c,col,x-dx,y+dy,2*dx+1,1);}}
function floor(c){
 rect(c,'#272b2b',0,0,WIDTH,HEIGHT);
 for(let y=0;y<HEIGHT;y+=12){rect(c,'#39322e',0,y,WIDTH,11);for(let x=(y%24?14:0);x<WIDTH;x+=42)rect(c,'#292625',x,y,1,11);rect(c,'#493c33',0,y,WIDTH,1);}
 ellipse(c,192,128,150,90,'#282525');ellipse(c,192,127,145,85,'#725448');ellipse(c,192,127,140,81,'#4c3738');ellipse(c,192,127,132,73,'#634347');
 for(let x=68;x<320;x+=12){rect(c,'#866150',x,205,3,2);}
}
function chair(c,s,front=false){
 const {x,y,dir}=s,back=dir==='up',side=dir==='left'||dir==='right',sign=dir==='left'?-1:1;
 const r=(col,dx,dy,w,h)=>rect(c,col,x+dx,y+dy,w,h);
 if(!front){
  ellipse(c,x,y+11,17,6,'#282125');
  r('#342422',-12,0,4,14);r('#342422',8,0,4,14);
  r('#8f5936',-11,0,2,12);r('#8f5936',9,0,2,12);
  r('#362723',-15,-4,30,8);r('#98623b',-13,-3,26,5);r('#b47d49',-13,-3,26,1);
  if(!back){const bx=side?-sign*14:-14,w=side?5:28;
   r('#362723',bx,-24,w,23);r('#865438',bx+1,-23,w-2,20);
   r('#b58351',bx+1,-23,w-2,2);}
 }else if(back){
  r('#382723',-15,-13,30,21);r('#855437',-13,-11,26,17);
  r('#ad7748',-13,-11,26,2);r('#613e30',-10,-7,20,10);
  r('#98643e',-9,-6,18,1);r('#3d2b27',-13,6,4,8);r('#3d2b27',9,6,4,8);
 }
}
function table(c){
 ellipse(c,192,140,100,43,'#282125');
 for(const x of [127,257]){rect(c,'#382723',x-5,130,10,35);rect(c,'#805234',x-3,132,5,29);}
 ellipse(c,192,116,103,48,'#332623');ellipse(c,192,113,102,47,'#573b2d');
 ellipse(c,192,106,102,47,'#3b2925');ellipse(c,192,105,99,44,'#bd8a53');ellipse(c,192,105,95,40,'#946339');
 // Grain drawn within the ellipse, with an inset rim.
 for(let y=72;y<=138;y+=7){const dx=Math.floor(93*Math.sqrt(Math.max(0,1-((y-105)/40)**2)));rect(c,'#865730',192-dx,y,dx*2,1);}
 ellipse(c,192,109,46,22,'#633e2c');ellipse(c,192,107,44,20,'#c3ab76');ellipse(c,192,107,41,17,'#8d9a64');
}
function props(c){
 // GM screen, open book, little tokens, mugs and plates; props independent of bodies.
 const r=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
 r('#352923',161,72,62,15);r('#4e5948',162,70,60,14);r('#d2a66a',162,70,60,1);
 for(const x of [162,182,202,220])r('#a67c4e',x,71,2,13);
 for(const x of [172,192,212]){r('#d6ba79',x,76,3,3);r('#e2d1a4',x+1,75,1,5);}
 for(const [x,y,col] of [[175,106,'#6f819d'],[188,112,'#9673a0'],[203,99,'#aa6456'],[213,115,'#708c61'],[190,99,'#bba779']]){ellipse(c,x,y+2,4,2,'#36566b');r(I,x-1,y-5,3,6);r(col,x-1,y-3,3,4);r('#f0c89b',x,y-5,1,2);}
 for(const [x,y] of [[117,107],[267,107],[147,138],[237,138]]){ellipse(c,x,y,8,4,'#e0c494');ellipse(c,x,y,6,3,'#87633d');r('#c58a4f',x-3,y-1,6,2);r('#3e2d25',x+10,y-6,5,8);r('#b57948',x+11,y-5,3,5);r('#d7b77a',x+15,y-4,2,3);}
 r('#3b2c26',187,127,9,7);r('#e1cda0',188,128,7,5);r('#857051',191,128,1,5);
}
export function drawScene(c,scratch,selected='a4',frame=0,opts={},background=floor){
 c.clearRect(0,0,WIDTH,HEIGHT);c.imageSmoothingEnabled=false;background(c);
 const draw=(s)=>{chair(c,s);drawSeated(scratch.seated,scratch.source,s.dir,frame,opts[s.id]||s);c.drawImage(scratch.seated.canvas,s.x-16,s.y-28);chair(c,s,true);};
 // Rear and side characters are drawn first; tabletop naturally occludes their legs.
 draw(SEATS[0]);
 table(c);props(c);
 for(const s of SEATS.slice(1))draw(s);
 const s=SEATS.find(s=>s.id===selected);if(s){rect(c,'#f4d58a',s.x-3,s.y-33,7,2);rect(c,'#f4d58a',s.x-2,s.y-31,5,1);rect(c,'#f4d58a',s.x,s.y-30,1,2);}
}

// Furniture primitives reused by the individual-table prototype.
export {chair,ellipse};
