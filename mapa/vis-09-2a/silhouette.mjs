// VIS-09.2A — measured procedural architectural massing. All coordinates are world pixels.
import {TILE} from '../map-01-5-1/model.mjs';
import {drawSmithy as oldSmithy} from '../vis-09-1/smithy.mjs';
export const ENVELOPE=Object.freeze({width:88,depth:80,top:-18,base:80,doorX:44,chimneyX:76});
export const OPTIONS=Object.freeze({
 a:Object.freeze({main:60,ridgeY:-12,eaveY:34,annexRidge:19,annexEave:46,chimneyTop:-13}),
 b:Object.freeze({main:60,ridgeY:-4,eaveY:39,annexRidge:16,annexEave:43,chimneyTop:-18})
});
const p={line:'#423b32',foundation:'#665d50',stone:'#978b76',stoneDark:'#776c5d',stoneLight:'#b4a68a',wood:'#594332',woodLight:'#94714e',roof:'#725047',roofDark:'#563c37',roofLight:'#946456',shed:'#656865',shedDark:'#484f4e',shedLight:'#83847b',hole:'#322a26',fire:'#d97b36'};
const r=(c,col,x,y,w,h)=>{if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(x,y,w,h);};
function poly(c,col,pts){
 const lo=Math.min(...pts.map(q=>q[1])),hi=Math.max(...pts.map(q=>q[1]));
 for(let y=lo;y<hi;y+=.5){const xs=[];for(let j=0;j<pts.length;j++){const [a,b]=pts[j],[d,e]=pts[(j+1)%pts.length];if((b<=y+.25&&e>y+.25)||(e<=y+.25&&b>y+.25))xs.push(a+(d-a)*(y+.25-b)/(e-b));}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){const x=Math.ceil(xs[j]*2)/2,z=Math.ceil(xs[j+1]*2)/2;r(c,col,x,y,z-x,.5);}}
}
export function paintSilhouette(c,mode='a',season='spring'){
 const o=OPTIONS[mode];if(!o)throw Error('unknown silhouette');
 const {main:m,ridgeY:ry,eaveY:ey,annexRidge:ar,annexEave:ae,chimneyTop:ct}=o;
 // Contact shadow and continuous foundation; the entire reserved rectangular lot remains blocked.
 r(c,'#42433038',0,78,88,2);
 r(c,p.line,0,22,m,58);r(c,p.stone,2,24,m-4,52);r(c,p.stoneDark,m-8,24,6,52);
 r(c,p.foundation,0,74,88,6);r(c,p.stoneLight,2,74,84,1);
 // Covered bay: back wall, recess and floor occupy the east third; no walk-in access yet.
 r(c,p.line,m-1,38,29,36);r(c,p.hole,m+1,40,25,32);
 r(c,p.stoneDark,m+2,65,24,9);r(c,p.foundation,m+1,73,27,5);
 // Single door centred at the logical southern threshold (44px from lot origin).
 r(c,p.line,37,51,14,25);r(c,p.wood,39,53,10,23);r(c,p.woodLight,39,53,2,23);
 r(c,p.stoneLight,36,76,16,2);
 // Chimney shares the same axis as the fireplace; it is drawn behind the roof.
 r(c,p.line,70,ct,12,55-ct);r(c,p.stoneDark,71,ct+2,10,53-ct);r(c,p.stoneLight,71,ct+2,3,53-ct);
 r(c,p.line,68,ct,16,4);r(c,p.stoneLight,69,ct,14,1);
 // Main roof: broad front plane and distinct right hip, with a continuous horizontal ridge.
 poly(c,p.line,[[0,ey],[0,12],[12,ry],[46,ry],[m,12],[m,ey]]);
 poly(c,p.roofDark,[[1,ey-2],[1,12],[12,ry+2],[46,ry+2],[m-1,12],[m-1,ey-2]]);
 poly(c,p.roof,[[1,ey-2],[12,ry+2],[46,ry+2],[m-1,ey-2]]);
 poly(c,p.roofLight,[[1,ey-2],[12,ry+2],[13,ry+3],[3,ey-2]]);
 poly(c,p.roofDark,[[46,ry+2],[m-1,12],[m-1,ey-2]]);
 r(c,p.roofLight,12,ry+1,34,1);r(c,p.line,0,ey-1,m,3);r(c,p.woodLight,1,ey,m-2,1);
 // Lower annex. A has a lean-to roof; B has an independent shallow hip.
 const roof=mode==='a'?[[m-2,ar],[79,ar+5],[88,ae],[m-2,ae]]:[[m-2,ae],[m-2,ar+10],[72,ar],[80,ar],[88,ar+10],[88,ae]];
 poly(c,p.line,roof);
 const inner=mode==='a'?[[m-1,ar+2],[78,ar+7],[87,ae-2],[m-1,ae-2]]:[[m-1,ae-2],[m-1,ar+11],[72,ar+2],[80,ar+2],[87,ar+11],[87,ae-2]];
 poly(c,p.shed,inner);
 poly(c,p.shedDark,mode==='a'?[[78,ar+7],[87,ae-2],[78,ae-2]]:[[80,ar+2],[87,ar+11],[87,ae-2]]);
 r(c,p.shedLight,m-1,ae-3,28,1);r(c,p.line,m-2,ae-1,30,3);
 for(const x of [m,84]){r(c,p.line,x,ae+2,4,74-ae-2);r(c,p.woodLight,x+1,ae+2,1,74-ae-2);}
 // Hearth only as a mass/colour anchor. Detailed fire, tools and textures are later stages.
 r(c,p.line,68,ae+3,16,19);r(c,p.stoneDark,69,ae+4,14,17);
 r(c,p.hole,72,ae+10,8,10);r(c,p.fire,73,ae+16,6,3);
 if(season==='winter'){r(c,'#d9e0d4',13,ry,32,1);r(c,'#d9e0d4',69,ct,14,1);r(c,'#d9e0d4',m+1,ae-3,24,1);}
}
const cache=new Map(); // in-memory procedural canvas, no raster file or network image
export function drawSmithy(c,lot,season='spring',mode='a'){
 if(!OPTIONS[mode])return oldSmithy(c,lot,season,mode);
 const x=lot.x*TILE,y=lot.y*TILE;
 if(typeof document==='undefined'||!c.drawImage){c.save();c.translate(x,y);paintSilhouette(c,mode,season);c.restore();return true;}
 const key=mode+':'+season;let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=176;img.height=196;const g=img.getContext('2d');g.scale(2,2);g.translate(0,18);paintSilhouette(g,mode,season);cache.set(key,img);}
 c.save();c.imageSmoothingEnabled=false;c.drawImage(img,x,y-18,88,98);c.restore();return true;
}
