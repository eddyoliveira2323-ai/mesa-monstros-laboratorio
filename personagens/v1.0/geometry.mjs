function poseGeometryV2(dir,action,frame){
 const side=dir==='left'||dir==='right',back=dir==='up',walk=action==='walk';
 const f=walk?frame%4:frame%2, stride=walk?[1,0,-1,0][f]:0;
 const bob=walk?(f%2===1?-1:0):0;
 const shoulderY=21+bob, nearHand=side?{x:walk?[12,14,20,17][f]:16,y:(walk&&f===1?25:26+bob)+1}:{x:22,y:27+bob};
 if(dir==='left')nearHand.x=31-nearHand.x;
 return {side,back,walk,f,stride,bob,headY:4+bob,bodyY:19+bob,shoulderY,nearHand};
}
function poseGeometry(dir,action,frame){
 if(action==='run')return runGeometry(dir,frame);
 const side=dir==='left'||dir==='right',back=dir==='up',walk=action==='walk';
 const f=frame%4, stride=walk?[1,0,-1,0][f]:0;
 const bob=walk?(f%2===1?-1:0):0;
 const breath=!walk&&[1,2].includes(f)?1:0;
 const shoulderY=21+bob-breath, nearHand=side?{x:walk?[12,14,20,17][f]:16,y:(walk&&f===1?25:26+bob-breath)+1}:{x:22,y:27+bob-breath};
 if(dir==='left')nearHand.x=31-nearHand.x;
 return {side,back,walk,f,stride,bob,breath,headY:4+bob,bodyY:19+bob-breath,shoulderY,nearHand};
}

const RUN_SIDE=Object.freeze([
 [{k:20,p:23,l:0},{k:11,p:9,l:2}],
 [{k:16,p:15,l:0},{k:13,p:12,l:3}],
 [{k:11,p:8,l:2},{k:21,p:22,l:3}],
 [{k:11,p:9,l:2},{k:20,p:23,l:0}],
 [{k:13,p:12,l:3},{k:16,p:15,l:0}],
 [{k:21,p:22,l:3},{k:11,p:8,l:2}]
]);
const RUN_FRONT=[[0,2],[0,3],[2,3],[2,0],[3,0],[3,2]];
const RUN_NEAR_HAND=[{x:23,dy:2},{x:20,dy:4},{x:12,dy:5},{x:11,dy:5},{x:14,dy:4},{x:22,dy:2}];
const RUN_FAR_HAND=[...RUN_NEAR_HAND.slice(3),...RUN_NEAR_HAND.slice(0,3)];
const RUN_TIMES=[90,80,90,90,80,90];
function runGeometry(dir,frame){
 const side=dir==='left'||dir==='right',back=dir==='up',f=((frame%6)+6)%6,bob=[-1,0,-2,-1,0,-2][f],bodyY=19+bob;
 const hand=RUN_NEAR_HAND[f],nearHand=side?{x:hand.x,y:bodyY+2+hand.dy}:{x:f<3?21:19,y:bodyY+2+(f<3?7:3)};
 if(dir==='left')nearHand.x=31-nearHand.x;
 return {side,back,walk:true,f,stride:f<3?1:-1,bob,breath:0,headY:4+bob,bodyY,shoulderY:bodyY+2,nearHand};
}
function elfGeometry(dir,act,frame){
 const g=poseGeometry(dir,act,frame);
 return {...g,bob:g.bob-2,headY:g.headY-2,bodyY:g.bodyY-2,shoulderY:g.shoulderY-2,nearHand:{x:g.nearHand.x,y:g.nearHand.y-2}};
}
const DWARF_FRONT_M=['...iiiiiiiiii...','..immmmmmmmmmi..','.icmccccccccmci.','icmccccccccccmci','icccccccccccccni','icccccccccccccni','.iuuuuuuuuuuui.','.ivuuuuuuuuuvi.','..iiiiiiiiiiii..'];
const DWARF_FRONT_F=['...iiiiiiiiii...','..immmmmmmmmmi..','.icmccccccccmci.','.icccccccccccni.','..icccccccccni..','...icccccccni...','..iuuuuuuuuui..','.ivuuuuuuuuuvi.','.iiiiiiiiiiiiii.'];
const DWARF_SIDE_M=['..iiiiiiiii.','.immmmmmmmi.','icmcccccccni','icccccccccni','icccccccccni','icccccccccni','.iuuuuuuuui.','.ivuuuuuui..','..iiiiiiii..'];
const DWARF_SIDE_F=['...iiiiiiii.','..immmmmmmi.','.icmccccccni','.iccccccccni','..icccccni..','...icccni...','..iuuuuuui..','.ivuuuuuuuvi','.iiiiiiiiii.'];
const DWARF_WALK=[[[18,0],[12,1]],[[15,0],[16,2]],[[12,1],[18,0]],[[16,2],[15,0]]];
const DWARF_RUN=[[[20,0],[11,2]],[[16,0],[14,3]],[[11,2],[20,3]],[[11,2],[20,0]],[[14,3],[16,0]],[[20,3],[11,2]]];
function dwarfGeometry(dir,action,frame,body='female'){
 const g=poseGeometry(dir,action,frame),f=g.f;
 const handX=g.side?(action==='run'?[21,19,13,11,14,20][f]:action==='walk'?[12,14,19,16][f]:15):(body==='male'?24:23);
 const bodyY=22+g.bob-g.breath, handY=bodyY+(g.side?(action==='run'?[4,6,6,4,6,5][f]:action==='walk'?[7,6,7,6][f]:7):(action==='run'?(f>=3?4:7):action==='walk'?(f>=2?6:7):7));
 return {...g,headY:9+g.bob,bodyY,shoulderY:bodyY+2,nearHand:{x:dir==='left'?31-handX:handX,y:handY}};
}

export {poseGeometryV2, poseGeometry, runGeometry, elfGeometry, dwarfGeometry, RUN_SIDE, RUN_FRONT, RUN_NEAR_HAND, RUN_FAR_HAND, RUN_TIMES, DWARF_FRONT_M, DWARF_FRONT_F, DWARF_SIDE_M, DWARF_SIDE_F, DWARF_WALK, DWARF_RUN};
