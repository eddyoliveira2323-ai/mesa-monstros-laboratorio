import {drawMarket} from '../vis-06/market.mjs';
import {drawLibrary} from '../vis-07/library.mjs';
import {drawShop} from '../vis-08/carpentry.mjs';
import {smithyNavigation,keepDecoration,smithyLayers,paintModule,paintApron} from '../vis-09-2e-6-2a/smithy.mjs';
import {paintGuard} from '../vis-10-4/guard.mjs';
import {drawWarehouse,paintApron as paintWarehouseApron} from '../arm-01b/warehouse.mjs';
import {drawHealingHouse} from '../construcoes-rp0/elysia.mjs';
import {drawNursery} from '../construcoes-rp0/lidia.mjs';
import {drawElianHome,drawHelenaHome} from '../construcoes-rp0/residencias.mjs';
import {RURAL_BUILDINGS} from '../construcoes-rp0/rurais.mjs';
import {drawTorenHome,drawKaelCabin,drawMarinaHome,drawMineEntrance} from '../construcoes-rp0/arredores.mjs';
import {fireFrame} from '../vis-09-2e-6/fire-layer.mjs';
import {lightFrame,paintGroundLight} from '../vis-09-2e-6-1/light-layer.mjs';
import {ambientState,formatMinute} from '../il-01/ambient.mjs';
import {paintAmbient,paintGround as paintAdaptiveGround} from '../il-01/lighting.mjs';
import {drawHall} from '../vis-04-1/hall.mjs';
import {paintRuralSquare,paintRuralBed} from '../vis-01-1/plaza.mjs';
import {paintTerrain} from '../vis-02/terrain.mjs';
import {paintTraining,trainingLayers,trainingNavigation,paintTarget} from './training.mjs';
import {residents,placeResidents,paintResident} from '../arte-rp0/moradores.mjs';
import {fauna,placeFauna,paintFauna} from '../arte-rp0/fauna.mjs';
import {ROAD_PORTALS,CROSSING,POND_VIEW,withWestRoads,openYards,paintPondDrop} from '../oeste-rp0/tracado.mjs';
import {manualCamera,advanceStride} from '../oeste-rp0/controles.mjs';
const manualZoom=document.getElementById('zoomMinus');
const westSwitch=document.getElementById('westPreview');
const westOn=()=>Boolean(westSwitch?.checked);
const scenePortals=()=>westOn()?westPortals:PORTALS;
const scenePoints=id=>westOn()?[...pointsFor(id),...ROAD_PORTALS.filter(p=>p.from===id).map(p=>({...p,portal:true})),...(id==='village'?[{...CROSSING,id:'west-crossing',name:'Cruzamento Oeste'}]:[])]:pointsFor(id);
const faunaSwitch=document.getElementById('rp0Fauna');
let faunaLayers=[],faunaFocus=null;
const residentSwitch=document.getElementById('rp0Residents');
let residentLayers=[],residentFocus=null;
const warehouseDecor=document.getElementById('warehouseDecor');
const rp0Buildings=document.getElementById('rp0BuildingVisit');
const RP0_BUILDINGS=Object.freeze({
  elysia:drawHealingHouse,lidia:drawNursery,'home-a':drawElianHome,'home-b':drawHelenaHome,
  torenhome:drawTorenHome,...RURAL_BUILDINGS,kael:drawKaelCabin,marina:drawMarinaHome,mine:drawMineEntrance
});
let buildingFrame=null;
const DETAILED_IDS=new Set(['cora','nilo','aldren','elian','lia','toren','helena','torenhome']);
if(warehouseDecor)DETAILED_IDS.add('warehouse');
if(rp0Buildings)for(const id of Object.keys(RP0_BUILDINGS))DETAILED_IDS.add(id);
import {drawUrbanFloor} from '../map-03-1c/paving.mjs';
import {drawPlazaObject} from '../map-03-1b/furniture.mjs';
import {ruralLayers,ruralNavigation,drawRuralFurniture,ruralLandscape,ruralLandscapeNav,drawRuralLandscapeGround} from '../vis-03-1/furniture.mjs';
import {drawGardenGround,paintMedallion} from '../map-03-1a/civic.mjs';
import {W,H,TILE,T,SPEED,EVENT_ZONE,makeMap,tile as worldTile,metrics} from '../map-01-5-1/model.mjs';
import {buildRegions,REGIONS,regionAt,route,canStand,bounds,START,FARM_START} from '../map-01-5-1/regions.mjs';
import {camera} from '../map-01-4-1/camera.mjs';
import {layersFor,drawDepth,GROUND_COLORS} from '../vis-09-2e-1/world-view.mjs';
import {prepareTown,buildingsFor,BUILDINGS,SHORT,POINTS as BASE_POINTS,pointsFor,coastalGround,urbanPlan,drawPlan,PORTALS,walk,reshapeGround,neutralGround,planCamera} from '../vis-09-2e-1/urban.mjs';
const westPortals=Object.freeze([...PORTALS,...ROAD_PORTALS]);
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
import {speciesCounts} from '../map-01-9f/distribution.mjs';
import {plantRegions,treeLayers,relocationReport} from '../vis-09-2e-1/vegetation.mjs';
import {setupGallery,frameMeter} from '../map-01-9f/inspection.mjs';
import {plazaLayers,plazaNavigation,drawPlazaGround,OAK,FAIR,drawHistoricShadow,createOcclusion,occlusionTargets} from '../map-02-10-1/decor.mjs';
import {HEIGHT,SAMPLES,elevation,reservePlaza,TEST_POSITIONS,EVENT_SAMPLE,drawRoadTrim,DECOR} from '../map-02-10-1/decor.mjs';
import {landscapePlan as authoredPlan,landscapeNavigation as authoredNav,drawLandscapeGround as authoredGround,drawLandscapeObject as authoredObject} from '../vis-09-2e-1/landscape.mjs';
import {landscapePlan as priorPlan,landscapeNavigation as priorNav,drawLandscapeGround as priorGround,drawLandscapeObject as priorObject} from '../map-02-10-2/landscape.mjs';
const moved=new Set(['toren','torenhome','helena']);
const landscapePlan=m=>{const authored=authoredPlan(m);const src=$('landscapeLayout').value==='authored'?authored:[...priorPlan(m).filter(a=>!moved.has(a.owner)),...authored.filter(a=>moved.has(a.owner))];const seen=new Set(),counts=new Map();return src.filter(a=>{const id=a.cellX+','+a.cellY;if((warehouseDecor&&a.owner==='warehouse')||!keepDecoration(a)||seen.has(id))return false;if(ruralFurnitureOn()){if(a.type==='ornamental')return false;const k=a.owner+':'+a.type,n=counts.get(k)||0,cap=a.type==='flowers'?(a.owner==='public'?5:a.owner==='aldren'?1:2):a.type==='pot'?1:a.type==='edge'?12:a.type==='basket'?2:a.type==='crate'?3:a.type==='barrel'?2:Infinity;if(n>=cap)return false;counts.set(k,n+1);}seen.add(id);return true;});};
const landscapeNavigation=(nav,o,enabled)=>{if(!enabled)return nav;const m=nav.village,cells=m.cells.slice();for(const a of landscapePlan(o.village))if(a.solid)cells[(a.cellY-m.y)*m.w+a.cellX-m.x]=T.building;return {...nav,village:{...m,cells}};};
const drawLandscapeGround=(c,items,s)=>ruralFurnitureOn()?drawRuralLandscapeGround(c,items,s,$('landscapeLayout').value):($('landscapeLayout').value==='authored'?authoredGround:priorGround)(c,items,s);
const drawLandscapeObject=(...args)=>($('landscapeLayout').value==='authored'?authoredObject:priorObject)(...args);
import {drawTavern} from '../vis-05/tavern.mjs';
import {OPAQUE} from '../map-02-2/occlusion.mjs';
const plazaOn=()=> $('plazaEnabled').checked;
const ruralOn=()=>$('plazaEdition').value==='rural';
const ruralFurnitureOn=()=>ruralOn()&&$('ruralFurniture').checked;
const activePlazaLayers=()=>ruralFurnitureOn()?ruralLayers($('conceptDecor').checked):plazaLayers(raisedOn(),$('conceptDecor').checked);
const terrainOn=()=>ruralOn()&&$('terrainArt').checked&&$('pavingArt').checked;
const raisedOn=()=>plazaOn()&&!ruralOn()&&$('gardenEnabled').checked;
const planOn=()=>state.region==='village'&&$('urbanView').value!=='volumes';
const architectureOn=()=>state.region==='village'&&$('urbanView').value==='architecture';
const decorOn=()=>state.region==='village'&&['decor','architecture'].includes($('urbanView').value);
const landscapeOn=()=>$('landscapeEnabled').checked&&['decor','architecture','volumes'].includes($('urbanView').value);
const occlusion=createOcclusion();
const POINTS=[...BASE_POINTS,{id:'river-mouth',name:'Foz do rio oriental',x:124,y:167},{id:'river-curve',name:'Curva do rio oriental na praia',x:124,y:146}];
const $=id=>document.getElementById(id),canvas=$('map'),ctx=canvas.getContext('2d'),stage=canvas.parentElement,panel=$('labPanel');
const ground=document.createElement('canvas'),gc=ground.getContext('2d'),overviewCanvas=document.createElement('canvas'),oc=overviewCanvas.getContext('2d');
const sprite=document.createElement('canvas');sprite.width=32;sprite.height=40;const sc=sprite.getContext('2d'),actor={...DEFAULT_STATE,race:'human',body:'male',scarf:false,worldStride:Boolean(manualZoom)};
let plan=null,landscape=[];let vegetation={total:0,counts:{},draws:0},seasonGround={cells:0,draws:0},bursts=[];
let harvested=new Map();
let treeStatus='ready',trees=[],records=new Map(),testTarget=null,swing=null,clearedIds=new Set();
const activeTrees=()=>$('treeMode').value!=='off';
let original=plantRegions(prepareTown(buildRegions()),$('facadeTrees').checked),groundMaps=coastalGround(groundRegions(original),original),regions=groundMaps,state={...START},layers=[],overview=false,overviewDirty=true,path=null,auto=false,next=0,dir='down',frame=0,last=0,travel=0,transitions=0;
const meter=frameMeter();
const keys=new Set(),touch=new Set(),keyDir={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
const current=()=>regions[state.region],opts=()=>({east:$('eastBridge').checked,forest:$('forestBridge').value});
function clearMove(){keys.clear();touch.clear();}
function cancel(){path=null;auto=false;next=0;}
function resize(){const r=stage.getBoundingClientRect(),w=Math.max(1,Math.floor(r.width)),h=Math.max(1,Math.floor(r.height));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.imageSmoothingEnabled=false;}
function refreshDestinations(){const d=$('destination');d.replaceChildren();for(const p of scenePoints(state.region)){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;d.append(o);}}
function rebuild(){const m=current();if(faunaSwitch)faunaLayers=placeFauna(m);if(residentSwitch)residentLayers=placeResidents(m,buildingsFor(m));const visualGround=reshapeGround(groundMaps,original,plazaOn()),underlay=neutralGround(visualGround);ground.width=m.w*TILE*RASTER_SCALE;ground.height=m.h*TILE*RASTER_SCALE;gc.setTransform(RASTER_SCALE,0,0,RASTER_SCALE,-m.x*TILE*RASTER_SCALE,-m.y*TILE*RASTER_SCALE);drawNaturalGround(gc,underlay[m.id],$('collision').checked,$('lowDecor').checked&&$('vegetationMode').value==='off',regions[m.id],$('groundMode').value,sampler(underlay),$('hydroMode').value,$('coastMode').value,$('mouthMode').checked);seasonGround=drawSeasonGround(gc,m,sampler(visualGround),$('treeSeason').value,$('seasonTerrain').checked);vegetation=drawSeasonVegetation(gc,m,sampler(original),$('vegetationMode').value,$('treeSeason').value,$('seasonTerrain').checked);canvas.dataset.plazaTiles='0';canvas.dataset.roadTrim=String($('conceptDecor').checked&&m.id==='village'?1:0);canvas.dataset.conceptDecor=String($('conceptDecor').checked);const terrain=terrainOn()?paintTerrain(gc,visualGround[m.id],$('treeSeason').value):null;canvas.dataset.urbanFloor=String(terrain?terrain.cells:drawUrbanFloor(gc,visualGround[m.id],$('treeSeason').value,$('plazaStyle').value,plazaOn()&&!ruralOn()&&$('conceptDecor').checked&&!$('civicArt').checked,$('pavingArt').checked));canvas.dataset.terrainArt=String(terrainOn());canvas.dataset.ruralRoadPixels=String(terrain?.roadPixels||0);canvas.dataset.ruralEdgePixels=String(terrain?.edgePixels||0);canvas.dataset.trainingArt=$('trainingArt').value;canvas.dataset.trainingStations=String(m.id==='village'?trainingLayers($('trainingArt').value).length:0);canvas.dataset.trainingCells=String(m.id==='village'?paintTraining(gc,$('treeSeason').value,$('trainingArt').value):0);if(m.id==='village'){
  paintApron(gc,$('smithyArt').value,$('treeSeason').value);
  if(warehouseDecor&&(architectureOn()||(!planOn()&&$('volumes').checked))){
    const lot=buildingsFor(m).find(a=>a.id==='warehouse');
    if(lot)paintWarehouseApron(gc,lot,$('treeSeason').value);
  }
}canvas.dataset.plazaEdition=$('plazaEdition').value;canvas.dataset.ruralSquarePixels=String(m.id==='village'&&plazaOn()&&ruralOn()?(terrain?terrain.squarePixels:paintRuralSquare(gc,visualGround[m.id],$('treeSeason').value)):0);canvas.dataset.ruralBedPixels=String(m.id==='village'&&plazaOn()&&ruralOn()&&$('gardenEnabled').checked?paintRuralBed(gc,$('treeSeason').value):0);canvas.dataset.pavingArt=String($('pavingArt').checked);canvas.dataset.civicArt=String($('civicArt').checked);canvas.dataset.medallionPixels=String(m.id==='village'&&plazaOn()&&!ruralOn()&&$('conceptDecor').checked&&$('civicArt').checked?paintMedallion(gc,$('treeSeason').value):0);canvas.dataset.eventCells=String(FAIR.w*FAIR.h);canvas.dataset.gardenTiles=String(raisedOn()&&m.id==='village'?drawGardenGround(gc,$('treeSeason').value,$('refinedDecor').checked,$('civicArt').checked):0);plan=urbanPlan(visualGround[m.id],original[m.id],raisedOn(),$('conceptDecor').checked);if(ruralFurnitureOn()){plan.fixtures=m.id==='village'?activePlazaLayers().filter(a=>a.type!=='oak').map(a=>({...a,width:a.cells||1,height:a.type==='well'?2:1,top:a.cellY-(a.type==='well'?1:0)})):[];}canvas.dataset.furniturePositions=JSON.stringify(m.id==='village'&&plazaOn()?activePlazaLayers().filter(a=>a.type!=='oak').map(a=>[a.id,a.cellX,a.cellY]):[]);canvas.dataset.ruralFurniture=String(ruralFurnitureOn());if(!plazaOn()) {plan.fixtures=[];plan.flowers=[];}if(planOn()&&$('urbanView').value==='base')drawPlan(gc,plan,raisedOn());if(decorOn())drawPlan(gc,{...plan,lots:architectureOn()?plan.lots.filter(a=>!DETAILED_IDS.has(a.id)):plan.lots,fixtures:[],trees:[],flowers:[]},raisedOn());landscape=landscapeOn()?landscapePlan(original[m.id]):[];canvas.dataset.landscapeGround=String(drawLandscapeGround(gc,landscape,$('treeSeason').value));canvas.dataset.landscapeLayout=$('landscapeLayout').value;canvas.dataset.landscapeCount=String(landscape.length);canvas.dataset.landscapeSolid=String(landscape.filter(a=>a.solid).length);$('landscapeStats').textContent=landscape.length+' elementos de paisagismo · '+landscape.filter(a=>a.solid).length+' objetos sólidos';canvas.dataset.planLots=String(plan.lots.length);canvas.dataset.planFixtures=String(plan.fixtures.length);canvas.dataset.planYards=String(plan.yards.length);canvas.dataset.planRoads=String(plan.roads);canvas.dataset.planSquare=String(plan.square);canvas.dataset.plazaTiles=String(plazaOn()?plan.square:0);canvas.dataset.portalIds=JSON.stringify(scenePortals().filter(p=>p.from===m.id).map(p=>p.id));$('urbanStats').textContent=m.id==='village'?plan.lots.length+' lotes · '+plan.roads+' células de ruas · '+plan.square+' de praça · '+plan.yards.length+' de jardim reservado · '+plan.fixtures.length+' posições de mobiliário/arbustos':'Camada urbana exclusiva da aldeia';layers=layersFor(original[m.id]);const lots=buildingsFor(m);$('buildingCensus').textContent=lots.length+' volumes nesta região · '+lots.reduce((s,a)=>s+a.w*a.h,0)+' células de implantação';canvas.dataset.buildingCount=String(lots.length);canvas.dataset.buildingIds=JSON.stringify(lots.map(a=>a.id));trees=treeLayers(layers,original[m.id]).map(a=>({...a,species:$('treeSpecies').value==='auto'?a.species:$('treeSpecies').value,pose:$('treePose').value==='auto'?a.pose:$('treePose').value}));$('treeCensus').textContent=m.name+' · '+trees.length+' árvores · '+Object.entries(speciesCounts(trees)).map(([s,n])=>LABELS[SPECIES.indexOf(s)]+': '+n).join(' · ');canvas.dataset.speciesCounts=JSON.stringify(speciesCounts(trees));canvas.dataset.facadeTrees=String($('facadeTrees').checked);canvas.dataset.treeMoves=JSON.stringify(relocationReport(original.village));$('facadeTreeStats').textContent=relocationReport(original.village).length+' árvores reposicionadas · fachadas livres';refreshDestinations();}
function drawOverview(){if(!overviewDirty)return;const map=makeMap(opts());overviewCanvas.width=W*TILE;overviewCanvas.height=H*TILE;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const region=original[regionAt(x,y)];oc.fillStyle=GROUND_COLORS[region?region.cells[(y-region.y)*region.w+x-region.x]:worldTile(map,x,y)];oc.fillRect(x*TILE,y*TILE,TILE,TILE);}
 if($('eventZone').checked){const e=EVENT_ZONE;oc.fillStyle='#f7e8aa66';oc.fillRect(e.x*TILE,e.y*TILE,e.w*TILE,e.h*TILE);oc.strokeStyle='#f8e6a0';oc.strokeRect(e.x*TILE,e.y*TILE,e.w*TILE,e.h*TILE);}
 oc.strokeStyle='#f7df98';oc.lineWidth=2;for(const m of Object.values(REGIONS))for(const [x,y,w,h] of bounds(m))oc.strokeRect(x*TILE,y*TILE,w*TILE,h*TILE);
 overviewDirty=false;}
