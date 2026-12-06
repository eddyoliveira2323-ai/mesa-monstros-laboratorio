// IL-01/02 — pure visual policy; reads SM-1 minuteOfDay and SM-2 today.condition.
export const WEATHER=Object.freeze({
 sun:[0,0], 'partly-cloudy':[.08,.01],cloudy:[.19,.025],rain:[.28,.045],storm:[.43,.06],
 wind:[.07,.01],fog:[.18,.17],snow:[.12,.045],blizzard:[.34,.21]
});
const K=Object.freeze([[0,.67],[300,.67],[360,.46],[420,.22],[480,.08],[600,0],[960,0],[1080,.20],[1140,.43],[1200,.62],[1320,.67],[1440,.67]]);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export function ambientState(clock,climate){
 const minute=clock?.minuteOfDay,condition=climate?.today?.condition;
 if(!Number.isInteger(minute)||minute<0||minute>=1440)throw new RangeError('invalid minuteOfDay');
 if(!Object.hasOwn(WEATHER,condition))throw new RangeError('invalid condition');
 let darkness=0;for(let j=1;j<K.length;j++)if(minute<=K[j][0]){
  const [a,x]=K[j-1],[b,y]=K[j];darkness=x+(y-x)*(minute-a)/(b-a);break;
 }
 const [cloud,haze]=WEATHER[condition];
 const opacity=clamp(1-(1-darkness)*(1-cloud),0,.79);
 const evening=minute>=1020&&minute<1170||minute>=330&&minute<450;
 const tint=evening?'#4a3c59':'#172943';
 const band=Math.round(opacity*4);
 return Object.freeze({minuteOfDay:minute,condition,darkness,opacity,haze,tint,band,visibility:condition==='fog'?.72:condition==='blizzard'?.65:1});
}
export function formatMinute(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
// Generic local light: an ellipse, bounds and strength are properties of the source, not of the clock.
export function reliefAt(source,x,y){
 const {x:cx,y:cy,rx,ry,bounds,strength}=source;
 if(x<bounds.x||y<bounds.y||x>=bounds.x+bounds.w||y>=bounds.y+bounds.h)return 0;
 return clamp(1-Math.hypot((x-cx)/rx,(y-cy)/ry))**.75*strength;
}
export function warmOpacity(alpha,ambient,level='normal'){
 const gain=({soft:1,normal:1.65,strong:2.25})[level]??1.65;
 const darkness=ambient?.opacity??0;
 return clamp(alpha*gain*(1+darkness*.6),0,.82);
}
