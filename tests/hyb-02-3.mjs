import assert from 'node:assert/strict';
import {SIZE,LAYERS,layerAt,splitPixels,fit,glowPixels,newSmithyStatus,drawNewSmithy} from '../mapa/hyb-02-3/new-smithy.mjs';
import {readFile} from 'node:fs/promises';
import {inflateSync} from 'node:zlib';
const png=await readFile('mapa/hyb-02-1/smithy-preview.png');let p=8,alpha,pal,parts=[];
while(p<png.length){const n=png.readUInt32BE(p),t=png.toString('ascii',p+4,p+8),d=png.subarray(p+8,p+8+n);if(t==='tRNS')alpha=d;if(t==='PLTE')pal=d;if(t==='IDAT')parts.push(d);p+=n+12;}
const raw=inflateSync(Buffer.concat(parts)),w=SIZE.w,h=SIZE.h,rgba=new Uint8ClampedArray(w*h*4);
// PNG indexed, reverse all standard filter types for robust source decoding.
const prev=new Uint8Array(w),row=new Uint8Array(w);function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
for(let y=0;y<h;y++){const f=raw[y*(w+1)];for(let x=0;x<w;x++){const a=x?row[x-1]:0,b=prev[x],c=x?prev[x-1]:0,v=raw[y*(w+1)+1+x];row[x]=(v+[0,a,b,Math.floor((a+b)/2),paeth(a,b,c)][f])&255;const i=(y*w+x)*4,k=row[x];rgba.set([pal[k*3],pal[k*3+1],pal[k*3+2],alpha[k]??255],i);}prev.set(row);}
const ls=splitPixels(rgba),counts=ls.map(a=>{let n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;return n;});assert.ok(counts.every(n=>n>0));
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,k=layerAt(x,y);assert.deepEqual(ls[k].slice(i,i+4),rgba.slice(i,i+4));for(let j=0;j<4;j++)if(j!==k)assert.equal(ls[j][i+3],0);}
assert.deepEqual(glowPixels(ls[2],0),ls[2]);assert.notDeepEqual(glowPixels(ls[2],1),ls[2]);const dim=glowPixels(ls[2],2);for(let i=3;i<rgba.length;i+=4)assert.equal(dim[i],ls[2][i]);
const lot={x:104,y:85,w:11,h:10,ex:109,ey:96},f=fit(lot);assert.ok(f.x>=832&&f.x+f.w<=920.00001);assert.ok(Math.abs(f.x+SIZE.doorX*f.s-(109*8+4))<1e-8);assert.ok(Math.abs(f.w/f.h-w/h)<1e-9);assert.equal(newSmithyStatus(),'idle');assert.equal(drawNewSmithy({},lot,'new-png'),false);
console.log(JSON.stringify({pixels:w*h,counts,fit:f,sourcePreserved:true}));
