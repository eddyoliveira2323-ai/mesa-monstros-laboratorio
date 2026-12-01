import {equipmentPaint} from './equipment.mjs';
import {DEFAULT_STATE as state,skinPal,shirtPal,pantsPal,I,wood,rect,mask} from '../v1.0/palette.mjs';
import {poseGeometry,elfGeometry,dwarfGeometry} from '../v1.0/geometry.mjs';
// v0.9 — independent presentation-only tool poses. The grip is shared by arm and tool.
const TOOL_SPECS=Object.freeze({
 hoe:{label:'Enxada',times:[140,180,130,190],phases:['Preparar','Erguer','Contato','Retorno'],contact:2},
 'watering-can':{label:'Regador',times:[160,200,280,160],phases:['Preparar','Inclinar','Regar','Retorno'],contact:2},
 axe:{label:'Machado',times:[150,210,110,170],phases:['Preparar','Erguer','Contato','Retorno'],contact:2},
 pickaxe:{label:'Picareta',times:[160,220,100,160],phases:['Preparar','Erguer','Contato','Retorno'],contact:2},
 sickle:{label:'Foice',times:[130,150,120,180],phases:['Preparar','Recuar','Cortar','Retorno'],contact:2},
 'fishing-rod':{label:'Vara de pesca',times:[180,180,180,220,420,240],phases:['Preparar','Recuar','Lançar','Linha estendida','Aguardar','Recolher'],contact:3}
});
const isTool=act=>Object.hasOwn(TOOL_SPECS,act);
const clampPx=(n,min,max)=>Math.max(min,Math.min(max,n));
function legacyToolPose(dir,action,frame,opts=state){
 const spec=TOOL_SPECS[action],f=((frame%spec.times.length)+spec.times.length)%spec.times.length;
 const base=opts.race==='dwarf'?dwarfGeometry(dir,'idle',0,opts.body):opts.race==='elf'?elfGeometry(dir,'idle',0):poseGeometry(dir,'idle',0);
 const y=base.bodyY,side=base.side,back=base.back,short=opts.race==='dwarf';
 // Explicit authored key poses [grip x, grip y relative to body, tip x, tip y relative to body].
 const table={
  hoe:[[23,6,26,12],[23,0,27,-10],[25,8,27,15],[23,5,27,10]],
  axe:[[23,5,27,10],[22,-3,26,-12],[25,7,28,12],[23,5,27,7]],
  pickaxe:[[23,5,27,9],[23,-4,26,-14],[24,7,27,13],[23,4,26,8]],
  sickle:[[23,5,27,8],[22,2,26,1],[25,5,28,4],[24,6,27,9]],
  'watering-can':[[22,6,28,7],[23,5,28,8],[24,6,29,10],[22,7,28,8]],
  'fishing-rod':[[23,6,26,-7],[22,2,24,-14],[24,1,28,-11],[24,5,29,-4],[24,6,28,-3],[23,3,26,-9]]
 };
 const [gx,gy,tx,ty]=table[action][f],flip=back;
 const point=(x,y)=>({x:flip?31-x:x,y});
 const grip=point(gx,clampPx(y+gy,10,32)),tip=point(clampPx(tx,4,28),clampPx(y+ty,4,34));
 const shoulder=point(side?16:short?23:opts.body==='female'?21:22,y+2);
 const elbow=point(side?20:24,clampPx(Math.round((shoulder.y+grip.y)/2)+2,5,33));
 const screen=p=>({x:dir==='left'?31-p.x:p.x,y:p.y});
 return {action,f,phase:spec.phases[f],contact:f===spec.contact,side,back,grip,tip,shoulder,elbow,nearHand:screen(grip),screenTip:screen(tip),headY:base.headY,bodyY:y};
}

