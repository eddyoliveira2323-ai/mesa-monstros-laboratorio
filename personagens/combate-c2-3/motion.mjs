// Pure visual sequence: coordinates in CSS pixels relative to the resting sprite.
// No tactical rules, no damage, no position mutation.
const point=(x,y)=>({x,y});
const mix=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createStrikePlan(home,enemy,size,strikeTimes){
 if(![home.x,home.y,enemy.x,enemy.y,size,...strikeTimes].every(Number.isFinite)||size<=0||!strikeTimes.length||strikeTimes.some(t=>t<=0))throw Error('invalid motion geometry');
 const step=point(size*.55,size*.10);
 const goal=point(enemy.x-home.x-size*.62,enemy.y-home.y);
 // Walk through the formation on a slightly lowered ground plane, then approach.
 const lane=point(Math.max(step.x,goal.x-size*.65),goal.y);
 const walkMs=clamp(Math.hypot(lane.x-step.x,lane.y-step.y)/.42,300,950);
 const approachMs=clamp(Math.hypot(goal.x-lane.x,goal.y-lane.y)/.30,120,260);
 const segments=[['leave',180,point(0,0),step,'right'],['advance',walkMs,step,lane,'right'],['approach',approachMs,lane,goal,'right'],['strike',strikeTimes.reduce((a,b)=>a+b,0),goal,goal,'right'],['retreat',approachMs,goal,lane,'left'],['return',walkMs,lane,step,'left'],['mount',180,step,point(0,0),'left']];
 return {segments,strikeTimes,total:segments.reduce((s,a)=>s+a[1],0),goal};
}
export function sampleStrike(plan,elapsed){
 let t=Math.max(0,elapsed);
 for(const [phase,duration,a,b,dir] of plan.segments){
  if(t<duration){
   const progress=t/duration,p=mix(a,b,progress);
   if(phase==='strike'){let r=t,frame=0;while(frame<plan.strikeTimes.length-1&&r>=plan.strikeTimes[frame]){r-=plan.strikeTimes[frame];frame++;}return {...p,phase,dir,action:'strike',frame,done:false};}
   return {...p,phase,dir,action:'walk',frame:Math.floor(t/140)%4,done:false};
  }t-=duration;
 }
 return {x:0,y:0,phase:'home',dir:'right',action:'idle',frame:0,done:true};
}
