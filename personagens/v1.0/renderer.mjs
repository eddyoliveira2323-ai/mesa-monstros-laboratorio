import {DEFAULT_STATE as state,skinPal,hairPal,shirtPal,pantsPal,I,wood,rect,mask} from './palette.mjs';
import {poseGeometryV2,poseGeometry,runGeometry,elfGeometry,dwarfGeometry,RUN_SIDE,RUN_FRONT,RUN_NEAR_HAND,RUN_FAR_HAND,DWARF_FRONT_M,DWARF_FRONT_F,DWARF_SIDE_M,DWARF_SIDE_F,DWARF_WALK,DWARF_RUN} from './geometry.mjs';
import {styleHead,styleTorso,appearanceHead} from './appearance.mjs';
import {isTool,toolPose,workLayerContext,drawWorkLegs,rearToolOcclusion,renderHeldTool} from './tools.mjs';
function drawSpriteV1(c,dir,action,frame,opts=state){c.clearRect(0,0,32,40);c.imageSmoothingEnabled=false;const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor],[cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];const side=dir==='left'||dir==='right',back=dir==='up';const walk=action==='walk', f=walk?frame%4:frame%2;const stride=walk?[0,1,0,-1][f]:0;const bob=walk?(f===1||f===3?-1:0):(f===1?-1:0);const headY=5+bob,bodyY=20+bob;const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
// hair behind the torso, fixed to the head anchor
if(opts.hair==='long'){if(side){r(I,8,headY+8,7,13);r(hd,9,headY+9,5,11);r(ha,10,headY+10,3,8)}else{r(I,7,headY+8,5,14);r(I,20,headY+8,5,14);r(ha,8,headY+9,3,12);r(hd,21,headY+9,3,12);if(back){r(I,10,headY+12,12,11);r(ha,11,headY+12,10,10)}}}
// Legs and boots: front/back stride changes vertical position; lateral stride changes x.
function leg(x,y,w,far=false){r(I,x,y,w,7);r(far?pd:pa,x+1,y,w-2,5);r(far?pa:ph,x+1,y+1,1,3);r(I,x-1,y+5,w+2,4);r(wood[0],x,y+5,w,2);r(wood[1],x,y+5,w-1,1);r(wood[2],x,y+7,w,1)}
if(side){leg(13-stride*3,27-(stride===-1?1:0),5,true);leg(14+stride*3,27-(stride===1?1:0),5)}else{leg(10,27+(stride===1?-2:0),6,back);leg(17,27+(stride===-1?-2:0),6,back)}
// Far arm, torso, near arm are individually composed. Sleeves and hands share offsets.
function arm(x,y,far=false){r(I,x,y,5,9);r(far?ds:cl,x+1,y+1,3,4);r(far?cl:hl,x+1,y+1,1,3);r(ss,x+1,y+5,3,3);r(sk,x+1,y+5,2,2)}
if(side){arm(18-stride*2,bodyY+1+(stride>0?1:0),true)}else{arm(7,bodyY+1+stride,true);arm(21,bodyY+1-stride,false)}
if(side){r(I,12,bodyY,10,10);r(ds,13,bodyY+1,8,8);r(cl,14,bodyY+1,6,6);r(hl,14,bodyY+1,2,5);r(wood[0],13,bodyY+7,8,2);r('#d1a25c',18,bodyY+7,2,2);arm(9+stride*3,bodyY+1+(stride===0?0:1));}else{r(I,11,bodyY,10,10);r(ds,12,bodyY+1,8,8);r(cl,12,bodyY+1,8,6);r(hl,13,bodyY+1,6,2);r(cl,13,bodyY+3,6,3);r(wood[0],12,bodyY+7,8,2);r(wood[1],12,bodyY+7,8,1);if(!back)r('#d1a25c',15,bodyY+7,2,2)}
if(opts.scarf){r('#283c50',side?12:10,bodyY-1,side?10:12,4);r('#7999b1',side?13:11,bodyY-1,side?8:10,1);r('#466b8e',side?13:11,bodyY,side?8:10,2);if(back){r('#466b8e',14,bodyY+2,4,4);r('#7999b1',14,bodyY+2,1,3)}}
// Head uses original hand-authored pixel masks, not resized concept artwork.
const colors={i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4'};
if(!side&&!back){mask(c,7,headY,[
'....iiiiiii.....','..iiaahhaahi....','.iaaaahhhhaai...','iaagaaahhhhaai..','iaaahhaahhhhhii.','iaahhhhhaahhahi.','ihhhhhhahhhhsbi.','ihhhsassshssssi.','ibssssssssssssi.','itssesssssesssi.','itssesssssesssi.','itsssssssssssti.','.itsssssssssiti.','..itttttttttii..','...iiiiiiiii....'],colors)}
else if(back){mask(c,7,headY,[
'....iiiiiii.....','..iiaahhaahi....','.iaaaahhhhaai...','iaagaaahhhhaai..','iaaahhaahhhhhii.','iaahhhhhaahhahi.','ihhhhaahhhhhaai.','ihhhaahhhhaahbi.','ibhhaahhaahhhbi.','ibhhaaahhhhhhbi.','ibhhaahhhhhhhti.','ibbhhhhhhhbhhti.','.ibbhhhhhhbbti..','..ibbbbbbbbi....','...iiiiiiiii....'],colors)}
else{mask(c,8,headY,[
'...iiiiiiii....','..iaaahhaai....','.iaaagaaahhi...','iaaagahhhhahi..','iaaahhhhaahhii.','iaahhhhaahhhhi.','ihhhhaahhssshi.','ihhhhahssssssi.','ibhhhaassssssi.','ibhhtssssessti.','ibhhsssssesssti','ibhhtsssssssti.','.ibttssssssti..','..itttttttti...','...iiiiiiii....'],colors)}
if(opts.hair==='long'&&!back){r(I,8,headY+10,3,10);r(ha,9,headY+10,2,8);r(hh,9,headY+10,1,5);if(!side){r(I,22,headY+10,3,10);r(hd,22,headY+10,2,8)}}
c.restore();}
// v0.2: aligned anatomy, authored pixel masks, contact/passing poses.
// Coordinates are logical pixels. 16 is the axis between columns 15 and 16.
function drawSpriteV2(c,dir,action,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,headY,bodyY}=poseGeometryV2(dir,action,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,rows,colors);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 // Hair behind shoulders: tapered, continuous silhouette, with an exposed neck at the front.
 if(opts.hair==='long'){
   if(side){m(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihhhbhi...','ihhhbhi...','ibhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
   else {m(6,headY+8,['..iiiiiiiiiiiiiiii..','.ihhhhhhhhhhhhhhhhi.','ihhhhhhhhhhhhhhhhhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihhhhhhhhhhhhhhhbhhi','.ihhhhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhhhhbi.','..ihhhhhhhhhhhhhbi..','..ibhhhhhhhhhhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){
  const y=top, boot=32-lift;
  r(I,x,y,6,boot-y+1);r(far?pd:pa,x+1,y,4,boot-y);r(far?pa:ph,x+1,y+1,1,Math.max(1,boot-y-2));
  r(I,x-1,boot,7,4);r(wood[0],x,boot,5,3);r(wood[1],x,boot,4,1);r(wood[2],x,boot+2,5,1);
 }
 function sideLeg(knee,foot,lift,far){
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   r(I,x-2,y,6,1);r(trouser,x-1,y,4,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,7,3);r(wood[0],foot-1,bot-2,5,2);r(wood[1],foot-1,bot-2,4,1);r(wood[2],foot-1,bot-1,5,1);
 }
 if(side){
  const poses=[[{k:18,p:20,l:0},{k:12,p:10,l:0}],[{k:14,p:15,l:0},{k:17,p:17,l:2}],[{k:12,p:10,l:0},{k:18,p:20,l:0}],[{k:17,p:17,l:2},{k:14,p:15,l:0}]];
  const [far,near]=walk?poses[f]:[{k:16,p:16,l:0},{k:14,p:14,l:0}];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=walk?[[0,1],[0,2],[1,0],[2,0]][f]:[0,0];frontLeg(10,26+bob,lifts[0],lifts[0]>0);frontLeg(17,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,dy,far){const y=bodyY+2; r(I,x+1,y-1,5,2);r(I,x,y+1,6,6+dy);r(far?ds:cl,x+1,y,4,4);r(far?cl:hl,x+1,y+1,1,2);r(I,x+1,y+4,4,4+dy);r(ss,x+2,y+4,2,3+dy);r(sk,x+2,y+4,2,2);}
 function sideArm(far){
   const hand=walk?(far?[20,17,12,14]:[12,14,20,17])[f]:far?18:16;
   const hy=walk&&f===1?25:26+bob;const sy=bodyY+2;const sx=far?18:15;
   for(let y=sy;y<=hy+2;y++){
     const t=(y-sy)/Math.max(1,hy+1-sy),x=Math.round(sx+(hand-sx)*Math.min(t,1));
     const sleeve=y<sy+4;r(I,x-2,y,5,1);r(sleeve?(far?ds:cl):ss,x-1,y,3,1);r(sleeve?(far?cl:hl):sk,x-1,y,1,1);
   }
   r(I,hand-1,hy+2,3,1);
 }
 if(side)sideArm(true);else{frontArm(7,stride===1?1:0,back);frontArm(19,stride===-1?1:0,false);}
 // Neck & torso: center aligned. Shoulders overlap arms by 2–3 pixels.
 if(side){r(I,14,bodyY-2,6,4);r(ss,15,bodyY-2,4,3);m(10,bodyY,['..iiiiiiii..','.icccccccci.','icmccccccni.','icmccccccni.','icmccccccni.','icmccccccni.','.icccccccni.','.icccccccni.','.iuuuuuuui..','.ivuvuuuvi..','..iiiiiii...']);sideArm(false);}
 else {r(I,13,bodyY-2,6,4);r(ss,14,bodyY-2,4,3);m(9,bodyY,['..iiiiiiiiii..','.icccccccccci.','icmccccccccmci','icmccccccccmci','icccccccccccci','icccccccccccni','.icccccccccni.','.icccccccccni.','.iuuuuuuuuui..','.ivuuuuuuuvi..','..iiiiiiiiii..']);r(cl,10,bodyY+2,2,3);r(cl,20,bodyY+2,2,3);if(!back){r('#d1a25c',15,bodyY+8,2,2);r('#805e3b',15,bodyY+9,1,1);}}
 if(opts.scarf){if(side){m(11,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(10,bodyY-1,['.iiiiiiiiii.','immmmmmmmmmi','icccccccccni','.innnnnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 if(!walk&&f===1&&!opts.scarf){r(hl,side?14:13,bodyY+2,side?2:5,1);}
 // All head masks use 18 columns and 15 rows, centered on x=16.
 if(!side&&!back){m(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhsshhbi','ihhhssssshsssshhbi','ibsssssssssssssbbi','itsssessssssesssti','itsssessssssesssti','.itssssssssssssti.','.itssssssssssssti.','..itttttttttttti..','....iiiiiiiiii....']);}
 else if(back){m(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhahhhbi','ihhhahhhhhahhhhhbi','ihhahhhhhahhhhhbi.','ibhahhhhhahhhhhbi.','ibbhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhbbi.','.ibbbhhhhhhhbbbbi.','..ibbbbbbbbbbbbi..','....iiiiiiiiii....']);}
 else {m(7,headY,[
 '.....iiiiiii......','...iiaaaaabbii....','..iaaahhhahhbbi...','.iaagahhhahhhbbi..','.iaahhahhhahhhbi..','ihahhahhhhhhhhbi..','ihhhahhhhhssssbi..','ihhhhahhssssssbi..','ibhhahssssssssbi..','ibhhtssssssessi...','ibhhtssssssesssi..','.ibhtssssssssssi..','..ibttsssssssti...','...ittttttttti....','....iiiiiiiii.....']);}
 // Long hair foreground locks follow cheek contours, not straight vertical bars.
 if(opts.hair==='long'){
   if(!side&&!back){m(6,headY+8,['.ihh.............hhi.','ihah.............bhhi','ihah.............bhhi','ihah.............bhhi','ihahh...........bhhhi','.ihah...........bhhi.','.ihah...........bhhi.','..ihh...........hhi..','..ihb...........bhi..','...ii...........ii...']);}
   else if(back){m(6,headY+10,['.ihhhhhhhhhhhhhhhhi.','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhbhhhbhhhbhhi','.ihahhhhbhhhbhhhbhi.','.ihhhhhhbhhhbhhhbi..','..ibhhhhbhhhbhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
   else{m(7,headY+8,['ihahhi....','ihahhi....','ihahhi....','ihahhhi...','ihahhbi...','.ihahbi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
 }
 c.restore();
}
function drawSpriteV3(c,dir,action,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=poseGeometry(dir,action,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 if(opts.toolPose?.full)c=workLayerContext(c,opts.toolPose);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 if(rearToolOcclusion(opts)){c.part='tool';renderHeldTool(c,opts);c.part='head';}
 // Hair behind shoulders: tapered, continuous silhouette, with an exposed neck at the front.
 if(opts.hair==='long'){
   if(side){m(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihhhbhi...','ihhhbhi...','ibhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
   else {m(6,headY+8,['..iiiiiiiiiiiiiiii..','.ihhhhhhhhhhhhhhhhi.','ihhhhhhhhhhhhhhhhhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihhhhhhhhhhhhhhhbhhi','.ihhhhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhhhhbi.','..ihhhhhhhhhhhhhbi..','..ibhhhhhhhhhhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){if(opts.toolPose?.full)return;
  const y=top, boot=32-lift;
  r(I,x,y,6,boot-y+1);r(far?pd:pa,x+1,y,4,boot-y);r(far?pa:ph,x+1,y+1,1,Math.max(1,boot-y-2));
  r(I,x-1,boot,7,4);r(wood[0],x,boot,5,3);r(wood[1],x,boot,4,1);r(wood[2],x,boot+2,5,1);
 }
 function sideLeg(knee,foot,lift,far){if(opts.toolPose?.full)return;
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   r(I,x-2,y,6,1);r(trouser,x-1,y,4,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,7,3);r(wood[0],foot-1,bot-2,5,2);r(wood[1],foot-1,bot-2,4,1);r(wood[2],foot-1,bot-1,5,1);
 }
 if(opts.toolPose?.full){c.part='legs';drawWorkLegs(c,opts.toolPose,opts);}
 if(side){
  const poses=[[{k:18,p:20,l:0},{k:12,p:10,l:0}],[{k:14,p:15,l:0},{k:17,p:17,l:2}],[{k:12,p:10,l:0},{k:18,p:20,l:0}],[{k:17,p:17,l:2},{k:14,p:15,l:0}]];
  if(walk&&opts.worldStride){
   poses[0]=[{k:19,p:23,l:0},{k:11,p:8,l:0}];
   poses[1]=[{k:14,p:14,l:0},{k:18,p:19,l:3}];
   poses[2]=[{k:11,p:8,l:0},{k:19,p:23,l:0}];
   poses[3]=[{k:18,p:19,l:3},{k:14,p:14,l:0}];
  }
  const [far,near]=walk?poses[f]:[{k:16,p:16,l:0},{k:14,p:14,l:0}];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=walk?(opts.worldStride?[[0,2],[0,4],[2,0],[4,0]]:[[0,1],[0,2],[1,0],[2,0]])[f]:[0,0];frontLeg(10,26+bob,lifts[0],lifts[0]>0);frontLeg(17,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,dy,far){if(opts.toolPose?.full)return;if(opts.toolPose&&(back?x<16:x>=16))return;const y=bodyY+2; r(I,x+1,y-1,5,2);r(I,x,y+1,6,6+dy);r(far?ds:cl,x+1,y,4,4);r(far?cl:hl,x+1,y+1,1,2);r(I,x+1,y+4,4,4+dy);r(ss,x+2,y+4,2,3+dy);r(sk,x+2,y+4,2,2);}
 function sideArm(far){if(opts.toolPose?.full)return;if(opts.toolPose&&!far)return;
   const hand=walk?(far?[20,17,12,14]:[12,14,20,17])[f]:far?18:16;
   const hy=walk&&f===1?25:26+bob-breath;const sy=bodyY+2;const sx=far?18:15;
   for(let y=sy;y<=hy+2;y++){
     const t=(y-sy)/Math.max(1,hy+1-sy),x=Math.round(sx+(hand-sx)*Math.min(t,1));
     const sleeve=y<sy+4;r(I,x-2,y,5,1);r(sleeve?(far?ds:cl):ss,x-1,y,3,1);r(sleeve?(far?cl:hl):sk,x-1,y,1,1);
   }
   r(I,hand-1,hy+2,3,1);
 }
 if(side)sideArm(true);else{frontArm(7,stride===1?1:0,back);frontArm(19,stride===-1?1:0,false);}
 // Neck & torso: center aligned. Shoulders overlap arms by 2–3 pixels.
 if(opts.toolPose?.full)c.part='torso';
 if(side){r(I,14,bodyY-2,6,4);r(ss,15,bodyY-2,4,3);torso(10,bodyY,['..iiiiiiii..','.icccccccci.','icmccccccni.','icmccccccni.','icmccccccni.','icmccccccni.','.icccccccni.','.icccccccni.','.iuuuuuuui..','.ivuvuuuvi..','..iiiiiii...']);sideArm(false);}
 else {r(I,13,bodyY-2,6,4);r(ss,14,bodyY-2,4,3);torso(9,bodyY,['..iiiiiiiiii..','.icccccccccci.','icmccccccccmci','icmccccccccmci','icccccccccccci','icccccccccccni','.icccccccccni.','.icccccccccni.','.iuuuuuuuuui..','.ivuuuuuuuvi..','..iiiiiiiiii..']);r(cl,10,bodyY+2,2,3);r(cl,20,bodyY+2,2,3);if(!back){r('#d1a25c',15,bodyY+8+breath,2,2);r('#805e3b',15,bodyY+9+breath,1,1);}}
 if(opts.scarf){if(side){m(11,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(10,bodyY-1,['.iiiiiiiiii.','immmmmmmmmmi','icccccccccni','.innnnnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // All head masks use 18 columns and 15 rows, centered on x=16.
 if(opts.toolPose?.full)c.part='head';
 if(!side&&!back){m(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhsshhbi','ihhhssssshsssshhbi','ibsssssssssssssbbi',(opts.blink&&!walk?'itssssssssssssssti':'itsssessssssesssti'),'itsssessssssesssti','.itssssssssssssti.','.itssssssssssssti.','..itttttttttttti..','....iiiiiiiiii....']);}
 else if(back){m(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhahhhbi','ihhhahhhhhahhhhhbi','ihhahhhhhahhhhhbi.','ibhahhhhhahhhhhbi.','ibbhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhbbi.','.ibbbhhhhhhhbbbbi.','..ibbbbbbbbbbbbi..','....iiiiiiiiii....']);}
 else {m(7,headY,[
 '.....iiiiiii......','...iiaaaaabbii....','..iaaahhhahhbbi...','.iaagahhhahhhbbi..','.iaahhahhhahhhbi..','ihahhahhhhhhhhbi..','ihhhahhhhhssssbi..','ihhhhahhssssssbi..','ibhhahssssssssbi..',(opts.blink&&!walk?'ibhhtsssssssssi...':'ibhhtssssssessi...'),'ibhhtssssssesssi..','.ibhtssssssssssi..','..ibttsssssssti...','...ittttttttti....','....iiiiiiiii.....']);}
 // Long hair foreground locks follow cheek contours, not straight vertical bars.
 if(opts.hair==='long'){
   if(!side&&!back){m(6,headY+8,['.ihh.............hhi.','ihah.............bhhi','ihah.............bhhi','ihah.............bhhi','ihahh...........bhhhi','.ihah...........bhhi.','.ihah...........bhhi.','..ihh...........hhi..','..ihb...........bhi..','...ii...........ii...']);}
   else if(back){m(6,headY+10,['.ihhhhhhhhhhhhhhhhi.','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhbhhhbhhhbhhi','.ihahhhhbhhhbhhhbhi.','.ihhhhhhbhhhbhhhbi..','..ibhhhhbhhhbhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
   else{m(7,headY+8,['ihahhi....','ihahhi....','ihahhi....','ihahhhi...','ihahhbi...','.ihahbi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 appearanceHead(c,opts,side,back,headY,false,false);
 if(opts.toolPose?.full)c.part='tool';
 if(!rearToolOcclusion(opts))renderHeldTool(c,opts);
 c.restore();
}
// v0.4: six authored running poses. Contact, compression, flight, then opposite side.
function drawRun(c,dir,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=runGeometry(dir,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors); const hm=(x,y,rows)=>m(x+(side?2:0),y,rows);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 // Hair behind shoulders: tapered, continuous silhouette, with an exposed neck at the front.
 if(opts.hair==='long'){
   if(side){hm(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihhhbhi...','ihhhbhi...','ibhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
   else {hm(6,headY+8,['..iiiiiiiiiiiiiiii..','.ihhhhhhhhhhhhhhhhi.','ihhhhhhhhhhhhhhhhhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihhhhhhhhhhhhhhhbhhi','.ihhhhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhhhhbi.','..ihhhhhhhhhhhhhbi..','..ibhhhhhhhhhhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){
  const y=top, boot=32-lift;
  r(I,x,y,6,boot-y+1);r(far?pd:pa,x+1,y,4,boot-y);r(far?pa:ph,x+1,y+1,1,Math.max(1,boot-y-2));
  r(I,x-1,boot,7,4);r(wood[0],x,boot,5,3);r(wood[1],x,boot,4,1);r(wood[2],x,boot+2,5,1);
 }
 function sideLeg(knee,foot,lift,far){
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   r(I,x-2,y,6,1);r(trouser,x-1,y,4,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,7,3);r(wood[0],foot-1,bot-2,5,2);r(wood[1],foot-1,bot-2,4,1);r(wood[2],foot-1,bot-1,5,1);
 }
 if(side){
  const [far,near]=RUN_SIDE[f];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=RUN_FRONT[f];frontLeg(10,26+bob,lifts[0],lifts[0]>0);frontLeg(17,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,raised,far){
 const sy=bodyY+2,shx=x+2,elbow=shx+(x<12?-1:1),hand=shx+(raised?(x<12?2:-2):0),hy=sy+(raised?3:7);
 for(let y=sy-1;y<=sy+4;y++){const t=(y-sy+1)/5,xx=Math.round(shx+(elbow-shx)*t);r(I,xx-2,y,5,1);r(far?ds:cl,xx-1,y,3,1);r(far?cl:hl,xx-1,y,1,1);}
 for(let y=Math.min(sy+4,hy);y<=Math.max(sy+4,hy)+1;y++){const t=hy===sy+4?1:Math.max(0,Math.min(1,(y-sy-4)/(hy-sy-4))),xx=Math.round(elbow+(hand-elbow)*t);r(I,xx-2,y,5,1);r(ss,xx-1,y,3,1);r(sk,xx-1,y,1,1);}
 if(raised){r(I,Math.min(elbow,hand)-1,hy,Math.abs(hand-elbow)+3,3);r(sk,hand-1,hy+1,2,1);}
 }
 function sideArm(far){
  const hand=(far?RUN_FAR_HAND:RUN_NEAR_HAND)[f],sy=bodyY+2,sx=far?19:16,ex=sx+(hand.x>sx?-1:-2),ey=sy+3,hy=sy+hand.dy;
  for(let y=sy;y<=ey;y++){const x=Math.round(sx+(ex-sx)*(y-sy)/3);r(I,x-2,y,5,1);r(far?ds:cl,x-1,y,3,1);r(far?cl:hl,x-1,y,1,1);}
  const steps=Math.max(Math.abs(hand.x-ex),Math.abs(hy-ey),1);
  for(let i=0;i<=steps;i++){const x=Math.round(ex+(hand.x-ex)*i/steps),y=Math.round(ey+(hy-ey)*i/steps);r(I,x-2,y-1,5,3);r(ss,x-1,y,3,1);r(sk,x-1,y,1,1);}
  r(I,hand.x-2,hy-1,5,4);r(ss,hand.x-1,hy,3,2);r(sk,hand.x-1,hy,2,1);
 }
 if(side)sideArm(true);else{frontArm(7,f<3,back);frontArm(19,f>=3,false);}
 // Neck & torso: center aligned. Shoulders overlap arms by 2–3 pixels.
 if(side){r(I,15,bodyY-2,6,4);r(ss,16,bodyY-2,4,3);torso(11,bodyY,['..iiiiiiii..','.icccccccci.','icmccccccni.','icmccccccni.','icmccccccni.','icmccccccni.','.icccccccni.','.icccccccni.','.iuuuuuuui..','.ivuvuuuvi..','..iiiiiii...']);sideArm(false);}
 else {r(I,13,bodyY-2,6,4);r(ss,14,bodyY-2,4,3);torso(9,bodyY,['..iiiiiiiiii..','.icccccccccci.','icmccccccccmci','icmccccccccmci','icccccccccccci','icccccccccccni','.icccccccccni.','.icccccccccni.','.iuuuuuuuuui..','.ivuuuuuuuvi..','..iiiiiiiiii..']);r(cl,10,bodyY+2,2,3);r(cl,20,bodyY+2,2,3);if(!back){r('#d1a25c',15,bodyY+8+breath,2,2);r('#805e3b',15,bodyY+9+breath,1,1);}}
 if(opts.scarf){if(side){m(12,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(10,bodyY-1,['.iiiiiiiiii.','immmmmmmmmmi','icccccccccni','.innnnnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // All head masks use 18 columns and 15 rows, centered on x=16.
 if(!side&&!back){hm(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhsshhbi','ihhhssssshsssshhbi','ibsssssssssssssbbi',(opts.blink&&!walk?'itssssssssssssssti':'itsssessssssesssti'),'itsssessssssesssti','.itssssssssssssti.','.itssssssssssssti.','..itttttttttttti..','....iiiiiiiiii....']);}
 else if(back){hm(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhahhhbi','ihhhahhhhhahhhhhbi','ihhahhhhhahhhhhbi.','ibhahhhhhahhhhhbi.','ibbhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhbbi.','.ibbbhhhhhhhbbbbi.','..ibbbbbbbbbbbbi..','....iiiiiiiiii....']);}
 else {hm(7,headY,[
 '.....iiiiiii......','...iiaaaaabbii....','..iaaahhhahhbbi...','.iaagahhhahhhbbi..','.iaahhahhhahhhbi..','ihahhahhhhhhhhbi..','ihhhahhhhhssssbi..','ihhhhahhssssssbi..','ibhhahssssssssbi..',(opts.blink&&!walk?'ibhhtsssssssssi...':'ibhhtssssssessi...'),'ibhhtssssssesssi..','.ibhtssssssssssi..','..ibttsssssssti...','...ittttttttti....','....iiiiiiiii.....']);}
 // Long hair foreground locks follow cheek contours, not straight vertical bars.
 if(opts.hair==='long'){
   if(!side&&!back){hm(6,headY+8,['.ihh.............hhi.','ihah.............bhhi','ihah.............bhhi','ihah.............bhhi','ihahh...........bhhhi','.ihah...........bhhi.','.ihah...........bhhi.','..ihh...........hhi..','..ihb...........bhi..','...ii...........ii...']);}
   else if(back){hm(6,headY+10,['.ihhhhhhhhhhhhhhhhi.','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhbhhhbhhhbhhi','.ihahhhhbhhhbhhhbhi.','.ihhhhhhbhhhbhhhbi..','..ibhhhhbhhhbhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
   else{hm(7,headY+8,['ihahhi....','ihahhi....','ihahhi....','ihahhhi...','ihahhbi...','.ihahbi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 appearanceHead(c,opts,side,back,headY,true,false);
 c.restore();
}
function drawFemaleIdleWalk(c,dir,action,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=poseGeometry(dir,action,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,rows,colors);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 // Female hair: separate rear mass, foreground locks and scalp, all in the same palette.
 if(opts.hair==='long'){
 if(side){m(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihahhhi...','ihhhbhi...','ihhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ibbi....','...ii.....']);}
 else {m(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){
  const y=top, boot=32-lift;
  r(I,x,y,5,boot-y+1);r(far?pd:pa,x+1,y,3,boot-y);r(far?pa:ph,x+1,y+1,1,Math.max(1,boot-y-2));
  r(I,x-1,boot,6,4);r(wood[0],x,boot,4,3);r(wood[1],x,boot,3,1);r(wood[2],x,boot+2,4,1);
 }
 function sideLeg(knee,foot,lift,far){
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   r(I,x-2,y,5,1);r(trouser,x-1,y,3,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,6,3);r(wood[0],foot-1,bot-2,4,2);r(wood[1],foot-1,bot-2,3,1);r(wood[2],foot-1,bot-1,4,1);
 }
 if(side){
  const poses=[[{k:18,p:20,l:0},{k:12,p:10,l:0}],[{k:14,p:15,l:0},{k:17,p:17,l:2}],[{k:12,p:10,l:0},{k:18,p:20,l:0}],[{k:17,p:17,l:2},{k:14,p:15,l:0}]];
  const [far,near]=walk?poses[f]:[{k:16,p:16,l:0},{k:14,p:14,l:0}];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=walk?[[0,1],[0,2],[1,0],[2,0]][f]:[0,0];frontLeg(11,26+bob,lifts[0],lifts[0]>0);frontLeg(16,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,dy,far){const y=bodyY+2; r(I,x+1,y-1,5,2);r(I,x,y+1,5,6+dy);r(far?ds:cl,x+1,y,4,4);r(far?cl:hl,x+1,y+1,1,2);r(I,x+1,y+4,4,4+dy);r(ss,x+2,y+4,2,3+dy);r(sk,x+2,y+4,2,2);}
 function sideArm(far){
   const hand=walk?(far?[20,17,12,14]:[12,14,20,17])[f]:far?18:16;
   const hy=walk&&f===1?25:26+bob-breath;const sy=bodyY+2;const sx=far?18:15;
   for(let y=sy;y<=hy+2;y++){
     const t=(y-sy)/Math.max(1,hy+1-sy),x=Math.round(sx+(hand-sx)*Math.min(t,1));
     const sleeve=y<sy+4;r(I,x-2,y,5,1);r(sleeve?(far?ds:cl):ss,x-1,y,3,1);r(sleeve?(far?cl:hl):sk,x-1,y,1,1);
   }
   r(I,hand-1,hy+2,3,1);
 }
 if(side)sideArm(true);else{frontArm(8,stride===1?1:0,back);frontArm(18,stride===-1?1:0,false);}
 // Feminine body: narrower shoulders and waist, rounded hips, no change in overall height.
 if(side){r(I,15,bodyY-2,4,4);r(ss,16,bodyY-2,2,3);torso(11,bodyY,["..iiiiii..",".icccccci.","icmccccnci","icmccccnci",".icccccni.",".icccccni.","..icccni..",".icccccni.","iuuuuuuuui","ivuvuuuuvi",".iiiiiiii."]);sideArm(false);}
 else {r(I,14,bodyY-2,4,4);r(ss,15,bodyY-2,2,3);torso(10,bodyY,["..iiiiiiii..",".icccccccci.","icmccccccmci","icmccccccmci",".icccccccni.",".icccccccni.","..icccccni..",".icccccccni.","iuuuuuuuuuui","ivuuuuuuuuvi",".iiiiiiiiii."]);if(!back){r('#d1a25c',15,bodyY+8+breath,2,2);r('#805e3b',15,bodyY+9+breath,1,1);}}
 if(opts.scarf){if(side){m(11,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(11,bodyY-1,['.iiiiiiii.','immmmmmmmi','icccccccni','.innnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // Female head masks: original pixel art, slightly narrower jaw and softer fringe.
 const fh=[".....iiiiii.....","...iiaaaabbii...","..iaaahhhahbbi..",".iaaahhahahhhbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhsshhbi","ihhhsssssssshhbi","ibssssssssssssbi","itsssessssesssti","itsssessssesssti",".itssssssssssti.","..itssssssssti..","...itttttttti...","....iiiiiiii...."],shd=["....iiiiiii.....","..iiaaaaabbii...",".iaaahhhahhbbi..","iaaahhhahhhhbi..","iaahhahhhhhhbbi.","ihhhahhhhhhhhbi.","ihhhahhhssssshi.","ibhhaahsssssssi.","ibhhaassssssssi.","ibhhtsssssesssi.","ibhhtsssssesssi.",".ibhtsssssssssi.","..ibttssssssti..","...itttttttti...","....iiiiiiii...."];
 if(opts.blink&&!walk){fh[9]=fh[9].replaceAll('e','s');shd[9]=shd[9].replaceAll('e','s');}
 if(!side&&!back){m(8,headY,fh);}
 else if(back){m(8,headY,[".....iiiiii.....","...iiaaaabbii...","..iaaahhhahbbi..",".iaaahhahahhhbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhhhhhbi","ihhhhhhhhhhhhhbi","ibhhhhhhhhhhhhbi","ihhhhhhhhhhhhhhi","ihhhhhhhhhhhhhhi",".ihhhhhhhhhhhhi.","..ibbbbbbbbbbi..","...ibbbbbbbbi...","....iiiiiiii...."]);}
 else {m(8,headY,shd);}
 if(opts.hair==='long'){
 if(!side&&!back){m(7,headY+8,[".ihh..........hhi.","ihah..........bhhi","ihah..........bhhi","ihah..........bhhi","ihahh........bhhhi",".ihah........bhhi.",".ihah........bhhi.","..ihh........hhi..","..ihb........bhi..","...ii........ii..."]);}
 else if(back){m(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 else{m(7,headY+8,["ihahhi....","ihahhi....","ihahhi....","ihahhhi...","ihahhbi...",".ihahbi...",".ihhhbi...","..ihhbi...","..ihbi....","...ii....."]);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 c.restore();
}
function drawFemaleRun(c,dir,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=runGeometry(dir,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,rows,colors); const hm=(x,y,rows)=>m(x+(side?2:0),y,rows);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 // Female hair: separate rear mass, foreground locks and scalp, all in the same palette.
 if(opts.hair==='long'){
 if(side){hm(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihahhhi...','ihhhbhi...','ihhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ibbi....','...ii.....']);}
 else {hm(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){
  const y=top, boot=32-lift;
  r(I,x,y,5,boot-y+1);r(far?pd:pa,x+1,y,3,boot-y);r(far?pa:ph,x+1,y+1,1,Math.max(1,boot-y-2));
  r(I,x-1,boot,6,4);r(wood[0],x,boot,4,3);r(wood[1],x,boot,3,1);r(wood[2],x,boot+2,4,1);
 }
 function sideLeg(knee,foot,lift,far){
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   r(I,x-2,y,5,1);r(trouser,x-1,y,3,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,6,3);r(wood[0],foot-1,bot-2,4,2);r(wood[1],foot-1,bot-2,3,1);r(wood[2],foot-1,bot-1,4,1);
 }
 if(side){
  const [far,near]=RUN_SIDE[f];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=RUN_FRONT[f];frontLeg(11,26+bob,lifts[0],lifts[0]>0);frontLeg(16,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,raised,far){
 const sy=bodyY+2,shx=x+2,elbow=shx+(x<12?-1:1),hand=shx+(raised?(x<12?2:-2):0),hy=sy+(raised?3:7);
 for(let y=sy-1;y<=sy+4;y++){const t=(y-sy+1)/5,xx=Math.round(shx+(elbow-shx)*t);r(I,xx-2,y,5,1);r(far?ds:cl,xx-1,y,3,1);r(far?cl:hl,xx-1,y,1,1);}
 for(let y=Math.min(sy+4,hy);y<=Math.max(sy+4,hy)+1;y++){const t=hy===sy+4?1:Math.max(0,Math.min(1,(y-sy-4)/(hy-sy-4))),xx=Math.round(elbow+(hand-elbow)*t);r(I,xx-2,y,5,1);r(ss,xx-1,y,3,1);r(sk,xx-1,y,1,1);}
 if(raised){r(I,Math.min(elbow,hand)-1,hy,Math.abs(hand-elbow)+3,3);r(sk,hand-1,hy+1,2,1);}
 }
 function sideArm(far){
  const hand=(far?RUN_FAR_HAND:RUN_NEAR_HAND)[f],sy=bodyY+2,sx=far?19:16,ex=sx+(hand.x>sx?-1:-2),ey=sy+3,hy=sy+hand.dy;
  for(let y=sy;y<=ey;y++){const x=Math.round(sx+(ex-sx)*(y-sy)/3);r(I,x-2,y,5,1);r(far?ds:cl,x-1,y,3,1);r(far?cl:hl,x-1,y,1,1);}
  const steps=Math.max(Math.abs(hand.x-ex),Math.abs(hy-ey),1);
  for(let i=0;i<=steps;i++){const x=Math.round(ex+(hand.x-ex)*i/steps),y=Math.round(ey+(hy-ey)*i/steps);r(I,x-2,y-1,5,3);r(ss,x-1,y,3,1);r(sk,x-1,y,1,1);}
  r(I,hand.x-2,hy-1,5,4);r(ss,hand.x-1,hy,3,2);r(sk,hand.x-1,hy,2,1);
 }
 if(side)sideArm(true);else{frontArm(8,f<3,back);frontArm(18,f>=3,false);}
 // Feminine body: narrower shoulders and waist, rounded hips, no change in overall height.
 if(side){r(I,16,bodyY-2,4,4);r(ss,17,bodyY-2,2,3);torso(12,bodyY,["..iiiiii..",".icccccci.","icmccccnci","icmccccnci",".icccccni.",".icccccni.","..icccni..",".icccccni.","iuuuuuuuui","ivuvuuuuvi",".iiiiiiii."]);sideArm(false);}
 else {r(I,14,bodyY-2,4,4);r(ss,15,bodyY-2,2,3);torso(10,bodyY,["..iiiiiiii..",".icccccccci.","icmccccccmci","icmccccccmci",".icccccccni.",".icccccccni.","..icccccni..",".icccccccni.","iuuuuuuuuuui","ivuuuuuuuuvi",".iiiiiiiiii."]);if(!back){r('#d1a25c',15,bodyY+8+breath,2,2);r('#805e3b',15,bodyY+9+breath,1,1);}}
 if(opts.scarf){if(side){m(12,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(11,bodyY-1,['.iiiiiiii.','immmmmmmmi','icccccccni','.innnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // Female head masks: original pixel art, slightly narrower jaw and softer fringe.
 const fh=[".....iiiiii.....","...iiaaaabbii...","..iaaahhhahbbi..",".iaaahhahahhhbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhsshhbi","ihhhsssssssshhbi","ibssssssssssssbi","itsssessssesssti","itsssessssesssti",".itssssssssssti.","..itssssssssti..","...itttttttti...","....iiiiiiii...."],shd=["....iiiiiii.....","..iiaaaaabbii...",".iaaahhhahhbbi..","iaaahhhahhhhbi..","iaahhahhhhhhbbi.","ihhhahhhhhhhhbi.","ihhhahhhssssshi.","ibhhaahsssssssi.","ibhhaassssssssi.","ibhhtsssssesssi.","ibhhtsssssesssi.",".ibhtsssssssssi.","..ibttssssssti..","...itttttttti...","....iiiiiiii...."];
 if(opts.blink&&!walk){fh[9]=fh[9].replaceAll('e','s');shd[9]=shd[9].replaceAll('e','s');}
 if(!side&&!back){hm(8,headY,fh);}
 else if(back){hm(8,headY,[".....iiiiii.....","...iiaaaabbii...","..iaaahhhahbbi..",".iaaahhahahhhbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhhhhhbi","ihhhhhhhhhhhhhbi","ibhhhhhhhhhhhhbi","ihhhhhhhhhhhhhhi","ihhhhhhhhhhhhhhi",".ihhhhhhhhhhhhi.","..ibbbbbbbbbbi..","...ibbbbbbbbi...","....iiiiiiii...."]);}
 else {hm(8,headY,shd);}
 if(opts.hair==='long'){
 if(!side&&!back){hm(7,headY+8,[".ihh..........hhi.","ihah..........bhhi","ihah..........bhhi","ihah..........bhhi","ihahh........bhhhi",".ihah........bhhi.",".ihah........bhhi.","..ihh........hhi..","..ihb........bhi..","...ii........ii..."]);}
 else if(back){hm(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 else{hm(7,headY+8,["ihahhi....","ihahhi....","ihahhi....","ihahhhi...","ihahhbi...",".ihahbi...",".ihhhbi...","..ihhbi...","..ihbi....","...ii....."]);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 c.restore();
}
function drawFemaleIdleWalkRefined(c,dir,action,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=poseGeometry(dir,action,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 if(opts.toolPose?.full)c=workLayerContext(c,opts.toolPose);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 if(rearToolOcclusion(opts)){c.part='tool';renderHeldTool(c,opts);c.part='head';}
 // Female hair: separate rear mass, foreground locks and scalp, all in the same palette.
 if(opts.hair==='long'){
 if(side){m(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihahhhi...','ihhhbhi...','ihhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ibbi....','...ii.....']);}
 else {m(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){if(opts.toolPose?.full)return;
  const y=top, boot=32-lift;
  for(let j=y;j<=boot;j++){const topHalf=j-y<Math.max(2,Math.ceil((boot-y)/2)), left=x-(topHalf&&x<16?1:0),w=topHalf?6:5;r(I,left,j,w,1);r(far?pd:pa,left+1,j,w-2,1);if(j<boot)r(far?pa:ph,left+1,j,1,1);}
  r(I,x,boot,5,1);r(I,x-1,boot+1,6,3);r(wood[0],x,boot,3,1);r(wood[0],x,boot+1,4,2);r(wood[1],x,boot+1,3,1);r(wood[2],x,boot+2,4,1);
 }
 function sideLeg(knee,foot,lift,far){if(opts.toolPose?.full)return;
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   const w=t<.45?6:5;r(I,x-2,y,w,1);r(trouser,x-1,y,w-2,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,5,1);r(I,foot-2,bot-1,7,2);r(wood[0],foot-1,bot-2,3,1);r(wood[0],foot-1,bot-1,5,1);r(wood[1],foot,bot-1,3,1);
 }
 if(opts.toolPose?.full){c.part='legs';drawWorkLegs(c,opts.toolPose,opts);}
 if(side){
  const poses=[[{k:18,p:20,l:0},{k:12,p:10,l:0}],[{k:14,p:15,l:0},{k:17,p:17,l:2}],[{k:12,p:10,l:0},{k:18,p:20,l:0}],[{k:17,p:17,l:2},{k:14,p:15,l:0}]];
  const [far,near]=walk?poses[f]:[{k:16,p:16,l:0},{k:14,p:14,l:0}];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=walk?[[0,1],[0,2],[1,0],[2,0]][f]:[0,0];frontLeg(11,26+bob,lifts[0],lifts[0]>0);frontLeg(16,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,dy,far){if(opts.toolPose?.full)return;if(opts.toolPose&&(back?x<16:x>=16))return;const y=bodyY+2,shift=x<12?0:1;r(I,x+1,y-1,4,2);r(I,x,y+1,5,3);r(far?ds:cl,x+1,y,3,4);r(far?cl:hl,x+1,y+1,1,2);r(I,x+shift,y+4,4,3+dy);r(ss,x+shift+1,y+4,2,3+dy);r(sk,x+shift+1,y+4,1,2);r(I,x+shift+1,y+7+dy,3,1);}
 function sideArm(far){if(opts.toolPose?.full)return;if(opts.toolPose&&!far)return;
   const hand=walk?(far?[20,17,12,14]:[12,14,20,17])[f]:far?18:16;
   const hy=walk&&f===1?25:26+bob-breath;const sy=bodyY+2;const sx=far?18:15;
   for(let y=sy;y<=hy+2;y++){
     const t=(y-sy)/Math.max(1,hy+1-sy),x=Math.round(sx+(hand-sx)*Math.min(t,1));
     const sleeve=y<sy+4;r(I,x-2,y,5,1);r(sleeve?(far?ds:cl):ss,x-1,y,3,1);r(sleeve?(far?cl:hl):sk,x-1,y,1,1);
   }
   r(I,hand-1,hy+2,3,1);
 }
 if(side)sideArm(true);else{frontArm(8,stride===1?1:0,back);frontArm(18,stride===-1?1:0,false);}
 // v0.5.1: shaped shoulders, chest, high waist, flared hip seam. Same pelvis and ground anchors.
 if(opts.toolPose?.full)c.part='torso';
 if(side){r(I,15,bodyY-2,4,4);r(ss,16,bodyY-2,2,3);torso(10,bodyY,["...iiiiii...","..icmmmcci..","..iccccccci.","..icccccccni","..icccccni..","...icccni...","...iuuuui...","..ivuuuuni..",".icccccccni.",".icmccccccni","..iiiiiiiii."]);sideArm(false);}
 else {r(I,14,bodyY-2,4,4);r(ss,15,bodyY-2,2,3);torso(9,bodyY,["...iiiiiiii...","..icmmmmccci..",".imccccccccmi.",".icccccccccni.","..icccccccni..","...icccccni...","...iuuuuuui...","..ivuuuuuuni..",".icccccccccni.","icmccccccccnci",".iiiiiiiiiiii."]);if(!back){r('#d1a25c',15,bodyY+6,2,1);r('#805e3b',15,bodyY+7+breath,1,1);}}
 if(opts.scarf){if(side){m(11,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(11,bodyY-1,['.iiiiiiii.','immmmmmmmi','icccccccni','.innnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // Female head masks: original pixel art, slightly narrower jaw and softer fringe.
 if(opts.toolPose?.full)c.part='head';
 const fh=["....iiiiiiii....","...iaaaaahbbi...","..iaaahhhhahbi..",".iaaahhhahhhbbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhsshhbi","ihhhsssssssshhbi","ibssssssssssssbi","itsssessssesssti","itsssessssesssti",".itssssssssssti.","..itssssssssti..","...itsssstti...".padEnd(16,"."),"....iiiiiiii...."],shd=["....iiiiiii.....","..iiaaaaabbii...",".iaaahhhahhbbi..","iaaahhhahhhhbi..","iaahhahhhhhhbbi.","ihhhahhhhhhhhbi.","ihhhahhhssssshi.","ibhhaahsssssssi.","ibhhaassssssssi.","ibhhtsssssesssi.","ibhhtsssssessssi",".ibhtssssssssti.","..ibttssssssti..","...itttttttti...","....iiiiiiii...."];
 if(opts.blink&&!walk){fh[9]=fh[9].replaceAll('e','s');shd[9]=shd[9].replaceAll('e','s');}
 if(!side&&!back){m(8,headY,fh);}
 else if(back){m(8,headY,[".....iiiiii.....","...iiaaaabbii...","..iaaahhhahbbi..",".iaaahhahahhhbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhhhhhbi","ihhhhhhhhhhhhhbi","ibhhhhhhhhhhhhbi","ihhhhhhhhhhhhhhi","ihhhhhhhhhhhhhhi",".ihhhhhhhhhhhhi.","..ibbbbbbbbbbi..","...ibbbbbbbbi...","....iiiiiiii...."]);}
 else {m(8,headY,shd);}
 if(opts.hair==='long'){
 if(!side&&!back){m(7,headY+8,[".ihh..........hhi.","ihah..........bhhi","ihah..........bhhi","ihahh........bhhhi",".ihah........bhhi.",".ihahh......bhhhi.","..ihah......bhhi..","..ihhb......bhhi..","...ihb......bhi...","....ii......ii...."]);}
 else if(back){m(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 else{m(7,headY+8,["ihahhi....","ihahhi....","ihahhi....","ihahhhi...","ihahhbi...",".ihahbi...",".ihhhbi...","..ihhbi...","..ihbi....","...ii....."]);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 appearanceHead(c,opts,side,back,headY,false,false);
 if(opts.toolPose?.full)c.part='tool';
 if(!rearToolOcclusion(opts))renderHeldTool(c,opts);
 c.restore();
}
function drawFemaleRunRefined(c,dir,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=runGeometry(dir,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors); const hm=(x,y,rows)=>m(x+(side?2:0),y,rows);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 // Female hair: separate rear mass, foreground locks and scalp, all in the same palette.
 if(opts.hair==='long'){
 if(side){hm(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihahhhi...','ihhhbhi...','ihhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ibbi....','...ii.....']);}
 else {hm(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){
  const y=top, boot=32-lift;
  for(let j=y;j<=boot;j++){const topHalf=j-y<Math.max(2,Math.ceil((boot-y)/2)), left=x-(topHalf&&x<16?1:0),w=topHalf?6:5;r(I,left,j,w,1);r(far?pd:pa,left+1,j,w-2,1);if(j<boot)r(far?pa:ph,left+1,j,1,1);}
  r(I,x,boot,5,1);r(I,x-1,boot+1,6,3);r(wood[0],x,boot,3,1);r(wood[0],x,boot+1,4,2);r(wood[1],x,boot+1,3,1);r(wood[2],x,boot+2,4,1);
 }
 function sideLeg(knee,foot,lift,far){
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   const w=t<.45?6:5;r(I,x-2,y,w,1);r(trouser,x-1,y,w-2,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,5,1);r(I,foot-2,bot-1,7,2);r(wood[0],foot-1,bot-2,3,1);r(wood[0],foot-1,bot-1,5,1);r(wood[1],foot,bot-1,3,1);
 }
 if(side){
  const [far,near]=RUN_SIDE[f];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=RUN_FRONT[f];frontLeg(11,26+bob,lifts[0],lifts[0]>0);frontLeg(16,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,raised,far){
 const sy=bodyY+2,shx=x+2,elbow=shx+(x<12?-1:1),hand=shx+(raised?(x<12?2:-2):0),hy=sy+(raised?3:7);
 for(let y=sy-1;y<=sy+4;y++){const t=(y-sy+1)/5,xx=Math.round(shx+(elbow-shx)*t);r(I,xx-2,y,5,1);r(far?ds:cl,xx-1,y,3,1);r(far?cl:hl,xx-1,y,1,1);}
 for(let y=Math.min(sy+4,hy);y<=Math.max(sy+4,hy)+1;y++){const t=hy===sy+4?1:Math.max(0,Math.min(1,(y-sy-4)/(hy-sy-4))),xx=Math.round(elbow+(hand-elbow)*t);r(I,xx-2,y,5,1);r(ss,xx-1,y,3,1);r(sk,xx-1,y,1,1);}
 if(raised){r(I,Math.min(elbow,hand)-1,hy,Math.abs(hand-elbow)+3,3);r(sk,hand-1,hy+1,2,1);}
 }
 function sideArm(far){
  const hand=(far?RUN_FAR_HAND:RUN_NEAR_HAND)[f],sy=bodyY+2,sx=far?19:16,ex=sx+(hand.x>sx?-1:-2),ey=sy+3,hy=sy+hand.dy;
  for(let y=sy;y<=ey;y++){const x=Math.round(sx+(ex-sx)*(y-sy)/3);r(I,x-2,y,5,1);r(far?ds:cl,x-1,y,3,1);r(far?cl:hl,x-1,y,1,1);}
  const steps=Math.max(Math.abs(hand.x-ex),Math.abs(hy-ey),1);
  for(let i=0;i<=steps;i++){const x=Math.round(ex+(hand.x-ex)*i/steps),y=Math.round(ey+(hy-ey)*i/steps);r(I,x-2,y-1,5,3);r(ss,x-1,y,3,1);r(sk,x-1,y,1,1);}
  r(I,hand.x-2,hy-1,5,4);r(ss,hand.x-1,hy,3,2);r(sk,hand.x-1,hy,2,1);
 }
 if(side)sideArm(true);else{frontArm(8,f<3,back);frontArm(18,f>=3,false);}
 // v0.5.1: shaped shoulders, chest, high waist, flared hip seam. Same pelvis and ground anchors.
 if(side){r(I,16,bodyY-2,4,4);r(ss,17,bodyY-2,2,3);torso(11,bodyY,["...iiiiii...","..icmmmcci..","..iccccccci.","..icccccccni","..icccccni..","...icccni...","...iuuuui...","..ivuuuuni..",".icccccccni.",".icmccccccni","..iiiiiiiii."]);sideArm(false);}
 else {r(I,14,bodyY-2,4,4);r(ss,15,bodyY-2,2,3);torso(9,bodyY,["...iiiiiiii...","..icmmmmccci..",".imccccccccmi.",".icccccccccni.","..icccccccni..","...icccccni...","...iuuuuuui...","..ivuuuuuuni..",".icccccccccni.","icmccccccccnci",".iiiiiiiiiiii."]);if(!back){r('#d1a25c',15,bodyY+6,2,1);r('#805e3b',15,bodyY+7+breath,1,1);}}
 if(opts.scarf){if(side){m(12,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(11,bodyY-1,['.iiiiiiii.','immmmmmmmi','icccccccni','.innnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // Female head masks: original pixel art, slightly narrower jaw and softer fringe.
 const fh=["....iiiiiiii....","...iaaaaahbbi...","..iaaahhhhahbi..",".iaaahhhahhhbbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhsshhbi","ihhhsssssssshhbi","ibssssssssssssbi","itsssessssesssti","itsssessssesssti",".itssssssssssti.","..itssssssssti..","...itsssstti...".padEnd(16,"."),"....iiiiiiii...."],shd=["....iiiiiii.....","..iiaaaaabbii...",".iaaahhhahhbbi..","iaaahhhahhhhbi..","iaahhahhhhhhbbi.","ihhhahhhhhhhhbi.","ihhhahhhssssshi.","ibhhaahsssssssi.","ibhhaassssssssi.","ibhhtsssssesssi.","ibhhtsssssessssi",".ibhtssssssssti.","..ibttssssssti..","...itttttttti...","....iiiiiiii...."];
 if(opts.blink&&!walk){fh[9]=fh[9].replaceAll('e','s');shd[9]=shd[9].replaceAll('e','s');}
 if(!side&&!back){hm(8,headY,fh);}
 else if(back){hm(8,headY,[".....iiiiii.....","...iiaaaabbii...","..iaaahhhahbbi..",".iaaahhahahhhbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhhhhhbi","ihhhhhhhhhhhhhbi","ibhhhhhhhhhhhhbi","ihhhhhhhhhhhhhhi","ihhhhhhhhhhhhhhi",".ihhhhhhhhhhhhi.","..ibbbbbbbbbbi..","...ibbbbbbbbi...","....iiiiiiii...."]);}
 else {hm(8,headY,shd);}
 if(opts.hair==='long'){
 if(!side&&!back){hm(7,headY+8,[".ihh..........hhi.","ihah..........bhhi","ihah..........bhhi","ihahh........bhhhi",".ihah........bhhi.",".ihahh......bhhhi.","..ihah......bhhi..","..ihhb......bhhi..","...ihb......bhi...","....ii......ii...."]);}
 else if(back){hm(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 else{hm(7,headY+8,["ihahhi....","ihahhi....","ihahhi....","ihahhhi...","ihahhbi...",".ihahbi...",".ihhhbi...","..ihhbi...","..ihbi....","...ii....."]);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 appearanceHead(c,opts,side,back,headY,false,false);
 c.restore();
}
// v0.6: elven anatomy uses two extra vertical pixels of leg length; ground anchor is unchanged.
// Ears use skin palette and authored pixel masks, attached to the skull; side view mirrors with body.
// v0.6.1 — compact pointed ears, aligned with the cheek/temple.
function drawElfEars(c,side,back,headY,run,opts){
 const [sk,ss,sd,sh]=skinPal[opts.skin],colors={i:I,s:sk,t:ss,d:sd,l:sh};
 if(side){
  const offset=run?2:0;
  mask(c,6+offset,headY+7,['i......','iti....','ilstii.','.ilssti','..itti.','...ii..'],colors);
 }else{
  const shape=back?['i....','iti..','isti.','.isti','..ii.']:['i....','iti..','ilsti','.isti','..ii.'];
  const mirror=shape.map(row=>[...row].reverse().join(''));
  mask(c,6,headY+7,shape,colors);mask(c,21,headY+7,mirror,colors);
 }
}
function drawElfMaleIdleWalk(c,dir,action,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=elfGeometry(dir,action,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 if(opts.toolPose?.full)c=workLayerContext(c,opts.toolPose);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 if(rearToolOcclusion(opts)){c.part='tool';renderHeldTool(c,opts);c.part='head';}
 // Hair behind shoulders: tapered, continuous silhouette, with an exposed neck at the front.
 if(opts.hair==='long'){
   if(side){m(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihhhbhi...','ihhhbhi...','ibhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
   else {m(6,headY+8,['..iiiiiiiiiiiiiiii..','.ihhhhhhhhhhhhhhhhi.','ihhhhhhhhhhhhhhhhhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihhhhhhhhhhhhhhhbhhi','.ihhhhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhhhhbi.','..ihhhhhhhhhhhhhbi..','..ibhhhhhhhhhhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){if(opts.toolPose?.full)return;
  const y=top, boot=32-lift;
  r(I,x,y,6,boot-y+1);r(far?pd:pa,x+1,y,4,boot-y);r(far?pa:ph,x+1,y+1,1,Math.max(1,boot-y-2));
  r(I,x-1,boot,7,4);r(wood[0],x,boot,5,3);r(wood[1],x,boot,4,1);r(wood[2],x,boot+2,5,1);
 }
 function sideLeg(knee,foot,lift,far){if(opts.toolPose?.full)return;
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   r(I,x-2,y,6,1);r(trouser,x-1,y,4,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,7,3);r(wood[0],foot-1,bot-2,5,2);r(wood[1],foot-1,bot-2,4,1);r(wood[2],foot-1,bot-1,5,1);
 }
 if(opts.toolPose?.full){c.part='legs';drawWorkLegs(c,opts.toolPose,opts);}
 if(side){
  const poses=[[{k:18,p:20,l:0},{k:12,p:10,l:0}],[{k:14,p:15,l:0},{k:17,p:17,l:2}],[{k:12,p:10,l:0},{k:18,p:20,l:0}],[{k:17,p:17,l:2},{k:14,p:15,l:0}]];
  const [far,near]=walk?poses[f]:[{k:16,p:16,l:0},{k:14,p:14,l:0}];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=walk?[[0,1],[0,2],[1,0],[2,0]][f]:[0,0];frontLeg(10,26+bob,lifts[0],lifts[0]>0);frontLeg(17,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,dy,far){if(opts.toolPose?.full)return;if(opts.toolPose&&(back?x<16:x>=16))return;const y=bodyY+2; r(I,x+1,y-1,5,2);r(I,x,y+1,6,6+dy);r(far?ds:cl,x+1,y,4,4);r(far?cl:hl,x+1,y+1,1,2);r(I,x+1,y+4,4,4+dy);r(ss,x+2,y+4,2,3+dy);r(sk,x+2,y+4,2,2);}
 function sideArm(far){if(opts.toolPose?.full)return;if(opts.toolPose&&!far)return;
   const hand=walk?(far?[20,17,12,14]:[12,14,20,17])[f]:far?18:16;
   const hy=walk&&f===1?25:26+bob-breath;const sy=bodyY+2;const sx=far?18:15;
   for(let y=sy;y<=hy+2;y++){
     const t=(y-sy)/Math.max(1,hy+1-sy),x=Math.round(sx+(hand-sx)*Math.min(t,1));
     const sleeve=y<sy+4;r(I,x-2,y,5,1);r(sleeve?(far?ds:cl):ss,x-1,y,3,1);r(sleeve?(far?cl:hl):sk,x-1,y,1,1);
   }
   r(I,hand-1,hy+2,3,1);
 }
 if(side)sideArm(true);else{frontArm(7,stride===1?1:0,back);frontArm(19,stride===-1?1:0,false);}
 // Neck & torso: center aligned. Shoulders overlap arms by 2–3 pixels.
 if(opts.toolPose?.full)c.part='torso';
 if(side){r(I,14,bodyY-2,6,4);r(ss,15,bodyY-2,4,3);torso(10,bodyY,['..iiiiiiii..','.icccccccci.','icmccccccni.','icmccccccni.','icmccccccni.','icmccccccni.','.icccccccni.','.icccccccni.','.iuuuuuuui..','.ivuvuuuvi..','..iiiiiii...']);sideArm(false);}
 else {r(I,13,bodyY-2,6,4);r(ss,14,bodyY-2,4,3);torso(9,bodyY,['..iiiiiiiiii..','.icccccccccci.','icmccccccccmci','icmccccccccmci','icccccccccccci','icccccccccccni','.icccccccccni.','.icccccccccni.','.iuuuuuuuuui..','.ivuuuuuuuvi..','..iiiiiiiiii..']);r(cl,10,bodyY+2,2,3);r(cl,20,bodyY+2,2,3);if(!back){r('#d1a25c',15,bodyY+8+breath,2,2);r('#805e3b',15,bodyY+9+breath,1,1);}}
 if(opts.scarf){if(side){m(11,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(10,bodyY-1,['.iiiiiiiiii.','immmmmmmmmmi','icccccccccni','.innnnnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // All head masks use 18 columns and 15 rows, centered on x=16.
 if(opts.toolPose?.full)c.part='head';
 if(!side&&!back){m(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhsshhbi','ihhhssssshsssshhbi','ibsssssssssssssbbi',(opts.blink&&!walk?'itssssssssssssssti':'itsssessssssesssti'),'itsssessssssesssti','.itssssssssssssti.','.itssssssssssssti.','..itttttttttttti..','....iiiiiiiiii....']);}
 else if(back){m(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhahhhbi','ihhhahhhhhahhhhhbi','ihhahhhhhahhhhhbi.','ibhahhhhhahhhhhbi.','ibbhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhbbi.','.ibbbhhhhhhhbbbbi.','..ibbbbbbbbbbbbi..','....iiiiiiiiii....']);}
 else {m(7,headY,[
 '.....iiiiiii......','...iiaaaaabbii....','..iaaahhhahhbbi...','.iaagahhhahhhbbi..','.iaahhahhhahhhbi..','ihahhahhhhhhhhbi..','ihhhahhhhhssssbi..','ihhhhahhssssssbi..','ibhhahssssssssbi..',(opts.blink&&!walk?'ibhhtsssssssssi...':'ibhhtssssssessi...'),'ibhhtssssssesssi..','.ibhtssssssssssi..','..ibttsssssssti...','...ittttttttti....','....iiiiiiiii.....']);}
 // Long hair foreground locks follow cheek contours, not straight vertical bars.
 if(opts.hair==='long'){
   if(!side&&!back){m(6,headY+8,['.ihh.............hhi.','ihah.............bhhi','ihah.............bhhi','ihah.............bhhi','ihahh...........bhhhi','.ihah...........bhhi.','.ihah...........bhhi.','..ihh...........hhi..','..ihb...........bhi..','...ii...........ii...']);}
   else if(back){m(6,headY+10,['.ihhhhhhhhhhhhhhhhi.','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhbhhhbhhhbhhi','.ihahhhhbhhhbhhhbhi.','.ihhhhhhbhhhbhhhbi..','..ibhhhhbhhhbhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
   else{m(7,headY+8,['ihahhi....','ihahhi....','ihahhi....','ihahhhi...','ihahhbi...','.ihahbi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 appearanceHead(c,opts,side,back,headY,false,false);
 drawElfEars(c,side,back,headY,false,opts);
 if(opts.toolPose?.full)c.part='tool';
 if(!rearToolOcclusion(opts))renderHeldTool(c,opts);
 c.restore();
}
function drawElfMaleRun(c,dir,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=elfGeometry(dir,'run',frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors); const hm=(x,y,rows)=>m(x+(side?2:0),y,rows);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 // Hair behind shoulders: tapered, continuous silhouette, with an exposed neck at the front.
 if(opts.hair==='long'){
   if(side){hm(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihhhbhi...','ihhhbhi...','ibhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
   else {hm(6,headY+8,['..iiiiiiiiiiiiiiii..','.ihhhhhhhhhhhhhhhhi.','ihhhhhhhhhhhhhhhhhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhbhhi','ihhhhhhhhhhhhhhhbhhi','.ihhhhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhhhhbi.','..ihhhhhhhhhhhhhbi..','..ibhhhhhhhhhhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){
  const y=top, boot=32-lift;
  r(I,x,y,6,boot-y+1);r(far?pd:pa,x+1,y,4,boot-y);r(far?pa:ph,x+1,y+1,1,Math.max(1,boot-y-2));
  r(I,x-1,boot,7,4);r(wood[0],x,boot,5,3);r(wood[1],x,boot,4,1);r(wood[2],x,boot+2,5,1);
 }
 function sideLeg(knee,foot,lift,far){
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   r(I,x-2,y,6,1);r(trouser,x-1,y,4,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,7,3);r(wood[0],foot-1,bot-2,5,2);r(wood[1],foot-1,bot-2,4,1);r(wood[2],foot-1,bot-1,5,1);
 }
 if(side){
  const [far,near]=RUN_SIDE[f];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=RUN_FRONT[f];frontLeg(10,26+bob,lifts[0],lifts[0]>0);frontLeg(17,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,raised,far){
 const sy=bodyY+2,shx=x+2,elbow=shx+(x<12?-1:1),hand=shx+(raised?(x<12?2:-2):0),hy=sy+(raised?3:7);
 for(let y=sy-1;y<=sy+4;y++){const t=(y-sy+1)/5,xx=Math.round(shx+(elbow-shx)*t);r(I,xx-2,y,5,1);r(far?ds:cl,xx-1,y,3,1);r(far?cl:hl,xx-1,y,1,1);}
 for(let y=Math.min(sy+4,hy);y<=Math.max(sy+4,hy)+1;y++){const t=hy===sy+4?1:Math.max(0,Math.min(1,(y-sy-4)/(hy-sy-4))),xx=Math.round(elbow+(hand-elbow)*t);r(I,xx-2,y,5,1);r(ss,xx-1,y,3,1);r(sk,xx-1,y,1,1);}
 if(raised){r(I,Math.min(elbow,hand)-1,hy,Math.abs(hand-elbow)+3,3);r(sk,hand-1,hy+1,2,1);}
 }
 function sideArm(far){
  const hand=(far?RUN_FAR_HAND:RUN_NEAR_HAND)[f],sy=bodyY+2,sx=far?19:16,ex=sx+(hand.x>sx?-1:-2),ey=sy+3,hy=sy+hand.dy;
  for(let y=sy;y<=ey;y++){const x=Math.round(sx+(ex-sx)*(y-sy)/3);r(I,x-2,y,5,1);r(far?ds:cl,x-1,y,3,1);r(far?cl:hl,x-1,y,1,1);}
  const steps=Math.max(Math.abs(hand.x-ex),Math.abs(hy-ey),1);
  for(let i=0;i<=steps;i++){const x=Math.round(ex+(hand.x-ex)*i/steps),y=Math.round(ey+(hy-ey)*i/steps);r(I,x-2,y-1,5,3);r(ss,x-1,y,3,1);r(sk,x-1,y,1,1);}
  r(I,hand.x-2,hy-1,5,4);r(ss,hand.x-1,hy,3,2);r(sk,hand.x-1,hy,2,1);
 }
 if(side)sideArm(true);else{frontArm(7,f<3,back);frontArm(19,f>=3,false);}
 // Neck & torso: center aligned. Shoulders overlap arms by 2–3 pixels.
 if(side){r(I,15,bodyY-2,6,4);r(ss,16,bodyY-2,4,3);torso(11,bodyY,['..iiiiiiii..','.icccccccci.','icmccccccni.','icmccccccni.','icmccccccni.','icmccccccni.','.icccccccni.','.icccccccni.','.iuuuuuuui..','.ivuvuuuvi..','..iiiiiii...']);sideArm(false);}
 else {r(I,13,bodyY-2,6,4);r(ss,14,bodyY-2,4,3);torso(9,bodyY,['..iiiiiiiiii..','.icccccccccci.','icmccccccccmci','icmccccccccmci','icccccccccccci','icccccccccccni','.icccccccccni.','.icccccccccni.','.iuuuuuuuuui..','.ivuuuuuuuvi..','..iiiiiiiiii..']);r(cl,10,bodyY+2,2,3);r(cl,20,bodyY+2,2,3);if(!back){r('#d1a25c',15,bodyY+8+breath,2,2);r('#805e3b',15,bodyY+9+breath,1,1);}}
 if(opts.scarf){if(side){m(12,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(10,bodyY-1,['.iiiiiiiiii.','immmmmmmmmmi','icccccccccni','.innnnnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // All head masks use 18 columns and 15 rows, centered on x=16.
 if(!side&&!back){hm(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhsshhbi','ihhhssssshsssshhbi','ibsssssssssssssbbi',(opts.blink&&!walk?'itssssssssssssssti':'itsssessssssesssti'),'itsssessssssesssti','.itssssssssssssti.','.itssssssssssssti.','..itttttttttttti..','....iiiiiiiiii....']);}
 else if(back){hm(7,headY,[
 '.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhahhhhbbi','iaahhhahhhhhhhhhbi','ihhhhahhhhhhahhhbi','ihhhahhhhhahhhhhbi','ihhahhhhhahhhhhbi.','ibhahhhhhahhhhhbi.','ibbhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhbbi.','.ibbbhhhhhhhbbbbi.','..ibbbbbbbbbbbbi..','....iiiiiiiiii....']);}
 else {hm(7,headY,[
 '.....iiiiiii......','...iiaaaaabbii....','..iaaahhhahhbbi...','.iaagahhhahhhbbi..','.iaahhahhhahhhbi..','ihahhahhhhhhhhbi..','ihhhahhhhhssssbi..','ihhhhahhssssssbi..','ibhhahssssssssbi..',(opts.blink&&!walk?'ibhhtsssssssssi...':'ibhhtssssssessi...'),'ibhhtssssssesssi..','.ibhtssssssssssi..','..ibttsssssssti...','...ittttttttti....','....iiiiiiiii.....']);}
 // Long hair foreground locks follow cheek contours, not straight vertical bars.
 if(opts.hair==='long'){
   if(!side&&!back){hm(6,headY+8,['.ihh.............hhi.','ihah.............bhhi','ihah.............bhhi','ihah.............bhhi','ihahh...........bhhhi','.ihah...........bhhi.','.ihah...........bhhi.','..ihh...........hhi..','..ihb...........bhi..','...ii...........ii...']);}
   else if(back){hm(6,headY+10,['.ihhhhhhhhhhhhhhhhi.','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhahhhbhhhbhhi','ihahhhhhbhhhbhhhbhhi','.ihahhhhbhhhbhhhbhi.','.ihhhhhhbhhhbhhhbi..','..ibhhhhbhhhbhhbi...','...ibbbhhhhbbbi.....','....iiiiiiiiii......']);}
   else{hm(7,headY+8,['ihahhi....','ihahhi....','ihahhi....','ihahhhi...','ihahhbi...','.ihahbi...','.ihhhbi...','..ihhbi...','..ihbi....','...ii.....']);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 appearanceHead(c,opts,side,back,headY,true,false);
 drawElfEars(c,side,back,headY,true,opts);
 c.restore();
}
function drawElfFemaleIdleWalk(c,dir,action,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=elfGeometry(dir,action,frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 if(opts.toolPose?.full)c=workLayerContext(c,opts.toolPose);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 if(rearToolOcclusion(opts)){c.part='tool';renderHeldTool(c,opts);c.part='head';}
 // Female hair: separate rear mass, foreground locks and scalp, all in the same palette.
 if(opts.hair==='long'){
 if(side){m(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihahhhi...','ihhhbhi...','ihhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ibbi....','...ii.....']);}
 else {m(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){if(opts.toolPose?.full)return;
  const y=top, boot=32-lift;
  for(let j=y;j<=boot;j++){const topHalf=j-y<Math.max(2,Math.ceil((boot-y)/2)), left=x-(topHalf&&x<16?1:0),w=topHalf?6:5;r(I,left,j,w,1);r(far?pd:pa,left+1,j,w-2,1);if(j<boot)r(far?pa:ph,left+1,j,1,1);}
  r(I,x,boot,5,1);r(I,x-1,boot+1,6,3);r(wood[0],x,boot,3,1);r(wood[0],x,boot+1,4,2);r(wood[1],x,boot+1,3,1);r(wood[2],x,boot+2,4,1);
 }
 function sideLeg(knee,foot,lift,far){if(opts.toolPose?.full)return;
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   const w=t<.45?6:5;r(I,x-2,y,w,1);r(trouser,x-1,y,w-2,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,5,1);r(I,foot-2,bot-1,7,2);r(wood[0],foot-1,bot-2,3,1);r(wood[0],foot-1,bot-1,5,1);r(wood[1],foot,bot-1,3,1);
 }
 if(opts.toolPose?.full){c.part='legs';drawWorkLegs(c,opts.toolPose,opts);}
 if(side){
  const poses=[[{k:18,p:20,l:0},{k:12,p:10,l:0}],[{k:14,p:15,l:0},{k:17,p:17,l:2}],[{k:12,p:10,l:0},{k:18,p:20,l:0}],[{k:17,p:17,l:2},{k:14,p:15,l:0}]];
  const [far,near]=walk?poses[f]:[{k:16,p:16,l:0},{k:14,p:14,l:0}];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=walk?[[0,1],[0,2],[1,0],[2,0]][f]:[0,0];frontLeg(11,26+bob,lifts[0],lifts[0]>0);frontLeg(16,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,dy,far){if(opts.toolPose?.full)return;if(opts.toolPose&&(back?x<16:x>=16))return;const y=bodyY+2,shift=x<12?0:1;r(I,x+1,y-1,4,2);r(I,x,y+1,5,3);r(far?ds:cl,x+1,y,3,4);r(far?cl:hl,x+1,y+1,1,2);r(I,x+shift,y+4,4,3+dy);r(ss,x+shift+1,y+4,2,3+dy);r(sk,x+shift+1,y+4,1,2);r(I,x+shift+1,y+7+dy,3,1);}
 function sideArm(far){if(opts.toolPose?.full)return;if(opts.toolPose&&!far)return;
   const hand=walk?(far?[20,17,12,14]:[12,14,20,17])[f]:far?18:16;
   const hy=walk&&f===1?25:26+bob-breath;const sy=bodyY+2;const sx=far?18:15;
   for(let y=sy;y<=hy+2;y++){
     const t=(y-sy)/Math.max(1,hy+1-sy),x=Math.round(sx+(hand-sx)*Math.min(t,1));
     const sleeve=y<sy+4;r(I,x-2,y,5,1);r(sleeve?(far?ds:cl):ss,x-1,y,3,1);r(sleeve?(far?cl:hl):sk,x-1,y,1,1);
   }
   r(I,hand-1,hy+2,3,1);
 }
 if(side)sideArm(true);else{frontArm(8,stride===1?1:0,back);frontArm(18,stride===-1?1:0,false);}
 // v0.5.1: shaped shoulders, chest, high waist, flared hip seam. Same pelvis and ground anchors.
 if(opts.toolPose?.full)c.part='torso';
 if(side){r(I,15,bodyY-2,4,4);r(ss,16,bodyY-2,2,3);torso(10,bodyY,["...iiiiii...","..icmmmcci..","..iccccccci.","..icccccccni","..icccccni..","...icccni...","...iuuuui...","..ivuuuuni..",".icccccccni.",".icmccccccni","..iiiiiiiii."]);sideArm(false);}
 else {r(I,14,bodyY-2,4,4);r(ss,15,bodyY-2,2,3);torso(9,bodyY,["...iiiiiiii...","..icmmmmccci..",".imccccccccmi.",".icccccccccni.","..icccccccni..","...icccccni...","...iuuuuuui...","..ivuuuuuuni..",".icccccccccni.","icmccccccccnci",".iiiiiiiiiiii."]);if(!back){r('#d1a25c',15,bodyY+6,2,1);r('#805e3b',15,bodyY+7+breath,1,1);}}
 if(opts.scarf){if(side){m(11,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(11,bodyY-1,['.iiiiiiii.','immmmmmmmi','icccccccni','.innnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // Female head masks: original pixel art, slightly narrower jaw and softer fringe.
 if(opts.toolPose?.full)c.part='head';
 const fh=["....iiiiiiii....","...iaaaaahbbi...","..iaaahhhhahbi..",".iaaahhhahhhbbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhsshhbi","ihhhsssssssshhbi","ibssssssssssssbi","itsssessssesssti","itsssessssesssti",".itssssssssssti.","..itssssssssti..","...itsssstti...".padEnd(16,"."),"....iiiiiiii...."],shd=["....iiiiiii.....","..iiaaaaabbii...",".iaaahhhahhbbi..","iaaahhhahhhhbi..","iaahhahhhhhhbbi.","ihhhahhhhhhhhbi.","ihhhahhhssssshi.","ibhhaahsssssssi.","ibhhaassssssssi.","ibhhtsssssesssi.","ibhhtsssssessssi",".ibhtssssssssti.","..ibttssssssti..","...itttttttti...","....iiiiiiii...."];
 if(opts.blink&&!walk){fh[9]=fh[9].replaceAll('e','s');shd[9]=shd[9].replaceAll('e','s');}
 if(!side&&!back){m(8,headY,fh);}
 else if(back){m(8,headY,[".....iiiiii.....","...iiaaaabbii...","..iaaahhhahbbi..",".iaaahhahahhhbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhhhhhbi","ihhhhhhhhhhhhhbi","ibhhhhhhhhhhhhbi","ihhhhhhhhhhhhhhi","ihhhhhhhhhhhhhhi",".ihhhhhhhhhhhhi.","..ibbbbbbbbbbi..","...ibbbbbbbbi...","....iiiiiiii...."]);}
 else {m(8,headY,shd);}
 if(opts.hair==='long'){
 if(!side&&!back){m(7,headY+8,[".ihh..........hhi.","ihah..........bhhi","ihah..........bhhi","ihahh........bhhhi",".ihah........bhhi.",".ihahh......bhhhi.","..ihah......bhhi..","..ihhb......bhhi..","...ihb......bhi...","....ii......ii...."]);}
 else if(back){m(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 else{m(7,headY+8,["ihahhi....","ihahhi....","ihahhi....","ihahhhi...","ihahhbi...",".ihahbi...",".ihhhbi...","..ihhbi...","..ihbi....","...ii....."]);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 appearanceHead(c,opts,side,back,headY,false,false);
 drawElfEars(c,side,back,headY,false,opts);
 if(opts.toolPose?.full)c.part='tool';
 if(!rearToolOcclusion(opts))renderHeldTool(c,opts);
 c.restore();
}
function drawElfFemaleRun(c,dir,frame,opts=state){
 c.clearRect(0,0,32,40); c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin], [ha,hh,hd,hg]=hairPal[opts.hairColor], [cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const {side,back,walk,f,stride,bob,breath,headY,bodyY}=elfGeometry(dir,'run',frame);
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h);
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',w:'#fff0d4',p:pa,q:ph,k:pd,u:wood[0],v:wood[1],z:wood[2],c:cl,m:hl,n:ds};
 const m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors); const hm=(x,y,rows)=>m(x+(side?2:0),y,rows);
 // Move shoulders one pixel, keep head, pelvis and boots fixed. Stretch only a shirt row.
 const torso=(x,y,rows)=>m(x,y,breath?[...rows.slice(0,6),rows[5],...rows.slice(6)]:rows);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 // Female hair: separate rear mass, foreground locks and scalp, all in the same palette.
 if(opts.hair==='long'){
 if(side){hm(7,headY+8,['..iiii....','.ihhhi....','ihhhhi....','ihahhi....','ihahhhi...','ihahhhi...','ihhhbhi...','ihhhbhi...','.ihhbhi...','.ihhhbi...','..ihhbi...','..ibbi....','...ii.....']);}
 else {hm(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 }
 // Legs: overlap pelvis, boot toes on y=35; passing foot lifts 1–2 pixels.
 function frontLeg(x,top,lift,far){
  const y=top, boot=32-lift;
  for(let j=y;j<=boot;j++){const topHalf=j-y<Math.max(2,Math.ceil((boot-y)/2)), left=x-(topHalf&&x<16?1:0),w=topHalf?6:5;r(I,left,j,w,1);r(far?pd:pa,left+1,j,w-2,1);if(j<boot)r(far?pa:ph,left+1,j,1,1);}
  r(I,x,boot,5,1);r(I,x-1,boot+1,6,3);r(wood[0],x,boot,3,1);r(wood[0],x,boot+1,4,2);r(wood[1],x,boot+1,3,1);r(wood[2],x,boot+2,4,1);
 }
 function sideLeg(knee,foot,lift,far){
  const top=26+bob, bot=35-lift, trouser=far?pd:pa, edge=far?pa:ph;
  // Joint spans are interpolated as whole-pixel rows, not rotated sprites.
  for(let y=top;y<=bot-2;y++){
   const t=(y-top)/Math.max(1,bot-2-top);const x=Math.round(t<.5?15+(knee-15)*t*2:knee+(foot-knee)*(t-.5)*2);
   const w=t<.45?6:5;r(I,x-2,y,w,1);r(trouser,x-1,y,w-2,1);r(edge,x-1,y,1,1);
  }
  r(I,foot-2,bot-2,5,1);r(I,foot-2,bot-1,7,2);r(wood[0],foot-1,bot-2,3,1);r(wood[0],foot-1,bot-1,5,1);r(wood[1],foot,bot-1,3,1);
 }
 if(side){
  const [far,near]=RUN_SIDE[f];sideLeg(far.k,far.p,far.l,true);sideLeg(near.k,near.p,near.l,false);
 }else{const lifts=RUN_FRONT[f];frontLeg(11,26+bob,lifts[0],lifts[0]>0);frontLeg(16,26+bob,lifts[1],lifts[1]>0);}
 // Shoulders are attached before rendering the torso; arm rows overlap the shoulder.
 function frontArm(x,raised,far){
 const sy=bodyY+2,shx=x+2,elbow=shx+(x<12?-1:1),hand=shx+(raised?(x<12?2:-2):0),hy=sy+(raised?3:7);
 for(let y=sy-1;y<=sy+4;y++){const t=(y-sy+1)/5,xx=Math.round(shx+(elbow-shx)*t);r(I,xx-2,y,5,1);r(far?ds:cl,xx-1,y,3,1);r(far?cl:hl,xx-1,y,1,1);}
 for(let y=Math.min(sy+4,hy);y<=Math.max(sy+4,hy)+1;y++){const t=hy===sy+4?1:Math.max(0,Math.min(1,(y-sy-4)/(hy-sy-4))),xx=Math.round(elbow+(hand-elbow)*t);r(I,xx-2,y,5,1);r(ss,xx-1,y,3,1);r(sk,xx-1,y,1,1);}
 if(raised){r(I,Math.min(elbow,hand)-1,hy,Math.abs(hand-elbow)+3,3);r(sk,hand-1,hy+1,2,1);}
 }
 function sideArm(far){
  const hand=(far?RUN_FAR_HAND:RUN_NEAR_HAND)[f],sy=bodyY+2,sx=far?19:16,ex=sx+(hand.x>sx?-1:-2),ey=sy+3,hy=sy+hand.dy;
  for(let y=sy;y<=ey;y++){const x=Math.round(sx+(ex-sx)*(y-sy)/3);r(I,x-2,y,5,1);r(far?ds:cl,x-1,y,3,1);r(far?cl:hl,x-1,y,1,1);}
  const steps=Math.max(Math.abs(hand.x-ex),Math.abs(hy-ey),1);
  for(let i=0;i<=steps;i++){const x=Math.round(ex+(hand.x-ex)*i/steps),y=Math.round(ey+(hy-ey)*i/steps);r(I,x-2,y-1,5,3);r(ss,x-1,y,3,1);r(sk,x-1,y,1,1);}
  r(I,hand.x-2,hy-1,5,4);r(ss,hand.x-1,hy,3,2);r(sk,hand.x-1,hy,2,1);
 }
 if(side)sideArm(true);else{frontArm(8,f<3,back);frontArm(18,f>=3,false);}
 // v0.5.1: shaped shoulders, chest, high waist, flared hip seam. Same pelvis and ground anchors.
 if(side){r(I,16,bodyY-2,4,4);r(ss,17,bodyY-2,2,3);torso(11,bodyY,["...iiiiii...","..icmmmcci..","..iccccccci.","..icccccccni","..icccccni..","...icccni...","...iuuuui...","..ivuuuuni..",".icccccccni.",".icmccccccni","..iiiiiiiii."]);sideArm(false);}
 else {r(I,14,bodyY-2,4,4);r(ss,15,bodyY-2,2,3);torso(9,bodyY,["...iiiiiiii...","..icmmmmccci..",".imccccccccmi.",".icccccccccni.","..icccccccni..","...icccccni...","...iuuuuuui...","..ivuuuuuuni..",".icccccccccni.","icmccccccccnci",".iiiiiiiiiiii."]);if(!back){r('#d1a25c',15,bodyY+6,2,1);r('#805e3b',15,bodyY+7+breath,1,1);}}
 if(opts.scarf){if(side){m(12,bodyY-1,['..iiiiiiiii.','.immmmmmmmi.','.icccccccni.','..innnnnii..']);}else{m(11,bodyY-1,['.iiiiiiii.','immmmmmmmi','icccccccni','.innnnnni.']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}}
 
 // Female head masks: original pixel art, slightly narrower jaw and softer fringe.
 const fh=["....iiiiiiii....","...iaaaaahbbi...","..iaaahhhhahbi..",".iaaahhhahhhbbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhsshhbi","ihhhsssssssshhbi","ibssssssssssssbi","itsssessssesssti","itsssessssesssti",".itssssssssssti.","..itssssssssti..","...itsssstti...".padEnd(16,"."),"....iiiiiiii...."],shd=["....iiiiiii.....","..iiaaaaabbii...",".iaaahhhahhbbi..","iaaahhhahhhhbi..","iaahhahhhhhhbbi.","ihhhahhhhhhhhbi.","ihhhahhhssssshi.","ibhhaahsssssssi.","ibhhaassssssssi.","ibhhtsssssesssi.","ibhhtsssssessssi",".ibhtssssssssti.","..ibttssssssti..","...itttttttti...","....iiiiiiii...."];
 if(opts.blink&&!walk){fh[9]=fh[9].replaceAll('e','s');shd[9]=shd[9].replaceAll('e','s');}
 if(!side&&!back){hm(8,headY,fh);}
 else if(back){hm(8,headY,[".....iiiiii.....","...iiaaaabbii...","..iaaahhhahbbi..",".iaaahhahahhhbi.","iaaahhahhhhhhhbi","iaahhhhahhhhhhbi","ihhhhhhahhhhhhbi","ihhhhhhhhhhhhhbi","ibhhhhhhhhhhhhbi","ihhhhhhhhhhhhhhi","ihhhhhhhhhhhhhhi",".ihhhhhhhhhhhhi.","..ibbbbbbbbbbi..","...ibbbbbbbbi...","....iiiiiiii...."]);}
 else {hm(8,headY,shd);}
 if(opts.hair==='long'){
 if(!side&&!back){hm(7,headY+8,[".ihh..........hhi.","ihah..........bhhi","ihah..........bhhi","ihahh........bhhhi",".ihah........bhhi.",".ihahh......bhhhi.","..ihah......bhhi..","..ihhb......bhhi..","...ihb......bhi...","....ii......ii...."]);}
 else if(back){hm(7,headY+8,["..iiiiiiiiiiiiii..",".ihhhhhhhhhhhhhhi.","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi","ihahhhhhhhhhhhbhhi",".ihhhhhhhhhhhhbhhi",".ibhhhhhhhhhhhbhhi","..ihhhhhhhhhhbhhi.","..ibhhhhhhhhbhhi..","...ibbbhhhhbbbi...","....iiiiiiiiii...."]);}
 else{hm(7,headY+8,["ihahhi....","ihahhi....","ihahhi....","ihahhhi...","ihahhbi...",".ihahbi...",".ihhhbi...","..ihhbi...","..ihbi....","...ii....."]);}
 }
 // A one-pixel tip highlight at the peak of the idle cycle, no change to the hair silhouette.
 if(!walk&&f===2&&opts.hair==='long'){
   if(side)r(ha,11,headY+16,1,1);
   else if(back)r(ha,13,headY+17,1,1);
   else {r(ha,9,headY+15,1,1);r(ha,23,headY+15,1,1);}
 }
 appearanceHead(c,opts,side,back,headY,true,false);
 drawElfEars(c,side,back,headY,true,opts);
 c.restore();
}

// v0.7 — independent compact body, shared palette and timing.
function drawDwarf(c,dir,action,frame,opts=state){
 c.clearRect(0,0,32,40);c.imageSmoothingEnabled=false;
 const [sk,ss,sd,sh]=skinPal[opts.skin],[ha,hh,hd,hg]=hairPal[opts.hairColor],[cl,hl,ds]=shirtPal[opts.shirt],[pa,ph,pd]=pantsPal[opts.pants];
 const female=opts.body==='female',g=dwarfGeometry(dir,action,frame,opts.body),{side,back,f,bob,headY,bodyY}=g,run=action==='run',walk=action==='walk';
 const colors={V:'#d2b68a',L:'#8c6849',D:'#5e4739',i:I,s:sk,t:ss,d:sd,l:sh,h:ha,a:hh,b:hd,g:hg,e:'#30272e',c:cl,m:hl,n:ds,u:wood[0],v:wood[1],z:wood[2]};
 const r=(color,x,y,w,h)=>rect(c,color,x,y,w,h),m=(x,y,rows)=>mask(c,x,y,y===headY?styleHead(rows,opts,side,back):y===bodyY?styleTorso(rows,opts,side,back):rows,colors);
 if(opts.toolPose?.full)c=workLayerContext(c,opts.toolPose);
 c.save();if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
 if(rearToolOcclusion(opts)){c.part='tool';renderHeldTool(c,opts);c.part='head';}
 if(opts.hair==='long'){
  if(side)m(6,headY+7,['..iiiiii..','.ihhhhhhi.','ihahhhhbi.','ihahhhhbi.','ihahhhhbi.','ihahhhbbi.','.ihahhbbi.','.ihhhbbi..','..ibbbbi..','...iiii...']);
  else m(5,headY+7,['..iiiiiiiiiiiiiiiiii..','.ihhhhhhhhhhhhhhhhhhi.','ihahhhhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhhhbhhi','.ihahhhhhhhhhhhhhbhhi.','.ihahhhhhhhhhhhhhbhhi.','..ibhhhhhhhhhhhhbbbi..','...iiiiiiiiiiiiiiii...']);
 }
 // Short legs and strong boots; exact ground support.
 function leg(start,end,lift,far){if(opts.toolPose?.full)return;
  const top=28+bob,bot=35-lift,boot=bot-2;
  for(let y=top;y<=boot;y++){const t=(y-top)/Math.max(1,boot-top),x=Math.round(start+(end-start)*t),w=female?5:6;r(I,x-2,y,w,1);r(far?pd:pa,x-1,y,w-2,1);r(far?pa:ph,x-1,y,1,1);}
  r(I,end-2,boot,6,1);r(I,end-3,boot+1,7,2);r(wood[0],end-1,boot,4,1);r(wood[1],end-2,boot+1,5,1);r(wood[2],end-2,bot,5,1);
 }
 if(opts.toolPose?.full){c.part='legs';drawWorkLegs(c,opts.toolPose,opts);}
 if(side){const p=run?DWARF_RUN[f]:walk?DWARF_WALK[f]:[[17,0],[14,0]];leg(16,p[0][0],p[0][1],true);leg(15,p[1][0],p[1][1],false);}
 else{const lifts=run?[[0,2],[0,3],[2,3],[2,0],[3,0],[3,2]][f]:walk?[[0,1],[0,2],[1,0],[2,0]][f]:[0,0];leg(12,12,lifts[0],lifts[0]>0);leg(19,19,lifts[1],lifts[1]>0);}
 function arm(sx,ex,hy,far){if(opts.toolPose?.full)return;if(opts.toolPose&&(side?!far:back?sx<16:sx>=16))return;
  const sy=bodyY+1,ey=sy+3;
  for(let y=sy;y<=ey;y++){const x=Math.round(sx+(ex-sx)*.25*(y-sy)/3);r(I,x-2,y,5,1);r(far?ds:cl,x-1,y,3,1);r(far?cl:hl,x-1,y,1,1);}
  const bx=Math.round(sx+(ex-sx)*.25),steps=Math.max(1,Math.abs(ex-bx),Math.abs(hy-ey));
  for(let j=0;j<=steps;j++){const x=Math.round(bx+(ex-bx)*j/steps),y=Math.round(ey+(hy-ey)*j/steps);r(I,x-2,y-1,5,3);r(ss,x-1,y,3,1);r(sk,x-1,y,1,1);}
  r(I,ex-2,hy-1,5,3);r(sk,ex-1,hy-1,2,2);r(ss,ex+1,hy,1,1);
 }
 const sideHand=run?[21,19,13,11,14,20][f]:walk?[12,14,19,16][f]:15;
 if(side){arm(19,run?[11,14,20,21,19,13][f]:walk?[19,16,12,14][f]:18,bodyY+5,true);}
 else{const sx=female?9:8,ex=female?8:7;arm(sx,ex,bodyY+(run?(f<3?4:7):walk?(f<2?6:7):7),back);arm(31-sx,31-ex,g.nearHand.y,false);}
 if(opts.toolPose?.full)c.part='torso';
 r(I,13,bodyY-2,6,4);r(ss,14,bodyY-2,4,3);
 if(side){m(10,bodyY,female?DWARF_SIDE_F:DWARF_SIDE_M);arm(15,sideHand,g.nearHand.y,false);}
 else{m(8,bodyY,female?DWARF_FRONT_F:DWARF_FRONT_M);if(!back){r('#d1a25c',15,bodyY+6,2,2);r('#805e3b',15,bodyY+7,1,1);}}
 if(opts.scarf){m(side?11:10,bodyY-1,side?['.iiiiiiii.','immmmmmmmi','.icccccni.','..iiiiii..']:['.iiiiiiiiii.','immmmmmmmmmi','.icccccccni.','..iiiiiiii..']);if(back){r(I,14,bodyY+2,4,4);r('#466b8e',15,bodyY+2,2,3);}}
 // Broad cheeks and round crown; no compulsory beard.
 if(opts.toolPose?.full)c.part='head';
 const front=['.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhhhhhhbbi','iaahhhhahhhhhhhbbi','ihhhhahhhhhhsshhbi','ihhhsssssssssshhbi','ibssssssssssssssbi','itssessssssessssti','itssessssssessssti','.itssssssssssssti.','..itttttttttttti..','....iiiiiiiiii....'];
 const profile=['....iiiiiiii......','..iiaaaaaabbii....','.iaaahhhhahhbbi...','iaaagahhhahhhbbi..','iaahhahhhhhhhhbbi.','ihhhahhhhhhhhhbbi.','ihhhhahhhsssssbi..','ibhhaahssssssssi..','ibhhtssssssssssi..','ibhhtsssssesssssi.','ibhhtsssssesssssi.','.ibhtssssssssssi..','..ibttsssssstti...','....iiiiiiiiii....'];
 const rear=['.....iiiiiiii.....','...iiaaaaaabbii...','..iaaahhhhahhbbi..','.iaagahhhahahhhbi.','iaaahhahhhhhhhhbbi','iaahhhhahhhhhhhbbi','ihhhhahhhhhhhhhhbi','ihhhahhhhhahhhhhbi','ibhhahhhhhahhhhhbi','ibhhahhhhhahhhhhbi','ibbhhhhhhhhhhhhbi.','.ibhhhhhhhhhhhbbi.','..ibbbbbbbbbbbbi..','....iiiiiiiiii....'];
 if(!walk&&!run&&opts.blink){front[9]=front[9].replaceAll('e','s');profile[9]=profile[9].replaceAll('e','s');}
 if(female&&!side&&!back)front[12]='..itssssssssssti..';
 m(7+(side&&run?1:0),headY,side?profile:back?rear:front);
 if(opts.hair==='long'){
  if(side)m(6+(run?1:0),headY+7,['ihahhi....','ihahhi....','ihahhhi...','.ihahbi...','.ihahbi...','..ihhbi...','..ihbi....','...ii.....']);
  else if(back)m(5,headY+8,['.ihhhhhhhhhhhhhhhhhhi.','ihahhhhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhhhbhhi','ihahhhhhhhhhhhhhhhbhhi','.ihahhhhhhhhhhhhhbhhi.','.ihahhhhhhhhhhhhhbhhi.','..ibhhhhhhhhhhhhbbbi..','...ibbbhhhhhhhhbbbi...','....iiiiiiiiiiiiii....']);
  else m(5,headY+7,['.ihh..............hhi.','ihah..............bhhi','ihahh............bhhhi','.ihah............bhhi.','.ihah............bhhi.','..ihah..........bhhi..','..ihhb..........bhhi..','...ihb..........bhi...','....ii..........ii....']);
 }
 appearanceHead(c,opts,side,back,headY,run,true);
 if(opts.toolPose?.full)c.part='tool';
 if(!rearToolOcclusion(opts))renderHeldTool(c,opts);
 c.restore();
}

function drawSprite(c,dir,action,frame,opts=state){if(isTool(action)){opts={...opts,toolPose:toolPose(dir,action,frame,opts),blink:false};action='idle';frame=0;}if(opts.hair==='braid')opts={...opts,hair:'long',hairStyle:'braid'};if(opts.race==='dwarf')return drawDwarf(c,dir,action,frame,opts);if(opts.race==='elf'){if(opts.body==='female')return action==='run'?drawElfFemaleRun(c,dir,frame,opts):drawElfFemaleIdleWalk(c,dir,action,frame,opts);return action==='run'?drawElfMaleRun(c,dir,frame,opts):drawElfMaleIdleWalk(c,dir,action,frame,opts);}if(opts.body==='female'){if(opts.femaleLegacy)return action==='run'?drawFemaleRun(c,dir,frame,opts):drawFemaleIdleWalk(c,dir,action,frame,opts);return action==='run'?drawFemaleRunRefined(c,dir,frame,opts):drawFemaleIdleWalkRefined(c,dir,action,frame,opts);}return action==='run'?drawRun(c,dir,frame,opts):drawSpriteV3(c,dir,action,frame,opts);}

export {drawSprite};
