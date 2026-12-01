import {drawSprite as baseSprite} from '../v1.0/renderer.mjs';
import {drawSprite as combatSprite} from '../combate-c1/renderer.mjs';
import {DEFAULT_STATE,rect,mask,I} from '../v1.0/palette.mjs';
import {COMBAT_SPECS} from '../combate-c1/combat.mjs';
import {drawMestra,GESTURE_FRAMES} from '../combate-c2-2-3/hosts.mjs';
import {createStrikePlan,sampleStrike,createSwapPlan,sampleSwap} from '../combate-c2-4/motion.mjs';
import {combatPose} from '../combate-c1/combat.mjs';
import {createEffect,sampleEffect,paintEffect} from './effects.mjs';
import {drawRanged} from '../combate-c2-5/ranged.mjs';
const $=id=>document.getElementById(id);
const ctx=c=>c.getContext('2d');
const allies=[
 {id:'a1',name:'Bran',role:'Retaguarda',x:13,y:18,race:'dwarf',body:'male',shirt:1,hairColor:1,hp:48,mp:12,en:80},
 {id:'a2',name:'Lia',role:'Retaguarda',x:13,y:50,race:'elf',body:'female',hair:'long',hairColor:2,shirt:4,hp:39,mp:42,en:64},
 {id:'a3',name:'Nara',role:'Retaguarda',x:13,y:82,race:'human',body:'female',hair:'braid',shirt:2,hp:45,mp:34,en:73},
 {id:'a4',name:'Toren',role:'Frente',x:34,y:34,race:'human',body:'male',shirt:0,hp:62,mp:18,en:86},
 {id:'a5',name:'Ivo',role:'Frente',x:34,y:66,race:'elf',body:'male',shirt:3,hp:52,mp:25,en:78}
];
const enemies=[{id:'e1',name:'Goblin I',x:66,y:34,color:'#77924b'},{id:'e2',name:'Goblin II',x:66,y:66,color:'#849e55'},{id:'e3',name:'Xamã',x:87,y:50,color:'#658e6a'}];
const commands={attack:['Ataque físico','Escolha o alvo: a miniatura contorna as outras unidades, golpeia e retorna. Nenhum dano real.','strike'],skills:['Habilidades','Espaço reservado para as habilidades equipadas. Escolha um exemplo visual.','cast'],items:['Itens','Espaço reservado para os consumíveis disponíveis.',null],guard:['Defesa','Prévia da postura defensiva. Nenhuma regra é aplicada.','guard'],position:['Posição','Selecione outro aliado e confirme a prévia. As duas miniaturas trocam de base simultaneamente.','swap'],flee:['Fugir','Comando de interface ilustrativo, sem saída de combate.',null]};
const state={active:'a4',target:'e1',command:null,action:null,frame:0,playing:false,swapTarget:null,healTarget:null};
let running=0,motionFrame=0,moving=null,fx=null;const nodes=new Map;
const opts=u=>({...DEFAULT_STATE,...u,scarf:false,blink:false});
function forest(){
 const canvas=$('terrain'),board=$('board'),w=Math.max(100,Math.round((board.clientWidth||960)/3)),h=Math.max(64,Math.round((board.clientHeight||540)/3));
 canvas.width=w;canvas.height=h;const c=ctx(canvas);let seed=12;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const hostHeight=Math.round(($('hosts').clientHeight||110)/Math.max(1,board.clientHeight||540)*h);
 const horizon=Math.max(7,Math.min(Math.round(h*.20),Math.round(hostHeight*.34)));
 rect(c,'#82ad9f',0,0,w,horizon);rect(c,'#456c47',0,Math.max(0,horizon-7),w,7);rect(c,'#6b884d',0,horizon,w,h-horizon);
 for(let i=0;i<Math.ceil(w/11);i++){const x=Math.floor(rand()*w),size=6+Math.floor(rand()*6),foot=horizon+Math.floor(rand()*3);rect(c,'#514933',x,Math.max(0,foot-size),2,size);rect(c,'#365c3e',x-size,Math.max(0,foot-size*2),size*2+2,Math.min(foot,size*2));rect(c,'#47764a',x-size+2,Math.max(0,foot-size*2+1),size*2-2,Math.min(foot,size+2));}
 for(let y=horizon;y<h;y++){const t=(y-horizon)/Math.max(1,h-horizon),width=Math.round(w*(.19+.40*t)),x=Math.floor((w-width)/2);rect(c,y%5===0?'#a9a76c':'#b6b47b',x,y,width,1);}
 for(let i=0;i<Math.round(w*h/32);i++){const x=Math.floor(rand()*w),y=horizon+Math.floor(rand()*(h-horizon));rect(c,['#789651','#9da767','#668a4c','#c0b77d'][Math.floor(rand()*4)],x,y,1+Math.floor(rand()*2),1);}
}
function goblin(c,u){c.clearRect(0,0,32,40);const colors={i:I,g:u.color,h:'#b8c77b',s:'#536638',r:'#7b4840',m:'#b3875e',e:'#e6cc80'};
 mask(c,6,7,['....iiiiiiii....','..iigggggggii...','iiigghhhhhggi...','iggggggggggggi..','..iggggegggggi..','..iggggiggggii..','...iggggggii....','....iiiiii......'],colors);
 mask(c,9,16,['..iiiiii..','.irrrrrri.','irrrrrrrri','irrrrrrrri','imrrrrrrmi','.iiiiiiii.','.immimmi..','immmimmm i'.replace(' ',''),'iiii.iiii.'],colors);
 rect(c,I,7,20,4,5);rect(c,u.color,8,21,2,3);rect(c,'#bca58a',5,15,2,9);rect(c,I,4,24,5,2);
}
function drawUnit(u,c,enemy=false){if(enemy)goblin(c,u);else if(moving?.poses[u.id]){const p=moving.poses[u.id];(p.action==='strike'?combatSprite:baseSprite)(c,p.dir,p.action,p.frame,opts(u));}else if(state.playing&&state.action!=='swap'&&u.id===state.active){const dir=fx?.dir||'right';if(state.action==='arrow')drawRanged(c,dir,state.frame,opts(u));else combatSprite(c,dir,state.action,state.frame,opts(u));}else baseSprite(c,'right','idle',0,opts(u));}
function buildUnits(){for(const [side,rows] of [['ally',allies],['enemy',enemies]])for(const u of rows){const b=document.createElement('button');b.className='unit';b.dataset.side=side;b.dataset.id=u.id;b.style.left=u.x+'%';b.style.top=u.y+'%';b.setAttribute('aria-label',(side==='ally'?'Aliado ':'Inimigo ')+u.name);const c=document.createElement('canvas');c.width=32;c.height=40;const figure=document.createElement('span');figure.className='figure';if(side==='ally'){const support=document.createElement('span');support.className='pedestal';support.setAttribute('aria-hidden','true');figure.append(support);const shadow=document.createElement('span');shadow.className='travel-shadow';shadow.setAttribute('aria-hidden','true');figure.append(shadow);}figure.append(c);const label=document.createElement('span');label.className='unit-name';label.textContent=u.name;b.append(figure,label);b.onclick=()=>{stop();if(side==='ally'&&state.command==='position'){if(u.id!==state.active)state.swapTarget=u.id;}else if(side==='ally'&&state.action==='heal'){state.healTarget=u.id;}else if(side==='ally'){state.active=u.id;state.swapTarget=null;}else state.target=u.id;render();};$('units').append(b);nodes.set(u.id,{b,c,u,enemy:side==='enemy'});}}