// v0.9.1 — authored whole-body key poses. Coordinates are integer pixels,
// with race-specific height and separate frontal/profile silhouettes.
// [headX,headY,shoulderX,torsoDrop,hipX,stance,gripX,gripY,tipX,tipY]
// Y coordinates for the grip and tip are relative to the resting shoulder.
const WORK_POSES={
 hoe:{side:[[-1,0,-1,0,-1,1,22,4,28,13],[-3,-1,-2,0,-1,2,17,-5,7,-12],[3,4,3,3,1,3,23,7,29,13],[1,1,1,1,0,2,21,5,28,12]],front:[[0,0,0,0,0,1,22,5,27,14],[-1,-1,-1,0,0,2,22,-6,20,-17],[1,4,1,3,0,3,22,7,26,15],[0,1,0,1,0,2,22,5,27,13]]},
 axe:{side:[[-1,0,-1,0,0,1,22,2,28,10],[-3,-2,-2,0,-1,3,16,-6,6,-12],[3,3,3,2,1,3,24,3,29,6],[1,1,1,1,0,2,22,5,28,11]],front:[[0,0,0,0,0,1,23,4,28,12],[-1,-2,-1,0,-1,2,22,-7,18,-17],[2,3,2,2,1,3,22,4,29,8],[0,1,0,1,0,2,22,6,28,12]]},
 pickaxe:{side:[[-1,0,-1,0,0,1,22,3,28,11],[-3,-2,-2,0,-1,3,17,-7,9,-16],[3,4,3,3,1,3,23,6,28,14],[1,1,1,1,0,2,21,3,28,11]],front:[[0,0,0,0,0,1,22,4,27,12],[-1,-2,-1,0,0,2,22,-7,20,-18],[1,4,1,3,1,3,23,6,27,15],[0,1,0,1,0,2,22,4,27,12]]},
 sickle:{side:[[0,0,0,0,0,1,23,5,28,8],[-2,0,-2,1,-1,2,12,5,5,1],[3,2,3,2,1,3,23,4,29,0],[1,1,1,1,0,2,23,6,28,10]],front:[[0,0,0,0,0,1,23,5,28,8],[-2,0,-2,1,-1,2,12,5,5,0],[2,2,2,2,1,3,24,4,29,1],[0,1,0,1,0,2,23,6,28,10]]},
 'watering-can':{side:[[0,0,0,0,0,1,22,5,27,7],[1,1,1,1,0,2,23,3,28,8],[2,3,2,2,1,2,24,5,29,10],[0,1,0,1,0,1,22,6,27,8]],front:[[0,0,0,0,0,1,22,5,27,7],[1,1,1,1,0,2,23,3,28,8],[1,3,1,2,0,2,24,5,29,10],[0,1,0,1,0,1,22,6,27,8]]},
 'fishing-rod':{side:[[0,0,0,0,0,1,22,4,27,-8],[-3,-1,-2,0,-1,2,16,-2,6,-13],[3,1,3,1,1,3,24,0,29,-7],[2,1,2,1,1,2,24,4,29,-6],[1,0,1,0,0,1,23,5,28,-5],[-1,1,-1,1,0,2,21,2,26,-10]],front:[[0,0,0,0,0,1,22,4,27,-8],[-1,-1,-1,0,-1,2,20,-3,15,-16],[2,1,2,1,1,3,24,0,29,-9],[1,1,1,1,0,2,23,4,29,-6],[0,0,0,0,0,1,23,5,28,-5],[-1,1,-1,1,0,2,21,2,26,-10]]}
};
function toolPoseV091(dir,action,frame,opts=state){
 if(opts.toolVersion==='legacy')return legacyToolPose(dir,action,frame,opts);
 const spec=TOOL_SPECS[action],f=((frame%spec.times.length)+spec.times.length)%spec.times.length;
 const base=opts.race==='dwarf'?dwarfGeometry(dir,'idle',0,opts.body):opts.race==='elf'?elfGeometry(dir,'idle',0):poseGeometry(dir,'idle',0);
 const side=base.side,back=base.back,dwarf=opts.race==='dwarf',female=opts.body==='female';
 let [hx,hy,sx,drop,hip,stance,gx,gy,tx,ty]=WORK_POSES[action][side?'side':'front'][f];
 const sign=back?-1:1,pt=(x,y)=>({x:back?31-x:x,y}),screen=p=>({x:dir==='left'?31-p.x:p.x,y:p.y});
 const y=base.bodyY+2,headY=base.headY+Math.max(hy,-base.headY);
 if(dwarf){drop=Math.min(drop,2);hy=Math.min(hy,3);}
 const grip=pt(gx,clampPx(y+gy,6,31)),tip=pt(clampPx(tx,4,28),clampPx(y+ty,3,34));
 const shoulder=pt((side?16:dwarf?22:female?20:21)+sx,y+drop);
 const otherShoulder=pt((side?18:dwarf?10:female?11:10)+sx,y+drop);
 const twoHand=['hoe','axe','pickaxe'].includes(action);
 const vx=tip.x-grip.x,vy=tip.y-grip.y,len=Math.hypot(vx,vy)||1;
 const support=twoHand?{x:clampPx(Math.round(grip.x+vx*3.5/len),3,28),y:clampPx(Math.round(grip.y+vy*3.5/len),4,34)}:pt(side?clampPx(17+sx,8,23):clampPx(11+sx,6,18),clampPx(y+drop+5,8,32));
 const elbow={x:clampPx(Math.round((shoulder.x+grip.x)/2)+(side?0:sign),3,28),y:clampPx(Math.round((shoulder.y+grip.y)/2)+2,4,33)};
 const otherElbow={x:clampPx(Math.round((otherShoulder.x+support.x)/2)-sign,3,28),y:clampPx(Math.round((otherShoulder.y+support.y)/2)+2,4,33)};
 return {full:true,action,f,phase:spec.phases[f],contact:f===spec.contact,side,back,dwarf,female,twoHand,grip,tip,shoulder,elbow,otherShoulder,otherElbow,support,nearHand:screen(grip),screenTip:screen(tip),headY:base.headY+Math.max(Math.min(hy,dwarf?3:4),-base.headY),bodyY:base.bodyY,headShift:{x:sign*hx,y:Math.max(Math.min(hy,dwarf?3:4),-base.headY)},shoulderShift:sign*sx,hipShift:sign*hip,drop,stance};
}

