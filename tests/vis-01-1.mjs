import assert from 'node:assert/strict';
import {BED,paintRuralBed,paintRuralSquare} from '../mapa/vis-01-1/plaza.mjs';
import {BED as OLD,paintRuralBed as oldBed,paintRuralSquare as oldSquare} from '../mapa/vis-01/plaza.mjs';
import {OAK,FAIR} from '../mapa/map-02-10-1/decor.mjs';
import {TILE} from '../mapa/map-01-5-1/model.mjs';
assert.equal(BED.x,OAK.x);assert.equal(BED.y,OAK.y+1);assert.equal(BED.rx,42);assert.equal(BED.ry,26);assert.ok(BED.rx>OLD.rx&&BED.ry>OLD.ry);
assert.ok(BED.y+BED.ry+4<FAIR.y*TILE);
assert.equal(paintRuralSquare.toString(),oldSquare.toString());
function cap(fn,s){const ops=[];const n=fn({fillStyle:'',fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(x>=BED.x-48&&x+w<=BED.x+48&&y>=BED.y-32&&y+h<=BED.y+32);ops.push([this.fillStyle,x,y,w,h]);}},s);return {n,ops};}
for(const s of ['spring','summer','autumn','winter']){const a=cap(paintRuralBed,s),b=cap(oldBed,s);assert.ok(a.n>b.n*1.5);assert.deepEqual(a,cap(paintRuralBed,s));}
for(const [x,y] of [[-35,6],[-22,9],[10,10],[34,5],[21,7]])assert.ok(Math.hypot(x/BED.rx,(y-1)/BED.ry)<.9);
console.log('VIS-01.1: canteiro ampliado, raízes contidas, reserva de eventos livre; piso idêntico');