function layout(){
 const field=$('battleField'),w=field.clientWidth,h=field.clientHeight;
 const fieldKey=w+'x'+h;if((moving||fx)&&layout.fieldKey!==fieldKey){stop();render();}layout.fieldKey=fieldKey;const layer=$('effects');if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
 if(w>0&&h>0){
  // Three rear-row figures fit even at the smallest supported heights.
  const size=Math.max(22,Math.min(88,Math.floor((h*.30-19)/1.40),Math.floor(w*.115)));
  field.style.setProperty('--figure-size',size+'px');
  for(const n of nodes.values()){
   const figure=n.c.parentElement;
   figure.style.width=size+'px';figure.style.height=(size*1.25)+'px';
   figure.style.minWidth=size+'px';figure.style.minHeight=(size*1.25)+'px';
   n.c.style.width=size+'px';n.c.style.height=(size*1.25)+'px';
  }
 }
 const board=$('board'),key=board.clientWidth+'x'+board.clientHeight;
 if(key!==layout.last){layout.last=key;forest();}
}

function render(){
 const u=allies.find(a=>a.id===state.active),e=enemies.find(a=>a.id===state.target);
 for(const [id,n] of nodes){n.b.setAttribute('aria-pressed',String(id===state.active||(state.command!=='position'&&state.action!=='heal'&&id===state.target)));n.b.dataset.swapTarget=String(state.command==='position'&&id===state.swapTarget);n.b.dataset.healTarget=String(state.action==='heal'&&id===state.healTarget);drawUnit(n.u,ctx(n.c),n.enemy);}
 baseSprite(ctx($('portrait')),'down','idle',0,opts(u));
 $('activeName').textContent=u.name;$('activeRole').textContent=u.role;$('targetName').textContent=state.command==='position'?'Troca: '+(allies.find(a=>a.id===state.swapTarget)?.name||'—'):state.action==='heal'?'Cura: '+(allies.find(a=>a.id===state.healTarget)?.name||u.name):'Alvo: '+e.name;
 $('vitals').replaceChildren();for(const [name,v,max,col] of [['HP',u.hp,70,'#b56859'],['MP',u.mp,50,'#739ac7'],['EN',u.en,100,'#a3b569']]){const el=document.createElement('div');el.className='vital';const labels=document.createElement('div');const l=document.createElement('span');l.textContent=name;const r=document.createElement('span');r.textContent=v+'/'+max;labels.append(l,r);const bar=document.createElement('span');bar.className='bar';const fill=document.createElement('i');fill.style.width=v/max*100+'%';fill.style.background=col;bar.append(fill);el.append(labels,bar);$('vitals').append(el);}
 for(const b of $('commands').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.command===state.command));
 for(const b of $('options').children)if(b.dataset.swap)b.setAttribute('aria-pressed',String(b.dataset.swap===state.swapTarget));$('preview').disabled=!state.action||state.playing||(state.action==='swap'&&!state.swapTarget);
}
function choose(cmd){stop();state.command=cmd;state.swapTarget=null;state.healTarget=null;const [title,description,action]=commands[cmd];state.action=action;$('contextTitle').textContent=title;$('contextText').textContent=description;$('options').replaceChildren();
 if(cmd==='skills'){for(const [id,label] of [['cast','Conjuração'],['heal','Cura'],['strike','Golpe'],['arrow','Disparo de arco']]){const b=document.createElement('button');b.textContent=label;b.dataset.demo=id;b.setAttribute('aria-pressed',String(id===state.action));b.onclick=()=>{stop();state.action=id;state.healTarget=id==='heal'?state.active:null;$('contextText').textContent=id==='heal'?'Selecione um aliado para receber a cura (ou o próprio personagem).':id==='arrow'?'Selecione um inimigo. A flecha parte do arco, sem sair da base.':id==='cast'?'Selecione um inimigo. A energia é liberada no quadro de conjuração.':'Golpe corpo a corpo com deslocamento.';for(const x of $('options').children)x.setAttribute('aria-pressed',String(x.dataset.demo===id));render()};$('options').append(b);}}
 if(cmd==='position'){for(const a of allies.filter(x=>x.id!==state.active)){const b=document.createElement('button');b.textContent=a.name;b.dataset.swap=a.id;b.onclick=()=>{stop();state.swapTarget=a.id;render()};$('options').append(b);}}
 $('narration').textContent='Comando selecionado: '+title+'. Inspecione a ação na miniatura.';render();
}

