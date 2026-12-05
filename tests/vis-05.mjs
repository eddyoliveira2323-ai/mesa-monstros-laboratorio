import assert from 'node:assert/strict';
import {paintTavern,drawTavern,TAVERN_SIZE,RASTER} from '../mapa/vis-05/tavern.mjs';
import {paintTavern as oldPaint,drawTavern as oldDraw,TAVERN_SIZE as OLD} from '../mapa/map-03-2-3b/tavern.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
const l=buildingsFor(prepareTown(buildRegions()).village).find(a=>a.id==='cora');
assert.equal(l.w*TILE,TAVERN_SIZE.w);assert.equal(l.h*TILE,TAVERN_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,TAVERN_SIZE.door);
assert.equal(TAVERN_SIZE.w,OLD.w);assert.equal(TAVERN_SIZE.base,OLD.base);assert.equal(RASTER,2);
const cap=(fn,s,size)=>{const pixels=new Set(),ops=[];let top=Infinity;fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&x+w<=size.w&&y>=size.top&&y+h<=size.base,JSON.stringify({x,y,w,h}));top=Math.min(top,y);ops.push([this.fillStyle,x,y,w,h]);for(let j=Math.ceil(y*2);j<(y+h)*2;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++)pixels.add(i+','+j);}},s);return {pixels,ops,top};};
let draws=0;for(const s of ['spring','summer','autumn','winter']){
 const a=cap(paintTavern,s,TAVERN_SIZE),b=cap(oldPaint,s,OLD);
 assert.ok(a.top>b.top+6);assert.deepEqual(a.ops,cap(paintTavern,s,TAVERN_SIZE).ops);
 for(let y=32;y<80;y++)for(let x=29;x<125;x++)assert.ok(a.pixels.has(x*2+','+y*2),'main wall gap '+x+','+y);
 for(let y=49;y<80;y++)for(let x=3;x<39;x++)assert.ok(a.pixels.has(x*2+','+y*2),'annex gap '+x+','+y);
 for(let y=55;y<79;y++)assert.ok(a.pixels.has('152,'+y*2),'door gap');
 const capture=(fn,mode)=>{const ops=[];fn({fillStyle:'',fillRect(...p){ops.push([this.fillStyle,...p]);}},l,s,mode);return ops;};
 assert.deepEqual(capture(drawTavern,'prosperous'),capture(oldDraw,'detail'));assert.equal(drawTavern({},l,s,'volume'),false);
 for(const mode of ['proportions-prior','roof-prior','wide-prior','previous','first'])assert.deepEqual(capture(drawTavern,mode),capture(oldDraw,mode));
 draws+=a.ops.length;
}
assert.notDeepEqual(cap(paintTavern,'spring',TAVERN_SIZE).ops,cap(paintTavern,'winter',TAVERN_SIZE).ops);
console.log(JSON.stringify({draws,lot:[l.x,l.y,l.w,l.h],door:TAVERN_SIZE.door,seasons:4,comparison:'identical'}));
