// MAP-01.9A — reusable, transient orchard presentation state. No inventory or calendar changes.
export const HARVEST_MS=780;
export const FRUIT_MODES=Object.freeze(['auto','empty','green','ripe']);
export function fruitStage(season,mode='auto',stage='adult',harvestAt=null){
 if(stage!=='adult'||!['summer','autumn'].includes(season)||Number.isFinite(harvestAt)||mode==='empty')return 'empty';
 return mode==='green'?'green':mode==='auto'||mode==='ripe'?'ripe':'empty';
}
export function canHarvest(species,season,mode,stage,phase,harvestAt){
 return species==='apple'&&phase==='adult'&&fruitStage(season,mode,stage,harvestAt)==='ripe';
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
export function drawFruitOverlay(c,sites,state){
 if(!PALETTES[state])return 0;
 for(const q of sites)drawAppleFruit(c,q.x,q.y,state);return sites.length;
}
export function drawHarvest(c,sites,at,now){
 if(!Number.isFinite(at)||now<at||now-at>=HARVEST_MS)return 0;
 let n=0;
 for(let i=0;i<sites.length;i++){
  const q=sites[i],delay=i*34,dt=now-at-delay;
  if(dt<0){drawAppleFruit(c,q.x,q.y,'ripe');n++;continue;}
  const t=Math.min(1,dt/(HARVEST_MS-delay));
  c.save();c.globalAlpha=Math.min(1,(1-t)*5);
  const y=q.y+(1-q.y)*Math.min(1,t*t*1.3)-Math.sin(Math.max(0,t-.86)*22)*Math.max(0,1-t)*3;
  drawAppleFruit(c,q.x+(i-2)*3*t,y,'ripe');c.restore();n++;
 }
 return n;
}
