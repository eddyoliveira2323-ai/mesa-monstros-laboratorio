import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {drawSprite} from '../personagens/v1.0/renderer.mjs';
import {TOOL_SPECS,toolPose} from '../personagens/v1.0/tools.mjs';
import {DEFAULT_STATE} from '../personagens/v1.0/palette.mjs';
const old=readFileSync(new URL('../personagens/v0.9.4.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const before=new Function('matchMedia',old.slice(old.indexOf("'use strict';"),old.indexOf('const sprite=document.createElement'))+';return drawSprite;')(()=>({matches:false}));
function canvas(){return {p:Array(1280).fill(''),flip:false,stack:[],outside:0,clearRect(){this.p.fill('');this.outside=0},save(){this.stack.push(this.flip)},restore(){this.flip=this.stack.pop()},translate(){},scale(x){if(x===-1)this.flip=!this.flip},fillRect(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){let xx=this.flip?31-i:i;if(xx<0||xx>=32||j<0||j>=40){this.outside++;continue;}this.p[j*32+xx]=this.fillStyle;}}}}
let compared=0,reference=0,groups=0;const start=performance.now();
for(const hair of ['short','long','swept','curly','braid'])for(const beard of ['none','stubble','short','long'])for(const outfit of ['shirt','vest','apron'])for(const accessory of ['none','glasses','headband']){
 const k=groups++;
 for(const race of ['human','elf','dwarf'])for(const body of ['male','female'])for(const dir of ['down','up','left','right']){
  const base={skin:k%5,hair,hairColor:k%8,shirt:k%6,pants:k%4,scarf:k%2===0,body,race,beard,outfit,accessory};
  for(const act of ['idle','walk','run',...Object.keys(TOOL_SPECS)])for(let f=0;f<(TOOL_SPECS[act]?.times.length??(act==='run'?6:4));f++)for(const blink of act==='idle'?[false,true]:[false]){
   const o={...base,blink},x=canvas(),y=canvas();before(x,dir,act,f,o);drawSprite(y,dir,act,f,o);assert.equal(y.outside,x.outside);assert.ok(x.p.every((v,i)=>v===y.p[i]),JSON.stringify({o,dir,act,f}));assert.equal(y.stack.length,0);compared++;
   if(k===0&&TOOL_SPECS[act])for(const v of ['legacy','v091','v092','v093']){const r=canvas(),t=canvas();before(r,dir,act,f,{...o,toolVersion:v});drawSprite(t,dir,act,f,{...o,toolVersion:v});assert.ok(r.p.every((v,i)=>v===t.p[i]));reference++;}
  }
 }
}
assert.equal(compared,190080);assert.equal(reference,2496);assert.equal(groups,180);
const sample=canvas();drawSprite(sample,'down','idle',0);assert.ok(sample.p.some(Boolean));assert.ok(toolPose('up','hoe',2,DEFAULT_STATE).back);
console.log(JSON.stringify({compared,reference,groups,elapsedMs:Math.round(performance.now()-start),node:process.version}));