// v0.9.2: compressed frontal silhouettes and explicit secondary hand targets.
// Front heavy poses: [near grip x, near grip y, support x, support y, head x, head y]
// Ys relative to resting shoulder; the shaft runs from the support hand through
// the near hand to the metal head. Compact arms are not stretched to reach the tip.
const FRONT_GRIPS={
 hoe:[[19,3,14,1,28,11],[18,-2,14,2,27,-12],[20,5,15,2,29,14],[19,4,14,2,28,12]],
 axe:[[19,2,14,0,28,9],[18,-3,14,1,27,-13],[20,4,15,2,29,8],[19,4,14,2,28,11]],
 pickaxe:[[19,3,14,1,28,11],[18,-3,14,1,27,-14],[20,5,15,2,29,14],[19,3,14,1,28,11]]
};
function toolPoseV092(dir,action,frame,opts=state){
 const p=toolPoseV091(dir,action,frame,opts);
 if(opts.toolVersion==='legacy'||opts.toolVersion==='v091')return p;
 const heavy=Object.hasOwn(FRONT_GRIPS,action),front=dir==='down';
 if(heavy&&!front)return p; // approved profile and rear heavy actions stay exact
 const y=p.bodyY+2,side=p.side,back=p.back,sign=back?-1:1;
 const pt=(x,y)=>({x:back?31-x:x,y});
 const screen=q=>({x:dir==='left'?31-q.x:q.x,y:q.y});
 const unflip=q=>({x:back?31-q.x:q.x,y:q.y});
 const clamp=(q)=>({x:clampPx(q.x,4,28),y:clampPx(q.y,5,33)});
 let grip=p.grip,tip=p.tip,support=p.support,shoulder=p.shoulder,otherShoulder=p.otherShoulder,twoHand=p.twoHand;
 if(heavy){
  const [gx,gy,ax,ay,tx,ty]=FRONT_GRIPS[action][p.f];
  grip=pt(gx,y+gy);support=pt(ax,y+ay);
  // Exact line of the grip pair: extend from the near grip in the same
  // direction, preserving the phase-specific tip target as closely as possible.
  const vx=gx-ax,vy=gy-ay;
  const extent=Math.min((28-gx)/Math.max(1,vx),vy<0?(y+gy-2)/-vy:(34-y-gy)/Math.max(1,vy),Math.hypot(tx-gx,ty-gy)/Math.hypot(vx,vy));
  tip=pt(Math.round(gx+vx*extent),Math.round(y+gy+vy*extent));
 }else if(action==='watering-can'){
  // Opposite hand steadies the back/underside of the can. The near hand
  // holds the top handle; the support is kept on the inner edge of the body.
  const a=unflip(grip);
  a.x=side?[21,21,22,21][p.f]:[19,20,20,19][p.f];
  grip=pt(a.x,a.y);
  support=pt(a.x-1,a.y+4);twoHand=true;
 }else if(action==='fishing-rod'){
  // A second grip toward the butt of the rod, 4 pixels from the near hand.
  const a=unflip(grip),t=unflip(tip);
  if(!side){a.x=[19,18,20,20,19,18][p.f];a.y=y+[3,-1,1,3,4,2][p.f];}
  else{a.x=[21,17,22,22,22,20][p.f];}
  grip=pt(a.x,a.y);
  const dx=t.x-a.x,dy=t.y-a.y,len=Math.hypot(dx,dy)||1;
  support=pt(clampPx(Math.round(a.x-4*dx/len),5,27),clampPx(Math.round(a.y-4*dy/len),6,33));
  twoHand=true;
 }else if(action==='sickle'){
  // Free hand counterbalances the cut: stays on the opposite side,
  // clearly separated from the cutting hand even during the backswing.
  const a=unflip(grip);
  if(!side){a.x=[22,16,23,22][p.f];a.y=y+[4,3,3,5][p.f];}
  grip=pt(a.x,a.y);
  support=pt(side?[12,22,11,12][p.f]:[11,9,11,12][p.f],clampPx(y+[5,2,1,5][p.f]+p.drop,6,32));
  twoHand=false;
 }
 grip=clamp(grip);support=clamp(support);
 // Short upper arm + bent forearm, with front elbow kept next to the torso.
 // Elbows are authored from the shoulder rather than being pulled to the tool.
 const elbowFor=(a,b,far)=>{
  const dx=b.x-a.x,dy=b.y-a.y;
  const outward=far?-sign:sign;
  if(!side)return clamp({x:a.x+outward*Math.min(2,Math.max(0,Math.abs(dx)-1)),y:a.y+(dy<0?-2:Math.min(3,Math.max(1,dy)))});
  return clamp({x:a.x+clampPx(Math.round(dx*.45),-4,4),y:a.y+clampPx(Math.round(dy*.45)+1,-4,4)});
 };
 const elbow=elbowFor(shoulder,grip,false),otherElbow=elbowFor(otherShoulder,support,true);
 return {...p,refined:true,grip,tip,support,shoulder,otherShoulder,elbow,otherElbow,twoHand,nearHand:screen(grip),screenTip:screen(tip),supportScreen:screen(support)};
}


