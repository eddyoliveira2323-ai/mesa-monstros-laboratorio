import assert from 'node:assert/strict';
import {paintLibrary,drawLibrary,LIBRARY_SIZE,RASTER} from '../mapa/vis-07/library.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
const l=buildingsFor(prepareTown(buildRegions()).village).find(a=>a.id==='elian');
assert.equal(l.w*TILE,LIBRARY_SIZE.w);assert.equal(l.h*TILE,LIBRARY_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,LIBRARY_SIZE.door);assert.equal(RASTER,2);
function cap(s){const pixels=new Set(),ops=[];paintLibrary({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0&&x>=0&&x+w<=80&&y>=-8&&y+h<=64,JSON.stringify({x,y,w,h}));ops.push([this.fillStyle,x,y,w,h]);for(let j=Math.ceil(y*2);j<(y+h)*2;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++)pixels.add(i+','+j);}},s);
 for(let y=29;y<64;y++)for(let x=4;x<76;x++)assert.ok(pixels.has(x*2+','+y*2),'wall gap '+x+','+y);
 for(let y=40;y<64;y++)assert.ok(pixels.has('88,'+y*2),'door gap');
 return ops;}
let draws=0;for(const s of ['spring','summer','autumn','winter']){const a=cap(s);assert.deepEqual(a,cap(s));draws+=a.length;assert.ok(drawLibrary({fillRect(x,y,w,h){assert.ok(x>=l.x*TILE&&x+w<=(l.x+l.w)*TILE&&y>=l.y*TILE-8&&y+h<=(l.y+l.h)*TILE);}},l,s));assert.equal(drawLibrary({},l,s,'volume'),false);}
assert.notDeepEqual(cap('spring'),cap('winter'));
console.log(JSON.stringify({draws,lot:[l.x,l.y,l.w,l.h],door:LIBRARY_SIZE.door,seasons:4}));
