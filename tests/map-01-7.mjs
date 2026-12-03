import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {T,TILE,W,H,makeMap,tile as worldTile} from '../mapa/map-01-5-1/model.mjs';
import {buildRegions,regionAt,tile,PORTALS,walk,canStand} from '../mapa/map-01-5-1/regions.mjs';
import {groundRegions} from '../mapa/map-01-5-1/inspection.mjs';
import {layersFor} from '../mapa/map-01-7/world-view.mjs';
import {SPECIES,SEASONS,STAGES,FILES,HIT_MS,FALL_MS,HITS,atlasRect,speciesFor,treeLayers,treeNavigation,phaseAt,strike,drawTree,findTestTree,nearestTree} from '../mapa/map-01-7/trees.mjs';
const provenance=JSON.parse(await readFile(new URL('../mapa/map-01-7/assets/provenance.json',import.meta.url),'utf8'));
let assetChecks=0;
for(const f of provenance.files){const bytes=await readFile(new URL('../mapa/map-01-7/assets/'+f.file,import.meta.url));assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),f.gitBlob);assert.equal(bytes.readUInt32BE(16),f.width);assert.equal(bytes.readUInt32BE(20),f.height);assetChecks++;}
let cells=0,rects=0,trees=0,draws=0,portals=0,fallFrames=0,sites=0;
for(const species of SPECIES)for(const season of SEASONS)for(const stage of ['adult','young',...STAGES]){
 const r=atlasRect(species,season,stage);assert.ok(r&&r.sx>=0&&r.sy>=0&&r.sx+48<=(r.atlas===3?432:192)&&r.sy+48<=(r.atlas===3?480:240));rects++;
}
let rec=strike(null,0);assert.equal(rec.hits,1);assert.equal(strike(rec,HIT_MS-1),rec);rec=strike(rec,HIT_MS);assert.equal(rec.hits,2);rec=strike(rec,HIT_MS*2,-1);assert.equal(rec.hits,3);assert.equal(phaseAt(rec,rec.at).phase,'fall');assert.equal(phaseAt(rec,rec.at+FALL_MS).phase,'stump');assert.equal(strike(rec,rec.at+FALL_MS+1),rec);
const mock={save(){},restore(){},translate(x,y){assert.ok(Number.isFinite(x+y));},rotate(a){assert.ok(Number.isFinite(a));},drawImage(img,sx,sy,w,h,dx,dy,dw,dh){assert.ok([sx,sy,w,h,dx,dy,dw,dh].every(Number.isFinite)&&w===48&&h===48&&dw>0&&dh>0);draws++;}};
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const rs=buildRegions({east,forest}),gs=groundRegions(rs),nav=treeNavigation(rs,gs,true,false,false),source=makeMap({east,forest});
 assert.equal(treeNavigation(rs,gs,false,false,false),gs);assert.equal(treeNavigation(rs,gs,true,true,false),rs);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const id=regionAt(x,y);assert.equal(tile(rs[id],x,y),worldTile(source,x,y));const t=tile(gs[id],x,y),n=tile(nav[id],x,y);if(n!==t)assert.equal(n,T.tree);cells++;}
 for(const map of Object.values(rs)){
  const ls=treeLayers(layersFor(map),map);
  for(const a of ls){assert.ok(SPECIES.includes(a.species));assert.equal(tile(map,a.cellX,a.cellY),T.tree);assert.equal(tile(nav[map.id],a.cellX,a.cellY),T.tree);trees++;
   drawTree(mock,a,[0,1,2,3],'summer',4,null,0,'adult',true);
   for(const t of [0,100,239,240,500,759,760,1000]){drawTree(mock,a,[0,1,2,3],'autumn',4,rec,rec.at+t);fallFrames++;}
  }
  if(ls.length){const site=findTestTree(nav[map.id],ls);if(site){assert.ok(canStand(nav[map.id],site.pos.x,site.pos.y));assert.ok(nearestTree(ls,site.pos,new Map(),0));sites++;}}
 }
 for(const p of PORTALS){const q=walk(nav,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);portals++;}
}
assert.equal(cells,131040);assert.ok(trees>0&&sites>0);console.log(JSON.stringify({assetChecks,cells,rects,trees,draws,portals,fallFrames,sites}));
