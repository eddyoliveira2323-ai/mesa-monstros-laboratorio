import assert from 'node:assert/strict';
import {paintSmithy,drawSmithy,SMITHY_SIZE,RASTER} from '../mapa/vis-09/smithy.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
const l=buildingsFor(prepareTown(buildRegions()).village).find(a=>a.id==='toren');
assert.equal(l.w*TILE,SMITHY_SIZE.w);assert.equal(l.h*TILE,SMITHY_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,SMITHY_SIZE.door);assert.equal(RASTER,2);
function cap(s){const pixels=new Map(),ops=[];paintSmithy({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0&&x>=0&&x+w<=88&&y>=-16&&y+h<=80,JSON.stringify({x,y,w,h}));ops.push([this.fillStyle,x,y,w,h]);for(let j=Math.ceil(y*2);j<(y+h)*2;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++)pixels.set(i+','+j,this.fillStyle);}},s);
 for(let y=32;y<80;y++)for(let x=4;x<61;x++)assert.ok(pixels.has(x*2+','+y*2),'main wall gap '+x+','+y);
 for(let y=44;y<80;y++)for(let x=61;x<84;x++)assert.ok(pixels.has(x*2+','+y*2),'annex gap '+x+','+y);
 for(let y=49;y<80;y++)assert.ok(pixels.has('88,'+y*2),'door gap');
 assert.equal(pixels.get('146,114'),'#f6c36b','visible hearth glow');assert.equal(pixels.get('130,124'),'#87908b','visible anvil highlight');
 return ops;}
let draws=0;for(const s of ['spring','summer','autumn','winter']){const a=cap(s);assert.deepEqual(a,cap(s));draws+=a.length;assert.ok(drawSmithy({fillRect(x,y,w,h){assert.ok(x>=l.x*TILE&&x+w<=(l.x+l.w)*TILE&&y>=l.y*TILE-16&&y+h<=(l.y+l.h)*TILE);}},l,s));assert.equal(drawSmithy({},l,s,'volume'),false);}
assert.notDeepEqual(cap('spring'),cap('winter'));console.log(JSON.stringify({draws,lot:[l.x,l.y,l.w,l.h],door:SMITHY_SIZE.door,seasons:4}));
