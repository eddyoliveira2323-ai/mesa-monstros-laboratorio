import {SEATS,drawScene,drawSeated,options} from './scene.mjs';
const $=id=>document.getElementById(id),make=()=>{const c=document.createElement('canvas');c.width=32;c.height=40;return c.getContext('2d')};
const scratch={source:make(),seated:make()},canvas=$('scene'),scene=canvas.getContext('2d'),pose=$('pose').getContext('2d');
let selected='a4',dir='up',frame=0;const appearances=Object.fromEntries(SEATS.map(s=>[s.id,options(s)]));
function current(){return SEATS.find(s=>s.id===selected);}
function render(){
 drawScene(scene,scratch,selected,frame,appearances);
 drawSeated(pose,scratch.source,dir,frame,appearances[selected]);
 $('poseName').textContent=current().name;$('description').textContent=current().name+' · '+({down:'de frente',up:'de costas',right:'voltado para a direita',left:'voltado para a esquerda'}[current().dir])+' na mesa.';
 for(const b of $('seats').children)b.setAttribute('aria-pressed',String(b.dataset.seat===selected));
}
function select(id){selected=id;dir=current().dir;$('race').value=appearances[id].race;$('body').value=appearances[id].body;$('dir').value=dir;render();}
for(const s of SEATS){const b=document.createElement('button');b.type='button';b.dataset.seat=s.id;b.textContent=s.name;b.onclick=()=>select(s.id);$('seats').append(b);}
$('race').onchange=()=>{appearances[selected].race=$('race').value;render()};
$('body').onchange=()=>{appearances[selected].body=$('body').value;render()};
$('dir').onchange=()=>{dir=$('dir').value;render()};
$('reset').onclick=()=>{appearances[selected]=options(current());select(selected)};
canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*384/r.width,y=(e.clientY-r.top)*238/r.height;const s=SEATS.find(s=>Math.abs(s.x-x)<=17&&y>=s.y-30&&y<=s.y+14);if(s)select(s.id)};
select(selected);
const motion=matchMedia('(prefers-reduced-motion: reduce)');setInterval(()=>{if(!motion.matches){frame=(frame+1)%4;render();}},600);
