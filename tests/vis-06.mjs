import assert from 'node:assert/strict';
import {paintMarket,drawMarket,MARKET_SIZE,RASTER} from '../mapa/vis-06/market.mjs';
import {paintMarket as oldPaint,drawMarket as oldDraw,MARKET_SIZE as OLD} from '../mapa/map-03-2-3b/market.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor} from '../mapa/map-03-1d-1/urban.mjs';
const l=buildingsFor(prepareTown(buildRegions()).village).find(a=>a.id==='nilo');
assert.equal(l.w*TILE,MARKET_SIZE.w);assert.equal(l.h*TILE,MARKET_SIZE.base);assert.equal((l.ex-l.x)*TILE+4,MARKET_SIZE.door);
assert.equal(MARKET_SIZE.w,OLD.w);assert.equal(MARKET_SIZE.base,OLD.base);assert.equal(RASTER,2);
function cap(fn,s,size){const pixels=new Set(),ops=[];let top=Infinity;fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&x+w<=size.w&&y>=size.top&&y+h<=size.base,JSON.stringify({x,y,w,h}));top=Math.min(top,y);ops.push([this.fillStyle,x,y,w,h]);for(let j=Math.ceil(y*2);j<(y+h)*2;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++)pixels.add(i+','+j);}},s);return {pixels,ops,top};}
let draws=0;
for(const s of ['spring','summer','autumn','winter']){
 const a=cap(paintMarket,s,MARKET_SIZE),b=cap(oldPaint,s,OLD);
 assert.ok(a.top>b.top+4);assert.deepEqual(a.ops,cap(paintMarket,s,MARKET_SIZE).ops);
 for(let y=32;y<72;y++)for(let x=5;x<99;x++)assert.ok(a.pixels.has(x*2+','+y*2),'wall gap '+x+','+y);
 for(let x=17;x<76;x++)assert.ok(a.pixels.has(x*2+',10'),'ridge gap '+x);
 for(let y=49;y<72;y++)assert.ok(a.pixels.has('104,'+y*2),'door gap');
 const capture=(fn,mode)=>{const ops=[];fn({fillStyle:'',fillRect(...p){ops.push([this.fillStyle,...p]);}},l,s,mode);return ops;};
 assert.deepEqual(capture(drawMarket,'prosperous'),capture(oldDraw,'detail'));assert.equal(drawMarket({},l,s,'volume'),false);
 for(const mode of ['proportions-prior','roof-prior','previous'])assert.deepEqual(capture(drawMarket,mode),capture(oldDraw,mode));
 draws+=a.ops.length;
}
assert.notDeepEqual(cap(paintMarket,'spring',MARKET_SIZE).ops,cap(paintMarket,'winter',MARKET_SIZE).ops);
console.log(JSON.stringify({draws,lot:[l.x,l.y,l.w,l.h],door:MARKET_SIZE.door,seasons:4,comparison:'identical'}));
