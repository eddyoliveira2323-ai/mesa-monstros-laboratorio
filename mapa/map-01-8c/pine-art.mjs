// MAP-01.8C — hand-authored pine, based on visual inspection of original atlas.
// Individual needle boughs, integer-pixel raster, no source image sampled.
export const PINE_PALETTES=Object.freeze({
 spring:['#142e1c','#25512a','#35742e','#589b38','#8abd46','#c0d865'],
 summer:['#0d291a','#1b4726','#2c682b','#408332','#609d3b','#91bd51'],
 autumn:['#1b3522','#354b25','#536329','#788435','#a2a449','#d7b85c'],
 winter:['#152e22','#254a32','#427447','#789a80','#d1e1d7','#f4f5eb']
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
const turn=p=>p==='left'?-1:p==='right'?1:0;
function stroke(c,col,points,variant,pose='front'){
 const v=variants[variant]||variants[0];
 const a=turn(pose);
 polygon(c,col,points.map(([x,y])=>{
  const d=Math.max(0,(-y-9)/45),near=a*x>0;
  return [x*v.sx*(a?(near?1.15:.82):1)+(v.lean+a*1.9)*d,(y+8)*v.sy-8+(a?(near?.9:-.7)*Math.abs(x)/17:0)];
 }));
}
// One continuous bark mesh. All rows are generated in the same coordinate system;
// splitting at the cut is only a clip, not a change of silhouette or texture.
export function trunkRow(profile,y,variant=0){
 const w=profile.width;
 const flare=Math.max(0,1+y/4.5), taper=Math.max(0,Math.min(1,(-y-3)/19));
 const half=Math.max(1,Math.round((w*(.68+.32*flare-.22*taper))*2)/2);
 const center=Math.round((([0,-.4,.4][variant]||0)+turn(profile.pose)*1.1)*Math.min(1,Math.max(0,-y/18))*2)/2;
 return {left:center-half,right:center+half};
}
export function drawPineTrunk(c,wood,profile,variant=0,part='whole'){
 const h=profile.height,lo=part==='lower'?-h:-24,hi=part==='upper'?-h:.5;
 for(let y=lo;y<hi;y+=.5){
  const {left:l,right:r}=trunkRow(profile,y,variant);
  c.fillStyle=wood[0];c.fillRect(l,y,r-l,.5);
  for(let x=l+.5;x<r-.5;x+=.5){
   const f=(x-l)/(r-l),n=hash(Math.round(x*2),Math.floor(y/2.5),variant+31);
   // Long vertical bark channels, no horizontal stripe at the cut.
   const col=f<.22?wood[2]:f>.78?wood[0]:n>.86?wood[2]:n<.15?wood[0]:wood[1];
   c.fillStyle=col;c.fillRect(x,y,.5,.5);
  }
 }
}
export function drawPineCut(c,wood,profile,variant=0){
 const h=profile.height,{left,right}=trunkRow(profile,-h,variant),center=(left+right)/2,rx=(right-left)/2;
 for(let dy=-1.5;dy<=1.5;dy+=.5){
  const outer=Math.floor(Math.sqrt(Math.max(0,1-(dy/1.75)**2))*rx*2)/2;
  if(outer<=0)continue;
  c.fillStyle=wood[0];c.fillRect(center-outer,-h+dy,2*outer,.5);
  if(outer>.5){c.fillStyle=wood[3];c.fillRect(center-outer+.5,-h+dy,2*outer-1,.5);}
  if(outer>1&&Math.abs(dy)<1){c.fillStyle=wood[2];c.fillRect(center-.5,-h+dy,1,.5);}
 }
}
const seasonal={
 spring:{width:1,tip:.8,depth:.0,highlight:.65},
 summer:{width:1.045,tip:.2,depth:1.15,highlight:.22},
 autumn:{width:.98,tip:.1,depth:.25,highlight:.30},
 winter:{width:.97,tip:0,depth:.2,highlight:0}
};
export function drawPineUpper(c,season,wood,profile,variant=0){
 const p=PINE_PALETTES[season]||PINE_PALETTES.spring,style=seasonal[season]||seasonal.spring;
 const b=(col,pts)=>stroke(c,col,pts,variant,profile.pose);
 drawPineTrunk(c,wood,profile,variant,'upper');
 // Central leader and four levels, drawn from the lowest to the highest.
 b(p[0],[[-.8,-55],[.7,-55],[1.7,-15],[-1.5,-15]]);
 for(let i=tiers.length-1;i>=0;i--){
  const {top:t,base:base,w:width}=tiers[i],q=width*style.width,y=base+style.depth,mid=t+(y-t)*.47;
  // Back silhouette: narrow waists between tiers, distinct drooping branch ends.
  b(p[0],[[0,t],[-q*.42,mid],[-q*.65,y-5],[-q,y-1],[-q*.92,y+1],[-q*.71,y-.3],[-q*.59,y+2],[-q*.42,y-1],[-q*.27,y+1],[-q*.12,y-1],[0,y-2],[q*.13,y-1],[q*.29,y+1],[q*.43,y-1],[q*.61,y+2],[q*.73,y-.3],[q*.94,y+1],[q,y-1],[q*.67,y-5],[q*.43,mid]]);
  for(const sign of [-1,1]){
   // Outer and inner fans overlap from back to front; pointed needles are drawn separately.
   for(let j=2;j>=0;j--){
    const jitter=(hash(i,j,variant+(sign+1)*3)-.5)*1.1;
    const tip=q*(.50+j*.23),start=t+3+j*1.65,ey=y-(2-j)*1.7+jitter+style.tip*(j===2?1:0),root=.4+j*.35;
    const P=(a,b)=>[a*sign,b];
    b(p[1],[P(root,start),P(tip*.42,start+2),P(tip*.70,ey-4),P(tip,ey),P(tip*.88,ey+1.3),P(tip*.69,ey-.5),P(tip*.56,ey+1.5),P(tip*.40,ey-1),P(tip*.22,ey-1),P(root,start+4)]);
    b(p[2],[P(root,start+.5),P(tip*.44,start+2.6),P(tip*.81,ey-1.1),P(tip*.65,ey-1.7),P(tip*.48,ey-.9),P(tip*.25,ey-3.7),P(root,start+2.5)]);
    b(p[sign===-1?4:3],[P(root,start+.3),P(tip*.39,start+2),P(tip*.74,ey-2.8),P(tip*.48,ey-3.3),P(root,start+1.5)]);
    // Fine clusters emphasize the branch axis instead of a single flat fill.
    for(let k=0;k<3;k++){
     const u=.25+k*.22,xx=tip*u,yy=start+(ey-start)*u;
     const bright=sign<0&&hash(i*3+j,k,variant)>.45;
     b(p[season==='winter'?3:bright?4:3],[P(xx-.6,yy-1.4),P(xx+1,yy-.4),P(xx+1.9,yy+2.4),P(xx+.4,yy+1.5)]);
     if(season!=='winter'&&bright&&hash(k,j,i+variant)<style.highlight)b(p[5],[P(xx-.6,yy-1),P(xx+.4,yy-.6),P(xx+1,yy+.7),P(xx-.1,yy+.5)]);
    }
    if(season==='winter'){
     // Broken snow pillows on the upper edge; tips and undersides remain green.
     const snowEnd=tip*(j===2?.69:.83),m=start+(ey-start)*.43;
     b(p[3],[P(root,start+.1),P(tip*.32,m-.6),P(snowEnd,ey-3.1),P(tip*.54,ey-1.9),P(tip*.24,m+1.6),P(root,start+2.1)]);
     b(p[4],[P(root,start),P(tip*.26,m-1),P(snowEnd*.85,ey-3.9),P(snowEnd,ey-3.1),P(tip*.47,ey-3.2),P(tip*.23,m+.5),P(root,start+1.1)]);
     if(j!==2||i%2===0)b(p[5],[P(root,start),P(tip*.20,m-1.2),P(tip*.40,m+.3),P(tip*.22,m+.2),P(root,start+1)]);
    }else if(season==='spring'){
     // New growth at branch ends, not confetti across the whole crown.
     b(p[4],[P(tip*.72,ey-2.6),P(tip*.89,ey-1.4),P(tip,ey+.3),P(tip*.84,ey+.7),P(tip*.70,ey-.6)]);
     if(sign<0&&j!==0)b(p[5],[P(tip*.81,ey-1.9),P(tip*.96,ey-.5),P(tip*.83,ey-.1)]);
    }else if(season==='summer'){
     b(p[2],[P(tip*.32,ey-2.2),P(tip*.53,ey-.8),P(tip*.59,ey+1.1),P(tip*.38,ey+.4),P(tip*.22,ey-1)]);
     if(j===1&&sign<0)b(p[4],[P(root+.3,start+.8),P(tip*.33,start+2.1),P(tip*.43,start+3.3),P(tip*.21,start+2.6)]);
    }else if(season==='autumn'&&hash(i,j,variant+(sign+1)*3)>.37){
     b(p[4],[P(tip*.63,ey-2.9),P(tip*.83,ey-1.8),P(tip*.97,ey+.1),P(tip*.78,ey-.2)]);
     if(sign<0&&j===2)b(p[5],[P(tip*.78,ey-1.8),P(tip*.94,ey-.7),P(tip*.82,ey-.1)]);
    }
   }
  }
  // Front needles divide the central face into narrow, downward tufts.
  b(p[1],[[0,t+1],[-q*.28,y-2],[-q*.12,y], [0,y-1],[q*.17,y],[q*.27,y-3]]);
  b(p[season==='winter'?3:3],[[0,t+2],[-q*.19,y-3],[-q*.08,y-1],[.4,y-3],[q*.11,y-2]]);
  b(p[season==='winter'?4:4],[[-.5,t+3],[-q*.13,y-4],[-.7,y-3],[.5,t+4]]);
 }
 b(p[2],[[0,-57],[-.9,-53],[-1.6,-49],[-2.5,-47],[0,-49],[2.5,-47],[1.2,-52]]);
 b(p[season==='winter'?5:4],[[0,-57],[-.65,-52],[-1.3,-49],[0,-51],[.6,-50]]);
 // No joint stripe: lower and upper bark are contiguous rows of drawPineTrunk.
}
export function paintPineUpper(c,season,wood,profile,variant=0){
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawPineUpper(c,season,wood,profile,variant);
 const key=[season,variant,profile.pose||'front'].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=120;img.height=136;const g=img.getContext('2d');g.scale(2,2);g.translate(30,64);drawPineUpper(g,season,wood,profile,variant);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-30,-64,60,68);
}
export function pineCacheSize(){return cache.size;}
