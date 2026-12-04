import {W,H,TILE,T,SPEED,POINTS as BASE_POINTS,EVENT_ZONE,makeMap,tile as worldTile,metrics} from '../map-01-5-1/model.mjs';
import {buildRegions,REGIONS,PORTALS,regionAt,pointsFor,route,walk,canStand,bounds,START,FARM_START} from '../map-01-5-1/regions.mjs';
import {camera} from '../map-01-4-1/camera.mjs';
import {layersFor,drawDepth,GROUND_COLORS} from './world-view.mjs';
import {RASTER_SCALE,drawNaturalGround,drawWater} from '../map-01-5-3/natural.mjs';
import {groundRegions,navigationRegions,restoreSafe,visibleLayers} from '../map-01-5-1/inspection.mjs';
import {sampler} from '../map-01-5-1/sampler.mjs';
import {drawSeasonGround,drawSeasonVegetation,makeBurst,drawBursts,MAX_AGE} from '../map-01-8a/seasonal.mjs';
import {findTestTree,LABELS,SPECIES} from '../map-01-7/trees.mjs';
import {drawTree,phaseAt,strike,axeFrame,CONTACT,DURATION,treeNavigation,selectTarget,cleared,TREE_HITS,STUMP_HITS} from '../map-01-9e/trees-drawn.mjs';
import {drawTree as olderTree} from '../map-01-9c/trees-drawn.mjs';
import {drawTree as previousTree} from '../map-01-9d/trees-drawn.mjs';
import {FRUIT_SPECIES,fruitStage,canHarvest,harvestRecord,HARVEST_MS} from '../map-01-9e/orchard.mjs';
import {drawPetals} from '../map-01-8f/petals.mjs';
import {drawSprite} from '../../personagens/v1.0/renderer.mjs';
import {DEFAULT_STATE} from '../../personagens/v1.0/palette.mjs';
import {plantRegions,treeLayers,speciesCounts} from '../map-01-9f/distribution.mjs';
import {setupGallery,frameMeter} from '../map-01-9f/inspection.mjs';
import {plazaLayers,plazaNavigation,drawPlazaGround,drawPlazaObject,reshapeGround,OAK,FAIR,drawHistoricShadow,createOcclusion,occlusionTargets} from './plaza.mjs';
import {TEST_POSITIONS,OPAQUE} from './occlusion.mjs';
const plazaOn=()=> $('plazaEnabled').checked;
const occlusion=createOcclusion();
const POINTS=[...BASE_POINTS,{id:'river-mouth',name:'Foz do rio oriental',x:124,y:167},{id:'river-curve',name:'Curva do rio oriental na praia',x:124,y:146}];
const $=id=>document.getElementById(id),canvas=$('map'),ctx=canvas.getContext('2d'),stage=canvas.parentElement,panel=$('labPanel');
const ground=document.createElement('canvas'),gc=ground.getContext('2d'),overviewCanvas=document.createElement('canvas'),oc=overviewCanvas.getContext('2d');
const sprite=document.createElement('canvas');sprite.width=32;sprite.height=40;const sc=sprite.getContext('2d'),actor={...DEFAULT_STATE,race:'human',body:'male',scarf:false};
let vegetation={total:0,counts:{},draws:0},seasonGround={cells:0,draws:0},bursts=[];
let harvested=new Map();
let treeStatus='ready',trees=[],records=new Map(),testTarget=null,swing=null,clearedIds=new Set();
const activeTrees=()=>$('treeMode').value!=='off';
let original=plantRegions(buildRegions()),groundMaps=groundRegions(original),regions=groundMaps,state={...START},layers=[],overview=false,overviewDirty=true,path=null,auto=false,next=0,dir='down',frame=0,last=0,travel=0,transitions=0;
const meter=frameMeter();
const keys=new Set(),touch=new Set(),keyDir={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
const current=()=>regions[state.region],opts=()=>({east:$('eastBridge').checked,forest:$('forestBridge').value});
function clearMove(){keys.clear();touch.clear();}
function cancel(){path=null;auto=false;next=0;}
function resize(){const r=stage.getBoundingClientRect(),w=Math.max(1,Math.floor(r.width)),h=Math.max(1,Math.floor(r.height));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.imageSmoothingEnabled=false;}
function refreshDestinations(){const d=$('destination');d.replaceChildren();for(const p of pointsFor(state.region)){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;d.append(o);}}
function rebuild(){const m=current(),visualGround=reshapeGround(groundMaps,original,plazaOn());ground.width=m.w*TILE*RASTER_SCALE;ground.height=m.h*TILE*RASTER_SCALE;gc.setTransform(RASTER_SCALE,0,0,RASTER_SCALE,-m.x*TILE*RASTER_SCALE,-m.y*TILE*RASTER_SCALE);drawNaturalGround(gc,visualGround[m.id],$('collision').checked,$('lowDecor').checked&&$('vegetationMode').value==='off',regions[m.id],$('groundMode').value,sampler(visualGround),$('hydroMode').value,$('coastMode').value,$('mouthMode').checked);seasonGround=drawSeasonGround(gc,m,sampler(visualGround),$('treeSeason').value,$('seasonTerrain').checked);vegetation=drawSeasonVegetation(gc,m,sampler(original),$('vegetationMode').value,$('treeSeason').value,$('seasonTerrain').checked);if(plazaOn())canvas.dataset.plazaTiles=String(drawPlazaGround(gc,visualGround[m.id],$('treeSeason').value,$('plazaStyle').value));else canvas.dataset.plazaTiles='0';layers=layersFor(original[m.id]);trees=treeLayers(layers,original[m.id]).map(a=>({...a,species:$('treeSpecies').value==='auto'?a.species:$('treeSpecies').value,pose:$('treePose').value==='auto'?a.pose:$('treePose').value}));$('treeCensus').textContent=m.name+' · '+trees.length+' árvores · '+Object.entries(speciesCounts(trees)).map(([s,n])=>LABELS[SPECIES.indexOf(s)]+': '+n).join(' · ');canvas.dataset.speciesCounts=JSON.stringify(speciesCounts(trees));refreshDestinations();}
function drawOverview(){if(!overviewDirty)return;const map=makeMap(opts());overviewCanvas.width=W*TILE;overviewCanvas.height=H*TILE;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){oc.fillStyle=GROUND_COLORS[worldTile(map,x,y)];oc.fillRect(x*TILE,y*TILE,TILE,TILE);}
 if($('eventZone').checked){const e=EVENT_ZONE;oc.fillStyle='#f7e8aa66';oc.fillRect(e.x*TILE,e.y*TILE,e.w*TILE,e.h*TILE);oc.strokeStyle='#f8e6a0';oc.strokeRect(e.x*TILE,e.y*TILE,e.w*TILE,e.h*TILE);}
 oc.strokeStyle='#f7df98';oc.lineWidth=2;for(const m of Object.values(REGIONS))for(const [x,y,w,h] of bounds(m))oc.strokeRect(x*TILE,y*TILE,w*TILE,h*TILE);
 overviewDirty=false;}
