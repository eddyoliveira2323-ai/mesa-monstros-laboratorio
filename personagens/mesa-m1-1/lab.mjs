import {SEATS,drawScene,drawSeated,options} from '../mesa-m1/scene.mjs';
import {drawWorld,DEFAULT_WORLD,REGIONS,HOURS,SEASONS,WEATHER} from './world.mjs';
const $=id=>document.getElementById(id),make=()=>{const c=document.createElement('canvas');c.width=32;c.height=40;return c.getContext('2d')};
const scratch={source:make(),seated:make()},canvas=$('scene'),scene=canvas.getContext('2d'),pose=$('pose').getContext('2d');
const worldCanvas=document.createElement('canvas');worldCanvas.width=384;worldCanvas.height=238;const world=worldCanvas.getContext('2d');
const foregroundCanvas=document.createElement('canvas');foregroundCanvas.width=384;foregroundCanvas.height=238;const foreground=foregroundCanvas.getContext('2d');
let worldState={...DEFAULT_WORLD};
let selected='a4',dir='up',frame=0;const appearances=Object.fromEntries(SEATS.map(s=>[s.id,options(s)]));
function current(){return SEATS.find(s=>s.id===selected);}
function render(){
 drawScene(foreground,scratch,selected,frame,appearances,()=>{});
 scene.clearRect(0,0,384,238);scene.imageSmoothingEnabled=false;scene.drawImage(worldCanvas,0,0);scene.drawImage(foregroundCanvas,0,0);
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
function changeWorld(){
 worldState=Object.fromEntries(['region','hour','season','weather'].map(k=>[k,$(k).value]));
 const indoor=worldState.region==='dungeon';
 for(const k of ['hour','season','weather'])$(k).disabled=indoor;
 $('worldName').textContent=REGIONS[worldState.region]+(indoor?' · Interior':(' · '+HOURS[worldState.hour]+' · '+SEASONS[worldState.season]+' · '+WEATHER[worldState.weather]));
 $('worldNote').textContent=indoor?'Interior: horário, estação e clima externos não alteram a masmorra.':'A mesa, os personagens e seus assentos não mudam com o cenário.';
 drawWorld(world,worldState);render();
}
for(const k of ['region','hour','season','weather']){$(k).value=worldState[k];$(k).onchange=changeWorld;}
changeWorld();select(selected);
const motion=matchMedia('(prefers-reduced-motion: reduce)');setInterval(()=>{if(!motion.matches){frame=(frame+1)%4;render();}},600);