// v0.9.3 — hand-authored frontal arm masks, independent of the tool art.
// H denotes the palm attachment; all letters map to the selected skin/shirt.
const FRONT_ARM_MASKS={
 lowL:['..iiii....','.imcci....','imccci....','iccci.....','icciiii...','.isssHsi..','..iiiiii..'],
 liftL:['..iiii....','.imcci....','imciiii...','icissHsi..','.iciii....','..ii......'],
 castL:['..iiii....','.imccii...','imccissi..','iccissHi..','.iiiiii...'],
 lowR:['..iiii....','.iccmci...','.icccci...','..iccci...','.iiiici...','isHssi....','.iiii.....'],
 highR:['..iiii....','.iccmci...','.iccci....','iiiici....','isHsi.....','.iii......'],
 braceR:['..iiii....','.iccmci...','.icccci...','..iccci...','..iccci...','.iiiici...','isHssi....','.iiii.....']
};
const FRONT_HAND_FRAMES={
 'fishing-rod':[['lowL','lowR',28,-12,10],['liftL','highR',27,-16,3],['castL','highR',29,-7,9],['lowL','lowR',29,-9,20],['lowL','braceR',28,-8,20],['liftL','lowR',27,-11,8]],
 'watering-can':[['liftL','braceR',27,6,0],['liftL','lowR',27,8,0],['castL','braceR',27,10,0],['lowL','braceR',27,7,0]]
};
function frontArmPlacement(p,name,left){
 const rows=FRONT_ARM_MASKS[name],x=(left?6:18)+p.shoulderShift+(p.female?(left?1:-1):0),y=p.bodyY+p.drop+1;
 const j=rows.findIndex(row=>row.includes('H')),i=rows[j].indexOf('H');
 return {rows,x,y,hand:{x:x+i,y:y+j}};
}
function toolPose(dir,action,frame,opts=state){
 const p=toolPoseV092(dir,action,frame,opts);
 if((opts.toolVersion&&opts.toolVersion!=='v093')||dir!=='down'||!Object.hasOwn(FRONT_HAND_FRAMES,action))return p;
 const [l,r,tx,ty,line]=FRONT_HAND_FRAMES[action][p.f];
 const left=frontArmPlacement(p,l,true),right=frontArmPlacement(p,r,false);
 const grip=left.hand,support=right.hand;
 const tip={x:tx,y:clampPx(p.bodyY+ty,3,34)};
 return {...p,art093:true,left,right,grip,support,nearHand:grip,supportScreen:support,tip,screenTip:tip,twoHand:true,line};
}
function paintFrontArm(c,a,opts,handOnly=false){
 const [sk,ss]=skinPal[opts.skin],[cl,hl,ds]=shirtPal[opts.shirt];
 const colors={i:I,m:hl,c:cl,s:ss,H:sk};
 if(!handOnly){mask(c,a.x,a.y,a.rows,colors);return;}
 // Repaint only the authored palm and adjacent skin, with a small outline;
 // sleeves stay behind the tool. No line interpolation in the arm.
 const {x,y}=a.hand;
 mask(c,x-1,y-1,['.ii','iHs','.ii'],colors);
}
function paintFrontTool093(c,p,opts){
 const g=p.grip,h=p.support,t=p.tip;
 paintFrontArm(c,p.left,opts);paintFrontArm(c,p.right,opts);
 const original=c;c=equipmentPaint(c,opts);
 const metal='#90aab6',bright='#cfdee0',dark='#405764';
 if(p.action==='fishing-rod'){
  // Thin tapered shaft, separated grip and reel/crank. The second hand
  // holds the crank rather than converging with the first at the waist.
  const butt={x:g.x-2,y:Math.min(34,g.y+3)},bend={x:Math.min(t.x-1,Math.round(g.x+(t.x-g.x)*.72)),y:Math.round(g.y+(t.y-g.y)*.42)};
  toolLine(c,butt,g,I,1);toolLine(c,butt,g,'#bf9761');
  toolLine(c,g,{x:Math.round((g.x+bend.x)/2),y:Math.round((g.y+bend.y)/2)},I,1);toolLine(c,g,bend,'#a57544');
  toolLine(c,bend,t,'#63452e');rect(c,bright,t.x,t.y,1,1);
  // Reel sits on the inner side of the grip; crank terminates at right palm.
  const rx=g.x+3,ry=g.y+1;
  mask(c,rx-1,ry-1,['.iii.','imlmi','imlmi','.iii.'],{i:I,m:metal,l:bright});
  toolLine(c,{x:rx+2,y:ry},h,dark);toolLine(c,{x:rx+2,y:ry-1},h,bright);
  const end={x:Math.min(30,t.x+1),y:Math.min(38,t.y+p.line)};
  toolLine(c,t,{x:end.x,y:Math.round((t.y+end.y)/2)},'#e5e0c7');toolLine(c,{x:end.x,y:Math.round((t.y+end.y)/2)},end,'#e5e0c7');rect(c,'#d05e50',end.x,end.y,1,1);
 }else{
  // Larger recognizable can, loop handle above, separate spout and rose.
  // Keep the lower rim above the boots for the dwarf crouch.
  const cx=g.x+3,cy=Math.min(g.y+3,28),tilt=p.f===1||p.f===2;
  mask(c,cx-3,cy-2,['.iiiiii.','immmmmmi','imlmmmmi','imlmmmmi','immmmmdi','.iddddi.'],{i:I,m:'#64818a',l:'#a7c0bd',d:dark});
  const top={x:cx+2,y:cy-4};
  toolLine(c,g,{x:g.x+1,y:cy-5},I,1);toolLine(c,{x:g.x+1,y:cy-5},top,I,1);toolLine(c,top,{x:cx+2,y:cy-2},I,1);
  toolLine(c,g,{x:g.x+1,y:cy-5},metal);toolLine(c,{x:g.x+1,y:cy-5},top,bright);toolLine(c,top,{x:cx+2,y:cy-2},metal);
  const end={x:28,y:cy+(tilt?2:-2)};
  toolLine(c,{x:cx+3,y:cy},end,I,1);toolLine(c,{x:cx+3,y:cy},end,metal);
  mask(c,end.x-1,end.y-1,['.ii','ili','.ii'],{i:I,l:bright});
  toolLine(c,{x:cx+2,y:cy+2},h,dark);
 }
 c=original;paintFrontArm(c,p.left,opts,true);paintFrontArm(c,p.right,opts,true);
}

