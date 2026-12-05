import assert from 'node:assert/strict';
import {paintHall,drawHall,HALL_SIZE,RASTER} from '../mapa/vis-04-1/hall.mjs';
import {paintHall as oldPaint,drawHall as oldDraw,HALL_SIZE as OLD} from '../mapa/map-03-3/hall.mjs';
import {drawHall as priorDraw} from '../mapa/vis-04/hall.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
const l=buildingsFor(prepareTown(buildRegions()).village).find(a=>a.id==='aldren');
assert.equal(l.w*TILE,HALL_SIZE.w);assert.equal(l.h*TILE,HALL_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,HALL_SIZE.door);
assert.equal(HALL_SIZE.w,OLD.w);assert.equal(HALL_SIZE.base,OLD.base);assert.equal(RASTER,2);
const cap=(fn,s)=>{const pixels=new Set(),ops=[];let top=Infinity;fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&x+w<=104&&y>=-16&&y+h<=80);top=Math.min(top,y);ops.push([this.fillStyle,x,y,w,h]);for(let j=Math.ceil(y*2);j<(y+h)*2;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++)pixels.add(i+','+j);}},s);return {pixels,ops,top};};
let draws=0;for(const s of ['spring','summer','autumn','winter']){
 const a=cap(paintHall,s),b=cap(oldPaint,s);assert.ok(a.top>b.top+10);assert.deepEqual(a.ops,cap(paintHall,s).ops);
 for(let y=37;y<80;y++)for(let x=5;x<99;x++)assert.ok(a.pixels.has(x*2+','+y*2),'wall gap '+x+','+y);
 for(let y=45;y<74;y++)for(const x of [34,68])assert.ok(a.pixels.has(x*2+','+y*2),'porch support gap');
 for(let y=49;y<80;y++)assert.ok(a.pixels.has('104,'+y*2),'door gap');
 const capture=(fn,mode)=>{const ops=[];fn({fillStyle:'',fillRect(...p){ops.push([this.fillStyle,...p]);}},l,s,mode);return ops;};
 assert.deepEqual(capture(drawHall,'prosperous'),capture(oldDraw));assert.deepEqual(capture(drawHall,'previous'),capture(priorDraw));assert.equal(drawHall({},l,s,'volume'),false);draws+=a.ops.length;
}
assert.notDeepEqual(cap(paintHall,'spring').ops,cap(paintHall,'winter').ops);
console.log(JSON.stringify({draws,lot:[l.x,l.y,l.w,l.h],door:HALL_SIZE.door,stations:4,comparison:'identical'}));
