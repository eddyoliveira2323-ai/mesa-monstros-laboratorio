import assert from 'node:assert/strict';
import {paintTavern,TAVERN_SIZE,drawTavern} from '../mapa/map-03-2-3b/tavern.mjs';
import {paintMarket,MARKET_SIZE,drawMarket} from '../mapa/map-03-2-3b/market.mjs';
import {paintTavern as oldTavern,drawTavern as oldDrawTavern} from '../mapa/map-03-2-2/tavern.mjs';
import {paintMarket as oldMarket,drawMarket as oldDrawMarket} from '../mapa/map-03-2-2/market.mjs';
const seasons=['spring','summer','autumn','winter'];
function raster(fn,size,season){
 const px=new Map();let draws=0;
 fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=0&&y>=size.top&&x+w<=size.w&&y+h<=size.base,JSON.stringify({x,y,w,h}));draws++;
 for(let j=Math.ceil(y*2);j<(y+h)*2;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++)px.set(i+','+j,this.fillStyle);}},season);
 return {px,draws};
}
const has=(r,x,y)=>r.px.has(x*2+','+y*2);
let draws=0;
for(const s of seasons){
 const a=raster(paintTavern,TAVERN_SIZE,s),b=raster(paintMarket,MARKET_SIZE,s),o=raster(oldTavern,TAVERN_SIZE,s),p=raster(oldMarket,MARKET_SIZE,s);
 assert.deepEqual(a,raster(paintTavern,TAVERN_SIZE,s));assert.deepEqual(b,raster(paintMarket,MARKET_SIZE,s));
 // Area previously transparent below the left wing eave is now continuously enclosed.
 for(let y=31;y<38;y++)for(let x=14;x<29;x++)assert.ok(has(a,x,y),x+','+y);
 assert.ok(!has(o,16,35));assert.ok(has(a,16,35));
 // Main ridge lowered by nine pixels; expanded horizontal width is not an illusion.
 const minY=r=>Math.min(...Array.from(r.px.keys(),k=>Number(k.split(',')[1])))/2;
 assert.equal(minY(b),-1);assert.equal(minY(p),-10);
 for(let x=23;x<63;x++)assert.ok(has(b,x,-.5));
 for(const [fn,prev] of [[drawTavern,oldDrawTavern],[drawMarket,oldDrawMarket]]){
  const cap=(f,mode)=>{const ops=[];f({fillStyle:'',fillRect(...args){ops.push([this.fillStyle,...args]);}},{x:10,y:10},s,mode);return ops;};
  assert.deepEqual(cap(fn,'proportions-prior'),cap(prev));
 }
 draws+=a.draws+b.draws;
}
console.log(JSON.stringify({draws,seasons:4,marketRidgeBefore:-10,marketRidgeAfter:-1,marketRidgeWidth:40,tavernWall:'closed'}));
