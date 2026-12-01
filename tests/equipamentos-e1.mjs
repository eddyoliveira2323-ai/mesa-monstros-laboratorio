import assert from 'node:assert/strict';
import {drawSprite as before} from '../personagens/v1.0/renderer.mjs';
import {drawSprite as now} from '../personagens/equipamentos-e1/renderer.mjs';
import {DEFAULT_STATE} from '../personagens/v1.0/palette.mjs';
import {TOOL_SPECS} from '../personagens/v1.0/tools.mjs';
import {MATERIALS,RARITIES,ELEMENTS,validEquipment} from '../personagens/equipamentos-e1/equipment.mjs';
function canvas(){return {p:Array(1280).fill(''),flip:false,stack:[],outside:0,clearRect(){this.p.fill('');this.outside=0},save(){this.stack.push(this.flip)},restore(){this.flip=this.stack.pop()},translate(){},scale(x){if(x===-1)this.flip=!this.flip},fillRect(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){let xx=this.flip?31-i:i;if(xx<0||xx>=32||j<0||j>=40){this.outside++;continue}this.p[j*32+xx]=this.fillStyle}}}}
let checked=0,defaultEqual=0,bodyEqual=0;
for(const race of ['human','elf','dwarf'])for(const body of ['male','female'])for(const dir of ['down','up','left','right']){
 const o={...DEFAULT_STATE,race,body};
 for(const act of ['idle','walk','run',...Object.keys(TOOL_SPECS)])for(let f=0;f<(TOOL_SPECS[act]?.times.length??(act==='run'?6:4));f++){
  const b=canvas();before(b,dir,act,f,o);
  for(const materialId of Object.keys(MATERIALS))for(const rarityId of Object.keys(RARITIES))for(const enchantmentId of Object.keys(ELEMENTS)){
   const equipment={materialId,rarityId,enchantmentId};assert.ok(validEquipment(equipment));const a=canvas();now(a,dir,act,f,{...o,equipment});assert.equal(a.outside,b.outside);assert.ok(a.p.every((v,i)=>Boolean(v)===Boolean(b.p[i])));const eq=a.p.every((v,i)=>v===b.p[i]);
   if(materialId==='rustic'&&enchantmentId==='none'){assert.ok(eq);defaultEqual++;}
   if(!TOOL_SPECS[act]){assert.ok(eq);bodyEqual++;}checked++;
  }
 }
}
assert.equal(checked,100800);assert.equal(defaultEqual,2880);assert.equal(bodyEqual,35280);console.log(JSON.stringify({checked,defaultEqual,bodyEqual}));