// Semantic layer context: keep all original head/hair/face masks and clothing.
// Only integer rows are shifted; no resampling, free rotation or scaled sprites.
function workLayerContext(c,p){
 let part='head';
 return {set part(v){part=v},get part(){return part},set fillStyle(v){c.fillStyle=v},get fillStyle(){return c.fillStyle},set imageSmoothingEnabled(v){c.imageSmoothingEnabled=v},clearRect(...a){c.clearRect(...a)},save(){c.save()},restore(){c.restore()},translate(...a){c.translate(...a)},scale(...a){c.scale(...a)},
 fillRect(x,y,w,h){
  if(part==='head'){c.fillRect(x+p.headShift.x,y+p.headShift.y,w,h);return;}
  if(part==='torso'){for(let j=0;j<h;j++){const t=clampPx((y+j-p.bodyY)/9,0,1),dx=Math.round(p.shoulderShift*(1-t)+p.hipShift*t);c.fillRect(x+dx,y+j+p.drop,w,1);}return;}
  c.fillRect(x,y,w,h);
 }};
}
function drawWorkLegs(c,p,opts){
 const [pa,ph,pd]=pantsPal[opts.pants], sign=p.back?-1:1, d=p.dwarf, width=p.female?5:6;
 const pelvis=p.bodyY+(d?6:7)+p.drop, startY=Math.min(pelvis,32);
 const legs=p.side?[[15+p.hipShift,16-p.stance,1],[16+p.hipShift,17+p.stance,0]]:[[12+p.hipShift,12-p.stance,1],[19+p.hipShift,19+p.stance,0]];
 for(const [start,foot,far] of legs){
  const end={x:foot,y:33}, knee={x:Math.round((start+foot)/2)+(p.side?1:0),y:Math.max(startY,31)},a={x:start,y:startY};
  toolLine(c,a,knee,I,Math.floor(width/2)-1);toolLine(c,knee,end,I,Math.floor(width/2)-1);
  toolLine(c,a,knee,far?pd:pa,1);toolLine(c,knee,end,far?pd:pa,1);
  rect(c,I,foot-2,33,6,3);rect(c,wood[0],foot-1,33,4,2);rect(c,wood[1],foot-1,33,3,1);rect(c,wood[2],foot-1,35,4,1);
 }
}
function drawWorkArm(c,a,e,g,opts,far){
 const [sk,ss]=skinPal[opts.skin],[cl,hl,ds]=shirtPal[opts.shirt];
 toolLine(c,a,e,I,2);toolLine(c,a,e,far?ds:cl,1);
 toolLine(c,e,g,I,1);toolLine(c,e,g,ss);rect(c,sk,g.x,g.y,1,1);
}
function drawWorkHand(c,g,opts){
 const [sk,ss]=skinPal[opts.skin];rect(c,I,g.x-1,g.y-1,3,3);rect(c,sk,g.x,g.y,1,1);rect(c,ss,g.x,g.y+1,1,1);
}

