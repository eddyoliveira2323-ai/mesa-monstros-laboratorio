import {T} from '../map-01-5-1/model.mjs';
import {canStand,route,tile} from '../map-01-5-1/regions.mjs';
export {canStand,route,tile};
// One coordinate plane. At no point does crossing a region change position.
export const ZONES=Object.freeze([
 {id:'bosque',name:'Bosque Vivo',x:13,y:8,w:156,h:23,at:[97,20],color:'#486546'},
 {id:'jogador',name:'Fazenda do jogador',x:10,y:38,w:64,h:72,at:[45,61],color:'#718957'},
 {id:'praca',name:'Praça do Carvalho',x:112,y:40,w:55,h:45,at:[139,62],color:'#789468'},
 {id:'bento',name:'Fazenda de Bento',x:12,y:128,w:48,h:40,at:[43,140],color:'#7a8955'},
 {id:'marta',name:'Fazenda de Marta',x:76,y:124,w:54,h:48,at:[98,140],color:'#859759'},
 {id:'praia',name:'Praia e cais',x:144,y:116,w:43,h:55,at:[158,140],color:'#b99d67'},
].map(Object.freeze));
export const JUNCTION={id:'oeste',name:'Cruzamento Oeste',at:[94,62]};
export const SITES=Object.freeze([...ZONES,JUNCTION,{id:'mina',name:'Entrada da mina',at:[150,20]},{id:'kael',name:'Cabana de Kael',at:[64,20]}]);
export const RESERVES=[
 {id:'jogador',x:15,y:68,w:40,h:36},
 {id:'bento',x:15,y:144,w:28,h:24},
 {id:'marta',x:79,y:143,w:36,h:28},
];
export const LOTS=[
 {id:'casa',zone:'jogador',name:'Casa do jogador',x:22,y:53,w:15,h:10},
 {id:'galinheiro',zone:'bento',name:'Avicultura',x:23,y:129,w:14,h:9},
 {id:'criacao',zone:'marta',name:'Criação',x:105,y:128,w:17,h:10},
 {id:'kael',zone:'bosque',name:'Cabana de Kael',x:55,y:11,w:12,h:7},
 {id:'mina',zone:'bosque',name:'Mina',x:145,y:11,w:13,h:7},
 {id:'taverna',zone:'praca',name:'Taverna',x:116,y:45,w:15,h:10},
 {id:'armazem',zone:'praca',name:'Armazém',x:149,y:45,w:14,h:10},
 {id:'quartel',zone:'praca',name:'Quartel · lado leste',x:150,y:72,w:13,h:10},
];
// All links are bidirectional and born from actual roads, not from portal pairs.
export const LINKS=Object.freeze([
 ['jogador','oeste',[[45,61],[74,61],[81,62],[94,62]]],
 ['oeste','praca',[[94,62],[139,62]]],
 ['oeste','marta',[[94,62],[94,94],[98,107],[98,140]]],
 ['jogador','bosque',[[45,61],[45,21],[54,20],[97,20]]],
 ['jogador','bento',[[45,61],[58,61],[59,77],[59,110],[49,122],[43,131],[43,140]]],
 ['bento','marta',[[43,140],[98,140]]],
 ['marta','praia',[[98,140],[158,140]]],
 ['praca','bosque',[[139,62],[139,27],[133,20],[97,20]]],
 ['praca','praia',[[139,62],[139,87],[151,109],[158,118],[158,140]]],
]);
const inside=(b,x,y)=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h;
export const zoneAt=(x,y)=>ZONES.find(z=>inside(z,x,y));
export const position=(id)=>{
 const p=SITES.find(s=>s.id===id);return p?{x:p.at[0]+.5,y:p.at[1]+.5}:null;
};
export function createTerrain(){
 const w=194,h=180,cells=new Uint8Array(w*h).fill(T.tree),owns=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
 const map={id:'terra',x:0,y:0,w,h,cells,owns};
 const set=(x,y,t)=>{if(owns(x,y))cells[y*w+x]=t;};
 for(const z of ZONES)for(let y=z.y;y<z.y+z.h;y++)for(let x=z.x;x<z.x+z.w;x++)set(x,y,z.id==='praia'?T.sand:T.grass);
 for(let y=171;y<h;y++)for(let x=142;x<w;x++)set(x,y,T.sea);
 // The farm lake lies in an area deliberately separate from the contiguous building reserve.
 for(let y=44;y<56;y++)for(let x=53;x<70;x++)if(((x-61)/8)**2+((y-50)/5.7)**2<=1)set(x,y,T.river);
 for(let y=30;y<=45;y++){const x=61+Math.round(Math.sin((y-30)/8)*2);set(x,y,T.river);set(x+1,y,T.river);}
 for(let i=54;i<=68;i++)if(i<60||i>64)set(i,44,T.field); // shoulder of the waterfall
 for(const lot of LOTS)for(let y=lot.y;y<lot.y+lot.h;y++)for(let x=lot.x;x<lot.x+lot.w;x++)set(x,y,T.building);
 const stroke=(nodes,width=2)=>{
  for(let i=1;i<nodes.length;i++){
   const [a,b]=nodes[i-1],[c,d]=nodes[i],n=Math.max(Math.abs(c-a),Math.abs(d-b));
   for(let k=0;k<=n;k++){
    const x=Math.round(a+(c-a)*k/n),y=Math.round(b+(d-b)*k/n);
    for(let dy=-width;dy<=width;dy++)for(let dx=-width;dx<=width;dx++){
     if(Math.abs(dx)+Math.abs(dy)>width+1||!owns(x+dx,y+dy))continue;
     const p=tile(map,x+dx,y+dy);
     if(p!==T.building&&p!==T.river&&p!==T.sea)set(x+dx,y+dy,T.path);
    }
   }
  }
 };
 for(const [,,nodes] of LINKS)stroke(nodes);
 stroke([[94,62],[94,48]],1); // future road stub, not an unlocked connection
 stroke([[97,20],[150,20]]);
 stroke([[45,61],[32,64],[29,63]],1);
 return map;
}
// Grass inside the property that the character can stand on. Roads, water,
 // cliffs and buildings do not count; this is spatial capacity, not a farming rule.
export function usefulArea(map,id){
 const z=ZONES.find(p=>p.id===id);
 if(!z)return 0;
 let count=0;
 for(let y=z.y;y<z.y+z.h;y++)for(let x=z.x;x<z.x+z.w;x++)
  if(tile(map,x,y)===T.grass&&canStand(map,x+.5,y+.5))count++;
 return count;
}
export const WALK_SPEED=7;
export const CHECK_LOOPS=Object.freeze([
 ['praca','oeste','jogador'],
 ['praca','oeste','marta','bento','jogador'],
 ['jogador','bosque','praca'],
 ['marta','praia','praca'],
 ['praca','praia','marta','oeste','praca']
]);
export function stepped(map,point,dx,dy){
 let {x,y}=point;const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.15));
 for(let i=0;i<n;i++){
  if(canStand(map,x+dx/n,y))x+=dx/n;
  if(canStand(map,x,y+dy/n))y+=dy/n;
 }
 return {x,y};
}
