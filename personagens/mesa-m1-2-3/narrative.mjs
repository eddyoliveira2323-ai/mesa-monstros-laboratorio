import {start,current,choose,back} from './dialogue.mjs';
import {drawSprite} from '../v1.0/renderer.mjs';
import {options} from '../mesa-m1/scene.mjs';
import {PARTICIPANTS} from '../mesa-m1-2/scene.mjs';
const $=id=>document.getElementById(id),panel=$('narrativePanel'),toggle=$('talkToggle'),text=$('narrativeText'),choices=$('narrativeChoices');
let state=start(),appearance=options(PARTICIPANTS[0]);
const portrait=$('narrativePortrait').getContext('2d');
function drawPortrait(){drawSprite(portrait,'down','idle',0,appearance);}
function syncPortrait(){if($('seats').querySelector('[data-seat="gm"]')?.getAttribute('aria-pressed')==='true'){appearance={...appearance,race:$('race').value,body:$('body').value};drawPortrait();}}
for(const id of ['race','body','reset','seats','scene'])$(id).addEventListener(id==='race'||id==='body'?'change':'click',syncPortrait);
function render(focus=false){
 const node=current(state);panel.dataset.node=state.node;text.replaceChildren();choices.replaceChildren();
 for(const line of node.text){const p=document.createElement('p');p.textContent=line;text.append(p);}
 for(const [i,c] of node.choices.entries()){
  const b=document.createElement('button');b.type='button';b.dataset.choice=c.id;
  const mark=document.createElement('span');mark.className='choice-mark';mark.setAttribute('aria-hidden','true');mark.textContent=node.choices.length===1?'›':String(i+1).padStart(2,'0');
  b.append(mark,document.createTextNode(c.label));if(node.choices.length===1)b.className='continue';
  b.onclick=()=>{state=choose(state,c.id);render(true);};choices.append(b);
 }
 if(!node.choices.length){const b=document.createElement('button');b.type='button';b.id='narrativeFinish';b.className='continue';b.textContent='Encerrar conversa';b.onclick=()=>panel.close();choices.append(b);}
 $('narrativeBack').disabled=!state.history.length;$('narrativeProgress').textContent=state.node==='end'?'Fim da prévia':'Etapa '+(state.history.length+1)+' de 5';
 if(focus){text.focus({preventScroll:true});panel.querySelector('.narrative-scroll').scrollTop=0;}
}
function open(){if(panel.open)return;render();panel.showModal();toggle.setAttribute('aria-expanded','true');text.focus({preventScroll:true});}
toggle.addEventListener('click',open);$('narrativeClose').addEventListener('click',()=>panel.close());
$('narrativeBack').addEventListener('click',()=>{state=back(state);render(true);});
$('narrativeRestart').addEventListener('click',()=>{state=start();render(true);});
panel.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true});});
drawPortrait();render();
