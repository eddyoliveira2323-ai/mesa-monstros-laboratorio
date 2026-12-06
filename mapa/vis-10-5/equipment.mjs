// VIS-10.5 — wall-mounted guard equipment, all inside the approved physical footprint.
export const PROPS=Object.freeze([
 Object.freeze({id:'spear-rack',x:7,y:37,w:7,h:30}),
 Object.freeze({id:'practice-rack',x:8,y:59,w:21,h:8}),
 Object.freeze({id:'round-shield',x:76,y:59,w:12,h:9}),
 Object.freeze({id:'left-standard',x:36,y:18,w:8,h:24}),
 Object.freeze({id:'right-standard',x:60,y:18,w:8,h:24})
]);
const C=Object.freeze({shadow:'#514d45',wood:'#795a3e',darkWood:'#533f2e',lightWood:'#b08a5a',iron:'#485459',steel:'#a4b2b5',shine:'#d0d5ce',blue:'#405e76',blueLight:'#58798d',blueShade:'#2e455a',gold:'#c4a368',goldDark:'#947747'});
const r=(c,col,x,y,w,h)=>{if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h);}};
function poly(c,col,pts){
 for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y+=.5){
  const xs=[];for(let k=0;k<pts.length;k++){const [a,b]=pts[k],[d,e]=pts[(k+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}
  xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2){const x=Math.ceil(xs[k]*2)/2,z=Math.ceil(xs[k+1]*2)/2;r(c,col,x,y,z-x,.5);}
 }
}
function spears(c){
 // Two training spears, securely attached to a vertical wall rack.
 r(c,C.shadow,7.5,43,6.5,24);
 r(c,C.darkWood,7.5,47,6,2);r(c,C.lightWood,8,47,5,.5);
 r(c,C.darkWood,7.5,62,6,2);r(c,C.lightWood,8,62,5,.5);
 for(const [x,y] of [[9,37],[12,40]]){
  r(c,C.darkWood,x-.5,y+5,1.5,66-y-5);r(c,C.lightWood,x-.5,y+5,.5,66-y-5);
  poly(c,C.iron,[[x,y],[x+1.5,y+4],[x+.5,y+6],[x-.5,y+6],[x-1.5,y+4]]);
  poly(c,C.steel,[[x,y+.5],[x+.5,y+4],[x,y+5],[x-.5,y+4]]);
  r(c,C.goldDark,x-.5,y+5,1,1);
 }
}
function practice(c){
 // A short horizontal wall rack beneath the left window; wooden swords, no loose ground objects.
 r(c,C.shadow,8.5,60,20.5,7);
 r(c,C.darkWood,8,59.5,21,6.5);r(c,C.wood,8.5,60,20,5);
 r(c,C.lightWood,8.5,60,20,.5);
 for(const y of [61,63.5]){
  r(c,'#ad8857',10,y,14,1);r(c,'#cead77',10,y,12,.5);
  r(c,C.darkWood,24,y-.5,1,2);r(c,C.lightWood,25,y,2.5,1);
 }
 r(c,C.iron,9,64.5,1,1);r(c,C.iron,27,64.5,1,1);
}
function shield(c){
 // Octagonal wooden shield with iron rim and a small metal boss.
 const x=76,y=59;
 poly(c,C.shadow,[[x+1,y+2],[x+10,y+2],[x+12,y+4],[x+10,y+9],[x+2,y+9],[x,y+6],[x,y+3]]);
 poly(c,C.iron,[[x+2,y],[x+10,y],[x+12,y+3],[x+11,y+6],[x+9,y+8.5],[x+3,y+8.5],[x,y+6],[x,y+3]]);
 poly(c,C.wood,[[x+2.5,y+.75],[x+9.5,y+.75],[x+11,y+3],[x+10,y+5.5],[x+8.5,y+7.5],[x+3.5,y+7.5],[x+1,y+5.5],[x+1,y+3]]);
 r(c,C.lightWood,x+3,y+1.5,.5,5);r(c,C.darkWood,x+8.5,y+1.5,.5,5);
 r(c,C.iron,x+4.5,y+2.5,3,3);r(c,C.steel,x+5,y+3,2,2);r(c,C.shine,x+5,y+3,1,.5);
 r(c,C.steel,x+2,y+1,1,.5);r(c,C.steel,x+9,y+1,1,.5);
}
function standard(c,x){
 // Paired, restrained blue and gold pennants. No new heraldic symbol.
 r(c,C.shadow,x+1,20,7,19);
 r(c,C.darkWood,x,18,8,1.5);r(c,C.gold,x,18,1,1);r(c,C.gold,x+7,18,1,1);
 poly(c,C.iron,[[x+1,19.5],[x+7,19.5],[x+7,37],[x+4,41.5],[x+1,37]]);
 poly(c,C.blue,[[x+1.5,20],[x+6.5,20],[x+6.5,36.5],[x+4,40.5],[x+1.5,36.5]]);
 r(c,C.blueLight,x+2,20.5,1,16);r(c,C.blueShade,x+5.5,20.5,.5,16);
 r(c,C.gold,x+1.5,34,5,.75);r(c,C.goldDark,x+1.5,35,5,.5);
}
export function paintEquipment(c){
 spears(c);practice(c);shield(c);standard(c,36);standard(c,60);
}