function textAt(text,x,y){ctx.font='12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(text).width+12;ctx.fillStyle='#24312bee';ctx.fillRect(x-w/2,y-10,w,20);ctx.fillStyle='#f7e9c6';ctx.fillText(text,x,y);}
function paint(moving=false){const m=current(),w=canvas.width,h=canvas.height;ctx.fillStyle='#192924';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
 const useFade=plazaOn()&&$('oakFade').checked&&!overview&&m.id==='village';const targets=useFade?occlusionTargets(state,$('treeSeason').value):OPAQUE;const opacity=occlusion.update(targets,last,!useFade||state.y*TILE>=OAK.base);canvas.dataset.oakOcclusion=String(Object.values(targets).some(a=>a<1));canvas.dataset.oakAlpha=JSON.stringify(opacity);$('oakStatus').textContent=Object.values(targets).some(a=>a<1)?'Oclusão detectada · transparência automática':'Visibilidade normal';
 let v;if(overview){drawOverview();const z=Math.min(w/overviewCanvas.width,h/overviewCanvas.height);v={z,x:(w-overviewCanvas.width*z)/2,y:(h-overviewCanvas.height*z)/2};ctx.drawImage(overviewCanvas,v.x,v.y,overviewCanvas.width*z,overviewCanvas.height*z);
 for(const [name,x,y] of [['FAZENDA DO JOGADOR',22,59],['ALDEIA',91,82],['BOSQUE',65,12],['FAZENDAS DOS MORADORES',25,109],['PRAIA',100,153],['EXPANSÃO LESTE',156,68]])textAt(name,v.x+x*TILE*z,v.y+y*TILE*z);
 ctx.strokeStyle='#fff1ad';ctx.lineWidth=3;ctx.beginPath();ctx.arc(v.x+state.x*TILE*z,v.y+state.y*TILE*z,5,0,Math.PI*2);ctx.stroke();canvas.dataset.drawn='0';canvas.dataset.ambientPetals='0';
 }else{v=camera(w,h,m,state,Number($('zoom').value));const {x,y,z}=v;ctx.save();ctx.beginPath();for(const [a,b,c,d] of bounds(m))ctx.rect(x+a*TILE*z,y+b*TILE*z,c*TILE*z,d*TILE*z);ctx.clip();ctx.drawImage(ground,x+m.x*TILE*z,y+m.y*TILE*z,m.w*TILE*z,m.h*TILE*z);const water=drawWater(ctx,m,v,w,h,last,$('waterAnimation').checked,$('hydroMode').value,sampler(groundMaps),$('coastMode').value,$('mouthMode').checked);canvas.dataset.seaTiles=String(water.seaTiles);canvas.dataset.surfDraws=String(water.surfDraws);canvas.dataset.freshwater=String(water.freshwater);canvas.dataset.waterTiles=String(water.count);canvas.dataset.waterPhase=String(water.phase);
 if(m.id==='beach'&&$('eventZone').checked){const e=EVENT_ZONE;ctx.fillStyle='#f7e8aa22';ctx.fillRect(x+e.x*TILE*z,y+e.y*TILE*z,e.w*TILE*z,e.h*TILE*z);ctx.strokeStyle='#f7e8aa';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.strokeRect(x+e.x*TILE*z,y+e.y*TILE*z,e.w*TILE*z,e.h*TILE*z);ctx.setLineDash([]);}
 if(m.id==='village'&&plazaOn()&&$('fairZone').checked){ctx.fillStyle='#eed38c33';ctx.fillRect(x+FAIR.x*TILE*z,y+FAIR.y*TILE*z,FAIR.w*TILE*z,FAIR.h*TILE*z);ctx.strokeStyle='#e9cf8e';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.strokeRect(x+FAIR.x*TILE*z,y+FAIR.y*TILE*z,FAIR.w*TILE*z,FAIR.h*TILE*z);ctx.setLineDash([]);}
 if(path){ctx.strokeStyle='#f7db7d';ctx.lineWidth=3;ctx.beginPath();path.forEach((p,i)=>{const a=x+p.x*TILE*z,b=y+p.y*TILE*z;i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.stroke();}
 if(m.id==='village'&&plazaOn()){ctx.save();ctx.translate(x,y);ctx.scale(z,z);drawHistoricShadow(ctx,OAK.x,OAK.y);ctx.restore();}
 sc.clearRect(0,0,32,40);const af=swing?axeFrame(last-swing.start):-1;drawSprite(sc,dir,af>=0?'axe':moving?'walk':'idle',af>=0?af:frame%4,actor);canvas.dataset.drawn=String(drawDepth(ctx,[...(plazaOn()&&m.id==='village'?plazaLayers():[]),...($('volumes').checked?layers.filter(a=>a.kind!=='tree'&&(!plazaOn()||!['oak','well'].includes(a.kind))):[]),...(activeTrees()?trees:$('volumes').checked?layers.filter(a=>a.kind==='tree'):[])],state,sprite,v,w,h,(c,a)=>a.kind==='plaza'?drawPlazaObject(c,a,$('treeSeason').value,opacity):$('treeMode').value==='drawn'?($('treeArt').value==='older'?olderTree:$('treeArt').value==='previous'?previousTree:drawTree)(c,($('treeArt').value!=='refined'&&a.species==='peach'||$('treeArt').value==='older'&&a.species==='plum')?{...a,species:'oak'}:a,$('treeSeason').value,Number($('treeScale').value),records.get(a.id),last,$('treeStage').value,{mode:$('fruitMode').value,harvestAt:harvested.get(a.id)}):false));
 canvas.dataset.seasonParticles=String($('seasonImpact').checked?drawBursts(ctx,bursts,v,last,state.region):0);
 canvas.dataset.ambientPetals=String(drawPetals(ctx,trees,records,phaseAt,v,w,h,last,Number($('treeScale').value),$('treeSeason').value,$('ambientPetals').checked&&activeTrees()&&$('treeArt').value==='refined',$('treeStage').value));
 for(const p of PORTALS.filter(p=>p.from===state.region)){const a=x+p.x*TILE*z,b=y+p.y*TILE*z;ctx.fillStyle='#f0d18b';ctx.beginPath();ctx.moveTo(a-p.dx*12-p.dy*8,b-p.dy*12-p.dx*8);ctx.lineTo(a+p.dx*8,b+p.dy*8);ctx.lineTo(a-p.dx*12+p.dy*8,b-p.dy*12+p.dx*8);ctx.closePath();ctx.fill();if(Math.hypot(p.x-state.x,p.y-state.y)<7)textAt(p.name,a-p.dx*65,b-p.dy*35-22);}
 if($('labels').checked)for(const p of POINTS.filter(p=>regionAt(p.x,p.y)===state.region&&Math.hypot(p.x-state.x,p.y-state.y)<8)){const a=x+p.x*TILE*z,b=y+p.y*TILE*z;if(a>=0&&a<=w&&b>=0&&b<=h)textAt(p.name,a,b-22);}
 ctx.restore();}
 const sampleTree=trees.find(a=>a.id===testTarget),fruitAt=harvested.get(testTarget),fruitPhase=phaseAt(records.get(testTarget),last).phase;
 const visibleFruit=FRUIT_SPECIES.includes(sampleTree?.species)&&['adult','hit','fall'].includes(fruitPhase)?fruitStage($('treeSeason').value,$('fruitMode').value,$('treeStage').value,fruitAt):'empty';
 Object.assign(canvas.dataset,{fruitStage:visibleFruit,fruitCount:visibleFruit==='empty'?'0':'5',fruitHarvesting:String(Number.isFinite(fruitAt)&&last-fruitAt<HARVEST_MS),fruitHarvested:String(Number.isFinite(fruitAt))});
 Object.assign(canvas.dataset,{region:state.region,x:state.x.toFixed(3),y:state.y.toFixed(3),overview:String(overview),zoom:String(v.z),cameraX:String(v.x),cameraY:String(v.y),requestedZoom:String(2.5*Number($('zoom').value)),transitions:String(transitions),east:String(m.east),forest:m.forest,groundWidth:String(ground.width/RASTER_SCALE),groundHeight:String(ground.height/RASTER_SCALE),rasterScale:String(RASTER_SCALE),groundMode:$('groundMode').value,hydroMode:$('hydroMode').value,coastMode:$('coastMode').value,mouthMode:String($('mouthMode').checked),treeMode:$('treeMode').value,treeStatus,treeArt:$('treeArt').value,treePose:$('treePose').value,treePoses:String(new Set(trees.map(a=>a.pose)).size),testSpecies:trees.find(a=>a.id===testTarget)?.species||'',treeVariants:String(new Set(trees.map(a=>a.variant)).size),axeFrame:String(swing?axeFrame(last-swing.start):-1),treeCount:String(activeTrees()?trees.length:0),treeSeason:$('treeSeason').value,seasonTerrain:String($('seasonTerrain').checked),seasonGroundCells:String(seasonGround.cells),seasonImpact:String($('seasonImpact').checked),treePhase:phaseAt(records.get(testTarget),last).phase,treeHits:String(phaseAt(records.get(testTarget),last).hits),stumpHits:String(phaseAt(records.get(testTarget),last).stumpHits),stumpPhase:phaseAt(records.get(testTarget),last).stumpPhase,treeCleared:String(cleared(records.get(testTarget),last)),vegetationMode:$('vegetationMode').value,vegetationTotal:String(vegetation.total),vegetationCounts:JSON.stringify(vegetation.counts),volumes:String($('volumes').checked),lowDecor:String($('lowDecor').checked),originalCollision:String($('volumes').checked||$('collision').checked)});
 if(!overview){const effective=Number(v.z.toFixed(3)),requested=2.5*Number($('zoom').value);$('zoomQuick').textContent='Zoom '+effective.toLocaleString('pt-BR',{maximumFractionDigits:3})+'×';$('zoomQuick').title=effective>requested+1e-3?'Aproximação mínima para preencher a tela; solicitada '+requested.toLocaleString('pt-BR')+'×':'Zoom selecionado';}
 Object.assign(canvas.dataset,{plazaEnabled:String(plazaOn()),historicOak:String(plazaOn()&&m.id==='village'),plazaStyle:$('plazaStyle').value,fairZone:String($('fairZone').checked)});
 $('location').textContent=m.name;$('sceneTitle').textContent=m.name;$('position').textContent='Posição regional: '+Math.floor(state.x-m.x)+', '+Math.floor(state.y-m.y);
}
function setOverview(v){overview=v;$('overview').setAttribute('aria-pressed',String(v));$('follow').setAttribute('aria-pressed',String(!v));paint();}
function setState(target,message){swing=null;const changed=state.region!==target.region;state={region:target.region,x:target.x,y:target.y};cancel();if(changed)rebuild();$('routeTitle').textContent=current().name;$('routeStats').textContent=message;setOverview(false);}
function selectRoute(run=false){const p=pointsFor(state.region).find(p=>p.id===$('destination').value);if(!p)return;path=route(current(),state,p);auto=run&&!!path;next=0;const result=metrics(path,Number($('scale').value));$('routeTitle').textContent=p.name;$('routeStats').textContent=result?result.tiles+' células · '+result.seconds.toFixed(1)+' s estimados'+(p.portal?' · atravesse a saída a pé.':''):'Sem acesso na região atual.';if(run)setOverview(false);paint();}
function navigation(t){return plazaNavigation(treeNavigation(original,groundMaps,activeTrees(),$('volumes').checked,$('collision').checked,records,t),original,plazaOn());}
function applyMode(){swing=null;const prior=state;regions=navigation(last);cancel();state=restoreSafe(regions,state);if(prior.x!==state.x||prior.y!==state.y)$('routeStats').textContent='Posição ajustada para fora de um obstáculo original.';rebuild();paint();}
function changeMap(){bursts=[];harvested.clear();records.clear();clearedIds.clear();testTarget=null;original=plantRegions(buildRegions(opts()));groundMaps=groundRegions(original);overviewDirty=true;applyMode();}
function update(t){const frameStart=performance.now();const dt=Math.min(.05,(t-last)/1000||0);last=t;bursts=bursts.filter(b=>t-b.at<MAX_AGE);if(swing){if(!swing.contacted&&t-swing.start>=CONTACT){swing.contacted=true;const rec=strike(records.get(swing.id),swing.start+CONTACT,swing.direction,swing.kind);records.set(swing.id,rec);if(swing.kind==='tree'&&$('seasonImpact').checked){const a=trees.find(a=>a.id===swing.id);if(a)bursts.push(makeBurst({...a,region:state.region},$('treeSeason').value,Number($('treeScale').value),swing.start+CONTACT,rec.hits));}$('routeStats').textContent=swing.kind==='stump'?'Toco · golpe '+rec.stumpHits+' / '+STUMP_HITS:'Árvore · golpe '+rec.hits+' / '+TREE_HITS;}if(t-swing.start>=DURATION)swing=null;}for(const [id,r] of records){if(cleared(r,t)&&!clearedIds.has(id)){clearedIds.add(id);regions=navigation(t);cancel();if($('collision').checked)rebuild();$('routeStats').textContent='Toco removido. A passagem foi liberada.';}}let dx=0,dy=0;const input=new Set([...keys,...touch]);if(!panel.open&&!$('gallery').open&&!swing){dx=Number(input.has('right'))-Number(input.has('left'));dy=Number(input.has('down'))-Number(input.has('up'));}
 let speed=SPEED*dt/Number($('scale').value);
 if(dx||dy){cancel();if(overview)setOverview(false);const d=Math.hypot(dx,dy);dx=dx/d*speed;dy=dy/d*speed;}
 else if(auto&&path&&!panel.open&&!$('gallery').open&&!swing){while(next<path.length&&Math.hypot(path[next].x-state.x,path[next].y-state.y)<.035)next++;if(next>=path.length){auto=false;$('routeStats').textContent+=' · Chegou ao destino.';}else{const p=path[next],d=Math.hypot(p.x-state.x,p.y-state.y),s=Math.min(d,speed);dx=(p.x-state.x)/d*s;dy=(p.y-state.y)/d*s;}}
 const before=state;let moving=false;if(dx||dy){dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';const result=walk(regions,state,dx,dy,!auto);if(result.transition){transitions++;setState(result,'Entrou em '+REGIONS[result.region].name+'.');}else state=result;moving=before.region!==state.region||Math.hypot(state.x-before.x,state.y-before.y)>.0001;}
 if(moving){travel+=dt;frame=Math.floor(travel/.14)%4;}else frame=0;paint(moving);const data=meter.add(t,performance.now()-frameStart);if(data){canvas.dataset.frameMetrics=JSON.stringify(data);$('perfStats').textContent='Quadros recentes: '+data.fps.toFixed(1)+' FPS · p95 JS '+data.renderP95.toFixed(1)+' ms (não inclui GPU).';}requestAnimationFrame(update);}
function chop(){
 if(panel.open||overview||swing||$('treeMode').value!=='drawn'||$('treeStage').value!=='adult')return;
 const target=selectTarget(trees,records,last,state,Number($('treeScale').value),testTarget);
 if(!target){$('routeStats').textContent='Aproxime-se de uma árvore ou toco.';return;}
 const a=target.tree,p=target.point,dx=p.x-state.x,dy=p.y-state.y;
 dir=Math.abs(dx)>=Math.abs(dy)?dx>=0?'right':'left':dy>=0?'down':'up';
 cancel();clearMove();testTarget=a.id;swing={id:a.id,start:last,direction:dx>=0?1:-1,kind:p.kind,contacted:false};
 $('routeTitle').textContent=(p.kind==='stump'?'Toco · ':'')+LABELS[SPECIES.indexOf(a.species)];paint();
}
$('chop').onclick=chop;
function harvest(){
 if(panel.open||overview||swing||$('treeMode').value!=='drawn'||$('treeArt').value!=='refined')return;
 const target=selectTarget(trees,records,last,state,Number($('treeScale').value),testTarget);
 if(!target||!canHarvest(target.tree.species,$('treeSeason').value,$('fruitMode').value,$('treeStage').value,phaseAt(records.get(target.tree.id),last).phase,harvested.get(target.tree.id))){$('routeStats').textContent='Aproxime-se de uma frutífera adulta com frutos maduros.';return;}
 const a=target.tree;cancel();clearMove();testTarget=a.id;
 harvested.set(a.id,harvestRecord(a.species,$('treeSeason').value,$('fruitMode').value,$('treeStage').value,'adult',harvested.get(a.id),last));$('routeStats').textContent=(a.species==='peach'?'Pêssegos colhidos':a.species==='plum'?'Ameixas colhidas':a.species==='pear'?'Peras colhidas':a.species==='orange'?'Laranjas colhidas':'Maçãs colhidas')+' · ensaio visual, sem inventário.';paint();
}
$('harvest').onclick=harvest;
$('fruitMode').onchange=()=>{harvested.clear();paint();};
$('fruitRestore').onclick=()=>{harvested.clear();paint();};
function startForest(resetSample=true){
 $('treeMode').value='drawn';$('treeStage').value='adult';applyMode();
 const m=regions.forest,ls=treeLayers(layersFor(original.forest),m),q=findTestTree(m,ls.filter(a=>a.species===($('treeSpecies').value==='auto'?'cherry-ornamental':$('treeSpecies').value)))||findTestTree(m,ls);
 if(!q){$('routeStats').textContent='Nenhuma amostra acessível.';return false;}
 if(resetSample){harvested.delete(q.tree.id);records.delete(q.tree.id);clearedIds.delete(q.tree.id);applyMode();}
 testTarget=q.tree.id;clearMove();setState(q.pos,'Teste de derrubada: 3 golpes na árvore e 2 no toco. Use E ou Golpear.');return true;
}
$('treeTest').onclick=()=>{if(startForest()&&panel.open)panel.close();};
$('treeReset').onclick=()=>{bursts=[];swing=null;harvested.clear();records.clear();clearedIds.clear();testTarget=null;applyMode();};
$('ambientPetals').onchange=()=>paint();$('treePose').onchange=()=>{rebuild();paint();};$('treeSpecies').onchange=()=>{swing=null;harvested.clear();records.clear();clearedIds.clear();testTarget=null;applyMode();};$('treeMode').onchange=applyMode;for(const id of ['treeSeason','treeScale','treeStage','treeArt'])$(id).onchange=()=>{if(id==='treeStage'){swing=null;harvested.clear();records.clear();clearedIds.clear();testTarget=null;applyMode();}else if(id==='treeSeason'){bursts=[];harvested.clear();rebuild();paint();}else paint();};
$('seasonTerrain').onchange=()=>{rebuild();paint();};$('seasonImpact').onchange=()=>{bursts=[];paint();};
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&!e.repeat&&!panel.open&&!$('gallery').open&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();chop();}});
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='f'&&!e.repeat&&!panel.open&&!$('gallery').open&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();harvest();}});
$('overview').onclick=()=>setOverview(true);$('follow').onclick=()=>setOverview(false);
$('measure').onclick=()=>selectRoute();$('go').onclick=()=>{selectRoute(true);panel.close();};
$('plazaEnabled').onchange=()=>{occlusion.reset();applyMode();};$('oakFade').onchange=()=>{occlusion.reset();paint();};for(const [id,pos] of Object.entries(TEST_POSITIONS))$('oak-'+id).onclick=()=>{clearMove();if(canStand(regions.village,pos.x,pos.y)){setState(pos,'Amostra de visibilidade · '+id);panel.close();}else $('oakStatus').textContent='Amostra bloqueada pela geometria atual.';};$('plazaStyle').onchange=()=>{rebuild();paint();};$('fairZone').onchange=()=>paint();$('plazaVisit').onclick=()=>{clearMove();setState(restoreSafe(regions,START),'Praça do Carvalho · amostra.');panel.close();};
$('reset').onclick=()=>{clearMove();setState(FARM_START,'Retorno experimental à fazenda.');};
for(const id of ['eastBridge','forestBridge'])$(id).onchange=changeMap;$('scale').onchange=()=>{cancel();selectRoute();};$('zoom').onchange=()=>paint();$('collision').onchange=applyMode;$('volumes').onchange=applyMode;$('lowDecor').onchange=()=>{rebuild();paint();};$('vegetationMode').onchange=()=>{rebuild();paint();};$('groundMode').onchange=()=>{rebuild();paint();};$('hydroMode').onchange=()=>{rebuild();paint();};$('coastMode').onchange=()=>{rebuild();paint();};$('mouthMode').onchange=()=>{rebuild();paint();};$('eventZone').onchange=()=>{overviewDirty=true;paint();};$('waterAnimation').onchange=()=>paint();
$('labToggle').onclick=()=>{clearMove();panel.showModal();$('labToggle').setAttribute('aria-expanded','true');};$('labClose').onclick=()=>panel.close();panel.addEventListener('close',()=>{$('labToggle').setAttribute('aria-expanded','false');$('labToggle').focus();});
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};document.addEventListener('fullscreenchange',()=>{$('fullscreen').setAttribute('aria-pressed',String(!!document.fullscreenElement));});
window.addEventListener('keydown',e=>{const k=keyDir[e.key]||keyDir[e.key.toLowerCase()];if(k&&!panel.open&&!$('gallery').open&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();keys.add(k);}});window.addEventListener('keyup',e=>{const k=keyDir[e.key]||keyDir[e.key.toLowerCase()];if(k)keys.delete(k);});window.addEventListener('blur',clearMove);document.addEventListener('visibilitychange',clearMove);
for(const b of document.querySelectorAll('[data-dir]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.add(b.dataset.dir);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>touch.delete(b.dataset.dir));}
$('sample').onchange=()=>{const p=POINTS.find(p=>p.id===$('sample').value)||PORTALS.find(p=>p.id===$('sample').value);if(p){const target={region:p.from||regionAt(p.x,p.y),x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5};if(canStand(regions[target.region],target.x,target.y)){clearMove();setState(target,p.name+' · amostra de teste.');panel.close();}}$('sample').value='';};
new ResizeObserver(()=>{resize();paint();}).observe(stage);resize();applyMode();setState(START,'Praça do Carvalho · revisão de silhueta e oclusão. Caminhe ao redor da árvore.');setupGallery({drawTree,drawSprite,actor,SPECIES,LABELS,clearMove,cancel,panel});paint();requestAnimationFrame(update);
