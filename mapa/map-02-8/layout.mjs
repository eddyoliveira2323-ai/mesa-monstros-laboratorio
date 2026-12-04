// Preserve the approved town geometry. Only the historic oak art changes.
import {drawPlazaObject as priorObject,drawHistoricShadow as priorShadow,occlusionTargets as priorTargets,HEIGHT} from '../map-02-7/layout.mjs';
import {drawOak,drawShadow,occlusionTargets as newTargets} from './oak-art.mjs';
export {OAK,FAIR,HEIGHT,SAMPLES,elevation,drawGardenGround,reservePlaza,reshapeGround,TEST_POSITIONS,EVENT_SAMPLE,createOcclusion,plazaLayers,plazaNavigation,drawPlazaGround,drawRoadTrim,DECOR} from '../map-02-7/layout.mjs';
export function drawPlazaObject(c,a,season,alpha,raised=true,art='refined'){
 if(a.type!=='oak'||art==='previous')return priorObject(c,a,season,alpha,raised);
 drawOak(c,season,a.x,a.y-(raised?HEIGHT:0),alpha);return true;
}
export function drawHistoricShadow(c,x,y,art='refined'){return art==='previous'?priorShadow(c,x,y):drawShadow(c,x,y);}
export function occlusionTargets(pos,season,raised=true,art='refined'){return art==='previous'?priorTargets(pos,season,raised):newTargets(pos,season,raised);}
