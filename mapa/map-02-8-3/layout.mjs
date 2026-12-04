// Preserve the approved town geometry. Only the historic oak art changes.
import {drawPlazaObject as priorObject,drawHistoricShadow as priorShadow,occlusionTargets as priorTargets,HEIGHT} from '../map-02-8-2/layout.mjs';
import {drawOak,drawShadow,occlusionTargets as newTargets} from './oak-art.mjs';
export {OAK,FAIR,HEIGHT,SAMPLES,elevation,drawGardenGround,reservePlaza,reshapeGround,TEST_POSITIONS,EVENT_SAMPLE,createOcclusion,plazaLayers,plazaNavigation,drawPlazaGround,drawRoadTrim,DECOR} from '../map-02-7/layout.mjs';
export function drawPlazaObject(c,a,season,alpha,raised=true,art='refined'){
 if(a.type!=='oak'||art!=='refined')return priorObject(c,a,season,alpha,raised,art==='first'?'initial':art==='initial'?'older':art==='older'?'previous':'refined');
 drawOak(c,season,a.x,a.y-(raised?HEIGHT:0),alpha);return true;
}
export function drawHistoricShadow(c,x,y,art='refined'){return art!=='refined'?priorShadow(c,x,y,art==='first'?'initial':art==='initial'?'older':art==='older'?'previous':'refined'):drawShadow(c,x,y);}
export function occlusionTargets(pos,season,raised=true,art='refined'){return art!=='refined'?priorTargets(pos,season,raised,art==='first'?'initial':art==='initial'?'older':art==='older'?'previous':'refined'):newTargets(pos,season,raised);}
