import {drawSprite} from '../combate-c1/renderer.mjs';
import {combatPose} from '../combate-c1/combat.mjs';
import {rect,skinPal} from '../v1.0/palette.mjs';
// Training bow is a provisional pixel prop, drawn at the existing hand anchor.
export function drawRanged(c,dir,frame,opts){
 drawSprite(c,dir,'cast',frame,opts);
 const p=combatPose(dir,'cast',frame,opts),g=p.nearHand,sign=dir==='left'?-1:1;
 const x=g.x,y=g.y,put=(dx,dy,col)=>{const xx=x+dx*sign,yy=y+dy;if(xx>=0&&xx<32&&yy>=0&&yy<40)rect(c,col,xx,yy,1,1);};
 const curve=[[0,-6],[1,-5],[2,-4],[2,-3],[3,-2],[3,-1],[3,0],[3,1],[2,2],[2,3],[1,4],[0,5]];
 for(const [a,b] of curve){put(a,b,'#30262a');put(a+1,b,'#c69a62');}
 for(let i=-6;i<=5;i++)put(frame<3?Math.round(-2*(1-Math.abs(i)/6)):0,i,'#ddd0b3');
 put(0,0,skinPal[opts.skin][0]);
}
