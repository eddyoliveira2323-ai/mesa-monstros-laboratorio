// Pure presentation fixtures. No game rules or persistence.
export const PRESETS=Object.freeze({
 rested:Object.freeze({pv:100,pm:30,en:100}),
 travel:Object.freeze({pv:76,pm:18,en:54}),
 tired:Object.freeze({pv:22,pm:4,en:0})
});
export const LIMITS=Object.freeze({pv:100,pm:30,en:100});
export const TIME=Object.freeze({morning:'08:00',day:'12:00',dusk:'18:00',night:'22:00'});
export const SEASON=Object.freeze({spring:'Primavera',summer:'Verão',autumn:'Outono',winter:'Inverno'});
export const OBJECTIVES=Object.freeze({
 farm:['Conhecer sua fazenda','Comece sua nova vida e explore a propriedade.'],
 village:['Conhecer a vila','Visite a vila e converse com os moradores.'],
 fish:['Visitar a área de pesca','Descubra um lugar para pescar.'],
 mine:['Explorar a mina','Conheça os pontos de extração de recursos.'],
 dungeon:['Preparar uma expedição','Organize seus equipamentos antes de explorar.']
});
export function bounded(value,min,max,fallback=min){const n=Number(value);return Number.isFinite(n)&&String(value).trim()!==''?Math.min(max,Math.max(min,Math.trunc(n))):fallback;}
export function hudState(input={}){
 const preset=Object.hasOwn(PRESETS,input.preset)?input.preset:'rested';
 const season=Object.hasOwn(SEASON,input.season)?input.season:'spring';
 const hour=Object.hasOwn(TIME,input.hour)?input.hour:'day';
 const objective=Object.hasOwn(OBJECTIVES,input.objective)?input.objective:'farm';
 const day=bounded(input.day??1,1,30),year=bounded(input.year??1,1,999),gold=bounded(input.gold??0,0,999999);
 return {preset,season,hour,objective,day,year,gold,date:'Ano '+year+' · '+SEASON[season]+' · Dia '+day,time:TIME[hour],resources:PRESETS[preset],max:LIMITS,goal:OBJECTIVES[objective]};
}
