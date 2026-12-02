import {drawSeated,options} from '../mesa-m1/scene.mjs';
import {HIRELINGS} from '../mesa-m1-2/scene.mjs';
import {PARTICIPANTS as SEATS} from './profile.mjs';
import {drawIndividual} from './scene.mjs';
import {drawWorld,fitViewport,DEFAULT_WORLD,REGIONS,HOURS,SEASONS,WEATHER} from '../mesa-m1-2-5/world.mjs';
const $=id=>document.getElementById(id),make=()=>{const c=document.createElement('canvas');c.width=32;c.height=40;return c.getContext('2d')};
const scratch={source:make(),seated:make()},canvas=$('scene'),scene=canvas.getContext('2d'),pose=$('pose').getContext('2d');
const worldCanvas=document.createElement('canvas');worldCanvas.width=384;worldCanvas.height=238;const world=worldCanvas.getContext('2d');
const foregroundCanvas=document.createElement('canvas');foregroundCanvas.width=384;foregroundCanvas.height=238;const foreground=foregroundCanvas.getContext('2d');
let worldState={...DEFAULT_WORLD},view=null,worldDirty=true;
const arena=canvas.parentElement;
function updateViewport(){
 const r=arena.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;
 const v=fitViewport(r.width,r.height);
 if(!view||view.w!==v.w||view.h!==v.h){canvas.width=worldCanvas.width=v.w;canvas.height=worldCanvas.height=v.h;worldDirty=true;}
 view=v;canvas.dataset.originX=String(v.ox);canvas.dataset.originY=String(v.oy);
 if(worldDirty){drawWorld(world,worldState,view);worldDirty=false;}return true;
}
let show=true;const hired=new Set;
let selected='player',dir='up',frame=0;const appearances=Object.fromEntries(SEATS.map(s=>[s.id,options(s)]));
export function getMestraAppearance(){return {...appearances.gm};}
function current(){return SEATS.find(s=>s.id===selected);}
function render(){
 if(!updateViewport())return;
 const info=drawIndividual(foreground,scratch,{selected,frame,appearances,show,hirelings:[...hired]});
 canvas.dataset.seats=String(info.seats);canvas.dataset.tokens=String(info.tokens);
 $('partyCount').textContent=show?(info.tokens+' miniatura'+(info.tokens===1?'':'s')+' · '+hired.size+' aliado'+(hired.size===1?'':'s')+' de teste'):'Tabuleiro sem miniaturas';
 scene.clearRect(0,0,view.w,view.h);scene.imageSmoothingEnabled=false;scene.drawImage(worldCanvas,0,0);scene.drawImage(foregroundCanvas,view.ox,view.oy);
 drawSeated(pose,scratch.source,dir,frame,appearances[selected]);
 $('poseName').textContent=current().name;$('description').textContent=current().name+' · '+({down:'de frente',up:'de costas',right:'voltado para a direita',left:'voltado para a esquerda'}[current().dir])+' na mesa.';
 for(const b of $('seats').children)b.setAttribute('aria-pressed',String(b.dataset.seat===selected));
}
function notifyAppearance(){document.dispatchEvent(new Event('mestra-appearance'));}
function select(id){selected=id;dir=current().dir;$('race').value=appearances[id].race;$('body').value=appearances[id].body;$('dir').value=dir;render();}
for(const s of SEATS){const b=document.createElement('button');b.type='button';b.dataset.seat=s.id;b.textContent=s.name;b.onclick=()=>select(s.id);$('seats').append(b);}
$('race').onchange=()=>{appearances[selected].race=$('race').value;render();notifyAppearance()};
$('body').onchange=()=>{appearances[selected].body=$('body').value;render();notifyAppearance()};
$('dir').onchange=()=>{dir=$('dir').value;render()};
$('reset').onclick=()=>{appearances[selected]=options(current());select(selected);notifyAppearance()};
canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width-view.ox,y=(e.clientY-r.top)*canvas.height/r.height-view.oy;const s=SEATS.find(s=>Math.abs(s.x-x)<=17&&y>=s.y-30&&y<=s.y+14);if(s)select(s.id)};
function changeWorld(){
 worldState=Object.fromEntries(['region','hour','season','weather'].map(k=>[k,$(k).value]));
 const indoor=worldState.region==='dungeon';
 for(const k of ['hour','season','weather'])$(k).disabled=indoor;
 $('worldName').textContent=REGIONS[worldState.region]+(indoor?' · Interior':(' · '+HOURS[worldState.hour]+' · '+SEASONS[worldState.season]+' · '+WEATHER[worldState.weather]));
 $('worldNote').textContent=indoor?'Interior: horário, estação e clima externos não alteram a masmorra.':'A mesa, os personagens e seus assentos não mudam com o cenário.';
 worldDirty=true;render();
}
for(const k of ['region','hour','season','weather']){$(k).value=worldState[k];$(k).onchange=changeWorld;}
for(const s of HIRELINGS){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.dataset.hireling=s.id;input.onchange=()=>{if(input.checked)hired.add(s.id);else hired.delete(s.id);render()};label.append(input,document.createTextNode(s.name));$('hirelings').append(label);}
$('showParty').checked=show;$('showParty').onchange=()=>{show=$('showParty').checked;for(const el of $('hirelings').querySelectorAll('input'))el.disabled=!show;render()};
changeWorld();select(selected);
const observer=new ResizeObserver(()=>render());observer.observe(arena);
const motion=matchMedia('(prefers-reduced-motion: reduce)');setInterval(()=>{if(!motion.matches){frame=(frame+1)%4;render();}},600);
