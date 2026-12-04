// MAP-01.9E — reusable, transient orchard presentation state. No inventory or calendar changes.
export const HARVEST_MS=780;
export const FRUIT_SPECIES=Object.freeze(['apple','orange','pear','plum','peach']);
export const FRUIT_MODES=Object.freeze(['auto','empty','green','ripe']);
export function fruitStage(season,mode='auto',stage='adult',harvestAt=null){
 if(stage!=='adult'||!['summer','autumn'].includes(season)||Number.isFinite(harvestAt)||mode==='empty')return 'empty';
 return mode==='green'?'green':mode==='auto'||mode==='ripe'?'ripe':'empty';
}
export function canHarvest(species,season,mode,stage,phase,harvestAt){
 return FRUIT_SPECIES.includes(species)&&phase==='adult'&&fruitStage(season,mode,stage,harvestAt)==='ripe';
}
export function harvestRecord(species,season,mode,stage,phase,harvestAt,now){
 return Number.isFinite(now)&&canHarvest(species,season,mode,stage,phase,harvestAt)?now:harvestAt;
}
const PALETTES={green:['#345423','#679a37','#b7d85a','#e0eb87'],ripe:['#6e2424','#b53529','#e65b38','#ffae72']};
const rect=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
export function drawAppleFruit(c,x,y,state){
 if(!PALETTES[state])return;
 const p=PALETTES[state];
 rect(c,'#5d4927',x,y-2,.5,1.5);
 rect(c,'#436b29',x+.5,y-2,1.5,.5);
 rect(c,p[0],x-1,y-.5,2.5,2.5);
 rect(c,p[0],x-.5,y+2,1.5,.5);
 rect(c,p[1],x-1.5,y,3.5,1.5);
 rect(c,p[1],x-.5,y-.5,2,2.5);
 rect(c,p[2],x-1,y,1.5,1.5);
 rect(c,p[3],x-1,y,.5,.5);
}
export function drawOrangeFruit(c,x,y,state){
 const p=state==='green'?['#345123','#638e32','#9cc748','#d3e47b']:state==='ripe'?['#984519','#df7922','#ffad39','#ffe18b']:null;
 if(!p)return;
 rect(c,'#68512c',x,y-2,.5,1.5);rect(c,'#52762c',x+.5,y-2,1.5,.5);
 rect(c,p[0],x-1,y-.5,2.5,3);rect(c,p[0],x-1.5,y,3.5,2);
 rect(c,p[1],x-1,y,2.5,2.5);rect(c,p[1],x-1.5,y+.5,3.5,1);
 rect(c,p[2],x-1,y,1.5,1.5);rect(c,p[3],x-.5,y,.5,.5);
 if(state==='ripe')rect(c,'#f1942d',x+.5,y+1.5,.5,.5);
}
// A pear is narrower at the stalk, with a rounded, wider lower body.
export function drawPearFruit(c,x,y,state){
 const p=state==='green'?['#365227','#60943a','#a3c94d','#d6e78a']:state==='ripe'?['#70742b','#b3bc42','#dce16b','#f8f4ad']:null;
 if(!p)return;
 rect(c,'#68512c',x,y-2.5,.5,1.5);
 rect(c,p[0],x-.5,y-1.5,1.5,2);rect(c,p[0],x-1.5,y,3.5,2.5);
 rect(c,p[0],x-1,y+2.5,2.5,.5);rect(c,p[1],x-.5,y-1,1,2);
 rect(c,p[1],x-1,y+.5,2.5,2);rect(c,p[2],x-1,y+.5,1.5,1.5);
 rect(c,p[3],x-.5,y-.5,.5,1);rect(c,p[3],x-1,y+.5,.5,.5);
}
// Oval plum with cool bloom on the skin, distinct from round citrus.
export function drawPlumFruit(c,x,y,state){
 const p=state==='green'?['#405229','#668d37','#9abd58','#d0df99']:state==='ripe'?['#39264c','#65417b','#9566ad','#d2b4de']:null;
 if(!p)return;
 rect(c,'#68512c',x,y-2,.5,1.5);
 rect(c,p[0],x-1,y-.5,2.5,3.5);rect(c,p[0],x-1.5,y,3.5,2.5);
 rect(c,p[1],x-1,y,2.5,2.5);rect(c,p[1],x-.5,y+2.5,1.5,.5);
 rect(c,p[2],x-1,y,1.5,2);rect(c,p[3],x-.5,y,.5,1);
 if(state==='ripe')rect(c,'#b28bc8',x-.5,y+1.5,.5,.5);
}
// Peach: warm golden ground, pink blush and a short central seam.
export function drawPeachFruit(c,x,y,state){
 const p=state==='green'?['#4a592b','#789b3f','#b7cb64','#e5e7a1']:state==='ripe'?['#a04b3d','#e98c57','#ffc17d','#ffe0ad']:null;
 if(!p)return;
 rect(c,'#68512c',x,y-2,.5,1.5);
 rect(c,p[0],x-1.5,y-.5,3.5,3);rect(c,p[0],x-1,y+2.5,2.5,.5);
 rect(c,p[1],x-2,y,4.5,2);rect(c,p[1],x-1,y-.5,2.5,3);
 rect(c,p[2],x-1.5,y,2,2);rect(c,p[3],x-1,y,.75,.75);
 if(state==='ripe'){rect(c,'#cd6858',x+1,y,1,2);rect(c,'#aa5146',x+.5,y-.5,.5,1.5);rect(c,'#f2a184',x+.5,y+2,.5,.5);}
}
export function drawFruit(c,x,y,state,species='apple'){
 if(species==='peach')drawPeachFruit(c,x,y,state);
 else if(species==='plum')drawPlumFruit(c,x,y,state);
 else if(species==='pear')drawPearFruit(c,x,y,state);
 else if(species==='orange')drawOrangeFruit(c,x,y,state);
 else if(species==='apple')drawAppleFruit(c,x,y,state);
}
export function drawFruitOverlay(c,sites,state,species='apple'){
 if(!PALETTES[state])return 0;
 for(const q of sites)drawFruit(c,q.x,q.y,state,species);return sites.length;
}
export function drawHarvest(c,sites,at,now,species='apple'){
 if(!Number.isFinite(at)||now<at||now-at>=HARVEST_MS)return 0;
 let n=0;
 for(let i=0;i<sites.length;i++){
  const q=sites[i],delay=i*34,dt=now-at-delay;
  if(dt<0){drawFruit(c,q.x,q.y,'ripe',species);n++;continue;}
  const t=Math.min(1,dt/(HARVEST_MS-delay));
  c.save();c.globalAlpha=Math.min(1,(1-t)*5);
  const y=q.y+(1-q.y)*Math.min(1,t*t*1.3)-Math.sin(Math.max(0,t-.86)*22)*Math.max(0,1-t)*3;
  drawFruit(c,q.x+(i-2)*3*t,y,'ripe',species);c.restore();n++;
 }
 return n;
}
