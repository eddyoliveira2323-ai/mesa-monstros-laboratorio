import {MATERIALS,RARITIES,ELEMENTS,validEquipment,elementPixel,DEFAULT_EQUIPMENT} from './equipment.mjs';
const I='#30262a';
export const TOOL_IDS=Object.freeze(['hoe','watering-can','axe','pickaxe','sickle','fishing-rod']);
const GLYPHS=Object.freeze({
 fire:['..i..','.ii..','.iii.','iiiii','.iii.'],
 water:['..i..','.iii.','.iii.','iiiii','.iii.'],
 earth:['..i..','.iii.','iiiii','i...i','iiiii'],
 wind:['.iii.','i...i','..ii.','.i...','..iii'],
 nature:['...ii','..iii','.iii.','ii...','i....'],
 electricity:['..iii','.ii..','.iii.','..ii.','.ii..']
});
function rect(c,color,x,y,w=1,h=1){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(c,color,a,b,r=0){const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);let prev;
 for(let k=0;k<=n;k++){const x=Math.round(a[0]+(b[0]-a[0])*k/n),y=Math.round(a[1]+(b[1]-a[1])*k/n);if(!r&&prev&&prev[0]!==x&&prev[1]!==y)rect(c,color,x,prev[1]);rect(c,color,x-r,y-r,2*r+1,2*r+1);prev=[x,y]}}
function mask(c,x,y,rows,colors){rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(colors[ch])rect(c,colors[ch],x+i,y+j)}))}
export function drawEquipmentIcon(c,id,p=DEFAULT_EQUIPMENT){
 if(!TOOL_IDS.includes(id)||!validEquipment(p))return false;
 c.clearRect(0,0,32,32);c.imageSmoothingEnabled=false;
 const m=MATERIALS[p.materialId],e=ELEMENTS[p.enchantmentId],[a,b,d]=m.metal,[w,h,s]=m.shaft;
 const C={i:I,m:a,l:b,d,w,h,s};
 const shaft=(from,to)=>{line(c,I,from,to,2);line(c,w,from,to,1);line(c,h,[from[0]-1,from[1]-1],[to[0]-1,to[1]-1]);};
 if(id==='watering-can'){
  mask(c,3,10,['....iiiiii....','...il....li...','...im....mi...','...im....mi...','....iiiiii....'],C);
  mask(c,3,14,['..iiiiiiiiii..','.ilmmmmmmmmdi.','ilmmmmmmmmmmmi','immmmmmmmmmmmi','immmmmmmmmmmmi','immmmmmmmmmmmi','iddddddddddddi','.iddddddddddi.','..iiiiiiiiii..'],C);
  line(c,I,[16,19],[26,11],2);line(c,a,[16,19],[26,11],1);line(c,b,[17,17],[25,10]);mask(c,24,8,['.iiii.','ilmmmi','immmmi','.iiii.'],C);
  mask(c,1,15,['.iii.','il..i','im..i','im..i','.iii.'],C);
 }else if(id==='fishing-rod'){
  shaft([8,26],[14,20]);line(c,I,[14,20],[24,6],1);line(c,w,[14,20],[24,6]);line(c,h,[24,6],[26,4]);
  mask(c,14,18,['.iiii.','ilmmmi','imldmi','imddmi','.iiii.'],C);
  line(c,b,[19,20],[21,20]);rect(c,a,21,21,2,2);line(c,'#d9d5be',[26,4],[28,7]);line(c,'#d9d5be',[28,7],[28,22]);mask(c,26,21,['.ii.','irri','illi','.ii.'],{i:I,r:'#d05e50',l:'#e0e4dc'});
 }else{
  shaft([9,26],[19,10]);
  if(id==='hoe')mask(c,13,5,['.iiiiiiiiii.','ilmmmmmmmmmi','immmmmmmmmmi','iddddddddddi','.iiiiiiiiii.','.....imi....','.....iii....'],C);
  if(id==='axe')mask(c,13,4,['....iiii...','..iilmmmi..','.ilmmmmmi..','ilmmmmmmi..','immmmmmmiii','idddddmmmdi','.iddddddddi','..iiiiiiii.'],C);
  if(id==='pickaxe')mask(c,8,4,['..iiiiiiiiii....','.ilmmmmmmmmmi...','ilmmmmmmmmmmmi..','iii...imiiiimmi.','.....imi...immi','.....iii....imi','.............ii'],C);
  if(id==='sickle')mask(c,14,3,['....iiiiii...','..iilmmmmmi..','.ilmmiiiimmi.','ilmmii..immi.','immii...immi.','immii..immdi.','idmmi..iddi..','.idddiiii....','..iiii.......'],C);
 }
 // Engraving on metal and shaft remains inside already-painted pixels.
 // The fixed 5x5 glyph is a presentation marker, separate from held art.
 if(e.color)mask(c,1,1,GLYPHS[p.enchantmentId],{i:e.color});
 return true;
}
export function decorateIcon(canvas,p){const r=RARITIES[p.rarityId];canvas.style.borderColor=r.color;canvas.style.borderStyle=p.rarityId==='special'?'double':'solid';canvas.style.borderWidth=p.rarityId==='common'?'1px':'3px';}
