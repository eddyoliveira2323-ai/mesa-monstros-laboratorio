import assert from 'node:assert/strict';
import {paintSmithy,drawSmithy,SMITHY_SIZE,RASTER} from '../mapa/vis-09-1/smithy.mjs';
import {drawSmithy as previous} from '../mapa/vis-09/smithy.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
const l=buildingsFor(prepareTown(buildRegions()).village).find(a=>a.id==='toren');
assert.equal(l.w*TILE,SMITHY_SIZE.w);assert.equal(l.h*TILE,SMITHY_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,SMITHY_SIZE.door);assert.equal(RASTER,2);
function cap(s){const pixels=new Map(),ops=[];paintSmithy({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0&&x>=0&&x+w<=88&&y>=-16&&y+h<=80,JSON.stringify({x,y,w,h}));ops.push([this.fillStyle,x,y,w,h]);for(let j=Math.ceil(y*2);j<(y+h)*2;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++)pixels.set(i+','+j,this.fillStyle);}},s);
 for(let y=34;y<80;y++)for(let x=3;x<85;x++)assert.ok(pixels.has(x*2+','+y*2),'wall or bay gap '+x+','+y);
 for(let y=49;y<80;y++)assert.ok(pixels.has('88,'+y*2),'door gap');
 let glow=0,metal=0;
 for(let y=102;y<128;y++)for(let x=132;x<164;x++)if(['#e78c37','#f5af52','#ffe19b','#d77735'].includes(pixels.get(x+','+y)))glow++;
 for(let y=114;y<146;y++)for(let x=112;x<158;x++)if(['#87908b','#b6bcb0','#666f6e'].includes(pixels.get(x+','+y)))metal++;
 assert.ok(glow>=25,'visible fire');assert.ok(metal>=40,'visible metalwork');
 for(let y=-8;y<27;y++)assert.ok(pixels.has('148,'+y*2),'chimney gap');
 return ops;}
let draws=0;for(const s of ['spring','summer','autumn','winter']){const a=cap(s);assert.deepEqual(a,cap(s));draws+=a.length;assert.ok(drawSmithy({fillRect(x,y,w,h){assert.ok(x>=l.x*TILE&&x+w<=(l.x+l.w)*TILE&&y>=l.y*TILE-16&&y+h<=(l.y+l.h)*TILE);}},l,s));assert.equal(drawSmithy({},l,s,'volume'),false);const capture=(fn,mode)=>{const p=[];fn({fillStyle:'',fillRect(...a){p.push([this.fillStyle,...a]);}},l,s,mode);return p;};assert.deepEqual(capture(drawSmithy,'previous'),capture(previous,'detail'));}
assert.notDeepEqual(cap('spring'),cap('winter'));console.log(JSON.stringify({draws,lot:[l.x,l.y,l.w,l.h],door:SMITHY_SIZE.door,seasons:4}));
