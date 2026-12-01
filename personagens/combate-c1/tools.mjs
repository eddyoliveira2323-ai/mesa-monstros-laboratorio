import {isCombat,combatPose,drawCombatLimbs} from './combat.mjs';
import {isTool,toolPose,renderHeldTool as baseHeld,workLayerContext,drawWorkLegs,rearToolOcclusion} from '../v1.0/tools.mjs';
function isAction(a){return isCombat(a)||isTool(a)}
function actionPose(d,a,f,o){return isCombat(a)?combatPose(d,a,f,o):toolPose(d,a,f,o)}
function renderHeldTool(c,opts){if(opts.toolPose?.combat)return drawCombatLimbs(c,opts.toolPose,opts);return baseHeld(c,opts)}
export {isAction as isTool,actionPose as toolPose,workLayerContext,drawWorkLegs,rearToolOcclusion,renderHeldTool};
