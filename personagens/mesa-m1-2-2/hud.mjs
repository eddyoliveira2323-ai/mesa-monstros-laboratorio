import {hudState} from './state.mjs';
import {drawSprite} from '../v1.0/renderer.mjs';
import {PARTICIPANTS} from '../mesa-m1-2/scene.mjs';
import {options} from '../mesa-m1/scene.mjs';
const $=id=>document.getElementById(id);
const hero=PARTICIPANTS.find(s=>s.id==='player'),ctx=$('playerPortrait').getContext('2d');
function render(){
 const s=hudState({preset:$('hudPreset').value,season:$('season').value,hour:$('hour').value,day:$('hudDay').value,year:$('hudYear').value,gold:$('hudGold').value,objective:$('hudObjective').value});
 $('calendarDate').textContent=s.date;$('calendarTime').textContent=(s.hour==='night'?'☾ ':'☀ ')+s.time;$('goldValue').textContent=s.gold.toLocaleString('pt-BR');
 for(const k of ['pv','pm','en']){const meter=$(k+'Meter');meter.max=s.max[k];meter.value=s.resources[k];$(k+'Value').textContent=s.resources[k]+'/'+s.max[k];}
 $('objectiveTitle').textContent=s.goal[0];$('objectiveText').textContent=s.goal[1];
 return s;
}
// Portrait follows the player even when Mestra is selected in the inspection panel.
// Reuse actual protagonist's preview via independent local appearance values.
let appearance={...options(hero)};
function portrait(){drawSprite(ctx,'down','idle',0,appearance);}
function syncAppearance(){if($('seats').querySelector('[data-seat="player"]')?.getAttribute('aria-pressed')==='true'){appearance={...appearance,race:$('race').value,body:$('body').value};portrait();}}
for(const id of ['race','body','reset','seats','scene'])$(id).addEventListener(id==='race'||id==='body'?'change':'click',syncAppearance);
for(const id of ['hudPreset','season','hour','hudDay','hudYear','hudGold','hudObjective'])$(id).addEventListener('change',()=>{const s=render();$('hudDay').value=s.day;$('hudYear').value=s.year;$('hudGold').value=s.gold;});
$('hudReset').addEventListener('click',()=>{$('hudPreset').value='rested';$('hudDay').value=1;$('hudYear').value=1;$('hudGold').value=0;$('hudObjective').value='farm';render();});
portrait();render();
