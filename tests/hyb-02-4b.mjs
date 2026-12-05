import assert from 'node:assert/strict';
import {T} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,tile,canStand,route,START} from '../mapa/map-01-5-1/regions.mjs';
import {prepareTown,buildingsFor,TRAINING,squareContains,pointsFor} from '../mapa/hyb-02-4b/urban.mjs';
import {prepareTown as oldTown} from '../mapa/map-03-1d-1/urban.mjs';
import {plantRegions} from '../mapa/hyb-02-4b/vegetation.mjs';
import {layersFor} from '../mapa/hyb-02-4b/world-view.mjs';
import {landscapeNavigation} from '../mapa/hyb-02-4b/landscape.mjs';
import {ruralNavigation} from '../mapa/vis-03-1/furniture.mjs';
import {trainingLayers,trainingNavigation} from '../mapa/hyb-02-4b/training.mjs';
const old=oldTown(buildRegions()),next=prepareTown(buildRegions()),m=next.village;
const lots=buildingsFor(m),byId=id=>lots.find(l=>l.id===id);
assert.equal(lots.length,13);
for(const [id,x,y,w,h,ex,ey] of [['toren',94,96,11,10,99,107],['torenhome',94,112,8,8,98,121],['helena',113,85,12,9,119,95]])assert.deepEqual(['x','y','w','h','ex','ey'].map(k=>byId(id)[k]),[x,y,w,h,ex,ey]);
for(let i=0;i<lots.length;i++)for(let j=i+1;j<lots.length;j++){const a=lots[i],b=lots[j];assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y);}
for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++)if(m.owns(x,y)&&squareContains(x,y))assert.equal(tile(m,x,y),tile(old.village,x,y),'plaza changed '+x+','+y);
for(let y=TRAINING.y;y<TRAINING.y+TRAINING.h;y++)for(let x=TRAINING.x;x<TRAINING.x+TRAINING.w;x++)assert.equal(tile(m,x,y),T.path);
const planted=plantRegions(next,true),nav=trainingNavigation(landscapeNavigation(ruralNavigation(planted,planted),planted),true);
for(const l of lots){assert.ok(canStand(nav.village,l.ex+.5,l.ey+.5),'blocked '+l.id);assert.ok(route(nav.village,START,{x:l.ex+.5,y:l.ey+.5}),'unreachable '+l.id);}
for(const a of trainingLayers())assert.equal(tile(nav.village,a.cellX,a.cellY),T.building);
assert.ok(route(nav.village,START,{x:107.5,y:94.5}));assert.ok(route(nav.village,{x:107.5,y:94.5},{x:119.5,y:95.5}));
for(const l of lots){const a=layersFor(planted.village).find(a=>a.id===l.id);assert.equal(a.lot.x,l.x);assert.equal(a.lot.y,l.y);}
assert.ok(pointsFor('village').some(p=>p.id==='training'));
console.log('HYB-02.4B: lots, plaza, training, routes and depth layers checked');
