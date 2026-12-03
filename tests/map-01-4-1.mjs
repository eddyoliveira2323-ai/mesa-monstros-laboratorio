import assert from 'node:assert/strict';
import {W,H,T,TILE,POINTS,makeMap,tile as baseTile} from '../mapa/map-00/model.mjs';
import {buildRegions,regionAt,tile,canStand,cameraRects,camera as oldCamera,PORTALS,walk} from '../mapa/map-01-3/regions.mjs';
import {groundRegions} from '../mapa/map-01-3/inspection.mjs';
import {sampler} from '../mapa/map-01-3/sampler.mjs';
import {camera} from '../mapa/map-01-4-1/camera.mjs';
import {shoreWeight,shoreColor,drawRiverCell,drawRiverBank} from '../mapa/map-01-4-1/banks.mjs';
let cells=0,views=0,segments=0,shoreSamples=0,riverTiles=0,bankTiles=0,draws=0,maxRatio=0,oldJump=0,newJump=0;
const mock=()=>({fillStyle:'',calls:0,fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);assert.ok(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(this.fillStyle));this.calls++;}});
const dimensions=[[320,350],[390,550],[740,200],[1366,650],[1650,740],[1920,850],[2560,1300]],zooms=[.75,1,1.5,2,2.5];
function verify(m,pos,w,h,z){const v=camera(w,h,m,pos,z),l=-v.x/(TILE*v.z),t=-v.y/(TILE*v.z),rr=l+w/(TILE*v.z),bb=t+h/(TILE*v.z),e=1e-7;assert.ok(cameraRects(m).some(([a,b,c,d])=>l>=a-e&&t>=b-e&&rr<=a+c+e&&bb<=b+d+e));assert.ok(pos.x>=l-e&&pos.x<=rr+e&&pos.y>=t-e&&pos.y<=bb+e);views++;return v;}
for(const east of [false,true])for(const forest of ['improvised','restored']){
 const source=makeMap({east,forest}),rs=buildRegions({east,forest}),gs=groundRegions(rs),get=sampler(gs);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const id=regionAt(x,y);assert.equal(tile(rs[id],x,y),baseTile(source,x,y));cells++;const t=get(x,y);
 if(t===T.river){riverTiles++;if((x+y)%5===0){const c=mock();assert.ok(drawRiverCell(c,get,x,y)>0);draws+=c.calls;}}
 if([T.grass,T.path,T.reserve].includes(t)&&[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].some(([dx,dy])=>get(x+dx,y+dy)===T.river)){bankTiles++;const c=mock();drawRiverBank(c,get,x,y);draws+=c.calls;}
 if(t===T.river||get(x+1,y)===T.river||get(x,y+1)===T.river){for(const [dx,dy] of [[1,0],[0,1]]){const u=x+.5+dx*.5,v=y+.5+dy*.5;assert.ok(Math.abs(shoreWeight(get,u-1e-5,v-1e-5)-shoreWeight(get,u+1e-5,v+1e-5))<.001);shoreSamples++;}}
 }
 for(const m of Object.values(gs))for(let y=m.y;y<m.y+m.h;y+=3)for(let x=m.x;x<m.x+m.w;x+=3){const pos={x:x+.5,y:y+.5};if(!canStand(m,pos.x,pos.y))continue;for(const [w,h] of dimensions)for(const z of zooms)verify(m,pos,w,h,z);}
 // Dense movement traces around both L-shaped seams, plus the reported southern plaza route.
 for(const [id,x0,y0,x1,y1] of [['village',87.5,82.5,87.5,125.5],['village',44.5,99.5,90.5,99.5],['village',50.5,95.5,50.5,120.5],['rural',36.5,104.5,49.5,104.5],['rural',43.5,96.5,43.5,126.5],['village',45,100,70,115]]){const m=gs[id],len=Math.hypot(x1-x0,y1-y0),n=Math.ceil(len/.05);for(const [w,h] of dimensions)for(const z of zooms){let prev=null,prevOld=null;for(let i=0;i<=n;i++){const pos={x:x0+(x1-x0)*i/n,y:y0+(y1-y0)*i/n};if(!canStand(m,pos.x,pos.y)){prev=null;prevOld=null;continue;}const v=verify(m,pos,w,h,z),old=oldCamera(w,h,m,pos,z);if(prev){assert.equal(v.z,prev.z);const delta=Math.hypot(v.x-prev.x,v.y-prev.y),ratio=delta/(len/n*TILE*v.z);assert.ok(ratio<5,'camera jump '+id+' '+ratio);maxRatio=Math.max(maxRatio,ratio);segments++;if(id==='village'&&x0===87.5&&z<=1.5){oldJump=Math.max(oldJump,Math.hypot(old.x-prevOld.x,old.y-prevOld.y));newJump=Math.max(newJump,delta);}}prev=v;prevOld=old;}}}
 for(const p of PORTALS){const q=walk(gs,{region:p.from,x:p.x,y:p.y},p.dx*.35,p.dy*.35);assert.equal(q.region,p.to);}
}
assert.equal(cells,108000);assert.ok(bankTiles>0&&segments>0);console.log(JSON.stringify({cells,views,segments,shoreSamples,riverTiles,bankTiles,draws,maxRatio,oldJump,newJump}));
