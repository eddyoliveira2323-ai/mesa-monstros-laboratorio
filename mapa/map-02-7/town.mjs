// MAP-02.7 — reinterpret the approved concept with actual map cells, retaining regional ownership.
import {LOTS,T,POINTS as BASE_POINTS} from '../map-01-5-1/model.mjs';
import {tile,route,START,regionAt,PORTALS} from '../map-01-5-1/regions.mjs';
import {prepareTown as previousTown,BUILDINGS as PREVIOUS,SHORT as OLD_SHORT,coastalGround} from '../map-02-6/town.mjs';
import {reservePlaza,plazaNavigation,DECOR} from './layout.mjs';
export {coastalGround};
const plan={
 lia:[50,44,12,9,56,54], 'home-a':[65,44,6,8,68,53], elian:[73,44,10,8,78,53],
 aldren:[93,44,13,10,99,55], warehouse:[110,47,11,9,115,57],
 cora:[53,61,15,10,60,72], nilo:[106,64,11,9,111,74],
 lidia:[51,85,12,9,57,95], elysia:[66,98,13,9,72,108],
 helena:[94,99,12,9,100,109], toren:[104,85,11,10,110,96],
 torenhome:[117,88,8,8,121,97], 'home-b':[113,106,8,8,117,115]
};
export const MOVED=Object.freeze(plan);
export const BUILDINGS=Object.freeze(PREVIOUS.map(l=>{
 const a=plan[l.id];if(!a)return l;
 const [x,y,w,h,ex,ey]=a;
 return Object.freeze({...l,x,y,w,h,ex,ey,name:l.id==='home-a'?'Residência de Elian':l.id==='home-b'?'Residência de Helena':l.name});
}));
export const SHORT=Object.freeze({...OLD_SHORT,'home-a':'Casa · Elian','home-b':'Casa · Helena'});
export const POINTS=Object.freeze([...BASE_POINTS.filter(p=>!LOTS.some(l=>l.id===p.id)).map(p=>p.id==='well'?{...p,x:76,y:82}:p),...BUILDINGS.map(l=>Object.freeze({id:l.id,name:l.name,x:l.ex,y:l.ey}))]);
export const pointsFor=id=>[...POINTS.filter(p=>regionAt(p.x,p.y)===id),...PORTALS.filter(p=>p.from===id).map(p=>({...p,portal:true}))];
export const buildingsFor=map=>BUILDINGS.filter(l=>map.owns(l.x,l.y));
export const STREETS=Object.freeze([
 [[44,75],[59,76],[72,77],[78,80],[99,80],[123,80]],
 [[84,39],[84,55],[84,58],[78,64],[77,71],[77,77]],
 [[84,58],[91,58],[96,64],[98,72],[99,80]],
 [[87,90],[87,103],[87,126]],
 [[50,104],[56,102],[64,111],[72,115],[87,115],[100,115],[117,116],[121,104],[121,97]],
 [[56,54],[56,57],[68,57],[78,57],[84,58],[99,58],[115,58],[117,64],[111,74],[111,80]],
 [[60,72],[60,76]],[[57,95],[57,102]],[[72,108],[72,115]],[[100,109],[100,115]],[[110,96],[110,98],[121,98]]
]);
export function prepareTown(raw){
 const prev=previousTown(raw),base=reservePlaza(raw),m=base.village,cells=m.cells.slice(),v={...m,cells},result={...prev,village:v};
 const set=(x,y,t)=>{if(v.owns(x,y))cells[(y-v.y)*v.w+x-v.x]=t;};
 const at=(x,y)=>tile(v,x,y);
 // Clear only old urban building plots, not the permanent historic oak or other regions.
 for(const l of LOTS.filter(l=>regionAt(l.x,l.y)==='village'))for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++)if(at(x,y)===T.building)set(x,y,T.grass);
 for(let y=39;y<=126;y++)for(let x=44;x<=125;x++)if(at(x,y)===T.path)set(x,y,T.grass);
 for(const l of buildingsFor(v))for(let y=l.y;y<l.y+l.h;y++)for(let x=l.x;x<l.x+l.w;x++){
  if(!v.owns(x,y)||![T.grass,T.path,T.tree].includes(at(x,y)))throw Error('invalid lot '+l.id+' '+x+','+y+' type '+at(x,y));set(x,y,T.building);
 }
 const blocked=plazaNavigation(result,result,true,true,true).village;
 const paint=(x,y,r=1)=>{for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const a=x+dx,b=y+dy;if(at(a,b)===T.grass&&tile(blocked,a,b)===T.grass)set(a,b,T.path);}};
 for(const pts of STREETS)for(let k=1;k<pts.length;k++){const [a,b]=pts[k-1],[x,y]=pts[k],n=Math.max(Math.abs(x-a),Math.abs(y-b));for(let i=0;i<=n;i++)paint(Math.round(a+(x-a)*i/Math.max(1,n)),Math.round(b+(y-b)*i/Math.max(1,n)));}
 for(const l of buildingsFor(v)){
  const nav=plazaNavigation(result,result,true,true,true).village;
  const p=route(nav,START,{x:l.ex+.5,y:l.ey+.5});if(!p)throw Error('No entrance route '+l.id);
  // Draw only the short connection to the nearest already-connected road.
  for(let i=p.length-1;i>=0;i--){const x=Math.floor(p[i].x),y=Math.floor(p[i].y);if([T.path,T.plaza].includes(at(x,y)))break;paint(x,y,0);}
 }
 return result;
}
