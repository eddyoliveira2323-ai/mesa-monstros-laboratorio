// M1.2: real table participants and campaign miniatures are separate data.
import {SEATS as LEGACY_SEATS,drawSeated,options,chair,ellipse,WIDTH,HEIGHT} from '../mesa-m1/scene.mjs';
import {drawSprite} from '../v1.0/renderer.mjs';
import {rect,I} from '../v1.0/palette.mjs';
export const PARTICIPANTS=Object.freeze([
 Object.freeze({...LEGACY_SEATS[0],id:'gm',name:'Mestra',x:192,y:70,dir:'down',role:'narrator'}),
 Object.freeze({...LEGACY_SEATS.find(s=>s.id==='a4'),id:'player',name:'Jogador',x:192,y:165,dir:'up',role:'player'})
]);
export const HIRELINGS=Object.freeze(LEGACY_SEATS.filter(s=>['a1','a2','a3','a5'].includes(s.id)).map(s=>Object.freeze({...s})));
export const TABLE=Object.freeze({x:192,y:111,rx:74,ry:37});
export const TOKEN_SLOTS=Object.freeze([[192,116],[174,110],[210,110],[181,129],[203,129]].map(Object.freeze));
export function buildParty(show,ids=[],appearance=PARTICIPANTS[1]){
 if(!Array.isArray(ids)||ids.some(id=>!HIRELINGS.some(h=>h.id===id))||new Set(ids).size!==ids.length)throw Error('invalid hirelings');
 if(!show)return [];
 return [{...appearance,id:'player',name:'Protagonista'},...HIRELINGS.filter(h=>ids.includes(h.id))].map((member,i)=>({...member,x:TOKEN_SLOTS[i][0],y:TOKEN_SLOTS[i][1],dir:'down'}));
}
function table(c){
 const {x,y,rx,ry}=TABLE;
 ellipse(c,x,y+32,rx-3,29,'#282125');
 for(const dx of [-44,44]){rect(c,'#382723',x+dx-4,y+25,9,27);rect(c,'#805234',x+dx-2,y+26,4,23);}
 ellipse(c,x,y+8,rx,ry,'#332623');ellipse(c,x,y+6,rx-1,ry-1,'#573b2d');
 ellipse(c,x,y,rx,ry,'#3b2925');ellipse(c,x,y-1,rx-3,ry-3,'#bd8a53');ellipse(c,x,y-1,rx-7,ry-7,'#946339');
 for(let dy=-25;dy<=25;dy+=6){const dx=Math.floor((rx-8)*Math.sqrt(1-(dy/(ry-7))**2));rect(c,'#865730',x-dx,y-1+dy,dx*2,1);}
 // Parchment is present even when campaign pieces are not being used.
 ellipse(c,x,y+5,39,22,'#633e2c');ellipse(c,x,y+3,37,20,'#c3ab76');ellipse(c,x,y+3,34,17,'#8d9a64');
}
function props(c){
 const r=(col,x,y,w,h)=>rect(c,col,x,y,w,h);
 // The screen, mugs and book are independent of number of campaign characters.
 r('#352923',166,82,52,12);r('#4e5948',167,80,50,12);r('#d2a66a',167,80,50,1);
 for(const x of [167,183,200,216])r('#a67c4e',x,81,1,11);
 for(const x of [175,192,208])r('#d6ba79',x,85,3,3);
 for(const [x,y] of [[139,107],[245,109]]){r('#3e2d25',x,y-6,6,8);r('#b57948',x+1,y-5,4,5);r('#d7b77a',x+6,y-4,2,3);}
 r('#3b2c26',228,124,13,9);r('#e1cda0',229,125,11,7);r('#857051',234,125,1,7);
 r('#30262a',151,126,5,5);r('#b85d50',152,127,3,3);r('#ffe9b3',153,128,1,1);
}
function token(c,s,source){
 ellipse(c,s.x,s.y+1,6,3,'#273d4d');ellipse(c,s.x,s.y,5,2,'#507f9c');rect(c,'#91aeb8',s.x-3,s.y-2,6,1);
 drawSprite(source,s.dir,'idle',0,options(s));
 c.imageSmoothingEnabled=false;
 // Full modular sprite on a small blue pedestal, never a second seated participant.
 c.drawImage(source.canvas,0,0,32,40,s.x-6,s.y-14,12,15);
}
export function drawIndividual(c,scratch,{selected='player',frame=0,appearances={},show=true,hirelings=[]}={}){
 c.clearRect(0,0,WIDTH,HEIGHT);c.imageSmoothingEnabled=false;
 const draw=s=>{chair(c,s);drawSeated(scratch.seated,scratch.source,s.dir,frame,appearances[s.id]||s);c.drawImage(scratch.seated.canvas,s.x-16,s.y-28);chair(c,s,true);};
 draw(PARTICIPANTS[0]);table(c);props(c);
 const party=buildParty(show,hirelings,appearances.player||PARTICIPANTS[1]);
 for(const s of [...party].sort((a,b)=>a.y-b.y))token(c,s,scratch.source);
 draw(PARTICIPANTS[1]);
 const s=PARTICIPANTS.find(s=>s.id===selected);
 if(s){rect(c,'#f4d58a',s.x-3,s.y-33,7,2);rect(c,'#f4d58a',s.x-2,s.y-31,5,1);rect(c,'#f4d58a',s.x,s.y-30,1,2);}
 return {seats:PARTICIPANTS.length,tokens:party.length};
}
