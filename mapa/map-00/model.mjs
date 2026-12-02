// MAP-00: schematic territory, not official game state.
export const W=180,H=150,TILE=8,SPEED=5;
export const T=Object.freeze({grass:0,path:1,river:2,sea:3,sand:4,building:5,tree:6,bridge:7,field:8,plaza:9,pier:10,reserve:11});
export const SPAWN=Object.freeze({x:39.5,y:75.5});
export const LOTS=Object.freeze([
 ['farm','Fazenda do jogador',8,55,15,11,22,67],['lia','Carpintaria · Lia',52,45,12,9,58,55],['lidia','Viveiro · Lídia',45,93,12,9,58,98],
 ['cora','Taverna e hospedaria',62,60,15,10,70,71],['aldren','Administração',92,60,13,10,98,71],['nilo','Mercado',107,69,11,9,113,79],
 ['elian','Biblioteca',88,44,13,10,94,55],['residences','Residências (lotes)',68,43,13,10,74,54],
 ['warehouse','Armazém comunitário',109,52,11,9,114,62],['elysia','Casa de Cura',66,89,13,9,73,88],['helena','Posto da guarda',94,89,12,9,100,88],
 ['toren','Ferraria · Toren',110,97,11,10,115,96],['torenhome','Casa de Toren e Maelis',111,110,11,8,116,109],
 ['bento','Avicultura · Bento',12,101,13,9,26,106],['marta','Criação · Marta',32,110,13,9,46,114],
 ['marina','Casa de Marina',91,117,13,8,97,126],['kael','Cabana · Kael',58,13,11,8,70,20],['mine','Entrada da mina',91,7,13,9,98,17]
].map(([id,name,x,y,w,h,ex,ey])=>Object.freeze({id,name,x,y,w,h,ex,ey})));
export const POINTS=Object.freeze([...LOTS.map(l=>({id:l.id,name:l.name,x:l.ex,y:l.ey})),{id:'plaza',name:'Praça do Carvalho',x:87,y:82},{id:'well',name:'Poço comunitário',x:81,y:79},{id:'forest',name:'Bosque Vivo',x:84,y:19},{id:'forestbridge',name:'Ponte improvisada / reformada',x:84,y:30},{id:'farmpond',name:'Lago da fazenda',x:36,y:68},{id:'forestlake',name:'Lago próximo à mina (teste)',x:109,y:23},{id:'beach',name:'Praia',x:79,y:132},{id:'pier',name:'Cais marítimo',x:87,y:143},{id:'westbridge',name:'Cabeceira da futura ponte',x:123,y:80},{id:'east',name:'Expansão oriental',x:153,y:80}].map(Object.freeze));
export const riverX=y=>132+Math.round(3*Math.sin(y/14));
export const forestY=x=>30+Math.round(2*Math.sin(x/11));
const inMap=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
export function makeMap({east=false,forest='improvised'}={}){
 if(!['improvised','restored'].includes(forest))throw Error('invalid forest bridge');
 const cells=new Uint8Array(W*H),set=(x,y,t)=>{if(inMap(x,y))cells[y*W+x]=t;},at=(x,y)=>inMap(x,y)?cells[y*W+x]:T.sea;
 const box=(x,y,w,h,t)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,t)};
 const ellipse=(cx,cy,rx,ry,t)=>{for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)set(x,y,t)};
 const path=(points,radius=1)=>{for(let k=1;k<points.length;k++){const [a,b]=points[k-1],[c,d]=points[k],n=Math.max(Math.abs(c-a),Math.abs(d-b));for(let j=0;j<=n;j++){const x=Math.round(a+(c-a)*j/Math.max(1,n)),y=Math.round(b+(d-b)*j/Math.max(1,n));for(let yy=y-radius;yy<=y+radius;yy++)for(let xx=x-radius;xx<=x+radius;xx++)if([T.grass,T.path,T.sand,T.reserve].includes(at(xx,yy)))set(xx,yy,T.path)}}};
 box(0,126,W,10,T.sand);box(0,136,W,14,T.sea);
 box(145,36,30,84,T.reserve);box(110,119,12,6,T.reserve);
 for(let y=0;y<136;y++)for(let x=riverX(y)-3;x<=riverX(y)+3;x++)set(x,y,T.river);
 for(let x=0;x<=riverX(30);x++)for(let y=forestY(x)-2;y<=forestY(x)+2;y++)set(x,y,T.river);
 for(let y=forestY(29);y<=66;y++){const x=29+Math.round(2*Math.sin(y/8));for(let dx=-1;dx<=1;dx++)set(x+dx,y,T.river);}
 ellipse(29,68,6,7,T.river);ellipse(116,16,7,6,T.river);
 path([[39,75],[56,76],[73,77],[87,80],[111,80],[123,80]],2);
 path([[87,80],[84,59],[84,39],[84,19],[98,17]],2);
 path([[87,82],[84,100],[86,119],[87,135]],2);
 path([[39,75],[40,90],[53,107],[60,118],[86,125]],1);
 path([[58,55],[58,65],[56,76]],1);path([[113,79],[116,90],[115,96],[116,109],[101,115],[97,126]],1);
 path([[70,20],[84,19]],1);path([[114,62],[113,79]],1);path([[22,67],[21,75],[39,77]],1);
 for(const l of LOTS)if(l.ey>=35&&l.ey<126)path([[l.ex,l.ey],[l.ex,Math.max(39,Math.min(125,l.ey+3))]],1);
 ellipse(87,77,10,9,T.plaza);ellipse(87,74,3,3,T.tree);
 box(79,78,2,2,T.building);
 for(const l of LOTS)box(l.x,l.y,l.w,l.h,T.building);
 box(5,79,12,13,T.field);box(20,79,15,12,T.field);box(9,112,18,10,T.field);box(31,121,18,4,T.field);
 // Decorative tree clusters in forest, with clear paths and POIs.
 for(let y=4;y<42;y+=5)for(let x=4;x<126;x+=6)if(at(x,y)===T.grass&&!POINTS.some(p=>Math.hypot(p.x-x,p.y-y)<4))set(x,y,T.tree);
 const bw=forest==='restored'?2:1;for(let x=84-bw;x<=84+bw;x++)for(let y=forestY(x)-3;y<=forestY(x)+3;y++)set(x,y,T.bridge);
 if(east)for(let y=78;y<=82;y++)for(let x=123;x<=143;x++)set(x,y,T.bridge);
 box(86,132,3,12,T.pier);box(83,143,9,2,T.pier);
 return {cells,east,forest};
}
export function tile(map,x,y){x=Math.floor(x);y=Math.floor(y);return inMap(x,y)?map.cells[y*W+x]:T.sea;}
export function walkable(map,x,y){return ![T.river,T.sea,T.building,T.tree,T.field].includes(tile(map,x,y));}
export function canStand(map,x,y){return [[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]].every(([dx,dy])=>walkable(map,x+dx,y+dy));}
export function route(map,start,end){
 const sx=Math.floor(start.x),sy=Math.floor(start.y),ex=Math.floor(end.x),ey=Math.floor(end.y);
 if(!inMap(sx,sy)||!inMap(ex,ey)||!walkable(map,sx,sy)||!walkable(map,ex,ey))return null;
 const a=sy*W+sx,b=ey*W+ex,prev=new Int32Array(W*H).fill(-1),q=new Int32Array(W*H);let head=0,tail=1;q[0]=a;prev[a]=a;
 while(head<tail){const i=q[head++];if(i===b)break;const x=i%W,y=Math.floor(i/W);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(!inMap(nx,ny)||!walkable(map,nx,ny))continue;const j=ny*W+nx;if(prev[j]!==-1)continue;prev[j]=i;q[tail++]=j;}}
 if(prev[b]===-1)return null;const result=[];for(let i=b;;i=prev[i]){result.push({x:i%W+.5,y:Math.floor(i/W)+.5});if(i===a)break;}return result.reverse();
}
export function metrics(path,scale=1){if(!path)return null;const tiles=Math.max(0,path.length-1),seconds=tiles*scale/SPEED;return {tiles,seconds,dayPercent:seconds/1500*100};}
export function move(map,p,dx,dy){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.18));let {x,y}=p;for(let i=0;i<steps;i++){if(canStand(map,x+dx/steps,y))x+=dx/steps;if(canStand(map,x,y+dy/steps))y+=dy/steps;}return {x,y};}
