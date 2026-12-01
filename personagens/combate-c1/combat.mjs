import {DEFAULT_STATE,skinPal,shirtPal,I,rect,mask} from '../v1.0/palette.mjs';
import {poseGeometry,elfGeometry,dwarfGeometry} from '../v1.0/geometry.mjs';
export const COMBAT_SPECS=Object.freeze({
 'strike':{label:'Ataque físico',times:[130,180,110,180,220],phases:['Guarda','Preparação','Golpe','Desaceleração','Retorno'],contact:2},
 'cast':{label:'Conjuração',times:[160,220,240,130,240],phases:['Guarda','Concentrar','Canalizar','Liberar','Recuperar'],contact:3},
 'guard':{label:'Defesa',times:[150,160,420,220],phases:['Guarda','Erguer escudo','Bloquear','Baixar'],contact:2},
 'hurt':{label:'Dano recebido',times:[100,130,180,220],phases:['Guarda','Impacto','Recuo','Recuperar'],contact:1},
 'heal':{label:'Cura',times:[150,180,320,150,240],phases:['Guarda','Reunir energia','Restaurar','Dissipar','Retorno'],contact:2},
 'defeat':{label:'Derrota',times:[180,200,240,600],phases:['Perder equilíbrio','Ceder','Ajoelhar','Derrotado'],contact:3}
});
export const isCombat=a=>Object.hasOwn(COMBAT_SPECS,a);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Whole-body key poses: head x/y, shoulder shift, hip shift, torso drop,
// stance, near/far hand x/y relative to shoulder, weapon tip offset.
// Front and profile use their own composition rather than rotating an arm.
const POSES={
 strike:{front:[[0,0,0,0,0,1,22,5,12,5,4,-7],[-1,-1,-1,0,0,2,20,0,12,3,4,-10],[1,2,1,1,1,3,23,3,12,4,6,4],[1,1,1,0,1,2,22,5,11,4,6,1],[0,0,0,0,0,1,22,4,12,4,4,-5]],side:[[0,0,0,0,0,1,22,4,15,5,4,-7],[-2,-1,-1,-1,0,2,16,0,20,5,-9,-9],[2,2,2,1,1,3,23,3,15,4,6,-1],[1,1,1,1,1,2,23,5,15,3,6,3],[0,0,0,0,0,1,22,4,15,5,4,-7]]},
 cast:{front:[[0,0,0,0,0,1,21,5,11,5,0,0],[0,1,0,0,1,2,19,2,13,2,0,0],[0,-1,0,0,0,2,21,0,10,0,0,0],[1,1,1,0,1,3,23,2,10,2,0,0],[0,0,0,0,0,1,21,5,11,5,0,0]],side:[[0,0,0,0,0,1,21,5,15,5,0,0],[-1,1,-1,0,1,2,20,2,16,3,0,0],[0,-1,0,0,0,2,22,0,15,1,0,0],[2,1,2,1,1,3,24,2,18,2,0,0],[0,0,0,0,0,1,21,5,15,5,0,0]]},
 guard:{front:[[0,0,0,0,0,1,22,5,11,5,0,0],[0,1,0,0,1,2,21,2,13,2,0,0],[-1,2,-1,-1,2,3,20,1,13,1,0,0],[0,0,0,0,0,2,22,4,11,4,0,0]],side:[[0,0,0,0,0,1,22,5,15,5,0,0],[0,1,0,0,1,2,22,2,16,3,0,0],[-2,2,-1,-1,2,3,21,1,15,3,0,0],[0,0,0,0,0,2,22,4,15,4,0,0]]},
 hurt:{front:[[0,0,0,0,0,1,21,5,11,5,0,0],[-2,-1,-1,-1,0,2,23,1,9,1,0,0],[-1,3,-1,-1,2,3,20,4,12,4,0,0],[0,1,0,0,1,2,21,5,11,5,0,0]],side:[[0,0,0,0,0,1,21,5,15,5,0,0],[-3,-1,-2,-1,0,2,20,0,12,2,0,0],[-2,3,-1,-1,2,3,20,4,14,5,0,0],[0,1,0,0,1,2,21,5,15,5,0,0]]},
 heal:{front:[[0,0,0,0,0,1,21,5,11,5,0,0],[0,1,0,0,1,2,19,3,13,3,0,0],[0,-1,0,0,0,2,19,0,13,0,0,0],[0,0,0,0,0,2,22,2,10,2,0,0],[0,1,0,0,1,1,21,4,11,4,0,0]],side:[[0,0,0,0,0,1,21,5,15,5,0,0],[0,1,0,0,1,2,20,3,16,4,0,0],[0,-1,0,0,0,2,21,1,16,1,0,0],[1,0,1,0,0,2,23,2,15,2,0,0],[0,1,0,0,1,1,21,4,15,4,0,0]]},
 defeat:{front:[[0,0,0,0,0,2,22,5,10,5,0,0],[-1,2,-1,0,2,2,21,5,11,5,0,0],[1,4,1,0,4,3,21,7,11,7,0,0],[0,6,0,0,5,3,20,9,12,9,0,0]],side:[[0,0,0,0,0,2,22,5,14,5,0,0],[-1,2,-1,-1,2,2,21,6,15,6,0,0],[2,4,1,0,4,3,23,7,16,7,0,0],[3,6,2,0,5,3,23,9,17,9,0,0]]}
};
export function combatPose(dir,action,frame,opts=DEFAULT_STATE){
 const spec=COMBAT_SPECS[action];if(!spec)throw Error('ação visual desconhecida');
 const f=((frame%spec.times.length)+spec.times.length)%spec.times.length;
 const b=opts.race==='dwarf'?dwarfGeometry(dir,'idle',0,opts.body):opts.race==='elf'?elfGeometry(dir,'idle',0):poseGeometry(dir,'idle',0);
 const {side,back}=b,dwarf=opts.race==='dwarf',female=opts.body==='female',sign=back?-1:1;
 let [hx,hy,sx,hip,drop,stance,gx,gy,ax,ay,tx,ty]=POSES[action][side?'side':'front'][f];
 hy=clamp(hy,-b.headY,dwarf?4:6);drop=Math.min(drop,dwarf?3:5);
 const y=b.bodyY+2,pt=(x,y)=>({x:back?31-x:x,y:clamp(y,5,33)}),screen=p=>({x:dir==='left'?31-p.x:p.x,y:p.y});
 const shoulder=pt((side?17:dwarf?22:female?20:21)+sx,y+drop);
 const otherShoulder=pt((side?16:dwarf?10:female?11:10)+sx,y+drop);
 const grip=pt(gx,y+gy),support=pt(ax,y+ay);
 const elbow=(a,h)=>({x:clamp(Math.round((a.x+h.x)/2),4,27),y:clamp(Math.round((a.y+h.y)/2)+1,5,32)});
 const tip={x:clamp(grip.x+sign*tx,2,29),y:clamp(grip.y+ty,2,36)};
 return {combat:true,full:true,action,f,phase:spec.phases[f],contact:f===spec.contact,side,back,dwarf,female,grip,support,tip,nearHand:screen(grip),supportScreen:screen(support),screenTip:screen(tip),shoulder,otherShoulder,elbow:elbow(shoulder,grip),otherElbow:elbow(otherShoulder,support),headY:b.headY+hy,bodyY:b.bodyY,headShift:{x:sign*hx,y:hy},shoulderShift:sign*sx,hipShift:sign*hip,drop,stance};
}
function line(c,a,b,col,r=0){
 const n=Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y),1);let prev=null;
 for(let k=0;k<=n;k++){const x=Math.round(a.x+(b.x-a.x)*k/n),y=Math.round(a.y+(b.y-a.y)*k/n);if(!r&&prev&&prev.x!==x&&prev.y!==y)rect(c,col,x,prev.y,1,1);rect(c,col,x-r,y-r,2*r+1,2*r+1);prev={x,y};}
}
function hand(c,g,opts){const [sk,ss]=skinPal[opts.skin];rect(c,I,g.x-1,g.y-1,3,3);rect(c,sk,g.x,g.y,1,1);rect(c,ss,g.x,g.y+1,1,1);}
function arm(c,a,e,g,opts,far){
 const [sk,ss]=skinPal[opts.skin],[cl,hl,ds]=shirtPal[opts.shirt];
 line(c,a,e,I,2);line(c,a,e,far?ds:cl,1);line(c,e,g,I,1);line(c,e,g,ss);hand(c,g,opts);
}
export function drawCombatLimbs(c,p,opts){
 arm(c,p.otherShoulder,p.otherElbow,p.support,opts,true);
 arm(c,p.shoulder,p.elbow,p.grip,opts,false);
 if(p.action==='strike'){
  const g=p.grip,t=p.tip,dx=t.x-g.x,dy=t.y-g.y,len=Math.hypot(dx,dy)||1;
  const nx=dy/len,ny=-dx/len,at=(n,u)=>({x:clamp(Math.round(g.x+nx*n+dx/len*u),1,30),y:clamp(Math.round(g.y+ny*n+dy/len*u),1,38)});
  const blade=at(0,3);
  line(c,g,t,I,1);line(c,blade,t,'#b9cbd4');line(c,at(-1,1),at(1,1),'#cda96c',1);line(c,at(0,-2),g,'#806046');hand(c,g,opts);
 }else if(p.action==='guard'){
  const g=p.grip;const x=clamp(g.x-3,1,24),y=clamp(g.y-4,2,31);
  mask(c,x,y,['.iiiiii.','ilmmmmmi','ilmmmmmi','imlmmmdi','imlmmmdi','.immmdi.','..iddi..','...ii...'],{i:I,l:'#d9b87b',m:'#6f8291',d:'#43535e'});
  // Shield covers the holding fist on the near side.
 }
}
// Independent scene-only telegraph/spark. Effects do not change the body mask.
// They are kept in a small area in the facing direction; no flashing full screen.
export function drawCombatEffect(c,action,frame,opts,x,y){
 if(!isCombat(action)||opts.effects===false)return;
 const p=combatPose(opts.dir,action,frame,opts),f=p.f;
 const [dx,dy]=({down:[0,1],up:[0,-1],right:[1,0],left:[-1,0]})[opts.dir];
 const cx=Math.round(x)+dx*15,cy=Math.round(y)-18+dy*11;
 const spark=(x,y,col)=>{rect(c,col,x-2,y,5,1);rect(c,col,x,y-2,1,5);};
 if(action==='strike'&&(f===2||f===3)){for(let i=0;i<7;i++){const u=i-3;rect(c,f===2?'#f1d59a':'#c3aa7b',cx+u*(dy||1),cy+(dx?u:Math.abs(u)-2),1,2);}spark(cx,cy,'#fff0ba');}
 if(action==='guard'&&f===2){spark(cx,cy,'#d1e0f5');rect(c,'#8aaac6',cx-3,cy-2,1,1);rect(c,'#8aaac6',cx+3,cy+2,1,1);}
 if(action==='hurt'&&f===1){for(const [u,v] of [[-5,-3],[4,-2],[-3,2],[5,2]])rect(c,'#d77d67',x+u,y-24+v,2,1);}
 if(action==='cast'&&f>=1&&f<=3){const col=f===3?'#e8c9ff':'#a991df';for(let i=0;i<6;i++){const a=i*Math.PI/3;const r=f===3?7:4;rect(c,col,cx+Math.round(Math.cos(a)*r),cy+Math.round(Math.sin(a)*r),2,2);}spark(cx,cy,'#efe0ff');}
 if(action==='heal'&&f>=1&&f<=3){for(let i=0;i<5;i++){const a=i*2*Math.PI/5;const r=9+f;const aX=Math.round(x+Math.cos(a)*r),aY=Math.round(y-18+Math.sin(a)*r*.8);spark(aX,aY,'#9ee5b3');}}
}
