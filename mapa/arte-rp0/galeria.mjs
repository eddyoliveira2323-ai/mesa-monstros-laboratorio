import {drawSprite} from '../../personagens/v1.0/renderer.mjs';
import {villageNpcPresets} from '../../personagens/v1.0/data/npcs/village-initial.mjs';
import {villageFauna,drawVillageAnimal} from "../../personagens/v1.0/data/animals/village-fauna.mjs";
import {villageCast} from "../../personagens/v1.0/data/npcs/village-cast.mjs";
import {ITEM_ICONS,drawItemIcon} from "../../personagens/itens-rp0/icons.mjs";

const controls=document.getElementById('artReviewControls');
const open=document.getElementById('artReviewOpen');
const dialog=document.getElementById('artReview');
const tests=document.getElementById('labPanel');
const close=document.getElementById('artReviewClose');
const npcGrid=document.getElementById('artReviewNpcs');
const direction=document.getElementById('artReviewDirection');
const pose=document.getElementById('artReviewPose');
const make=(tag,attrs={},value)=>{
  const node=document.createElement(tag);
  for(const [key,val] of Object.entries(attrs)) node.setAttribute(key,val);
  if(value!==undefined) node.textContent=value;
  return node;
};

function card(grid,name,w,h) {
  const figure=make('figure');
  const canvas=make('canvas',{width:w,height:h,'aria-hidden':'true'});
  figure.append(canvas,make('figcaption',{},name));
  grid.append(figure);
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  return ctx;
}

const npcs=([...Object.values(villageNpcPresets),...villageCast]).map(npc=>[npc,card(npcGrid,npc.occupation ? npc.name+" · "+npc.occupation : npc.name,32,40)]);
function drawNpcs(){
  const walking=pose.value!=='idle';
  for(const [npc,ctx] of npcs)drawSprite(ctx,direction.value,walking?'walk':'idle',walking?Number(pose.value):0,npc.appearance);
}
controls.addEventListener('change',drawNpcs);
drawNpcs();

export function addReviewSection({title,id,entries,width,height,paint}){
  const section=make('section',{'aria-labelledby':id});
  const grid=make('div',{class:'art-review__grid','data-art-group':id});
  section.append(make('h3',{id},title),grid);
  for(const entry of entries)paint(card(grid,entry.name,width,height),entry);
  document.getElementById('artReviewBody').append(section);
}

open.addEventListener('click',()=>{
  if(tests.open)tests.close();
  dialog.showModal();
});
close.addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{
  if(!tests.open) document.getElementById('labToggle').click();
  open.focus();
});

addReviewSection({
  title:'Animais e fauna',id:'artFaunaTitle',entries:villageFauna,
  width:32,height:24,
  paint:(ctx,entry)=>drawVillageAnimal(ctx,entry.id,16,21),
});
addReviewSection({
  title:'Itens iniciais',id:'artItemsTitle',entries:ITEM_ICONS,
  width:24,height:24,
  paint:(ctx,entry)=>drawItemIcon(ctx,entry.id,{x:4,y:4}),
});
dialog.querySelector('.art-review__jump').addEventListener('click',({target})=>{
  const id=target.closest('button[data-art-jump]')?.dataset.artJump;
  if(id)document.getElementById(id)?.scrollIntoView({block:'start'});
});
