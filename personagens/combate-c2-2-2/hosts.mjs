import {drawSprite as combatSprite} from '../combate-c1/renderer.mjs';
import {combatPose} from '../combate-c1/combat.mjs';
import {DEFAULT_STATE,rect,mask,skinPal} from '../v1.0/palette.mjs';
export const GM_APPEARANCE={...DEFAULT_STATE,race:'human',body:'female',hair:'long',hairColor:6,shirt:4,scarf:false,blink:false};
export const GESTURE_FRAMES=[1,2,3,2,1];
export function drawMestra(c,phase=1){
 // The near arm uses the existing compact casting gesture; the book follows
 // the support palm of each frame and is never a separate floating prop.
 const p=combatPose('right','cast',phase,GM_APPEARANCE);
 combatSprite(c,'right','cast',phase,GM_APPEARANCE);
 const g=p.supportScreen,x=Math.max(1,Math.min(24,g.x-4)),y=Math.max(2,Math.min(30,g.y-4));
 mask(c,x,y,['.iii.iii.','ipppipppi','ipipipipi','ipppipppi','ibbbibbbi','.iiiiiii.'],{i:'#30262a',p:'#e3cea0',b:'#80604c'});
 // Visible thumb across the lower edge of the open book.
 rect(c,skinPal[GM_APPEARANCE.skin][0],Math.min(x+7,g.x),Math.min(y+4,g.y),1,1);
}