function stop(){
 running++;if(motionFrame)cancelAnimationFrame(motionFrame);motionFrame=0;
 if(moving){for(const id of Object.keys(moving.poses)){const n=nodes.get(id);n.b.dataset.moving='false';n.b.style.setProperty('--move-x','0px');n.b.style.setProperty('--move-y','0px');}
 if(moving.target)nodes.get(moving.target).b.dataset.impact='false';moving=null;}
 if(fx){const n=nodes.get(fx.target);n.b.dataset.impact='false';n.b.dataset.healing='false';fx=null;}const layer=$('effects');ctx(layer).clearRect(0,0,layer.width,layer.height);layer.dataset.phase='idle';
 state.playing=false;state.frame=0;
}
function geometry(){
 const field=$('battleField'),f=field.getBoundingClientRect(),points=new Map;let size=0;
 for(const [id,n] of nodes){const c=n.c.getBoundingClientRect();size=c.width;points.set(id,{x:c.left+c.width/2-f.left,y:c.top+c.height*(n.enemy?.625:.9)-f.top});}
 return {points,size,bounds:{left:size*.48,right:f.width-size*.48,top:size*.65,bottom:f.height-size*.04}};
}
function updatePose(id,p){
 const n=nodes.get(id);moving.poses[id]=p;n.b.style.setProperty('--move-x',p.x.toFixed(2)+'px');n.b.style.setProperty('--move-y',p.y.toFixed(2)+'px');drawUnit(n.u,ctx(n.c));
}
function startMotion(poses,target=null){state.playing=true;moving={poses,target};for(const id of Object.keys(poses))nodes.get(id).b.dataset.moving='true';render();}
function preview(){
 if(!state.action||state.playing)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(state.action==='swap'){if(state.swapTarget)playSwap(reduce);return;}
 if(['arrow','cast','heal'].includes(state.action)){playEffect(reduce);return;}
 if(state.action==='strike'&&!reduce){playStrike();return;}
 stop();const token=running;state.playing=true;const spec=COMBAT_SPECS[state.action];state.frame=reduce?spec.contact:0;render();
 if(reduce){state.playing=false;$('preview').disabled=false;return;}
 function next(){if(token!==running)return;if(state.frame===spec.times.length-1){stop();render();return;}state.frame++;render();setTimeout(next,spec.times[state.frame]);}setTimeout(next,spec.times[0]);
}

