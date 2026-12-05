import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {inflateSync} from 'node:zlib';
import {paintSmithy} from '../mapa/vis-09-1/smithy.mjs';
import {paintFire,smithyPhaseAt,ASSET,drawSmithy,atlasStatus} from '../mapa/hyb-01/hybrid.mjs';
const png=await readFile('mapa/hyb-01/smithy-atlas.png'),manifest=JSON.parse(await readFile('mapa/hyb-01/manifest.json','utf8'));
assert.equal(png.length,manifest.bytes);assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);
let off=8,plte,alpha,head;const parts=[];
while(off<png.length){const n=png.readUInt32BE(off),name=png.toString('ascii',off+4,off+8),d=png.subarray(off+8,off+8+n);if(name==='IHDR')head=d;if(name==='PLTE')plte=d;if(name==='tRNS')alpha=d;if(name==='IDAT')parts.push(d);off+=n+12;}
assert.equal(head.readUInt32BE(0),528);assert.equal(head.readUInt32BE(4),384);assert.equal(head[8],8);assert.equal(head[9],3);assert.equal(alpha[0],0);
const raw=inflateSync(Buffer.concat(parts));assert.equal(raw.length,529*384);
const palette=i=>i===0?null:'#'+plte.subarray(i*3,i*3+3).toString('hex');
const pixel=(col,row,x,y)=>palette(raw[(row*192+y)*529+1+col*176+x]);
function raster(fn){const data=Array(176*192).fill(null);fn({fillStyle:'',fillRect(x,y,w,h){for(let j=Math.ceil(y*2)+32;j<(y+h)*2+32;j++)for(let i=Math.ceil(x*2);i<(x+w)*2;i++){assert.ok(i>=0&&i<176&&j>=0&&j<192);data[j*176+i]=this.fillStyle;}}});return data;}
const f=raster(c=>paintFire(c,0));let checked=0;
for(const s of ['spring','summer','autumn','winter']){const row=s==='winter'?1:0,original=raster(c=>paintSmithy(c,s));let count=0;
for(let y=0;y<192;y++){assert.equal(raw[(row*192+y)*529],0);for(let x=0;x<176;x++){const k=y*176+x,a=pixel(0,row,x,y),b=pixel(2,row,x,y)||f[k]||pixel(1,row,x,y);assert.equal(a,original[k]);assert.equal(b,a);if(a===null)count++;checked++;}}assert.ok(count>9000);}
const frames=[0,1,2,3].map(i=>JSON.stringify(raster(c=>paintFire(c,i))));assert.equal(new Set(frames).size,4);assert.deepEqual([0,150,300,450,600].map(smithyPhaseAt),[0,1,2,3,0]);assert.equal(atlasStatus(),'idle');assert.equal(drawSmithy({},manifest.lot,'spring','volume'),false);
const fallback=[];drawSmithy({fillRect(...a){fallback.push(a);}},manifest.lot,'spring','png');assert.ok(fallback.length>0);
console.log(JSON.stringify({checked,bytes:png.length,frames:4,seasons:4,transparent:true,fallback:true}));