function textAt(text,x,y){ctx.font='12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(text).width+12;ctx.fillStyle='#24312bee';ctx.fillRect(x-w/2,y-10,w,20);ctx.fillStyle='#f7e9c6';ctx.fillText(text,x,y);}
let ambientCacheKey='',ambientCache;
function previewAmbient(){const minute=Number($('lightMinute').value),condition=$('lightWeather').value,k=minute+':'+condition;if(k!==ambientCacheKey){ambientCache=ambientState({minuteOfDay:minute},{today:{condition}});ambientCacheKey=k;}return ambientCache;}
function paint(moving=false){const m=current(),w=canvas.width,h=canvas.height;const env=previewAmbient(),adaptive=['r','s','t'].includes($('smithyArt').value),ambOn=$('ambientEnabled').checked,level=$('lightStrength').value,visualEnv=ambOn?env:null;const minuteLabel=formatMinute(env.minuteOfDay);$('lightHour').textContent=minuteLabel;$('calendarTime').textContent=minuteLabel+' · teste';canvas.dataset.lightMinute=String(env.minuteOfDay);canvas.dataset.lightWeather=env.condition;canvas.dataset.ambientOpacity=String(ambOn?env.opacity:0);$('ambientStatus').textContent='Escurecimento: '+Math.round((ambOn?env.opacity:0)*100)+'%';canvas.dataset.guardArt=$('guardArt').value;canvas.dataset.guardDrawn='false';if(warehouseDecor)canvas.dataset.warehouseDrawn='false';canvas.dataset.smokeRects='0';const rp0Drawn=[];if(rp0Buildings)canvas.dataset.rp0Buildings='[]';ctx.fillStyle='#192924';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
 const useFade=plazaOn()&&$('oakFade').checked&&!overview&&m.id==='village';const lift=elevation(state,raisedOn());const targets=useFade?occlusionTargets(state,$('treeSeason').value,raisedOn(),$('historicArt').value):OPAQUE;canvas.dataset.elevation=String(lift);$('gardenStatus').textContent=ruralOn()?'Canteiro rente ao chão · sem degraus':lift>0?'Nível elevado · '+lift.toFixed(1)+' px':'Nível da praça';const opacity=occlusion.update(targets,last,!useFade||state.y*TILE>=OAK.base);canvas.dataset.urbanView=planOn()?$('urbanView').value:'volumes';canvas.dataset.refinedDecor=String($('refinedDecor').checked);canvas.dataset.furnitureArt=String($('furnitureArt').checked);canvas.dataset.visibleFurniture=String(m.id==='village'&&plazaOn()&&(!planOn()||decorOn())?activePlazaLayers().filter(a=>a.type!=='oak').length:0);canvas.dataset.visibleBuildings=String(architectureOn()?DETAILED_IDS.size:planOn()||!$('volumes').checked?0:buildingsFor(m).length);canvas.dataset.tavernArt=$('tavernArt').value;canvas.dataset.marketArt=$('marketArt').value;canvas.dataset.hallArt=$('hallArt').value;canvas.dataset.libraryArt=$('libraryArt').value;canvas.dataset.carpentryArt=$('carpentryArt').value;canvas.dataset.smithyArt=$('smithyArt').value;canvas.dataset.forgeFireFrame=String(fireFrame(last,['p','q','r','s','t'].includes($('smithyArt').value)&&$('forgeLit').checked&&m.id==='village'));const visibleForge=m.id==='village'&&!overview&&(architectureOn()||$('volumes').checked&&!planOn());const lf=lightFrame(last,$('forgeLit').checked,$('forgeLight').checked&&['q','r','s','t'].includes($('smithyArt').value)&&visibleForge);canvas.dataset.forgeLightFrame=String(lf);$('forgeStatus').textContent=!['p','q','r','s','t'].includes($('smithyArt').value)?'Animação disponível nos modos P, Q, R, S e T.':!$('forgeLit').checked?'Fornalha apagada':['q','r','s','t'].includes($('smithyArt').value)&&$('forgeLight').checked?'Fornalha acesa · reflexos ativos':'Fornalha acesa · sem reflexos';canvas.dataset.detailedBuildings=String(m.id==='village'&&(architectureOn()||!planOn()&&$('volumes').checked)?Number($('tavernArt').value!=='volume')+Number($('marketArt').value!=='volume')+Number($('hallArt').value!=='volume')+Number($('libraryArt').value!=='volume')+Number($('carpentryArt').value!=='volume')+Number($('smithyArt').value!=='volume'):0);canvas.dataset.historicArt=$('historicArt').value;canvas.dataset.oakOcclusion=String(Object.values(targets).some(a=>a<1));canvas.dataset.oakAlpha=JSON.stringify(opacity);$('oakStatus').textContent=Object.values(targets).some(a=>a<1)?'Oclusão detectada · transparência automática':'Visibilidade normal';
 const showingResidents=Boolean(residentSwitch?.checked&&m.id==='village'&&!overview&&!$('planFrame').checked&&(architectureOn()||!planOn()));
 const visibleResidents=[],visibleFauna=[];
 const showingFauna=Boolean(faunaSwitch?.checked&&!overview&&!$('planFrame').checked&&(architectureOn()||!planOn()));
 let v;if(overview){canvas.dataset.ambientApplied='false';canvas.dataset.ambientReliefFrame='-1';drawOverview();const z=Math.min(w/overviewCanvas.width,h/overviewCanvas.height);v={z,x:(w-overviewCanvas.width*z)/2,y:(h-overviewCanvas.height*z)/2};ctx.drawImage(overviewCanvas,v.x,v.y,overviewCanvas.width*z,overviewCanvas.height*z);
 for(const [name,x,y] of [['FAZENDA DO JOGADOR',22,59],['ALDEIA',91,82],['BOSQUE',65,12],...(westOn()?[['BENTO',18,105],['MARTA',41,116],['CRUZAMENTO OESTE',49,75]]:[['FAZENDAS DOS MORADORES',25,109]]),['PRAIA',100,153],['EXPANSÃO LESTE',156,68]])textAt(name,v.x+x*TILE*z,v.y+y*TILE*z);
 ctx.strokeStyle='#fff1ad';ctx.lineWidth=3;ctx.beginPath();ctx.arc(v.x+state.x*TILE*z,v.y+state.y*TILE*z,5,0,Math.PI*2);ctx.stroke();canvas.dataset.drawn='0';canvas.dataset.ambientPetals='0';
 }else{
 if(buildingFrame&&(moving||state.region!==buildingFrame.region||state.x!==buildingFrame.x||state.y!==buildingFrame.y))buildingFrame=null;
 const focus=buildingFrame?{...state,x:buildingFrame.focusX,y:buildingFrame.focusY}:state;
 const requestedZoom=Number($('zoom').value);
 const frame=buildingFrame?.fitZoom?buildingFrame.bounds:null;
 const framedZoom=frame?Math.min(requestedZoom,(w-24)/((frame.maxX-frame.minX)*TILE*2.5),(h-24)/((frame.maxY-frame.minY)*TILE*2.5)):requestedZoom;
 v=m.id==='village'&&$('planFrame').checked?planCamera(w,h):manualZoom?manualCamera(w,h,m,focus,framedZoom):camera(w,h,m,focus,framedZoom);
 if(buildingFrame){
   // When a regional edge clamps the camera, keep the inspected lot and standing point in the frame.
   const {minX,maxX,minY,maxY}=buildingFrame.bounds,pad=12,k=TILE*v.z;
   const tx=fitInspectionAxis(v.x,minX*k,maxX*k,w,pad);
   const ty=fitInspectionAxis(v.y,minY*k,maxY*k,h,pad);
   v={...v,x:tx,y:ty};
   canvas.dataset.inspectionFits=String(tx+minX*k>=0&&tx+maxX*k<=w&&ty+minY*k>=0&&ty+maxY*k<=h);
 }else if(rp0Buildings)canvas.dataset.inspectionFits='false';
 canvas.dataset.planFrame=String(m.id==='village'&&$('planFrame').checked);const {x,y,z}=v;ctx.save();ctx.beginPath();for(const [a,b,c,d] of bounds(m))ctx.rect(x+a*TILE*z,y+b*TILE*z,c*TILE*z,d*TILE*z);ctx.clip();ctx.drawImage(ground,x+m.x*TILE*z,y+m.y*TILE*z,m.w*TILE*z,m.h*TILE*z);const water=drawWater(ctx,m,v,w,h,last,$('waterAnimation').checked,$('hydroMode').value,sampler(groundMaps),$('coastMode').value,$('mouthMode').checked);canvas.dataset.seaTiles=String(water.seaTiles);canvas.dataset.surfDraws=String(water.surfDraws);canvas.dataset.freshwater=String(water.freshwater);canvas.dataset.waterTiles=String(water.count);canvas.dataset.waterPhase=String(water.phase);if(westOn()&&m.id==='farm')paintPondDrop(ctx,v,last,$('waterAnimation').checked);
 if(lf>=0){ctx.save();ctx.translate(x,y);ctx.scale(z,z);if(adaptive)paintAdaptiveGround(ctx,lf,visualEnv,level);else paintGroundLight(ctx,lf);ctx.restore();}
 if(m.id==='beach'&&$('eventZone').checked){const e=EVENT_ZONE;ctx.fillStyle='#f7e8aa22';ctx.fillRect(x+e.x*TILE*z,y+e.y*TILE*z,e.w*TILE*z,e.h*TILE*z);ctx.strokeStyle='#f7e8aa';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.strokeRect(x+e.x*TILE*z,y+e.y*TILE*z,e.w*TILE*z,e.h*TILE*z);ctx.setLineDash([]);}
 if(m.id==='village'&&plazaOn()&&$('fairZone').checked){ctx.fillStyle='#eed38c33';ctx.fillRect(x+FAIR.x*TILE*z,y+FAIR.y*TILE*z,FAIR.w*TILE*z,FAIR.h*TILE*z);ctx.strokeStyle='#e9cf8e';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.strokeRect(x+FAIR.x*TILE*z,y+FAIR.y*TILE*z,FAIR.w*TILE*z,FAIR.h*TILE*z);ctx.setLineDash([]);}
 if(path){ctx.strokeStyle='#f7db7d';ctx.lineWidth=3;ctx.beginPath();path.forEach((p,i)=>{const a=x+p.x*TILE*z,b=y+p.y*TILE*z;i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.stroke();}
 if(m.id==='village'&&plazaOn()){ctx.save();ctx.translate(x,y);ctx.scale(z,z);drawHistoricShadow(ctx,OAK.x,OAK.y-(raisedOn()?HEIGHT:0),$('historicArt').value);ctx.restore();}
 sc.clearRect(0,0,32,40);const af=swing?axeFrame(last-swing.start):-1;drawSprite(sc,dir,af>=0?'axe':moving?'walk':'idle',af>=0?af:frame%4,actor);canvas.dataset.drawn=String(drawDepth(ctx,[...landscape.filter(a=>a.solid),...(showingResidents?residentLayers:[]),...(showingFauna?faunaLayers:[]),...(m.id==='village'&&(!planOn()||decorOn())?trainingLayers($('trainingArt').value):[]),...(plazaOn()&&m.id==='village'?activePlazaLayers().filter(a=>!planOn()||decorOn()||a.type==='oak'):[]),...(architectureOn()?smithyLayers(layers.filter(a=>a.kind==='building'&&DETAILED_IDS.has(a.id))):$('volumes').checked&&!planOn()?smithyLayers(layers.filter(a=>a.kind!=='tree'&&(!plazaOn()||!['oak','well'].includes(a.kind)))):[]),...((!planOn()||decorOn())?(activeTrees()?trees:$('volumes').checked?layers.filter(a=>a.kind==='tree'):[]):[])],{...state,elevation:lift},sprite,v,w,h,(c,a)=>a.faunaPreview?(paintFauna(c,a,last),visibleFauna.push(a),true):a.npcPreview?(paintResident(c,a,last),visibleResidents.push(a),true):a.module==='anvil'?paintModule(c,a,$('smithyArt').value,$('treeSeason').value,$('forgeLit').checked,last,$('forgeLight').checked,visualEnv,level,$('forgeSmoke').checked,env.condition,n=>{canvas.dataset.smokeRects=String(n);}):a.training?paintTarget(c,a,$('treeSeason').value,$('trainingArt').value):a.landscape?drawLandscapeObject(c,a,$('treeSeason').value):a.kind==='plaza'?(ruralFurnitureOn()?drawRuralFurniture:drawPlazaObject)(c,a,$('treeSeason').value,opacity,raisedOn(),$('historicArt').value,$('refinedDecor').checked,$('furnitureArt').checked):$('treeMode').value==='drawn'?($('treeArt').value==='older'?olderTree:$('treeArt').value==='previous'?previousTree:drawTree)(c,($('treeArt').value!=='refined'&&a.species==='peach'||$('treeArt').value==='older'&&a.species==='plum')?{...a,species:'oak'}:a,$('treeSeason').value,Number($('treeScale').value),records.get(a.id),last,$('treeStage').value,{mode:$('fruitMode').value,harvestAt:harvested.get(a.id)}):false,(c,a)=>rp0Buildings&&Object.hasOwn(RP0_BUILDINGS,a.id)?
  (RP0_BUILDINGS[a.id](c,a.lot,$('treeSeason').value,{night:ambOn&&env.opacity>.35})?(rp0Drawn.push(a.id),true):false):
  warehouseDecor&&a.id==='warehouse'?
  (canvas.dataset.warehouseDrawn=String(drawWarehouse(c,a.lot,$('treeSeason').value,{night:ambOn&&env.opacity>.35,decor:warehouseDecor.checked})),canvas.dataset.warehouseDrawn==='true'):
  a.id==='helena'&&['a','b','d','e'].includes($('guardArt').value)?(canvas.dataset.guardDrawn=String(paintGuard(c,a,$('guardArt').value,$('treeSeason').value)),canvas.dataset.guardDrawn==='true'):a.id==='cora'&&$('tavernArt').value!=='volume'?drawTavern(c,a.lot,$('treeSeason').value,$('tavernArt').value):a.id==='nilo'&&$('marketArt').value!=='volume'?drawMarket(c,a.lot,$('treeSeason').value,$('marketArt').value):a.id==='aldren'&&$('hallArt').value!=='volume'?drawHall(c,a.lot,$('treeSeason').value,$('hallArt').value):a.id==='elian'&&$('libraryArt').value==='detail'?drawLibrary(c,a.lot,$('treeSeason').value):a.id==='lia'&&$('carpentryArt').value==='detail'?drawShop(c,a.lot,$('treeSeason').value):a.module?paintModule(c,a,$('smithyArt').value,$('treeSeason').value,$('forgeLit').checked,last,$('forgeLight').checked,visualEnv,level,$('forgeSmoke').checked,env.condition,n=>{canvas.dataset.smokeRects=String(n);}):false));
 if(rp0Buildings)canvas.dataset.rp0Buildings=JSON.stringify(rp0Drawn);
 canvas.dataset.seasonParticles=String($('seasonImpact').checked?drawBursts(ctx,bursts,v,last,state.region):0);
 canvas.dataset.ambientPetals=String(drawPetals(ctx,trees,records,phaseAt,v,w,h,last,Number($('treeScale').value),$('treeSeason').value,$('ambientPetals').checked&&!planOn()&&activeTrees()&&$('treeArt').value==='refined',$('treeStage').value));
 if(!planOn()||architectureOn()){const emission=adaptive&&visibleForge?fireFrame(last,$('forgeLit').checked):-1;const applied=paintAmbient(ctx,w,h,v,env,{frame:emission,reflections:$('forgeLight').checked,enabled:ambOn});canvas.dataset.ambientApplied=String(applied);canvas.dataset.ambientReliefFrame=String(applied?emission:-1);}else{canvas.dataset.ambientApplied='false';canvas.dataset.ambientReliefFrame='-1';}
 for(const p of scenePortals().filter(p=>p.from===state.region)){const a=x+p.x*TILE*z,b=y+p.y*TILE*z;ctx.fillStyle='#f0d18b';ctx.beginPath();ctx.moveTo(a-p.dx*12-p.dy*8,b-p.dy*12-p.dx*8);ctx.lineTo(a+p.dx*8,b+p.dy*8);ctx.lineTo(a-p.dx*12+p.dy*8,b-p.dy*12+p.dx*8);ctx.closePath();ctx.fill();if(Math.hypot(p.x-state.x,p.y-state.y)<7)textAt(p.name,a-p.dx*65,b-p.dy*35-22);}
 if(westOn()&&m.id==='village'&&!$('planFrame').checked&&Math.hypot(state.x-CROSSING.x,state.y-CROSSING.y)<7)textAt('← Fazenda  ·  Marta ↓',x+CROSSING.x*TILE*z,y+(CROSSING.y*TILE-15)*z);
 if(($('volumes').checked||planOn())&&$('buildingLabels').checked&&$('urbanView').value!=='floor'){for(const a of layers.filter(a=>a.kind==='building')){const px=x+(a.x+a.w/2)*z,py=y+(architectureOn()&&DETAILED_IDS.has(a.id)?a.y-20:planOn()?(a.lot.y+a.lot.h/2)*TILE:a.y-16)*z;if(px>0&&px<w&&py>12&&py<h)textAt(SHORT[a.id]||a.lot.name,px,py);}}
 if($('labels').checked)for(const p of POINTS.filter(p=>regionAt(p.x,p.y)===state.region&&Math.hypot(p.x-state.x,p.y-state.y)<8)){const a=x+p.x*TILE*z,b=y+p.y*TILE*z;if(a>=0&&a<=w&&b>=0&&b<=h)textAt(p.name,a,b-22);}
 if(showingFauna){
  const animal=visibleFauna.find(a=>a.key===faunaFocus&&Math.hypot(state.x-a.x/TILE,state.y-a.y/TILE)<5);
  if(animal)textAt(animal.name,x+animal.x*z,y+(animal.y-animal.height-5)*z);
 }
 if(showingResidents){
  const npc=visibleResidents.find(n=>n.key===residentFocus&&Math.hypot(state.x-n.x/TILE,state.y-n.y/TILE)<6);
  if(npc)textAt(npc.name,x+npc.x*z,y+(npc.y-22)*z);
 }
 ctx.restore();}
 if(faunaSwitch){
  const inFrame=visibleFauna.filter(a=>v.x+(a.x+a.width/2)*v.z>0&&v.x+(a.x-a.width/2)*v.z<w&&v.y+(a.y+2)*v.z>0&&v.y+(a.y-a.height)*v.z<h);
  canvas.dataset.fauna=inFrame.map(a=>a.key).join(',');
  canvas.dataset.faunaPositions=JSON.stringify(inFrame.map(a=>[a.key,a.x/TILE,a.y/TILE]));
 }
 if(residentSwitch){
  canvas.dataset.residents=visibleResidents.filter(n=>v.x+(n.x+8)*v.z>0&&v.x+(n.x-8)*v.z<w&&v.y+(n.y+2)*v.z>0&&v.y+(n.y-18)*v.z<h).map(n=>n.key).join(',');
 }
 const sampleTree=trees.find(a=>a.id===testTarget),fruitAt=harvested.get(testTarget),fruitPhase=phaseAt(records.get(testTarget),last).phase;
 const visibleFruit=FRUIT_SPECIES.includes(sampleTree?.species)&&['adult','hit','fall'].includes(fruitPhase)?fruitStage($('treeSeason').value,$('fruitMode').value,$('treeStage').value,fruitAt):'empty';
 Object.assign(canvas.dataset,{fruitStage:visibleFruit,fruitCount:visibleFruit==='empty'?'0':'5',fruitHarvesting:String(Number.isFinite(fruitAt)&&last-fruitAt<HARVEST_MS),fruitHarvested:String(Number.isFinite(fruitAt))});
 if(westSwitch)canvas.dataset.westPreview=String(westOn());
 if(manualZoom){canvas.dataset.actorAction=swing?'axe':moving?'walk':'idle';canvas.dataset.actorFrame=String(frame);canvas.dataset.actorDir=dir;}
 Object.assign(canvas.dataset,{region:state.region,x:state.x.toFixed(3),y:state.y.toFixed(3),overview:String(overview),zoom:String(v.z),cameraX:String(v.x),cameraY:String(v.y),requestedZoom:String(2.5*Number($('zoom').value)),transitions:String(transitions),east:String(m.east),forest:m.forest,groundWidth:String(ground.width/RASTER_SCALE),groundHeight:String(ground.height/RASTER_SCALE),rasterScale:String(RASTER_SCALE),groundMode:$('groundMode').value,hydroMode:$('hydroMode').value,coastMode:$('coastMode').value,mouthMode:String($('mouthMode').checked),treeMode:$('treeMode').value,treeStatus,treeArt:$('treeArt').value,treePose:$('treePose').value,treePoses:String(new Set(trees.map(a=>a.pose)).size),testSpecies:trees.find(a=>a.id===testTarget)?.species||'',treeVariants:String(new Set(trees.map(a=>a.variant)).size),axeFrame:String(swing?axeFrame(last-swing.start):-1),treeCount:String(activeTrees()?trees.length:0),treeSeason:$('treeSeason').value,seasonTerrain:String($('seasonTerrain').checked),seasonGroundCells:String(seasonGround.cells),seasonImpact:String($('seasonImpact').checked),treePhase:phaseAt(records.get(testTarget),last).phase,treeHits:String(phaseAt(records.get(testTarget),last).hits),stumpHits:String(phaseAt(records.get(testTarget),last).stumpHits),stumpPhase:phaseAt(records.get(testTarget),last).stumpPhase,treeCleared:String(cleared(records.get(testTarget),last)),vegetationMode:$('vegetationMode').value,vegetationTotal:String(vegetation.total),vegetationCounts:JSON.stringify(vegetation.counts),volumes:String($('volumes').checked),lowDecor:String($('lowDecor').checked),originalCollision:String($('volumes').checked||$('collision').checked)});
 if(!overview){const effective=Number(v.z.toFixed(3)),requested=2.5*Number($('zoom').value);$('zoomQuick').textContent='Zoom '+effective.toLocaleString('pt-BR',{maximumFractionDigits:3})+'×';$('zoomQuick').title=buildingFrame?.fitZoom?(buildingFrame.inspectionLabel||'Enquadramento automático da ferraria'):effective>requested+1e-3?'Aproximação mínima para preencher a tela; solicitada '+requested.toLocaleString('pt-BR')+'×':'Zoom selecionado';}
 Object.assign(canvas.dataset,{plazaEnabled:String(plazaOn()),historicOak:String(plazaOn()&&m.id==='village'),plazaStyle:$('plazaStyle').value,fairZone:String($('fairZone').checked)});
 $('location').textContent=m.name;$('sceneTitle').textContent=m.name;$('position').textContent='Posição regional: '+Math.floor(state.x-m.x)+', '+Math.floor(state.y-m.y);
}
function setOverview(v){overview=v;$('overview').setAttribute('aria-pressed',String(v));$('follow').setAttribute('aria-pressed',String(!v));paint();}
function fitInspectionAxis(offset,lo,hi,length,pad){
  if(hi-lo>length-pad*2)return offset;
  return Math.max(pad-lo,Math.min(length-pad-hi,offset));
}
function inspectBuilding(lot,label){
  const x=lot.ex+.5,y=lot.ey+.5,region=regionAt(x,y);
  if(!region||!regions[region])return;
  clearMove();
  $('urbanView').value='architecture';$('planFrame').checked=false;
  $('zoom').value=canvas.height>=500&&canvas.width>=(lot.w+3)*TILE*2.5?'1':'.75';
  setState(restoreSafe(regions,{region,x,y}),label);
  const bounds={minX:Math.min(lot.x,x),maxX:Math.max(lot.x+lot.w,x),minY:Math.min(lot.y,y),maxY:Math.max(lot.y+lot.h,y)};
  const centerX=(bounds.minX+bounds.maxX)/2,centerY=(bounds.minY+bounds.maxY)/2;
  // Frame the original facade and entrance without changing the player's position.
  buildingFrame={...state,focusX:region==='village'?state.x:centerX,focusY:region==='village'?state.y-3.25:centerY,bounds};
  applyMode();panel.close();
}
function setState(target,message){buildingFrame=null;residentFocus=null;faunaFocus=null;if(target.region!=='village')$('planFrame').checked=false;swing=null;const changed=state.region!==target.region;state={region:target.region,x:target.x,y:target.y};cancel();if(changed)rebuild();$('routeTitle').textContent=current().name;$('routeStats').textContent=message;setOverview(false);}
if(residentSwitch){
 const choice=$('rp0ResidentChoice');
 for(const npc of residents)choice.add(new Option(npc.name+' · '+npc.place,npc.key));
 residentSwitch.onchange=()=>{if(!residentSwitch.checked)residentFocus=null;paint();};
 $('rp0ResidentVisit').onclick=()=>{
  const npc=placeResidents(regions.village,buildingsFor(regions.village)).find(n=>n.key===choice.value);
  if(!npc){$('routeStats').textContent='Não há um ponto livre junto a esse morador nesta configuração.';panel.close();return;}
  clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='1.5';residentSwitch.checked=true;
  setState({region:'village',...npc.visit},npc.name+' · '+npc.place+' · prévia visual.');
  residentFocus=npc.key;
  applyMode();panel.close();
 };
}
if(faunaSwitch){
 const choice=$('rp0FaunaChoice');
 for(const animal of fauna)choice.add(new Option(animal.name+' · '+animal.place,animal.key));
 faunaSwitch.onchange=()=>{if(!faunaSwitch.checked)faunaFocus=null;paint();};
 $('rp0FaunaVisit').onclick=()=>{
  const subject=fauna.find(a=>a.key===choice.value);
  const animal=subject&&placeFauna(regions[subject.region]).find(a=>a.key===subject.key);
  if(!animal){$('routeStats').textContent='Não há um ponto livre para observar este animal.';panel.close();return;}
  clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='1.5';faunaSwitch.checked=true;
  setState({region:animal.region,...animal.visit},animal.name+' · '+animal.place+' · prévia visual.');
  faunaFocus=animal.key;
  applyMode();panel.close();
 };
}
if(westSwitch){
 westSwitch.onchange=()=>changeMap();
 function visitWest(p,name){
  if(!westOn()){westSwitch.checked=true;changeMap();}
  clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='1';
  setState(restoreSafe(regions,p),name+' · traçado provisório.');
  const bounds=p===CROSSING?{minX:44.5,maxX:55,minY:71,maxY:80}:{minX:27,maxX:39,minY:58,maxY:67};
  buildingFrame={...state,bounds,fitZoom:true,inspectionLabel:name,focusX:(bounds.minX+bounds.maxX)/2,focusY:(bounds.minY+bounds.maxY)/2};
  applyMode();panel.close();
 }
 $('westCrossingVisit').onclick=()=>visitWest(CROSSING,'Cruzamento Oeste');
 $('westPondVisit').onclick=()=>visitWest(POND_VIEW,'Cachoeira da fazenda');
}
function selectRoute(run=false){const p=scenePoints(state.region).find(p=>p.id===$('destination').value);if(!p)return;path=route(current(),state,p);auto=run&&!!path;next=0;const result=metrics(path,Number($('scale').value));$('routeTitle').textContent=p.name;$('routeStats').textContent=result?result.tiles+' células · '+result.seconds.toFixed(1)+' s estimados'+(p.portal?' · atravesse a saída a pé.':''):'Sem acesso na região atual.';if(run)setOverview(false);paint();}
function navigation(t){const n=treeNavigation(original,groundMaps,activeTrees(),$('volumes').checked,$('collision').checked,records,t);return smithyNavigation(trainingNavigation(landscapeNavigation(ruralFurnitureOn()?ruralNavigation(n,original,plazaOn(),$('conceptDecor').checked):plazaNavigation(n,original,plazaOn(),raisedOn(),$('conceptDecor').checked),original,landscapeOn()),$('volumes').checked||$('collision').checked),original,$('smithyArt').value,$('volumes').checked||$('collision').checked);}
function applyMode(){swing=null;const prior=state;regions=navigation(last);cancel();state=restoreSafe(regions,state);if(prior.x!==state.x||prior.y!==state.y)$('routeStats').textContent='Posição ajustada para fora de um obstáculo original.';rebuild();paint();}
function changeMap(){bursts=[];harvested.clear();records.clear();clearedIds.clear();testTarget=null;const base=prepareTown(buildRegions(opts()));original=plantRegions(westOn()?withWestRoads(base):base,$('facadeTrees').checked);if(westOn())original=openYards(original);groundMaps=coastalGround(groundRegions(original),original);overviewDirty=true;applyMode();}
function update(t){const frameStart=performance.now();const dt=Math.min(.05,(t-last)/1000||0);last=t;bursts=bursts.filter(b=>t-b.at<MAX_AGE);if(swing){if(!swing.contacted&&t-swing.start>=CONTACT){swing.contacted=true;const rec=strike(records.get(swing.id),swing.start+CONTACT,swing.direction,swing.kind);records.set(swing.id,rec);if(swing.kind==='tree'&&$('seasonImpact').checked){const a=trees.find(a=>a.id===swing.id);if(a)bursts.push(makeBurst({...a,region:state.region},$('treeSeason').value,Number($('treeScale').value),swing.start+CONTACT,rec.hits));}$('routeStats').textContent=swing.kind==='stump'?'Toco · golpe '+rec.stumpHits+' / '+STUMP_HITS:'Árvore · golpe '+rec.hits+' / '+TREE_HITS;}if(t-swing.start>=DURATION)swing=null;}for(const [id,r] of records){if(cleared(r,t)&&!clearedIds.has(id)){clearedIds.add(id);regions=navigation(t);cancel();if($('collision').checked)rebuild();$('routeStats').textContent='Toco removido. A passagem foi liberada.';}}let dx=0,dy=0;const input=new Set([...keys,...touch]);if(!panel.open&&!$('gallery').open&&!swing){dx=Number(input.has('right'))-Number(input.has('left'));dy=Number(input.has('down'))-Number(input.has('up'));}
 let speed=SPEED*dt/Number($('scale').value);
 if(dx||dy){cancel();if(overview)setOverview(false);const d=Math.hypot(dx,dy);dx=dx/d*speed;dy=dy/d*speed;}
 else if(auto&&path&&!panel.open&&!$('gallery').open&&!swing){while(next<path.length&&Math.hypot(path[next].x-state.x,path[next].y-state.y)<.035)next++;if(next>=path.length){auto=false;$('routeStats').textContent+=' · Chegou ao destino.';}else{const p=path[next],d=Math.hypot(p.x-state.x,p.y-state.y),s=Math.min(d,speed);dx=(p.x-state.x)/d*s;dy=(p.y-state.y)/d*s;}}
 const before=state;let moving=false;if(dx||dy){dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';const result=walk(regions,state,dx,dy,!auto,scenePortals());if(result.transition){transitions++;setState(result,'Entrou em '+REGIONS[result.region].name+'.');}else state=result;moving=before.region!==state.region||Math.hypot(state.x-before.x,state.y-before.y)>.0001;}
 if(manualZoom){const gait=advanceStride(travel,before,state);moving=gait.moving;travel=gait.carry;frame=gait.frame;if(gait.direction)dir=gait.direction;}else if(moving){travel+=dt;frame=Math.floor(travel/.14)%4;}else frame=0;paint(moving);const data=meter.add(t,performance.now()-frameStart);if(data){canvas.dataset.frameMetrics=JSON.stringify(data);$('perfStats').textContent='Quadros recentes: '+data.fps.toFixed(1)+' FPS · p95 JS '+data.renderP95.toFixed(1)+' ms (não inclui GPU).';}requestAnimationFrame(update);}
function chop(){
 if(planOn()||panel.open||overview||swing||$('treeMode').value!=='drawn'||$('treeStage').value!=='adult')return;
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
$('ruralFurniture').onchange=applyMode;$('terrainArt').onchange=()=>{rebuild();paint();};$('plazaEdition').onchange=()=>{occlusion.reset();applyMode();};$('plazaEnabled').onchange=()=>{occlusion.reset();applyMode();};$('gardenEnabled').onchange=()=>{occlusion.reset();applyMode();};$('conceptDecor').onchange=applyMode;$('refinedDecor').onchange=()=>{rebuild();paint();};$('civicArt').onchange=()=>{rebuild();paint();};$('furnitureArt').onchange=()=>paint();$('pavingArt').onchange=()=>{rebuild();paint();};$('facadeTrees').onchange=changeMap;$('landscapeEnabled').onchange=applyMode;$('landscapeLayout').onchange=applyMode;$('smithyArt').onchange=applyMode;$('forgeLit').onchange=()=>paint();$('forgeLight').onchange=()=>paint();$('forgeSmoke').onchange=()=>paint();$('lightMinute').oninput=()=>paint();$('lightWeather').onchange=()=>paint();$('ambientEnabled').onchange=()=>paint();$('lightStrength').onchange=()=>paint();for(const el of document.querySelectorAll('[data-light-hour]'))el.onclick=()=>{$('lightMinute').value=el.dataset.lightHour;paint();};$('trainingArt').onchange=()=>{rebuild();paint();};$('trainingVisit').onclick=()=>{clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='.75';setState(restoreSafe(regions,{region:'village',x:107.5,y:92.5}),'Campo de treinamento · área livre.');applyMode();panel.close();};$('guardArt').onchange=()=>paint();$('guardVisit').onclick=()=>{clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='.75';setState(restoreSafe(regions,{region:'village',x:112.5,y:90.5}),'Quartel de Helena · inspeção do conjunto.');applyMode();panel.close();};$('chimneyVisit').onclick=()=>{clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='.75';setState(restoreSafe(regions,{region:'village',x:108.5,y:98.5}),'Ferraria de Toren · inspeção da chaminé.');applyMode();panel.close();};$('smithyVisit').onclick=()=>{
 clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='2.5';
 setState(restoreSafe(regions,{region:'village',x:98.5,y:108.5}),'Ferraria de Toren · exterior.');
 // Frame the chimney plume and the original standing tile together. The
 // depth renderer can retain an off-screen forge, but cannot make it visible.
 if(rp0Buildings){
  const lot=buildingsFor(current()).find(l=>l.id==='toren');
  if(lot){
   const bounds={minX:lot.x-1,maxX:lot.x+lot.w+2,minY:lot.y-5,maxY:Math.max(lot.y+lot.h,state.y)+.5};
   buildingFrame={...state,focusX:(bounds.minX+bounds.maxX)/2,focusY:(bounds.minY+bounds.maxY)/2,bounds,fitZoom:true};
  }
 }
 applyMode();panel.close();
};$('carpentryArt').onchange=()=>paint();$('carpentryVisit').onclick=()=>{clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='2.5';setState(restoreSafe(regions,{region:'village',x:56.5,y:59.5}),'Carpintaria de Lia · exterior.');applyMode();panel.close();};$('libraryArt').onchange=()=>paint();$('libraryVisit').onclick=()=>{clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='2.5';setState(restoreSafe(regions,{region:'village',x:78.5,y:58.5}),'Biblioteca de Elian · exterior.');applyMode();panel.close();};$('hallArt').onchange=()=>paint();$('hallVisit').onclick=()=>{clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='2.5';setState(restoreSafe(regions,{region:'village',x:99.5,y:59.5}),'Casa Administrativa de Aldren · exterior.');applyMode();panel.close();};$('marketArt').onchange=()=>paint();$('marketVisit').onclick=()=>{clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='2.5';setState(restoreSafe(regions,{region:'village',x:109.5,y:73.5}),'Mercado de Nilo · exterior.');applyMode();panel.close();};$('tavernArt').onchange=()=>paint();$('tavernVisit').onclick=()=>{clearMove();$('urbanView').value='architecture';$('planFrame').checked=false;$('zoom').value='2.5';setState(restoreSafe(regions,{region:'village',x:65.5,y:74.5}),'Taverna e hospedaria de Cora e Augusto · exterior.');applyMode();panel.close();};$('urbanView').onchange=()=>{clearMove();applyMode();};$('buildingLabels').onchange=()=>paint();$('townView').onclick=()=>{clearMove();$('planFrame').checked=true;setState(restoreSafe(regions,START),'Planta completa do núcleo urbano · camada 3.');panel.close();};$('eventVisit').onclick=()=>{clearMove();setState(restoreSafe(regions,EVENT_SAMPLE),'Área central de eventos · reserva livre.');panel.close();};for(const [id,pos] of Object.entries(SAMPLES))$('garden-'+id).onclick=()=>{clearMove();if(canStand(regions.village,pos.x,pos.y)){setState(pos,'Amostra do jardim · '+id);panel.close();}};$('historicArt').onchange=()=>{occlusion.reset();paint();};$('oakFade').onchange=()=>{occlusion.reset();paint();};for(const [id,pos] of Object.entries(TEST_POSITIONS))$('oak-'+id).onclick=()=>{clearMove();if(canStand(regions.village,pos.x,pos.y)){setState(pos,'Amostra de visibilidade · '+id);panel.close();}else $('oakStatus').textContent='Amostra bloqueada pela geometria atual.';};$('plazaStyle').onchange=()=>{rebuild();paint();};$('fairZone').onchange=()=>paint();$('plazaVisit').onclick=()=>{clearMove();setState(restoreSafe(regions,START),'Praça do Carvalho · amostra.');panel.close();};
if(warehouseDecor){
  warehouseDecor.onchange=()=>paint();
  $('warehouseVisit').onclick=()=>{
    const lot=buildingsFor(regions.village).find(a=>a.id==='warehouse');
    if(lot)inspectBuilding(lot,'Armazém comunitário · ARM-01B');
  };
}
if(rp0Buildings)rp0Buildings.onclick=()=>{
  const select=$('rp0Building'),id=select.value;
  if(!Object.hasOwn(RP0_BUILDINGS,id))return;
  const lot=BUILDINGS.find(a=>a.id===id);
  if(lot)inspectBuilding(lot,select.selectedOptions[0].textContent+' · Construções RP-0');
};
$('reset').onclick=()=>{clearMove();setState(FARM_START,'Retorno experimental à fazenda.');};
for(const id of ['eastBridge','forestBridge'])$(id).onchange=changeMap;$('scale').onchange=()=>{cancel();selectRoute();};$('planFrame').onchange=()=>paint();$('zoom').onchange=()=>{if(manualZoom||buildingFrame?.fitZoom)buildingFrame=null;$('planFrame').checked=false;if(manualZoom&&overview)setOverview(false);else paint();};$('collision').onchange=applyMode;$('volumes').onchange=applyMode;$('lowDecor').onchange=()=>{rebuild();paint();};$('vegetationMode').onchange=()=>{rebuild();paint();};$('groundMode').onchange=()=>{rebuild();paint();};$('hydroMode').onchange=()=>{rebuild();paint();};$('coastMode').onchange=()=>{rebuild();paint();};$('mouthMode').onchange=()=>{rebuild();paint();};$('eventZone').onchange=()=>{overviewDirty=true;paint();};$('waterAnimation').onchange=()=>paint();
$('labToggle').onclick=()=>{clearMove();panel.showModal();$('labToggle').setAttribute('aria-expanded','true');};$('labClose').onclick=()=>panel.close();panel.addEventListener('close',()=>{$('labToggle').setAttribute('aria-expanded','false');$('labToggle').focus();});
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};document.addEventListener('fullscreenchange',()=>{$('fullscreen').setAttribute('aria-pressed',String(!!document.fullscreenElement));});
window.addEventListener('keydown',e=>{const k=keyDir[e.key]||keyDir[e.key.toLowerCase()];if(k&&!panel.open&&!$('gallery').open&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();keys.add(k);}});window.addEventListener('keyup',e=>{const k=keyDir[e.key]||keyDir[e.key.toLowerCase()];if(k)keys.delete(k);});window.addEventListener('blur',clearMove);document.addEventListener('visibilitychange',clearMove);
for(const b of document.querySelectorAll('[data-dir]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.add(b.dataset.dir);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>touch.delete(b.dataset.dir));}
$('sample').onchange=()=>{const p=POINTS.find(p=>p.id===$('sample').value)||scenePortals().find(p=>p.id===$('sample').value);if(p){const target={region:p.from||regionAt(p.x,p.y),x:Math.floor(p.x)+.5,y:Math.floor(p.y)+.5};if(canStand(regions[target.region],target.x,target.y)){clearMove();setState(target,p.name+' · amostra de teste.');panel.close();}}$('sample').value='';};
new ResizeObserver(()=>{resize();paint();}).observe(stage);resize();applyMode();setState(START,'Aldeia do Carvalho · VIS-09.1: ferraria refinada.');setupGallery({drawTree,drawSprite,actor,SPECIES,LABELS,clearMove,cancel,panel});paint();requestAnimationFrame(update);