function playEffect(reduce){
 stop();layout();const token=running,kind=state.action,actor=nodes.get(state.active),target=nodes.get(kind==='heal'?(state.healTarget||state.active):state.target);
 const f=$('battleField').getBoundingClientRect(),a=actor.c.getBoundingClientRect(),b=target.c.getBoundingClientRect(),dir=b.left+b.width/2<a.left+a.width/2?'left':'right';
 const action=kind==='arrow'?'cast':kind,spec=COMBAT_SPECS[action],hand=combatPose(dir,action,spec.contact,opts(actor.u)).nearHand;
 const from={x:a.left-f.left+(hand.x+.5)*a.width/32,y:a.top-f.top+(hand.y+.5)*a.height/40};
 const to={x:b.left-f.left+b.width/2,y:b.top-f.top+b.height*(target.enemy?.43:.60)};
 const plan=createEffect(kind,from,to,a.width,spec.times,spec.contact);fx={target:target.u.id,dir};state.playing=true;state.frame=reduce?spec.contact:0;render();
 const verb=kind==='heal'?'cura':kind==='arrow'?'dispara contra':'conjura contra';
 $('narration').textContent=actor.u.name+' '+verb+' '+target.u.name+'.';
 const layer=$('effects'),c=ctx(layer);
 function paint(s){layer.dataset.phase=s.phase;paintEffect(c,plan,s);target.b.dataset.impact=String(kind!=='heal'&&s.phase==='impact');target.b.dataset.healing=String(kind==='heal'&&s.phase==='impact');}
 if(reduce){paint(sampleEffect(plan,plan.arrival));state.playing=false;$('preview').disabled=false;return;}
 const rate=$('slowEffects').checked?.5:1;
 let started=null;
 function tick(now){if(token!==running||!fx)return;if(started===null)started=now;
  const s=sampleEffect(plan,(now-started)*rate);if(s.done){stop();layer.dataset.phase='done';$('narration').textContent='Ação visual concluída.';render();return;}
  state.frame=s.frame;drawUnit(actor.u,ctx(actor.c));paint(s);motionFrame=requestAnimationFrame(tick);
 }
 motionFrame=requestAnimationFrame(tick);
}

