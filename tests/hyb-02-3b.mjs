import assert from 'node:assert/strict';
import {SIZE,SCALES,fit,splitNative,layerAt,omitLegacyProp,correctChimney,DEFAULT_SCALE} from '../mapa/hyb-02-3b/new-smithy.mjs';
const lot={x:104,y:85,w:11,h:10,ex:109,ey:96};const original=fit(lot,100);
for(const p of SCALES){const f=fit(lot,p);assert.ok(Math.abs(f.w/original.w-p/100)<1e-10);assert.ok(Math.abs(f.w/f.h-SIZE.w/SIZE.h)<1e-10);assert.ok(Math.abs(f.x+SIZE.doorX*f.s-(109*8+4)-f.doorOffset)<1e-9);assert.ok(f.doorOffset<=0&&f.doorOffset>=-8);assert.ok(f.x>=823&&f.x+f.w<=934.000001);assert.equal(f.base,760);}
assert.equal(omitLegacyProp({owner:'toren',type:'logs'}),true);assert.equal(omitLegacyProp({owner:'torenhome',type:'crate'}),false);assert.equal(omitLegacyProp({owner:'toren',type:'flowers'}),false);
for(const [w,h] of [[176,105],[352,211],[686,411]]){const d=new Uint8ClampedArray(w*h*4);for(let i=0;i<d.length;i++)d[i]=i%251;const a=splitNative(d,w,h);for(let i=0;i<d.length;i++)assert.equal(a[0][i]+a[1][i]+a[2][i]+a[3][i],d[i]);}
console.log('scale, anchored door, neighboring lot clearance, props and native pixel partition verified');
assert.equal(DEFAULT_SCALE,145);
const d=new Uint8ClampedArray(176*105*4);
for(let y=0;y<105;y++)for(let x=0;x<176;x++){const k=(y*176+x)*4;d.set([x,y,73,255],k);}
const b=correctChimney(d,176,105);assert.deepEqual(b.slice((0*176+105)*4,(0*176+105)*4+4),new Uint8ClampedArray(4));
const pix=(a,x,y)=>[...a.slice((y*176+x)*4,(y*176+x)*4+4)];
assert.deepEqual(pix(b,136,10),pix(d,105,1));assert.deepEqual(pix(b,136,30),pix(d,105,21));assert.deepEqual(pix(b,105,31),pix(d,130,31));
for(let y=45;y<105;y++)for(let x=0;x<176;x++)assert.deepEqual(pix(b,x,y),pix(d,x,y));
assert.deepEqual(correctChimney(d,176,105),b);console.log('chimney relocation and immutable facade verified');
