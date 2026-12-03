// MAP-01.7C.2B — hand-authored pine, based on visual inspection of original atlas.
// Individual needle boughs, integer-pixel raster, no source image sampled.
export const PINE_PALETTES=Object.freeze({
 spring:['#10291a','#1d4823','#32682b','#468e36','#75ae42','#b3d365'],
 summer:['#0e2819','#194222','#286429','#438b31','#69ac40','#a0c65a'],
 autumn:['#263421','#3b4c25','#526429','#788234','#a29c3c','#d2b558'],
 winter:['#142e23','#285239','#44744a','#95b6a4','#dce9df','#f6f5ed']
});
const variants=[{sx:1,sy:1,lean:0},{sx:.94,sy:1.04,lean:-.7},{sx:1.06,sy:.98,lean:.7}];
const tiers=[
 {top:-51,base:-38,w:5.5},
 {top:-44,base:-30,w:9},
 {top:-36,base:-22,w:13},
 {top:-28,base:-13,w:17}
];
const cache=new Map();
const hash=(x,y,k)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
function polygon(c,col,points){
 const min=Math.floor(Math.min(...points.map(p=>p[1]))),max=Math.ceil(Math.max(...points.map(p=>p[1])));
 for(let y=min;y<max;y++){let xs=[];for(let i=0;i<points.length;i++){const [a,b]=points[i],[d,e]=points[(i+1)%points.length];if((b<=y+.5&&e>y+.5)||(e<=y+.5&&b>y+.5))xs.push(a+(d-a)*(y+.5-b)/(e-b));}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){const x=Math.ceil(xs[j]-.5),end=Math.ceil(xs[j+1]-.5);if(end>x){c.fillStyle=col;c.fillRect(x,y,end-x,1);}}}
}
function stroke(c,col,points,variant){
 const v=variants[variant]||variants[0];
 polygon(c,col,points.map(([x,y])=>[x*v.sx+v.lean*Math.max(0,(-y-9)/45),(y+8)*v.sy-8]));
}
export function drawPineUpper(c,season,wood,profile,variant=0){
 const p=PINE_PALETTES[season]||PINE_PALETTES.spring,{width:w,height:h}=profile;
 const b=(col,pts)=>stroke(c,col,pts,variant);
 // Exposed trunk is short, continuous with the existing cut/base joint.
 c.fillStyle=wood[0];c.fillRect(-w*.64,-18,w*1.28,18-h);
 c.fillStyle=wood[1];c.fillRect(-w*.44,-18,w*.88,18-h);
 c.fillStyle=wood[2];c.fillRect(-w*.37,-17,1,17-h);
 // Central leader and four levels, drawn from the lowest to the highest.
 b(p[0],[[-.8,-55],[.7,-55],[1.7,-15],[-1.5,-15]]);
 for(let i=tiers.length-1;i>=0;i--){
  const {top:t,base:y,w:q}=tiers[i],mid=t+(y-t)*.47;
  // Back silhouette: narrow waists between tiers, distinct drooping branch ends.
  b(p[0],[[0,t],[-q*.42,mid],[-q*.65,y-5],[-q,y-1],[-q*.92,y+1],[-q*.71,y-.3],[-q*.59,y+2],[-q*.42,y-1],[-q*.27,y+1],[-q*.12,y-1],[0,y-2],[q*.13,y-1],[q*.29,y+1],[q*.43,y-1],[q*.61,y+2],[q*.73,y-.3],[q*.94,y+1],[q,y-1],[q*.67,y-5],[q*.43,mid]]);
  for(const sign of [-1,1]){
   // Outer and inner fans overlap from back to front; pointed needles are drawn separately.
   for(let j=2;j>=0;j--){
    const jitter=(hash(i,j,variant+(sign+1)*3)-.5)*1.1;
    const tip=q*(.50+j*.23),start=t+3+j*1.65,ey=y-(2-j)*1.7+jitter,root=.4+j*.35;
    const P=(a,b)=>[a*sign,b];
    b(p[1],[P(root,start),P(tip*.42,start+2),P(tip*.70,ey-4),P(tip,ey),P(tip*.88,ey+1.3),P(tip*.69,ey-.5),P(tip*.56,ey+1.5),P(tip*.40,ey-1),P(tip*.22,ey-1),P(root,start+4)]);
    b(p[2],[P(root,start+.5),P(tip*.44,start+2.6),P(tip*.81,ey-1.1),P(tip*.65,ey-1.7),P(tip*.48,ey-.9),P(tip*.25,ey-3.7),P(root,start+2.5)]);
    b(p[sign===-1?4:3],[P(root,start+.3),P(tip*.39,start+2),P(tip*.74,ey-2.8),P(tip*.48,ey-3.3),P(root,start+1.5)]);
    // Fine clusters emphasize the branch axis instead of a single flat fill.
    for(let k=0;k<3;k++){
     const u=.25+k*.22,xx=tip*u,yy=start+(ey-start)*u;
     const bright=sign<0&&hash(i*3+j,k,variant)>.45;
     b(p[season==='winter'?3:bright?4:3],[P(xx-.6,yy-1.4),P(xx+1,yy-.4),P(xx+1.9,yy+2.4),P(xx+.4,yy+1.5)]);
     if(season!=='winter'&&bright)b(p[5],[P(xx-.6,yy-1),P(xx+.4,yy-.6),P(xx+1,yy+.7),P(xx-.1,yy+.5)]);
    }
    if(season==='winter'){
     // Snow caps the upper face, leaving dark green needles below each cap.
     b(p[4],[P(root,start+.15),P(tip*.36,start+1.3),P(tip*.67,ey-3.7),P(tip*.77,ey-2.8),P(tip*.55,ey-2.2),P(tip*.31,start+3),P(root,start+1.7)]);
     if(j!==2||i%2===0)b(p[5],[P(root,start),P(tip*.33,start+1.2),P(tip*.53,start+2.9),P(tip*.36,start+2.5),P(root,start+1)]);
    }else if(hash(i,j,variant+(sign+1)*3)>.43){
     b(p[5],[P(root+.3,start+.8),P(tip*.30,start+2),P(tip*.42,start+3.3),P(tip*.21,start+2.6)]);
    }
   }
  }
  // Front needles divide the central face into narrow, downward tufts.
  b(p[1],[[0,t+1],[-q*.28,y-2],[-q*.12,y], [0,y-1],[q*.17,y],[q*.27,y-3]]);
  b(p[season==='winter'?4:3],[[0,t+2],[-q*.19,y-3],[-q*.08,y-1],[.4,y-3],[q*.11,y-2]]);
  b(p[season==='winter'?5:4],[[-.5,t+3],[-q*.13,y-4],[-.7,y-3],[.5,t+4]]);
 }
 b(p[2],[[0,-57],[-.9,-53],[-1.6,-49],[-2.5,-47],[0,-49],[2.5,-47],[1.2,-52]]);
 b(p[season==='winter'?5:4],[[0,-57],[-.65,-52],[-1.3,-49],[0,-51],[.6,-50]]);
 // Joint uses exactly the same bark as the fixed lower base.
 c.fillStyle=wood[0];c.fillRect(-w*.64,-h-1,w*1.28,1);
 c.fillStyle=wood[1];c.fillRect(-w*.48,-h-1,w*.92,1);
}
export function paintPineUpper(c,season,wood,profile,variant=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawPineUpper(c,season,wood,profile,variant);
 const key=[season,variant].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=104;img.height=128;const g=img.getContext('2d');g.scale(2,2);g.translate(26,60);drawPineUpper(g,season,wood,profile,variant);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-26,-60,52,64);
}
export function pineCacheSize(){return cache.size;}
