import {W,H,TILE,T,SPAWN,LOTS,POINTS,SPEED,makeMap,tile,walkable,canStand,route,metrics,move} from '../map-00/model.mjs';
import {camera,drawGround,layersFor,drawDepth,SPRITE_SCALE} from './world-view.mjs';
import {drawSprite} from '../../personagens/v1.0/renderer.mjs';
import {DEFAULT_STATE} from '../../personagens/v1.0/palette.mjs';
const $=id=>document.getElementById(id),canvas=$('map'),ctx=canvas.getContext('2d'),stage=canvas.parentElement,panel=$('labPanel');
const bg=document.createElement('canvas');bg.width=W*TILE;bg.height=H*TILE;const bc=bg.getContext('2d');
const ground=document.createElement('canvas');ground.width=W*TILE;ground.height=H*TILE;const gc=ground.getContext('2d');let layers=[];
const sprite=document.createElement('canvas');sprite.width=32;sprite.height=40;const sc=sprite.getContext('2d');
const actor={...DEFAULT_STATE,race:'human',body:'male',scarf:false};let map=makeMap(),pos={x:87.5,y:82.5},overview=false,path=null,auto=false,next=0,dir='down',frame=0,last=0,travel=0,view=null;
const keys=new Set(),touch=new Set(),keyDir={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
const colors=['#80975d','#bfaa7b','#719ba9','#4e829d','#ddca96','#c8b48d','#527849','#94704c','#94714c','#d8cba4','#aa8357','#a4b77e'];
const rng=(x,y)=>((Math.imul(x+17,73856093)^Math.imul(y+9,19349663))>>>0)%101;
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h);}
function redraw(){drawGround(gc,map,$('collision').checked);layers=layersFor(map);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=tile(map,x,y),px=x*TILE,py=y*TILE;rect(bc,colors[t],px,py,TILE,TILE);const v=rng(x,y);
 if(t===T.grass||t===T.reserve){if(v<22)rect(bc,'#6e8650',px+2,py+4,3,1);}
 if(t===T.river||t===T.sea){if(v<24)rect(bc,'#a3c4ca',px+1,py+3,5,1);}
 if(t===T.bridge||t===T.pier){rect(bc,'#684e37',px,py+7,8,1);rect(bc,'#bf9b65',px+1,py+1,6,1);}
 if(t===T.field){rect(bc,'#74543b',px,py+5,8,2);rect(bc,'#9ba75f',px+2,py+2,3,2);}
 if(t===T.tree){rect(bc,'#48613a',px,py,8,8);rect(bc,'#789957',px+1,py+1,5,4);}
 if($('collision').checked&&!walkable(map,x,y))rect(bc,'#a84947',px+3,py+3,2,2);
 }for(const l of LOTS){const x=l.x*TILE,y=l.y*TILE,w=l.w*TILE,h=l.h*TILE;bc.strokeStyle='#765b42';bc.lineWidth=3;bc.strokeRect(x+1,y+1,w-2,h-2);rect(bc,'#a47d55',x+4,y+4,w-8,5);rect(bc,'#efddb6',l.ex*TILE+2,l.ey*TILE+2,4,4);}
 // The oak is a large landmark, not final tree art. Its collision footprint stays in the model.
 const x=87*TILE+4,y=74*TILE+4;rect(bc,'#78553a',x-5,y-8,10,21);bc.fillStyle='#42683e';bc.beginPath();bc.ellipse(x,y-8,28,24,0,0,Math.PI*2);bc.fill();bc.fillStyle='#779956';bc.beginPath();bc.ellipse(x-9,y-16,16,13,0,0,Math.PI*2);bc.fill();
 if(map.forest==='restored'){const y=30*TILE;rect(bc,'#e2c18a',82*TILE,y-15,2,42);rect(bc,'#e2c18a',87*TILE-2,y-15,2,42);}
}
function size(){const r=stage.getBoundingClientRect();const w=Math.max(1,Math.floor(r.width)),h=Math.max(1,Math.floor(r.height));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.imageSmoothingEnabled=false;}
function calcView(){if(!overview)return camera(canvas.width,canvas.height,pos,Number($('zoom').value));const z=Math.min(canvas.width/bg.width,canvas.height/bg.height);return {z,x:(canvas.width-bg.width*z)/2,y:(canvas.height-bg.height*z)/2};}
function paint(moving=false){view=calcView();const {x,y,z}=view;ctx.fillStyle='#192924';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(overview?bg:ground,x,y,bg.width*z,bg.height*z);
 if(path){ctx.strokeStyle='#f7db7d';ctx.lineWidth=overview?2:3;ctx.beginPath();path.forEach((p,i)=>{const a=x+p.x*TILE*z,b=y+p.y*TILE*z;i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.stroke();}
 if($('labels').checked){ctx.font=(overview?10:13)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const names=overview?[{name:'BOSQUE',x:40,y:12},{name:'FAZENDA',x:17,y:49},{name:'ALDEIA',x:87,y:37},{name:'PRAÇA',x:87,y:85},{name:'PRAIA',x:47,y:130},{name:'CAIS',x:87,y:146},{name:'EXPANSÃO LESTE',x:156,y:68},{name:'Lago do bosque',x:116,y:24},{name:'Lago da fazenda',x:29,y:77},{name:'Ponte do bosque',x:84,y:34},{name:'Futura ponte',x:133,y:76}]:POINTS.filter(p=>Math.hypot(p.x-pos.x,p.y-pos.y)<12);
 for(const p of names){const px=x+p.x*TILE*z,py=y+p.y*TILE*z;if(px<0||py<0||px>canvas.width||py>canvas.height)continue;const w=ctx.measureText(p.name).width+8;rect(ctx,'#24312be8',px-w/2,py-8,w,16);ctx.fillStyle='#f7e9c6';ctx.fillText(p.name,px,py);}
 }
 sc.clearRect(0,0,32,40);drawSprite(sc,dir,moving?'walk':'idle',frame%4,actor);const px=x+pos.x*TILE*z,py=y+pos.y*TILE*z;if(overview){const ss=Math.max(.45,z);ctx.drawImage(sprite,px-16*ss,py-36*ss,32*ss,40*ss);}else{canvas.dataset.drawn=String(drawDepth(ctx,layers,pos,sprite,view,canvas.width,canvas.height));}canvas.dataset.zoom=String(z);
 if(overview){ctx.strokeStyle='#fff3b0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,5,0,Math.PI*2);ctx.stroke();}
 canvas.dataset.x=pos.x.toFixed(3);canvas.dataset.y=pos.y.toFixed(3);canvas.dataset.east=String(map.east);canvas.dataset.forest=map.forest;canvas.dataset.overview=String(overview);
 $('position').textContent='Posição: '+Math.floor(pos.x)+', '+Math.floor(pos.y);$('location').textContent=pos.y>=126?'Litoral':pos.y<33?'Bosque':pos.x>143?'Expansão oriental':pos.x<43?'Fazenda':'Aldeia';
}
function clearMove(){keys.clear();touch.clear();}
function setOverview(v){overview=v;$('overview').setAttribute('aria-pressed',String(v));$('follow').setAttribute('aria-pressed',String(!v));paint();}
function selectRoute(walk=false){const p=POINTS.find(p=>p.id===$('destination').value);path=route(map,pos,p);auto=Boolean(path&&walk);next=0;$('routeTitle').textContent=p.name;const m=metrics(path,Number($('scale').value));$('routeStats').textContent=m?m.tiles+' células · '+m.seconds.toFixed(1).replace('.',',')+' s estimados · '+m.dayPercent.toFixed(2).replace('.',',')+'% de um dia':'Sem acesso na configuração atual.';if(auto)setOverview(false);paint();}
function cancelRoute(){auto=false;path=null;next=0;}
function changeMap(){const candidate=makeMap({east:$('eastBridge').checked,forest:$('forestBridge').value});const stranded=!route(candidate,pos,SPAWN);if(stranded||!canStand(candidate,pos.x,pos.y))pos={...SPAWN};map=candidate;cancelRoute();redraw();selectRoute(false);}
function update(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;let dx=0,dy=0;const input=new Set([...keys,...touch]);if(!panel.open){dx=Number(input.has('right'))-Number(input.has('left'));dy=Number(input.has('down'))-Number(input.has('up'));}
 if(dx||dy){cancelRoute();setOverviewIfNeeded();const d=Math.hypot(dx,dy);dx/=d;dy/=d;}
 else if(auto&&path&&!panel.open){while(next<path.length&&Math.hypot(path[next].x-pos.x,path[next].y-pos.y)<.035)next++;if(next>=path.length){auto=false;$('routeStats').textContent+=' · Chegou ao destino.';}else{const q=path[next],d=Math.hypot(q.x-pos.x,q.y-pos.y),s=Math.min(d,SPEED*dt/Number($('scale').value));dx=(q.x-pos.x)/d*s;dy=(q.y-pos.y)/d*s;}}
 const before=pos;let speed=SPEED*dt/Number($('scale').value);if(auto)speed=1;
 if(dx||dy){dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';pos=move(map,pos,dx*speed,dy*speed);}
 const moving=Math.hypot(pos.x-before.x,pos.y-before.y)>.0001;if(moving){travel+=dt;frame=Math.floor(travel/.14)%4;}else frame=0;
 paint(moving);requestAnimationFrame(update);
}
function setOverviewIfNeeded(){if(overview){overview=false;$('overview').setAttribute('aria-pressed','false');$('follow').setAttribute('aria-pressed','true');}}
for(const p of POINTS){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;$('destination').append(o);}$('destination').value='plaza';
$('overview').onclick=()=>setOverview(true);$('follow').onclick=()=>setOverview(false);$('measure').onclick=()=>selectRoute();$('go').onclick=()=>{selectRoute(true);panel.close();};
$('reset').onclick=()=>{pos={...SPAWN};cancelRoute();clearMove();$('routeTitle').textContent='Exploração livre';$('routeStats').textContent='WASD, setas ou controles de direção.';paint();};
for(const id of ['eastBridge','forestBridge'])$(id).onchange=changeMap;$('scale').onchange=()=>{cancelRoute();selectRoute();};$('zoom').onchange=()=>paint();$('collision').onchange=()=>{redraw();paint();};
$('labToggle').onclick=()=>{clearMove();panel.showModal();$('labToggle').setAttribute('aria-expanded','true');};$('labClose').onclick=()=>panel.close();panel.addEventListener('close',()=>{$('labToggle').setAttribute('aria-expanded','false');$('labToggle').focus();});
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};document.addEventListener('fullscreenchange',()=>{$('fullscreen').setAttribute('aria-pressed',String(!!document.fullscreenElement));});
window.addEventListener('keydown',e=>{const k=keyDir[e.key]||keyDir[e.key.toLowerCase()];if(k&&!panel.open&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();keys.add(k);}});window.addEventListener('keyup',e=>{const k=keyDir[e.key]||keyDir[e.key.toLowerCase()];if(k)keys.delete(k);});window.addEventListener('blur',clearMove);document.addEventListener('visibilitychange',clearMove);
for(const b of document.querySelectorAll('[data-dir]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.add(b.dataset.dir);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>touch.delete(b.dataset.dir));}
$('sample').onchange=()=>{const p=POINTS.find(p=>p.id===$('sample').value);if(!p)return;const target={x:p.x+.5,y:p.y+.5};if(route(map,SPAWN,target)&&canStand(map,target.x,target.y)){pos=target;clearMove();cancelRoute();$('routeTitle').textContent=p.name+' · amostra';$('routeStats').textContent='Posição de inspeção visual (teste).';setOverview(false);panel.close();}$('sample').value='';};
$('overview').setAttribute('aria-pressed','false');$('follow').setAttribute('aria-pressed','true');new ResizeObserver(()=>{size();paint();}).observe(stage);size();redraw();paint();requestAnimationFrame(update);
