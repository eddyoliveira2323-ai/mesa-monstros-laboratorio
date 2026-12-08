import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
const load=p=>import(pathToFileURL(resolve(process.argv[2]??'.',p)));
const {createTerrain,ZONES,SITES,LINKS,LOTS,RESERVES,position,tile,canStand,route,stepped}=await load('mapa/geografia-rp0/modelo.mjs');
const {T}=await load('mapa/map-01-5-1/model.mjs');
const m=createTerrain();
test('todas as nove ligações são caminháveis nos dois sentidos',()=>{
 assert.equal(LINKS.length,9);
 for(const [a,b,nodes] of LINKS){
  assert(nodes.every(([x,y])=>tile(m,x,y)===T.path),a+' - '+b);
  for(const [from,to] of [[a,b],[b,a]]){
   const path=route(m,position(from),position(to));assert(path?.length>20);
   for(let i=0;i<path.length;i++){
    const p=path[i];assert(canStand(m,p.x,p.y));
    if(i===0)continue;
    const q=path[i-1];assert.equal(Math.abs(p.x-q.x)+Math.abs(p.y-q.y),1);
    const next=stepped(m,q,p.x-q.x,p.y-q.y);
    assert(Math.hypot(next.x-p.x,next.y-p.y)<1e-8,'Segmento bloqueado');
   }
  }
 }
 for(const s of SITES)assert(route(m,position('praca'),position(s.id)));
});
test('medidas propostas e áreas contínuas de reserva',()=>{
 const dims=Object.fromEntries(ZONES.filter(z=>['jogador','bento','marta'].includes(z.id)).map(z=>[z.id,[z.w,z.h]]));
 assert.deepEqual(dims,{jogador:[64,48],bento:[48,36],marta:[54,40]});
 for(const p of RESERVES)for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++)assert.equal(tile(m,x,y),T.grass);
 assert.deepEqual(LOTS.filter(l=>l.zone==='jogador').map(l=>l.id),['casa']);
});
test('água, fachadas e ramal norte não viram passagens por acidente',()=>{
 const at=(x,y)=>canStand(m,x+.5,y+.5);
 assert(!at(61,50));assert(!at(30,57));assert(!at(94,43));
 assert(at(94,48));assert(!at(159,140));
 const before=stepped(m,{x:94.5,y:48.5},0,-9);assert(before.y>44);
});
