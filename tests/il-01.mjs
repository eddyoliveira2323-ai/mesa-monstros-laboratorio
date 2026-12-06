import assert from 'node:assert/strict';
import {ambientState,WEATHER,formatMinute,warmOpacity,reliefAt} from '../mapa/il-01/ambient.mjs';
import {FORGE_SOURCE,maskRuns,warmRuns} from '../mapa/il-01/lighting.mjs';
import * as previous from '../mapa/vis-09-2e-6-1/smithy.mjs';
import * as next from '../mapa/il-01/smithy.mjs';
const a=(m,c='sun')=>ambientState({minuteOfDay:m},{today:{condition:c}});
assert.equal(a(780).opacity,0);assert.ok(a(480).opacity<a(1110).opacity&&a(1110).opacity<a(1260).opacity);
assert.equal(formatMinute(1110),'18:30');assert.equal(Object.keys(WEATHER).length,9);
for(const c of Object.keys(WEATHER))for(let m=0;m<1440;m++){const n=a(m,c);assert.ok(n.opacity>=0&&n.opacity<=.79);assert.equal(n.condition,c);if(m>0)assert.ok(Math.abs(n.opacity-a(m-1,c).opacity)<.01);}
assert.ok(a(780,'storm').opacity>a(780,'rain').opacity);assert.ok(a(780,'fog').haze>a(780,'rain').haze);
assert.throws(()=>a(-1));assert.throws(()=>a(1440));assert.throws(()=>a(1,'bad'));
assert.ok(warmOpacity(.24,a(1260),'normal')>warmOpacity(.24,a(780),'normal'));assert.ok(warmOpacity(.24,a(780),'strong')>warmOpacity(.24,a(780),'soft'));
assert.ok(reliefAt(FORGE_SOURCE,FORGE_SOURCE.x,FORGE_SOURCE.y)>.9);
assert.equal(reliefAt(FORGE_SOURCE,0,0),0);assert.deepEqual(maskRuns(-1),[]);
for(let f=0;f<5;f++){const q=maskRuns(f),off=maskRuns(f,false);assert.ok(q.length>off.length&&off.length>0);for(const [x,y,w,h,v] of q){const b=FORGE_SOURCE.bounds;assert.ok(x>=b.x&&y>=b.y&&x+w<=b.x+b.w&&y+h<=b.y+b.h&&v>0&&v<=1);}
 for(const kind of ['interior','ground'])assert.ok(warmRuns(f,kind,a(1260),'normal').length>0);
}
const rec=fn=>{const d=[];fn({fillStyle:'',fillRect(x,y,w,h){d.push([x,y,w,h,this.fillStyle]);}});return d;};
for(const k of ['SPEC','MODULES','WORK','APRON','smithyNavigation','keepDecoration','smithyLayers'])assert.equal(next[k],previous[k]);
for(const season of ['spring','summer','autumn','winter'])for(const m of next.MODULES){const q={module:m.id,x:0,y:0,w:m.w*8,h:m.h*8};
 assert.deepEqual(rec(c=>next.paintModule(c,q,'r',season,false,0,true,a(1260))),rec(c=>previous.paintModule(c,q,'o',season,false)));
 for(const mode of ['q','p','o','n','m','l','k','j','i','h','plan'])assert.deepEqual(rec(c=>next.paintModule(c,q,mode,season,true,100,true,a(1260))),rec(c=>previous.paintModule(c,q,mode,season,true,100,true)));
}
console.log('IL-01: 12960 minute/weather combinations, monotonic profiles, bounded relief, off state and historical modes.');
