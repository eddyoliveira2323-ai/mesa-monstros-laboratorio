// Standalone comparison and bounded frame telemetry (JS update + paint).
export function frameMeter(max=120){
 let frames=[],last=null,ticks=0;
 const percentile=(a,p)=>{const b=[...a].sort((x,y)=>x-y);return b[Math.ceil(b.length*p)-1]||0;};
 return {add(t,render){const delta=last===null?0:t-last;last=t;if(delta<=0||delta>1000||!Number.isFinite(render))return null;
 frames.push({delta,render});if(frames.length>max)frames.shift();if(++ticks%30!==0)return null;
 const ds=frames.map(x=>x.delta),rs=frames.map(x=>x.render);return {samples:frames.length,fps:1000*ds.length/ds.reduce((a,b)=>a+b,0),frameP95:percentile(ds,.95),renderP50:percentile(rs,.5),renderP95:percentile(rs,.95)};}};
}
export function setupGallery({drawTree,drawSprite,actor,SPECIES,LABELS,clearMove,cancel,panel}){
 const $=id=>document.getElementById(id),gallery=$('gallery'),grid=$('galleryGrid'),cards=[];
 const sprite=document.createElement('canvas');sprite.width=32;sprite.height=40;drawSprite(sprite.getContext('2d'),'down','idle',0,actor);
 for(let i=0;i<SPECIES.length;i++){const card=document.createElement('div'),c=document.createElement('canvas'),label=document.createElement('div');card.style.cssText='background:#334539;border-radius:6px;text-align:center;padding:4px';c.width=160;c.height=144;c.style.cssText='width:100%;max-width:160px;image-rendering:pixelated';c.setAttribute('aria-label',LABELS[i]);label.textContent=LABELS[i];card.append(c,label);grid.append(card);cards.push(c);}
 function draw(){const t=performance.now(),season=$('gallerySeason').value,stage=$('galleryStage').value,mode=$('galleryFruit').value,pose=$('galleryPose').value,variant=Number($('galleryVariant').value);
 cards.forEach((c,i)=>{const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle={spring:'#829e60',summer:'#728d50',autumn:'#a7a06d',winter:'#d3dcd8'}[season];g.fillRect(0,0,c.width,c.height);g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;drawTree(g,{species:SPECIES[i],variant,pose,x:39,y:62},season,4,null,0,stage,{mode});g.drawImage(sprite,62,42,16,20);});
 const elapsed=performance.now()-t;$('galleryStats').textContent='10 desenhos · '+elapsed.toFixed(1)+' ms de CPU (inclui composição e cache conforme estado).';gallery.dataset.drawMs=String(elapsed);gallery.dataset.count=String(cards.length);}
 $('treeGallery').onclick=()=>{clearMove();cancel();panel.close();gallery.showModal();draw();};$('galleryClose').onclick=()=>gallery.close();
 for(const id of ['gallerySeason','galleryStage','galleryFruit','galleryPose','galleryVariant'])$(id).onchange=draw;
}
