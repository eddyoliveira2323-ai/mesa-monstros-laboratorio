// Hand-authored procedural pixel art, informed by official trees-atlas.png.
// No atlas pixels are sampled or used to render the trees.
export const ART_SPECIES=Object.freeze(['oak','pine','birch','willow','cherry-ornamental']);
export const ART_SEASONS=Object.freeze(['spring','summer','autumn','winter']);
const palettes={
 oak:['#203c24','#315b29','#4c812e','#75a63a','#a4c54c','#c9db70'],
 pine:['#153c2c','#23583a','#317b46','#479b51','#75b65f','#a4cf81'],
 birch:['#354927','#526d2c','#779436','#9dbb44','#bed35c','#e0e792'],
 willow:['#254a29','#416e2e','#658f36','#8caf40','#b5c454','#d5d77b'],
 'cherry-ornamental':['#533a43','#805459','#b87979','#dc9a9a','#efbcbc','#f9ded2'],
 autumn:['#693a20','#985021','#c46b23','#e58f31','#f1b044','#f7d16c'],
 pineAutumn:['#33432b','#556034','#777b3a','#a29945','#c1b956','#e1d28b'],
 snow:['#254638','#456e56','#809d87','#b4d0bf','#d9e7df','#f3f5e7']
};
const lobes={
 oak:[[-16,-33,8,9],[-13,-43,11,10],[-3,-51,10,9],[9,-47,12,10],[19,-36,8,9],[8,-31,12,8],[-5,-32,10,10],[-20,-27,5,5]],
 birch:[[-11,-34,6,8],[-9,-45,7,10],[0,-53,7,9],[10,-44,8,10],[12,-32,6,8],[1,-36,8,7],[-5,-27,5,6]],
 willow:[[-17,-39,8,9],[-8,-49,11,9],[4,-48,10,10],[16,-40,9,9],[0,-40,13,9]],
 'cherry-ornamental':[[-17,-32,8,8],[-15,-43,9,9],[-4,-49,12,9],[10,-46,11,10],[20,-35,7,8],[9,-30,11,8],[-5,-33,9,9],[-1,-24,6,5]]
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(x,y,k)=>{let h=Math.imul(x+503,374761393)^Math.imul(y+157,668265263)^Math.imul(k+71,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
function noise(x,y,k){const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,a=rnd(ix,iy,k),b=rnd(ix+1,iy,k),c=rnd(ix,iy+1,k),d=rnd(ix+1,iy+1,k);return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;}
export function foliagePalette(species,season){
 if(season==='winter')return palettes.snow;
 if(season==='autumn')return species==='pine'?palettes.pineAutumn:palettes.autumn;
 if(species==='cherry-ornamental'&&season==='summer')return palettes.oak;
 return palettes[species]||palettes.oak;
}
function branch(c,wood,points,width=1,snow=false){
 for(let i=1;i<points.length;i++){
 const [x,y]=points[i-1],[xx,yy]=points[i],n=Math.max(1,Math.ceil(Math.hypot(xx-x,yy-y)*2));
 for(let j=0;j<=n;j++){const t=j/n,u=Math.round((x+(xx-x)*t)*2)/2,v=Math.round((y+(yy-y)*t)*2)/2,w=Math.max(.5,width*(1-t*.28));
 c.fillStyle=wood[0];c.fillRect(u-w/2,v-w/2,w,w);
 if(w>=1.5){c.fillStyle=wood[2];c.fillRect(u-w/2,v-w/2,.5,w);}
 if(snow&&j%2===0){c.fillStyle='#e6ede0';c.fillRect(u-w/2,v-w/2-.5,w,.5);}
 }}
}
function limbs(c,species,wood,w,h,winter,variant){
 const lean=[-2,1.5,3][variant],b=species==='birch';
 // Draw a continuous taper that joins the fixed lower trunk, not a rectangular post.
 const stem=[[0,-h],[lean*.25,-18],[lean,-32],[lean*.65,-46],[lean*.6,-56]];
 for(let i=1;i<stem.length;i++)branch(c,wood,[stem[i-1],stem[i]],Math.max(.7,w*(1.15-i*.21)),winter);
 // Bark markings along the visible stem, following its lean.
 for(let y=-h-2;y>-26;y-=3){
  const x=lean*Math.min(1,(-y-h)/24);
  c.fillStyle=wood[b?0:1];c.fillRect(Math.round(x*2)/2-w*.30,y,b?Math.max(1,w*.65):.5,b?.7:1.5);
  if(!b){c.fillStyle=wood[2];c.fillRect(Math.round(x*2)/2-w*.44,y-1,.5,1.5);}
 }
 if(species==='pine'){
  for(let i=0;i<5;i++){const y=-23-i*7,d=17-i*3;for(const sign of [-1,1])branch(c,wood,[[lean*.5,y],[sign*d*.55,y+1],[sign*d,y+4]],1.1,winter);}
  return;
 }
 const willow=species==='willow';
 for(const sign of [-1,1]){
  const shift=sign===1?lean:0;
  branch(c,wood,[[0,-15],[sign*4+shift,-24],[sign*11+shift,-34],[sign*17+shift,-42]],w*(b?.46:.65),winter);
  branch(c,wood,[[sign*7+shift,-29],[sign*15+shift,-32],[sign*20+shift,willow?-20:-38]],b?1:1.6,winter);
  branch(c,wood,[[sign*11+shift,-34],[sign*12+shift,-44],[sign*15+shift,-51]],1.1,winter);
  branch(c,wood,[[lean,-31],[sign*4+lean,-43],[sign*6+lean,-55]],1.3,winter);
  if(winter){branch(c,wood,[[sign*17+shift,-42],[sign*22,-45],[sign*24,-50]],.7,true);branch(c,wood,[[sign*12+shift,-44],[sign*18,-49]],.7,true);}
 }
}
const shapes=[{sx:1.03,sy:.96,lean:-1.8},{sx:.91,sy:1.05,lean:1.5},{sx:1.07,sy:1.01,lean:2.4}];
export function leafSample(species,x,y,variant=0){
 const v=shapes[variant]||shapes[0],k=ART_SPECIES.indexOf(species)*101+variant*23+19;
 const xx=(x-v.lean*clamp((-y-8)/50,0,1))/v.sx,yy=(y+9)/v.sy-9;
 let best=-3,light=0;
 if(species==='pine'){
  // Overlapping drooping boughs, five tiers with serrated outer edges.
  for(const [i,top,base,half] of [[0,-63,-47,7],[1,-55,-38,11],[2,-47,-31,14],[3,-39,-24,17],[4,-32,-17,20]]){
   if(yy<top||yy>base+4)continue;
   const t=(yy-top)/(base-top),side=half*t+(noise(xx/2.1,yy/2.1,k+i)-.5)*3.8;
   const tip=(Math.floor((yy-top)/1.7)%2?1:-1)*1.1;
   const edge=base+Math.abs(xx)*.20-2*Math.sin(Math.abs(xx)*.58+i);
   const d=Math.min((side+tip-Math.abs(xx))/4,(edge-yy)/4);
   if(d>best){best=d;light=clamp(.8-t*.67-xx/100,0,1);}
  }
 }else{
  let i=0;
  for(const [cx,cy,rx,ry] of lobes[species]||lobes.oak){
   const cx1=cx+(rnd(i,0,k)-.5)*4,cy1=cy+(rnd(i,1,k)-.5)*3;
   const lx=(xx-cx1)/rx,ly=(yy-cy1)/ry;
   const d=1-Math.hypot(lx,ly);
   if(d>best){best=d;light=clamp(.58-ly*.48-lx*.25,0,1);}
   i++;
  }
  if(species==='willow'){
   for(let i=0;i<15;i++){
    const cx=-23+i*3.25,top=-42+Math.abs(cx)*.28,end=-9-Math.abs(cx)*.14-rnd(i,0,k+5)*9;
    const line=cx+Math.sin((yy+43)*.18+i)*1.45;
    if(yy>=top&&yy<=end){const d=Math.min((1.3+rnd(i,1,k)*.6-Math.abs(xx-line))/3,(end-yy)/4,(yy-top+2)/4);
     if(d>best){best=d;light=clamp(.78-(xx-line)*.2-(yy+40)/58,0,1);}
    }
   }
  }
 }
 const edgeNoise=(noise(x/2.2,y/2.2,k+8)-.5)*.30+(rnd(x,y,k+9)-.5)*.11;
 const d=best+edgeNoise;
 // Break the outline and allow occasional light through the foliage; preserve the core.
 const hole=(species==='birch'?.34:species==='willow'?.25:.16);
 const gap=d>0&&d<hole&&noise(x/2,y/2,k+22)<.29;
 const innerGap=species==='birch'&&d<.42&&noise(x/2.7,y/2.7,k+28)<.17;
 return {d:gap||innerGap?-1:d,light,k};
}
export function drawUpper(c,species,season,wood,profile,variant=0){
 const k=ART_SPECIES.indexOf(species)*101+variant*23+19,p=foliagePalette(species,season),{width:w,height:h}=profile;
 const winter=season==='winter',bare=winter&&species!=='pine'&&species!=='willow';
 limbs(c,species,wood,w,h,winter,variant);
 if(bare)return;
 for(let y=-68;y<=-6;y++){
  let run=-30,last=null;
  for(let x=-30;x<=31;x++){
   let col=null;
   if(x<31){
    const {d,light:local}=leafSample(species,x,y,variant);
    if(d>0){
     // Small leaf clusters, no smooth flat circles. Directional light from top left.
     const coarse=noise(x/5.1,y/4.2,k+11),fine=noise(x/1.8,y/1.8,k+12),grain=rnd(x,y,k+14);
     const light=clamp((-y-18)/49-x/145,0,1);
     let tone=Math.floor(clamp(-.25+2.35*local+1.65*coarse+1.05*fine+.85*light+grain*.35,0,5));
     if(d<.08)tone=Math.min(tone,1);
     if(d>.15&&local<.25)tone=Math.min(tone,2);
     if(winter)tone=coarse>.38&&local>.43?Math.max(tone,3):Math.min(tone,2);
     col=p[tone];
     // Blooms form small clusters rather than white confetti over the whole crown.
     if(season==='spring'&&(species==='cherry-ornamental'||species==='oak')&&coarse>.51&&fine>.64&&tone>=3&&grain>.42)
       col=species==='oak'?'#e3d6a7':'#fbe3d8';
    }
   }
   if(col!==last){if(last){c.fillStyle=last;c.fillRect(run,y,x-run,1);}run=x;last=col;}
  }
 }
 // Exposed lower bark highlights are part of the same original profile.
 // Keep the cut joint exactly aligned with the shared base.
 c.fillStyle=wood[0];c.fillRect(-w*.64,-h-1,w*1.28,1);
 c.fillStyle=wood[1];c.fillRect(-w*.48,-h-1,w*.92,1);
}
const cache=new Map();
export function paintUpper(c,species,season,wood,profile,variant=0){
 // Cache only newly drawn pixels, not the source PNG. Animation rotates the cached canopy.
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawUpper(c,species,season,wood,profile,variant);
 const key=[species,season,variant].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=128;img.height=148;const g=img.getContext('2d');g.scale(2,2);g.translate(32,72);drawUpper(g,species,season,wood,profile,variant);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-32,-72,64,74);
}
export function cacheSize(){return cache.size;}