function playStrike(){
 stop();layout();const token=running,n=nodes.get(state.active),target=nodes.get(state.target),g=geometry();
 const obs=[...g.points].filter(([id])=>id!==n.u.id).map(([,p])=>p);
 const plan=createStrikePlan(g.points.get(n.u.id),g.points.get(target.u.id),g.size,COMBAT_SPECS.strike.times,obs,g.bounds);
 if(!plan){$('narration').textContent='Não há caminho visual livre para este alvo.';render();return;}
 startMotion({[n.u.id]:sampleStrike(plan,0)},target.u.id);
 let started=null,lastPhase='';
 function tick(now){
  if(token!==running||!moving)return;if(started===null)started=now;
  const pose=sampleStrike(plan,now-started);
  if(pose.done){stop();$('narration').textContent=n.u.name+' retornou ao suporte.';render();return;}
  updatePose(n.u.id,pose);target.b.dataset.impact=String(pose.phase==='strike'&&pose.frame===COMBAT_SPECS.strike.contact);
  if(lastPhase!==pose.phase){lastPhase=pose.phase;$('narration').textContent=pose.phase==='strike'?n.u.name+' ataca '+target.u.name+'!':(pose.phase==='return'?n.u.name+' retorna à base.':n.u.name+' avança até o inimigo.');}
  motionFrame=requestAnimationFrame(tick);
 }
 motionFrame=requestAnimationFrame(tick);
}
function exchange(a,b){
 // Commit only once both have arrived. The five occupied slot coordinates
 // remain identical; the character identities and roles change slots.
 [a.x,b.x]=[b.x,a.x];[a.y,b.y]=[b.y,a.y];[a.role,b.role]=[b.role,a.role];
 for(const u of [a,b]){const n=nodes.get(u.id);n.b.style.left=u.x+'%';n.b.style.top=u.y+'%';}
 $('narration').textContent=a.name+' e '+b.name+' trocaram de posição.';render();
}
function playSwap(reduce){
 stop();layout();const token=running,a=nodes.get(state.active).u,b=nodes.get(state.swapTarget)?.u;if(!b||a===b)return;
 if(reduce){exchange(a,b);return;}
 const g=geometry(),obs=[...g.points].filter(([id])=>id!==a.id&&id!==b.id).map(([,p])=>p);
 const plan=createSwapPlan(g.points.get(a.id),g.points.get(b.id),g.size,obs,g.bounds);
 if(!plan){$('narration').textContent='Não há caminho visual livre para esta troca.';render();return;}
 const [pa,pb]=sampleSwap(plan,0);startMotion({[a.id]:pa,[b.id]:pb});
 $('narration').textContent=a.name+' e '+b.name+' saem dos suportes.';
 let started=null;
 function tick(now){if(token!==running||!moving)return;if(started===null)started=now;const [p,q]=sampleSwap(plan,now-started);
  if(p.done){stop();exchange(a,b);return;}
  updatePose(a.id,p);updatePose(b.id,q);motionFrame=requestAnimationFrame(tick);
 }
 motionFrame=requestAnimationFrame(tick);
}

let gestureToken=0;
function commandGesture(){
 const token=++gestureToken,b=$('gmGesture');b.disabled=true;
 $('narration').textContent='Inimigos, preparem-se para atacar!';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced){drawMestra(ctx($('gm')),3);b.disabled=false;return;}
 let i=0;function step(){if(token!==gestureToken)return;drawMestra(ctx($('gm')),GESTURE_FRAMES[i]);i++;if(i<GESTURE_FRAMES.length)setTimeout(step,170);else b.disabled=false;}step();
}
$('gmGesture').onclick=commandGesture;drawMestra(ctx($('gm')),1);
baseSprite(ctx($('player')),'down','idle',0,{...DEFAULT_STATE,race:'human',body:'male',hair:'swept',hairColor:0,shirt:0,scarf:true});buildUnits();layout();if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(layout);observer.observe($('board'));observer.observe($('battleField'));}window.addEventListener('resize',layout);for(const b of $('commands').querySelectorAll('button'))b.onclick=()=>choose(b.dataset.command);$('preview').onclick=preview;$('slowEffects').onchange=()=>{if(fx){stop();render();}};render();
