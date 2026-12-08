import {T,TILE} from '../map-01-5-1/model.mjs';
import {manualCamera,advanceStride} from '../oeste-rp0/controles.mjs';
import {DEFAULT_STATE} from '../../personagens/v1.0/palette.mjs';
import {drawSprite} from '../../personagens/v1.0/renderer.mjs';
import {ZONES,SITES,RESERVES,LOTS,JUNCTION,zoneAt,position,createTerrain,route,stepped,usefulArea,WALK_SPEED} from './modelo.mjs';
import {buildFarmPilot,paintFall,PILOT_POINTS,pilotPoint} from './piloto.mjs?v=2';
const $=id=>document.getElementById(id);
const dialog=$('geoLab'),canvas=$('geoCanvas'),ctx=canvas.getContext('2d');
const surface=document.createElement('canvas'),ground=surface.getContext('2d');
const pilotSurface=document.createElement('canvas');
const figure=document.createElement('canvas');figure.width=32;figure.height=40;
const character=figure.getContext('2d');
const map=createTerrain(),W=map.w*TILE,H=map.h*TILE;surface.width=W;surface.height=H;
const speed=WALK_SPEED;
const keys=new Map([['w','up'],['arrowup','up'],['s','down'],['arrowdown','down'],['a','left'],['arrowleft','left'],['d','right'],['arrowright','right']]);
const zooms=[.75,1,1.5,2,2.5];
const appearance={...DEFAULT_STATE,race:'human',body:'male',worldStride:true,scarf:false};
const held=new Set(),pointers=new Map();let pilot=false,raf=0,last=0,view=null,pos=position('praca'),zoom=1,overview=true,distance=0,carry=0,facing='down',frame=0,path=[],index=0,goal=null,location='';
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1});
function box(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
for(let y=0;y<map.h;y++)for(let x=0;x<map.w;x++){
 const t=map.cells[y*map.w+x],p=x*TILE,q=y*TILE,n=((x*57+y*103+x*y*19)%13);
 const col=t===T.tree?['#274737','#2b4d3b','#30543e'][n%3]:t===T.path?['#ba9767','#c3a274','#c9a77a'][n%3]:t===T.river||t===T.sea?['#38768c','#3b8092','#428797'][n%3]:t===T.field?'#76674c':t===T.building?'#6d5340':zoneAt(x,y)?.color||'#657e51';
 box(ground,col,p,q,TILE,TILE);
 if(t===T.tree&&n%5===0)box(ground,'#3a5c44',p+1,q+2,5,3);
 if((t===T.grass||t===T.sand)&&n%5===0)box(ground,t===T.grass?'#8da168':'#d3b88a',p+2,q+4,3,1);
}
for(const b of LOTS){
 const x=b.x*TILE,y=b.y*TILE,w=b.w*TILE,h=b.h*TILE;
 box(ground,'#222d27',x-2,y-3,w+4,h+5);
 box(ground,b.id==='mina'?'#53565b':b.id==='quartel'?'#536875':'#987451',x,y,w,h);
 box(ground,'#252b25',x+w/2-7,y+h-7,14,7);
}
for(const b of RESERVES){
 ground.save();ground.strokeStyle='#ecd99a';ground.lineWidth=2;ground.setLineDash([6,4]);
 ground.strokeRect((b.x+.25)*TILE,(b.y+.25)*TILE,(b.w-.5)*TILE,(b.h-.5)*TILE);ground.restore();
}
box(ground,'#9bd4dc',62*TILE,44*TILE,13,3);
let pilotReady=false;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function preparePilot(){
 if(pilotReady)return;
 pilotSurface.width=W;pilotSurface.height=H;
 const art=pilotSurface.getContext('2d');art.imageSmoothingEnabled=false;art.drawImage(surface,0,0);buildFarmPilot(art,map);pilotReady=true;
}
function localPosition(id){return position(id)??pilotPoint(map,id);}
function togglePilot(enabled){
 pilot=enabled;$('geoPilot').setAttribute('aria-pressed',String(pilot));
 $('geoPilotInfo').hidden=!pilot;canvas.dataset.pilot=String(pilot);
 for(const sel of [$('geoDest'),$('geoStart')]){
  if(pilot){for(const s of PILOT_POINTS)sel.add(new Option(s.name,s.id));}
  else for(const opt of [...sel.options])if(PILOT_POINTS.some(s=>s.id===opt.value))opt.remove();
 }
}

for(const s of SITES){$('geoDest').add(new Option(s.name,s.id));$('geoStart').add(new Option(s.name,s.id));}
$('geoMeasure').textContent='Área livre de teste (sem vias e obstáculos): '+['jogador','bento','marta'].map(id=>{
 const z=ZONES.find(a=>a.id===id);return (id==='jogador'?'Jogador':id==='bento'?'Bento':'Marta')+' '+usefulArea(map,z.id).toLocaleString('pt-BR');
}).join(' · ')+' células.';

$('geoDest').value='jogador';$('geoStart').value='praca';
function describe(){
 const z=zoneAt(pos.x,pos.y);const j=Math.hypot(pos.x-JUNCTION.at[0],pos.y-JUNCTION.at[1])<9;
 const next=z?.name??(j?JUNCTION.name:'Estrada entre regiões');
 if(location!==next){location=next;$('geoLocation').textContent=next;}
 $('geoDistance').textContent=fmt(distance)+' células percorridas';
 canvas.dataset.zone=z?.id??(j?'oeste':'estrada');canvas.dataset.x=pos.x.toFixed(2);canvas.dataset.y=pos.y.toFixed(2);canvas.dataset.zoom=view?.z??'';canvas.dataset.steps=String(distance);canvas.dataset.overview=String(overview);
}
function label(text,x,y,small=false){ctx.font=(small?'11':'13')+'px system-ui';ctx.textAlign='center';const w=ctx.measureText(text).width+12;box(ctx,'#1a2c23ed',x-w/2,y-13,w,18);ctx.fillStyle='#f9e8c7';ctx.fillText(text,x,y);}
function paint(){
 const w=canvas.width,h=canvas.height;if(!w||!h)return;
 ctx.imageSmoothingEnabled=false;box(ctx,'#15251f',0,0,w,h);
 if(overview){const z=Math.min((w-8)/W,(h-8)/H);view={z,x:(w-W*z)/2,y:(h-H*z)/2};}
 else view=manualCamera(w,h,map,pos,zooms[zoom]);
 const {x,y,z}=view,pt=(px,py)=>[x+px*TILE*z,y+py*TILE*z];
 ctx.drawImage(pilot&&!overview?pilotSurface:surface,x,y,W*z,H*z);
 if(pilot&&!overview){ctx.save();ctx.translate(x,y);ctx.scale(z,z);
  paintFall(ctx,map,reduceMotion.matches?0:last);
  ctx.restore();}

 if(path.length&&index<path.length){
  ctx.strokeStyle='#fff0aa';ctx.lineWidth=2;ctx.beginPath();
  ctx.moveTo(...pt(pos.x,pos.y));for(const p of path.slice(index))ctx.lineTo(...pt(p.x,p.y));ctx.stroke();
 }
 for(const a of ZONES){
  // Mobile overview uses short location names; the selected region retains its full name in the HUD.
  const names={jogador:'Jogador',bosque:'Bosque',praca:'Praça',bento:'Bento',marta:'Marta',praia:'Praia'};
  if(overview){const [px,py]=pt(a.x+a.w*.5,a.y+3.5);label(w<475?names[a.id]:a.name,px,py,w<475);}
 }
 if(overview){const [px,py]=pt(94,58);label(w<475?'Oeste':'Cruzamento Oeste',px,py,true);}
 else for(const a of LOTS){if(pilot&&a.id==='casa')continue;const [px,py]=pt(a.x+a.w/2,a.y+1);if(px>32&&px<w-32&&py>17&&py<h)label(a.name,px,py,true);}
 const [px,py]=pt(pos.x,pos.y);
 if(overview){ctx.fillStyle='#ffe094';ctx.strokeStyle='#1e3027';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,5,0,Math.PI*2);ctx.fill();ctx.stroke();}
 else{drawSprite(character,facing,frame===-1?'idle':'walk',Math.max(0,frame),appearance);box(ctx,'#182c2858',px-5*z,py-1*z,10*z,3*z);ctx.drawImage(figure,Math.round(px-8*z),Math.round(py-18*z),16*z,20*z);}
 describe();
}
function resize(){const r=canvas.getBoundingClientRect();canvas.width=Math.max(1,Math.round(r.width));canvas.height=Math.max(1,Math.round(r.height));paint();}
function clear(){held.clear();pointers.clear();}
function stopRoute(message){if(goal){goal=null;path=[];index=0;if(message)$('geoStatus').textContent=message;}}
function update(t){
 if(!dialog.open)return;
 const dt=last?Math.min((t-last)/1000,.05):0;last=t;
 const input=new Set([...held,...pointers.values()]);
 let dx=Number(input.has('right'))-Number(input.has('left')),dy=Number(input.has('down'))-Number(input.has('up'));
 if(dx||dy){stopRoute('Exploração livre.');overview=false;const mag=Math.hypot(dx,dy);dx*=speed*dt/mag;dy*=speed*dt/mag;}
 else if(goal){
  let p=path[index];
  while(p&&Math.hypot(p.x-pos.x,p.y-pos.y)<.025){index++;p=path[index];}
  if(!p){const name=goal.name;stopRoute('Chegou a '+name+' caminhando.');}
  else {dx=p.x-pos.x;dy=p.y-pos.y;const n=Math.hypot(dx,dy),step=Math.min(n,speed*dt);dx*=step/n;dy*=step/n;}
 }
 const prior=pos;
 if(dx||dy)pos=stepped(map,pos,dx,dy);
 const g=advanceStride(carry,{region:'terra',...prior},{region:'terra',...pos});frame=g.moving?g.frame:-1;carry=g.carry;if(g.direction)facing=g.direction;
 if(g.moving)distance+=Math.hypot(prior.x-pos.x,prior.y-pos.y);
 paint();raf=requestAnimationFrame(update);
}
function openGeography(){
 $('labPanel').close();dialog.showModal();resize();canvas.focus();last=0;raf=requestAnimationFrame(update);
}
function startPilot(){
 preparePilot();
 if(!pilot)togglePilot(true);
 stopRoute();overview=false;zoom=0;pos=localPosition('soleira');facing='up';distance=0;
 $('geoStart').value='soleira';$('geoDest').value='lago';
 $('geoStatus').textContent='Faça a pé o caminho da casa até o lago ou o Cruzamento Oeste.';
}
$('geoOpen').onclick=()=>{if(pilot)togglePilot(false);overview=true;openGeography();};
$('geoPilotOpen').onclick=()=>{startPilot();openGeography();};
$('geoPilot').onclick=()=>{
 if(pilot){if(PILOT_POINTS.some(s=>s.id===goal?.id))stopRoute();togglePilot(false);$('geoStatus').textContent='Planta sem a camada de arte.';}
 else {preparePilot();togglePilot(true);overview=false;$('geoStatus').textContent='Arte da fazenda habilitada; a posição não mudou.';}
 paint();
};
$('geoClose').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{cancelAnimationFrame(raf);clear();stopRoute();$('labToggle').focus();});
dialog.addEventListener('keydown',e=>{const k=keys.get(e.key.toLowerCase());if(k&&!/SELECT|INPUT|TEXTAREA/.test(e.target.tagName)){e.stopPropagation();e.preventDefault();held.add(k);}else if(['e','f'].includes(e.key.toLowerCase()))e.stopPropagation();});
window.addEventListener('keyup',e=>held.delete(keys.get(e.key.toLowerCase())));
window.addEventListener('blur',clear);
document.addEventListener('visibilitychange',clear);
for(const button of dialog.querySelectorAll('[data-geodir]')){
 button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);pointers.set(e.pointerId,button.dataset.geodir);e.preventDefault();};
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>pointers.delete(e.pointerId);
 button.onclick=e=>{if(e.detail!==0)return;const d=button.dataset.geodir,[dx,dy]={up:[0,-.65],down:[0,.65],left:[-.65,0],right:[.65,0]}[d];stopRoute();overview=false;const p=stepped(map,pos,dx,dy);distance+=Math.hypot(pos.x-p.x,pos.y-p.y);pos=p;facing=d;paint();};
}
$('geoOverview').onclick=()=>{overview=!overview;paint();};
$('geoPlus').onclick=()=>{overview=false;zoom=Math.min(zooms.length-1,zoom+1);paint();};
$('geoMinus').onclick=()=>{overview=false;zoom=Math.max(0,zoom-1);paint();};
$('geoRestart').onclick=()=>{pos=localPosition($('geoStart').value);distance=0;stopRoute();$('geoStatus').textContent='Ponto inicial escolhido para o teste.';paint();canvas.focus();};
$('geoGo').onclick=()=>{
 const id=$('geoDest').value,local=[...SITES,...PILOT_POINTS].find(s=>s.id===id);
 const next=route(map,pos,localPosition(id));
 if(!next){$('geoStatus').textContent='Não há caminho contínuo até esse ponto.';return;}
 path=next;index=0;goal=local;$('geoStatus').textContent='Caminhando até '+local.name+' · '+(next.length-1)+' células na rota.';
 canvas.focus();
};
new ResizeObserver(()=>{if(dialog.open)resize();}).observe(canvas);
