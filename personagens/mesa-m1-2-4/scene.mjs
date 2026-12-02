// Reuse session, roster, coordinates and poses from M1.2. Only furniture art changes.
import {PARTICIPANTS,buildParty,TABLE} from '../mesa-m1-2/scene.mjs';
import {drawSeated,options,ellipse,WIDTH,HEIGHT} from '../mesa-m1/scene.mjs';
import {drawSprite} from '../v1.0/renderer.mjs';
import {rect} from '../v1.0/palette.mjs';
import {drawChair,drawTable,drawProps} from './furniture.mjs';
function token(c,s,source){
 ellipse(c,s.x,s.y+1,6,3,'#273d4d');ellipse(c,s.x,s.y,5,2,'#507f9c');rect(c,'#91aeb8',s.x-3,s.y-2,6,1);
 drawSprite(source,s.dir,'idle',0,options(s));
 c.imageSmoothingEnabled=false;
 // Full modular sprite on a small blue pedestal, never a second seated participant.
 c.drawImage(source.canvas,0,0,32,40,s.x-6,s.y-14,12,15);
}
export function drawIndividual(c,scratch,{selected='player',frame=0,appearances={},show=true,hirelings=[]}={}){
 c.clearRect(0,0,WIDTH,HEIGHT);c.imageSmoothingEnabled=false;
 const draw=s=>{drawChair(c,s);drawSeated(scratch.seated,scratch.source,s.dir,frame,appearances[s.id]||s);c.drawImage(scratch.seated.canvas,s.x-16,s.y-28);drawChair(c,s,true);};
 draw(PARTICIPANTS[0]);drawTable(c,TABLE);drawProps(c);
 const party=buildParty(show,hirelings,appearances.player||PARTICIPANTS[1]);
 for(const s of [...party].sort((a,b)=>a.y-b.y))token(c,s,scratch.source);
 draw(PARTICIPANTS[1]);
 const s=PARTICIPANTS.find(s=>s.id===selected);
 if(s){rect(c,'#f4d58a',s.x-3,s.y-33,7,2);rect(c,'#f4d58a',s.x-2,s.y-31,5,1);rect(c,'#f4d58a',s.x,s.y-30,1,2);}
 return {seats:PARTICIPANTS.length,tokens:party.length};
}

