import assert from 'node:assert/strict';
import {drawSprite as before} from '../personagens/equipamentos-e1/renderer.mjs';
import {drawSprite as now} from '../personagens/equipamentos-e2/renderer.mjs';
import {DEFAULT_STATE} from '../personagens/v1.0/palette.mjs';
import {TOOL_SPECS} from '../personagens/v1.0/tools.mjs';
import {MATERIALS,RARITIES,ELEMENTS,DEFAULT_EQUIPMENT} from '../personagens/equipamentos-e2/equipment.mjs';
import {TOOL_IDS,drawEquipmentIcon,decorateIcon} from '../personagens/equipamentos-e2/icons.mjs';
function canvas(size=40){return {style:{},p:Array(32*size).fill(''),flip:false,stack:[],outside:0,clearRect(){this.p.fill('');this.outside=0},save(){this.stack.push(this.flip)},restore(){this.flip=this.stack.pop()},translate(){},scale(x){if(x===-1)this.flip=!this.flip},fillRect(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const xx=this.flip?31-i:i;if(xx<0||xx>=32||j<0||j>=size){this.outside++;continue;}this.p[j*32+xx]=this.fillStyle;}}}}
let sprites=0,preserved=0,changed=0,icons=0,distinct=0;
for(const id of TOOL_IDS){const set=new Set;for(const materialId of Object.keys(MATERIALS))for(const enchantmentId of Object.keys(ELEMENTS))for(const rarityId of Object.keys(RARITIES)){const c=canvas(32),p={materialId,enchantmentId,rarityId};assert.ok(drawEquipmentIcon(c,id,p));assert.equal(c.outside,0);assert.ok(c.p.some(Boolean));decorateIcon(c,p);assert.equal(c.style.borderColor,RARITIES[rarityId].color);set.add(c.p.join('|'));icons++;}assert.equal(set.size,35);distinct+=set.size;}
for(const race of ['human','elf','dwarf'])for(const body of ['male','female'])for(const dir of ['down','up','left','right'])for(const act of ['idle','walk','run',...TOOL_IDS])for(let f=0;f<(TOOL_SPECS[act]?.times.length??(act==='run'?6:4));f++)for(const materialId of Object.keys(MATERIALS))for(const enchantmentId of Object.keys(ELEMENTS)){
 const opts={...DEFAULT_STATE,race,body,equipment:{materialId,enchantmentId,rarityId:'common'}},x=canvas(),y=canvas();before(x,dir,act,f,opts);now(y,dir,act,f,opts);assert.equal(x.outside,y.outside);assert.ok(x.p.every((v,i)=>Boolean(v)===Boolean(y.p[i])));const equal=x.p.every((v,i)=>v===y.p[i]);if(enchantmentId==='none'||!TOOL_SPECS[act])assert.ok(equal);if(equal)preserved++;else changed++;sprites++;
}
assert.equal(sprites,33600);assert.equal(icons,630);assert.equal(distinct,210);assert.equal(preserved,17195);assert.equal(changed,16405);
assert.equal(drawEquipmentIcon(canvas(32),'invalid',DEFAULT_EQUIPMENT),false);assert.equal(drawEquipmentIcon(canvas(32),'hoe',{...DEFAULT_EQUIPMENT,materialId:'invalid'}),false);
console.log(JSON.stringify({sprites,preserved,changed,icons,distinct,node:process.version}));