function toolLine(c,a,b,color,radius=0){
 // Integer raster spans, no subpixel rotations.
 const steps=Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y),1);
 let prev=null;for(let k=0;k<=steps;k++){const x=Math.round(a.x+(b.x-a.x)*k/steps),y=Math.round(a.y+(b.y-a.y)*k/steps);if(radius===0&&prev&&prev.x!==x&&prev.y!==y)rect(c,color,x,prev.y,1,1);rect(c,color,x-radius,y-radius,radius*2+1,radius*2+1);prev={x,y};}
}
function drawToolArm(c,p,opts){
 const [sk,ss]=skinPal[opts.skin],[cl,hl,ds]=shirtPal[opts.shirt];
 const sleeve={x:Math.round((p.shoulder.x+p.elbow.x)/2),y:Math.round((p.shoulder.y+p.elbow.y)/2)};
 toolLine(c,p.shoulder,p.elbow,I,2);toolLine(c,p.elbow,p.grip,I,1);
 toolLine(c,p.shoulder,sleeve,ds,1);toolLine(c,sleeve,p.elbow,cl,1);rect(c,hl,sleeve.x,sleeve.y,1,1);
 toolLine(c,p.elbow,p.grip,ss);rect(c,sk,p.grip.x,p.grip.y,1,1);
}
function drawToolArt(c,p,opts){
 c=equipmentPaint(c,opts);
 const {grip:g,tip:t,action:a}=p,metal='#aab5bd',light='#e0e4dc',shade='#5c6c77',woodColor='#a57544',dark='#63452e';
 const xSign=p.back?-1:1;
 const P=(x,y)=>({x:clampPx(x,1,30),y:clampPx(y,1,38)});
 const stroke=(a,b,col,r=0)=>toolLine(c,a,b,col,r);
 if(a==='watering-can'){
  // Body, handle, angled spout and rose are distinct pixels; grip is re-painted last.
  const cx=g.x+xSign*2,cy=g.y+2,spill=p.f===1||p.f===2;
  rect(c,I,cx-2,cy-2,5,6);rect(c,'#64818a',cx-1,cy-1,3,4);rect(c,'#a7c0bd',cx-1,cy-1,1,3);rect(c,'#415f6a',cx-1,cy+2,3,1);
  stroke(g,P(cx,cy-2),I,1);stroke(g,P(cx,cy-2),light);
  const end=P(cx+xSign*3,cy+(spill?2:-2));
  stroke(P(cx+xSign,cy),end,I,1);stroke(P(cx+xSign,cy),end,metal);
  rect(c,light,end.x,end.y,1,1);
  return;
 }
 if(a==='fishing-rod'){
  stroke(g,t,I,1);stroke(g,t,woodColor);
  const end=P(t.x+xSign, t.y+(p.f===3||p.f===4?22:p.f===2?9:4));
  const bend=P(t.x+xSign,Math.round((t.y+end.y)/2));
  stroke(t,bend,'#e5e0c7');stroke(bend,end,'#e5e0c7');rect(c,'#d05e50',end.x,end.y,1,1);
  rect(c,dark,g.x,g.y+1,2,1);return;
 }
 stroke(g,t,I,1);stroke(g,t,woodColor);rect(c,'#d5ac72',g.x,g.y,1,1);
 // Metal head has an explicit form per tool; local normal is rasterized as discrete points.
 const dx=t.x-g.x,dy=t.y-g.y,len=Math.hypot(dx,dy)||1;
 const nx=dy/len,ny=-dx/len,ux=dx/len,uy=dy/len;
 const at=(n,u)=>P(Math.round(t.x+nx*n+ux*u),Math.round(t.y+ny*n+uy*u));
 if(a==='hoe'){
  stroke(at(-2,0),at(2,0),I,1);stroke(at(-2,0),at(2,0),metal);stroke(at(1,1),at(2,1),light);
 }else if(a==='axe'){
  stroke(at(-1,0),at(2,0),I,1);stroke(at(1,-1),at(2,2),I,1);
  stroke(at(-1,0),at(2,0),shade);stroke(at(2,-1),at(2,2),metal);rect(c,light,at(2,1).x,at(2,1).y,1,1);
 }else if(a==='pickaxe'){
  stroke(at(-3,-1),at(0,1),I);stroke(at(0,1),at(3,-1),I);stroke(at(-2,0),at(0,1),metal);stroke(at(0,1),at(2,0),light);rect(c,shade,t.x,t.y,1,1);
 }else if(a==='sickle'){
  stroke(at(0,0),at(2,1),I,1);stroke(at(2,1),at(3,-1),I);stroke(at(3,-1),at(2,-3),I);stroke(at(0,0),at(2,1),metal);stroke(at(2,1),at(3,-1),light);stroke(at(3,-1),at(2,-3),metal);
 }
}
function rearToolOcclusion(opts){return !!(opts.toolPose?.full&&opts.toolPose.back&&!opts.toolVersion);}
function renderHeldTool(c,opts){
 const p=opts.toolPose;if(!p)return;
 if(p.art093){paintFrontTool093(c,p,opts);return;}
 if(p.full&&p.refined){
  drawWorkArm(c,p.otherShoulder,p.otherElbow,p.support,opts,true);
  drawWorkArm(c,p.shoulder,p.elbow,p.grip,opts,false);
  // The lower grip is part of the actual handle, not a hand floating beside it.
  if(p.twoHand&&p.action!=='watering-can'){
   const paint=equipmentPaint(c,opts);toolLine(paint,p.support,p.grip,I,1);toolLine(paint,p.support,p.grip,'#a57544');
  }
  drawToolArt(c,p,opts);
  if(p.action==='watering-can'){
   // A short rear handle is attached to the body and contacted by the support.
   const sign=p.back?-1:1;
   const paint=equipmentPaint(c,opts);toolLine(paint,p.support,{x:p.grip.x+sign,y:p.grip.y+4},I,1);
   toolLine(paint,p.support,{x:p.grip.x+sign,y:p.grip.y+4},'#64818a');
  }
  drawWorkHand(c,p.support,opts);
  drawWorkHand(c,p.grip,opts);return;
 }
 if(p.full){
  drawWorkArm(c,p.otherShoulder,p.otherElbow,p.support,opts,true);
  drawWorkArm(c,p.shoulder,p.elbow,p.grip,opts,false);
  drawToolArt(c,p,opts);
  if(p.twoHand)drawWorkHand(c,p.support,opts);
  drawWorkHand(c,p.grip,opts);return;
 }
 drawToolArm(c,p,opts);drawToolArt(c,p,opts);
 const [sk,ss]=skinPal[opts.skin];
 // The visible hand covers the shaft precisely at its grip anchor.
 rect(c,I,p.grip.x-1,p.grip.y-1,3,3);rect(c,sk,p.grip.x,p.grip.y,1,1);rect(c,ss,p.grip.x,p.grip.y+1,1,1);
}
function drawToolSceneEffect(c,action,frame,opts,x,y){
 const p=toolPose(opts.dir,action,frame,opts);
 if(action==='watering-can'&&p.contact){
  const sign=(opts.dir==='left'||opts.dir==='up')?-1:1;
  const sx=Math.round(x)-16+(p.art093?28:p.nearHand.x+sign*5),sy=Math.round(y)-36+(p.art093?Math.min(p.grip.y+3,28)+2:p.nearHand.y+4);
  for(let i=0;i<5;i++){rect(c,i%2?'#b6e8ed':'#6abacb',sx+sign*(i%3),sy+1+i,1,1);}
 }else if(p.contact&&action!=='fishing-rod'){
  const sx=Math.round(x)-16+p.screenTip.x,sy=Math.round(y)-36+p.screenTip.y;
  for(let i=0;i<4;i++)rect(c,i%2?'#dbbd83':'#99784b',sx-3+i*2,sy-2-i%2,1,1);
 }
}


export {TOOL_SPECS, isTool, toolPose, workLayerContext, drawWorkLegs, rearToolOcclusion, renderHeldTool, drawToolSceneEffect};
