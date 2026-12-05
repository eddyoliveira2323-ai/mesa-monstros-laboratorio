import assert from 'node:assert/strict';
import {SIZE,SCALES,fit,splitNative,layerAt,omitLegacyProp} from '../mapa/hyb-02-3a/new-smithy.mjs';
const lot={x:104,y:85,w:11,h:10,ex:109,ey:96};const original=fit(lot,100);
for(const p of SCALES){const f=fit(lot,p);assert.ok(Math.abs(f.w/original.w-p/100)<1e-10);assert.ok(Math.abs(f.w/f.h-SIZE.w/SIZE.h)<1e-10);assert.ok(Math.abs(f.x+SIZE.doorX*f.s-(109*8+4))<1e-9);assert.ok(f.x>=832&&f.x+f.w<936);assert.equal(f.base,760);}
assert.equal(omitLegacyProp({owner:'toren',type:'logs'}),true);assert.equal(omitLegacyProp({owner:'torenhome',type:'crate'}),false);assert.equal(omitLegacyProp({owner:'toren',type:'flowers'}),false);
for(const [w,h] of [[176,105],[352,211],[686,411]]){const d=new Uint8ClampedArray(w*h*4);for(let i=0;i<d.length;i++)d[i]=i%251;const a=splitNative(d,w,h);for(let i=0;i<d.length;i++)assert.equal(a[0][i]+a[1][i]+a[2][i]+a[3][i],d[i]);}
console.log('scale, anchored door, neighboring lot clearance, props and native pixel partition verified');