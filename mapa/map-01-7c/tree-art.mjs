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
 oak:[[-14,-31,9,10],[-12,-42,10,11],[-2,-48,11,10],[10,-44,11,11],[17,-34,7,9],[8,-30,11,10],[-3,-33,13,12]],
 birch:[[-11,-32,9,10],[-10,-43,9,11],[0,-49,10,10],[10,-43,10,11],[13,-33,8,10],[1,-31,11,11]],
 willow:[[-15,-38,9,10],[-7,-47,12,10],[5,-47,11,10],[15,-39,9,9],[0,-39,15,10]],
 'cherry-ornamental':[[-15,-32,9,9],[-13,-43,10,10],[-2,-48,12,10],[12,-43,11,10],[17,-33,8,9],[5,-31,13,10],[-6,-32,10,10]]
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
function limbs(c,species,wood,w,h,winter){
 branch(c,wood,[[0,-h],[0,-20],[-1,-34],[1,-48]],Math.max(2,w*.8),winter);
 if(species==='pine'){for(let i=0;i<4;i++){const y=-23-i*8,d=14-i*3;branch(c,wood,[[0,y],[-d*.55,y+1],[-d,y+4]],1.4,winter);branch(c,wood,[[0,y],[d*.55,y],[d,y+3]],1.4,winter);}return;}
 const willow=species==='willow';
 for(const sign of [-1,1]){
 branch(c,wood,[[0,-16],[sign*5,-25],[sign*12,-33],[sign*18,-41]],w*.65,winter);
 branch(c,wood,[[sign*8,-29],[sign*16,-30],[sign*21,willow?-20:-36]],1.7,winter);
 branch(c,wood,[[sign*12,-33],[sign*13,-44],[sign*16,-49]],1.6,winter);
 branch(c,wood,[[0,-29],[sign*5,-41],[sign*6,-54]],2,winter);
 branch(c,wood,[[sign*5,-41],[sign*10,-46],[sign*11,-53]],1.2,winter);
 if(winter){branch(c,wood,[[sign*18,-41],[sign*22,-43],[sign*24,-48]],.8,true);branch(c,wood,[[sign*13,-44],[sign*19,-47]],.8,true);}
 }
}
function mass(species,x,y,k){
 if(species==='pine'){
  let best=-3;for(const [top,base,half] of [[-60,-39,8],[-51,-30,13],[-41,-20,19]]){
   if(y<top||y>base+2)continue;
   const t=(y-top)/(base-top),side=half*t+(noise(x/3,y/3,k+2)-.5)*4;
   const jag=(Math.floor((y-top)/2)%2?1:-1)*1.25;
   const d=Math.min((side+jag-Math.abs(x+Math.sin(y*.27)*.9))/4,(base-y+(noise(x/2,0,k+3)-.5)*4)/4);
   best=Math.max(best,d);
  }return best;
 }
 let v=-3;for(const [cx,cy,rx,ry] of lobes[species]||lobes.oak){
  const d=1-Math.hypot((x-cx)/rx,(y-cy)/ry);
  v=Math.max(v,d);
 }
 if(species==='willow'){
  // Separate hanging leaf ribbons, with irregular lower ends and real gaps.
  for(let i=0;i<13;i++){
   const cx=-21+i*3.5,top=-41+Math.abs(cx)*.26,end=-14-(Math.abs(cx)*.17)+rnd(i,0,k+5)*9;
   const xx=cx+Math.sin((y+43)*.22+i)*1.3;
   if(y>=top&&y<=end)v=Math.max(v,Math.min((1.8-Math.abs(x-xx))/3,(end-y)/5,(y-top+2)/4));
  }
 }
 return v+(noise(x/2.6,y/2.6,k+8)-.5)*.28+(rnd(x,y,k+9)-.5)*.13;
}
export function drawUpper(c,species,season,wood,profile,variant=0){
 const k=ART_SPECIES.indexOf(species)*101+variant*23+19,p=foliagePalette(species,season),{width:w,height:h}=profile;
 const winter=season==='winter',bare=winter&&species!=='pine'&&species!=='willow';
 limbs(c,species,wood,w,h,winter);
 if(bare)return;
 for(let y=-62;y<=-6;y++){
  let run=-26,last=null;
  for(let x=-26;x<=27;x++){
   let col=null;
   if(x<27){
    const d=mass(species,x,y,k);
    if(d>0){
     // Small leaf clusters, no smooth flat circles. Directional light from top left.
     const cluster=noise(x/3,y/3,k+11),fine=rnd(x,y,k+12);
     const light=clamp((-y-18)/44-x/120,0,1);
     let tone=Math.floor(clamp(.6+3.3*cluster+1.4*light+fine*.8+(d>.35?.4:0),0,5));
     if(d<.085)tone=Math.min(tone,2);
     if(winter){tone=cluster>.48&&light>.37?Math.max(tone,3):Math.min(tone,2);}
     col=p[tone];
     if(season==='spring'&&(species==='cherry-ornamental'||species==='oak')&&fine>.88&&tone>=3)col=species==='oak'?'#e7dab0':'#fff0da';
    }
   }
   if(col!==last){if(last){c.fillStyle=last;c.fillRect(run,y,x-run,1);}run=x;last=col;}
  }
 }
 // Exposed lower bark highlights are part of the same original profile.
 c.fillStyle=wood[1];c.fillRect(-w*.48,-h-3,w*.9,3);
 c.fillStyle=wood[2];c.fillRect(-w*.36,-h-3,.5,3);
}
const cache=new Map();
export function paintUpper(c,species,season,wood,profile,variant=0){
 // Cache only newly drawn pixels, not the source PNG. Animation rotates the cached canopy.
 if(typeof document==='undefined'||typeof c.drawImage!=='function')return drawUpper(c,species,season,wood,profile,variant);
 const key=[species,season,variant].join(':');let img=cache.get(key);
 if(!img){img=document.createElement('canvas');img.width=112;img.height=136;const g=img.getContext('2d');g.scale(2,2);g.translate(28,66);drawUpper(g,species,season,wood,profile,variant);cache.set(key,img);}
 c.imageSmoothingEnabled=false;c.drawImage(img,-28,-66,56,68);
}
export function cacheSize(){return cache.size;}
