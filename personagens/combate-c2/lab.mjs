import {drawSprite as baseSprite} from '../v1.0/renderer.mjs';
import {drawSprite as combatSprite} from '../combate-c1/renderer.mjs';
import {DEFAULT_STATE,rect,mask,I} from '../v1.0/palette.mjs';
import {COMBAT_SPECS} from '../combate-c1/combat.mjs';
const $=id=>document.getElementById(id);
const ctx=c=>c.getContext('2d');
const allies=[
 {id:'a1',name:'Bran',role:'Retaguarda',x:10,y:26,race:'dwarf',body:'male',shirt:1,hairColor:1,hp:48,mp:12,en:80},
 {id:'a2',name:'Lia',role:'Retaguarda',x:10,y:55,race:'elf',body:'female',hair:'long',hairColor:2,shirt:4,hp:39,mp:42,en:64},
 {id:'a3',name:'Nara',role:'Retaguarda',x:10,y:84,race:'human',body:'female',hair:'braid',shirt:2,hp:45,mp:34,en:73},
 {id:'a4',name:'Toren',role:'Frente',x:30,y:41,race:'human',body:'male',shirt:0,hp:62,mp:18,en:86},
 {id:'a5',name:'Ivo',role:'Frente',x:30,y:70,race:'elf',body:'male',shirt:3,hp:52,mp:25,en:78}
];
const enemies=[{id:'e1',name:'Goblin I',x:70,y:41,color:'#77924b'},{id:'e2',name:'Goblin II',x:70,y:70,color:'#849e55'},{id:'e3',name:'Xamã',x:90,y:55,color:'#658e6a'}];
const commands={attack:['Ataque físico','Selecione um inimigo. Esta prévia não aplica dano.','strike'],skills:['Habilidades','Espaço reservado para as habilidades equipadas. Escolha um exemplo visual.','cast'],items:['Itens','Espaço reservado para os consumíveis disponíveis.',null],guard:['Defesa','Prévia da postura defensiva. Nenhuma regra é aplicada.','guard'],position:['Posição','A formação é ilustrativa; nenhuma troca tática é executada.',null],flee:['Fugir','Comando de interface ilustrativo, sem saída de combate.',null]};
const state={active:'a4',target:'e1',command:null,action:null,frame:0,playing:false};
let running=0;const nodes=new Map;
const opts=u=>({...DEFAULT_STATE,...u,scarf:false,blink:false});
function forest(){
 const c=ctx($('terrain'));let seed=12;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 rect(c,'#5a8581',0,0,320,20);rect(c,'#87bba3',0,0,320,12);rect(c,'#476e49',0,16,320,39);rect(c,'#68874a',0,48,320,84);
 for(let i=0;i<28;i++){const x=Math.floor(rand()*320),y=16+Math.floor(rand()*24);rect(c,'#4c4631',x,y,3,28);rect(c,'#355c3e',x-12,y-13,26,24);rect(c,'#426d41',x-9,y-14,19,19);rect(c,'#638d4c',x-8,y-12,12,7);}
 for(let y=53;y<132;y++){let w=75+Math.round((y-53)*1.8);let x=160-Math.floor(w/2);rect(c,y%4===0?'#a8aa66':'#b6b478',x,y,w,1);}
 for(let i=0;i<480;i++){const x=Math.floor(rand()*320),y=52+Math.floor(rand()*80);rect(c,['#7e9a53','#9ea663','#6e904e','#c0b77d'][Math.floor(rand()*4)],x,y,2,1);}
}
function goblin(c,u){c.clearRect(0,0,32,40);const colors={i:I,g:u.color,h:'#b8c77b',s:'#536638',r:'#7b4840',m:'#b3875e',e:'#e6cc80'};
 mask(c,6,7,['....iiiiiiii....','..iigggggggii...','iiigghhhhhggi...','iggggggggggggi..','..iggggegggggi..','..iggggiggggii..','...iggggggii....','....iiiiii......'],colors);
 mask(c,9,16,['..iiiiii..','.irrrrrri.','irrrrrrrri','irrrrrrrri','imrrrrrrmi','.iiiiiiii.','.immimmi..','immmimmm i'.replace(' ',''),'iiii.iiii.'],colors);
 rect(c,I,7,20,4,5);rect(c,u.color,8,21,2,3);rect(c,'#bca58a',5,15,2,9);rect(c,I,4,24,5,2);
}
function drawUnit(u,c,enemy=false){if(enemy)goblin(c,u);else if(state.playing&&u.id===state.active)combatSprite(c,'right',state.action,state.frame,opts(u));else baseSprite(c,'right','idle',0,opts(u));}
function buildUnits(){for(const [side,rows] of [['ally',allies],['enemy',enemies]])for(const u of rows){const b=document.createElement('button');b.className='unit';b.dataset.side=side;b.dataset.id=u.id;b.style.left=u.x+'%';b.style.top=u.y+'%';b.setAttribute('aria-label',(side==='ally'?'Aliado ':'Inimigo ')+u.name);const c=document.createElement('canvas');c.width=32;c.height=40;const label=document.createElement('span');label.textContent=u.name;b.append(c,label);b.onclick=()=>{stop();if(side==='ally')state.active=u.id;else state.target=u.id;render();};$('units').append(b);nodes.set(u.id,{b,c,u,enemy:side==='enemy'});}}
function render(){
 const u=allies.find(a=>a.id===state.active),e=enemies.find(a=>a.id===state.target);
 for(const [id,n] of nodes){n.b.setAttribute('aria-pressed',String(id===state.active||id===state.target));drawUnit(n.u,ctx(n.c),n.enemy);}
 baseSprite(ctx($('portrait')),'down','idle',0,opts(u));
 $('activeName').textContent=u.name;$('activeRole').textContent=u.role;$('targetName').textContent='Alvo: '+e.name;
 $('vitals').replaceChildren();for(const [name,v,max,col] of [['HP',u.hp,70,'#b56859'],['MP',u.mp,50,'#739ac7'],['EN',u.en,100,'#a3b569']]){const el=document.createElement('div');el.className='vital';const labels=document.createElement('div');const l=document.createElement('span');l.textContent=name;const r=document.createElement('span');r.textContent=v+'/'+max;labels.append(l,r);const bar=document.createElement('span');bar.className='bar';const fill=document.createElement('i');fill.style.width=v/max*100+'%';fill.style.background=col;bar.append(fill);el.append(labels,bar);$('vitals').append(el);}
 for(const b of $('commands').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.command===state.command));
 $('preview').disabled=!state.action||state.playing;
}
function choose(cmd){stop();state.command=cmd;const [title,description,action]=commands[cmd];state.action=action;$('contextTitle').textContent=title;$('contextText').textContent=description;$('options').replaceChildren();
 if(cmd==='skills'){for(const [id,label] of [['cast','Conjuração'],['heal','Cura'],['strike','Golpe']]){const b=document.createElement('button');b.textContent=label;b.dataset.demo=id;b.setAttribute('aria-pressed',String(id===state.action));b.onclick=()=>{stop();state.action=id;for(const x of $('options').children)x.setAttribute('aria-pressed',String(x.dataset.demo===id));render()};$('options').append(b);}}
 $('narration').textContent='Comando selecionado: '+title+'. Escolha o alvo ou inspecione a prévia.';render();
}
function stop(){running++;state.playing=false;state.frame=0;}
function preview(){if(!state.action)return;stop();const token=running;state.playing=true;const spec=COMBAT_SPECS[state.action];const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;state.frame=reduce?spec.contact:0;render();
 if(reduce){state.playing=false;$('preview').disabled=false;return;}
 function next(){if(token!==running)return;if(state.frame===spec.times.length-1){stop();render();return;}state.frame++;render();setTimeout(next,spec.times[state.frame]);}setTimeout(next,spec.times[0]);}
forest();baseSprite(ctx($('gm')),'down','idle',0,{...DEFAULT_STATE,race:'human',body:'female',hair:'long',hairColor:6,shirt:4,scarf:false});buildUnits();for(const b of $('commands').querySelectorAll('button'))b.onclick=()=>choose(b.dataset.command);$('preview').onclick=preview;render();
