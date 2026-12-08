import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as E from '../mapa/construcoes-rp0/elysia.mjs';
import * as L from '../mapa/construcoes-rp0/lidia.mjs';
import * as R from '../mapa/construcoes-rp0/residencias.mjs';
import {TILE,RASTER} from '../mapa/construcoes-rp0/pixel.mjs';
const seasons=['spring','summer','autumn','winter'];
let n=0;const ok=(x,msg)=>{assert.ok(x,msg);n++;};
function render(spec,paint,season,opt){const w=spec.w*RASTER,h=spec.h*RASTER,pixels=new Uint32Array(w*h);let count=0;
 paint({fillStyle:'',fillRect(x,y,a,b){assert.ok([x,y,a,b].every(v=>Number.isFinite(v)&&Number.isInteger(v*RASTER)),`non-grid ${[x,y,a,b]}`);assert.ok(x>=0&&y>=0&&a>0&&b>0&&x+a<=spec.w&&y+b<=spec.h,`out of bounds ${[x,y,a,b]}`);assert.match(this.fillStyle,/^#[\da-f]{6}$/i);const v=parseInt(this.fillStyle.slice(1),16)+1;for(let j=y*RASTER;j<(y+b)*RASTER;j++)pixels.fill(v,j*w+x*RASTER,j*w+(x+a)*RASTER);count++;}},season,opt);
 return {pixels,count,hash:createHash('sha256').update(Buffer.from(pixels.buffer)).digest('hex')};}
for(const [spec,paint,draw] of [[E.SPEC,E.paintHealingHouse,E.drawHealingHouse],[L.SPEC,L.paintNursery,L.drawNursery],[R.ELIAN,R.paintElianHome,R.drawElianHome],[R.HELENA,R.paintHelenaHome,R.drawHelenaHome]]){
 const lot={id:spec.id,...spec.lot};ok(lot.w*TILE===spec.w&&lot.h*TILE===spec.h,'dimensions');ok((lot.ex-lot.x+.5)*TILE===spec.door&&lot.ey===lot.y+lot.h+1,'entry axis');
 const baseline=render(spec,paint,'spring',{});ok(baseline.count>100,'detail');ok(baseline.hash===render(spec,paint,'spring',{}).hash,'determinism');
 ok(baseline.hash!==render(spec,paint,'spring',{night:true}).hash,'night');ok(baseline.hash!==render(spec,paint,'spring',{decor:false}).hash,'decor');ok(baseline.hash!==render(spec,paint,'winter',{}).hash,'snow');
 for(const season of seasons)for(const night of [false,true])for(const decor of [false,true]){const {pixels}=render(spec,paint,season,{night,decor});const w=spec.w*2;let top=false;for(let j=0;j<spec.h*2;j++){const row=pixels.slice(j*w,(j+1)*w),a=row.findIndex(Boolean),b=row.findLastIndex(Boolean);if(a<0){ok(!top,'no detached vertical component');continue;}top=true;ok(row.slice(a,b+1).every(Boolean),'no silhouette holes');}ok(pixels.slice(-w).every(Boolean),'full original footprint base');}
 let translated=0;ok(draw({fillRect(x,y,a,b){assert.ok(x>=lot.x*TILE&&y>=lot.y*TILE&&x+a<=(lot.x+lot.w)*TILE&&y+b<=(lot.y+lot.h)*TILE);translated++;}},lot),'draw contract');ok(translated===baseline.count,'translated draw');ok(draw({}, {...lot,ex:lot.ex+1})===false,'mismatched lot rejected');ok(draw({}, {...lot,id:'wrong'})===false,'wrong id rejected');console.log(`${spec.id}: 16 variants, ${baseline.count} rects, SHA256 ${baseline.hash}`);
}
console.log(`PASS: ${n} explicit checks plus per-rectangle grid, palette and bounds assertions.`);
