// MAP-01.7C.2A — hand-authored pine, based on visual inspection of original atlas.
// Individual needle boughs, integer-pixel raster, no source image sampled.
export const PINE_PALETTES=Object.freeze({
 spring:['#122d1e','#204b25','#316a2b','#438b33','#70aa42','#a2cc59'],
 summer:['#102b1c','#1b4523','#2a682a','#3f8b35','#65ad43','#94c65b'],
 autumn:['#263421','#3b4c25','#526429','#788234','#a29c3c','#d2b558'],
 winter:['#193b2b','#28513a','#46734b','#a8c5b3','#dbe9df','#f3f5ed']
});
const variants=[{sx:1,sy:1,lean:0},{sx:.94,sy:1.04,lean:-.7},{sx:1.06,sy:.98,lean:.7}];
const tiers=[
 {top:-50,base:-36,w:6.5},
 {top:-43,base:-28,w:10},
 {top:-36,base:-20,w:14},
 {top:-28,base:-12,w:18}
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
 c.fillStyle=wood[0];c.fillRect(-w*.64,-20,w*1.28,20-h);
 c.fillStyle=wood[1];c.fillRect(-w*.44,-20,w*.88,20-h);
 c.fillStyle=wood[2];c.fillRect(-w*.37,-19,1,19-h);
 // Central leader and four levels, drawn from the lowest to the highest.
 b(p[0],[[-.8,-55],[.7,-55],[1.7,-15],[-1.5,-15]]);
 for(let i=tiers.length-1;i>=0;i--){
  const {top:t,base:y,w:q}=tiers[i],mid=t+(y-t)*.47;
  // Deep green back layer; separated drooping tips instead of a solid triangle.
  b(p[0],[[0,t],[-q*.46,mid],[-q*.76,y-5],[-q,y],[-q*.71,y-1],[-q*.58,y+1],[-q*.32,y-2],[-q*.16,y+1],[0,y-2],[q*.18,y+1],[q*.35,y-2],[q*.6,y+1],[q*.7,y-1],[q,y],[q*.75,y-5],[q*.45,mid]]);
  for(const sign of [-1,1]){
   for(let j=0;j<3;j++){
    const tip=q*(.50+j*.24),start=t+3+j*1.8,ey=y-(2-j)*1.5,root=.4+j*.3;
    const P=(a,b)=>[a*sign,b];
    b(p[1], [P(root,start),P(tip*.55,start+3),P(tip*.74,ey-4),P(tip,ey),P(tip*.78,ey-.8),P(tip*.64,ey+1),P(tip*.49,ey-1),P(tip*.26,ey-1),P(root,start+4)]);
    b(p[2], [P(root,start+.6),P(tip*.52,start+3),P(tip*.8,ey-1.6),P(tip*.53,ey-2),P(tip*.25,ey-4),P(root,start+2.2)]);
    b(p[sign===-1?4:3], [P(root,start+.3),P(tip*.52,start+2.7),P(tip*.75,ey-2.7),P(tip*.44,ey-3.7),P(root,start+1.5)]);
    if(season==='winter'){
      b(p[4],[P(root,start+.3),P(tip*.52,start+2),P(tip*.77,ey-2.8),P(tip*.49,ey-2.8),P(tip*.21,start+3),P(root,start+1.7)]);
      b(p[5],[P(root,start),P(tip*.42,start+2),P(tip*.48,start+3),P(root,start+1)]);
    }else if(hash(i,j,variant+(sign+1)*3)>.38){
      b(p[5],[P(root+.3,start+1),P(tip*.34,start+2.6),P(tip*.43,start+3.6),P(tip*.21,start+2.8)]);
    }
   }
  }
  // Front needles divide the central face into narrow, downward tufts.
  b(p[1],[[0,t+1],[-q*.28,y-2],[-q*.12,y], [0,y-1],[q*.17,y],[q*.27,y-3]]);
  b(p[season==='winter'?4:3],[[0,t+2],[-q*.19,y-3],[-q*.08,y-1],[.4,y-3],[q*.11,y-2]]);
  b(p[season==='winter'?5:4],[[-.5,t+3],[-q*.13,y-4],[-.7,y-3],[.5,t+4]]);
 }
 b(p[2],[[0,-56],[-1.5,-50],[-3,-46],[0,-48],[3,-46],[1,-51]]);
 b(p[season==='winter'?5:4],[[0,-56],[-.9,-51],[-1.7,-48],[0,-50],[.8,-49]]);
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
