// Visual routing on the ground plane; no tactical reach or damage rules.
const P=(x,y)=>({x,y}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),mix=(a,b,t)=>P(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function segmentDistance(a,b,c){const x=b.x-a.x,y=b.y-a.y,t=clamp(((c.x-a.x)*x+(c.y-a.y)*y)/(x*x+y*y||1),0,1);return dist(mix(a,b,t),c);}
export function clearSegment(a,b,obstacles,r){return obstacles.every(o=>segmentDistance(a,b,o)>=r-1e-6);}
export function route(a,b,obstacles,r,bounds){
 const inside=p=>p.x>=bounds.left-1e-6&&p.x<=bounds.right+1e-6&&p.y>=bounds.top-1e-6&&p.y<=bounds.bottom+1e-6;
 const safe=p=>inside(p)&&obstacles.every(o=>dist(p,o)>=r-1e-6);
 if(!safe(a)||!safe(b))return null;if(clearSegment(a,b,obstacles,r))return [a,b];
 const nodes=[a,b];for(const o of obstacles)for(let i=0;i<16;i++){const angle=i*Math.PI/8,p=P(o.x+Math.cos(angle)*r*1.05,o.y+Math.sin(angle)*r*1.05);if(safe(p))nodes.push(p);}
 const costs=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),visited=new Set;costs[0]=0;
 while(visited.size<nodes.length){let i=-1;for(let j=0;j<nodes.length;j++)if(!visited.has(j)&&(i<0||costs[j]<costs[i]))i=j;if(i<0||!Number.isFinite(costs[i]))break;if(i===1){const result=[];for(let k=1;k>=0;k=prev[k])result.unshift(nodes[k]);return result;}visited.add(i);
 for(let j=0;j<nodes.length;j++)if(!visited.has(j)&&clearSegment(nodes[i],nodes[j],obstacles,r)){const c=costs[i]+dist(nodes[i],nodes[j]);if(c<costs[j]){costs[j]=c;prev[j]=i;}}}return null;
}
function pathData(points){const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+dist(points[i-1],points[i]));return {points,lengths,length:lengths.at(-1)};}
function direction(a,b){const dx=b.x-a.x,dy=b.y-a.y;return Math.abs(dx)>=Math.abs(dy)*.8?(dx>=0?'right':'left'):(dy>=0?'down':'up');}
export function samplePath(path,t){const d=clamp(t,0,1)*path.length;let i=1;while(i<path.lengths.length-1&&d>path.lengths[i])i++;const a=path.points[i-1],b=path.points[i],len=path.lengths[i]-path.lengths[i-1];return {...mix(a,b,len?(d-path.lengths[i-1])/len:0),dir:direction(a,b)};}
export function pairClear(a,b,r){const times=[...new Set([0,1,...a.lengths.map(x=>x/(a.length||1)),...b.lengths.map(x=>x/(b.length||1))])].sort((a,b)=>a-b);let min=Infinity;for(let i=1;i<times.length;i++){const rel=t=>{const x=samplePath(a,t),y=samplePath(b,t);return P(x.x-y.x,x.y-y.y)};min=Math.min(min,segmentDistance(rel(times[i-1]),rel(times[i]),P(0,0)));}return min>=r-1e-6;}
export function createStrikePlan(home,enemy,size,times,obstacles,bounds){
 const r=size*.64,goal=P(enemy.x-size*.76,enemy.y),points=route(home,goal,obstacles,r,bounds);if(!points)return null;
 const path=pathData(points),back=pathData([...points].reverse()),travel=clamp(path.length/.42,450,1800),strike=times.reduce((a,b)=>a+b,0);return {home,goal,path,back,travel,strike,times,total:travel*2+strike,r};
}
export function sampleStrike(plan,t){const {home,travel,strike}=plan;let p,phase,action='walk',frame;if(t>=plan.total)return {x:0,y:0,phase:'home',dir:'right',action:'idle',frame:0,done:true};
 if(t<travel){p=samplePath(plan.path,t/travel);phase='advance';frame=Math.floor(t/140)%4;}
 else if(t<travel+strike){p={...plan.goal,dir:'right'};phase='strike';action='strike';let r=t-travel;frame=0;while(frame<plan.times.length-1&&r>=plan.times[frame])r-=plan.times[frame++];}
 else{p=samplePath(plan.back,(t-travel-strike)/travel);phase='return';frame=Math.floor((t-travel-strike)/140)%4;}
 return {...p,x:p.x-home.x,y:p.y-home.y,phase,action,frame,done:false};
}
export function createSwapPlan(a,b,size,obstacles,bounds){
 const r=size*.64,dx=b.x-a.x,dy=b.y-a.y,len=dist(a,b);if(len<r)return null;
 const nx=-dy/len,ny=dx/len;let best=null;
 // Search separate corridors, including asymmetric waypoints in tight formations.
 const build=(from,to,sign)=>{const result=[];for(const fraction of [.5,.25,.75])for(const factor of [.65,1,1.35,1.8,2.4,3]){const mid=mix(a,b,fraction),w=P(mid.x+nx*size*factor*sign,mid.y+ny*size*factor*sign),p=route(from,w,obstacles,r,bounds),q=route(w,to,obstacles,r,bounds);if(p&&q)result.push(pathData([...p,...q.slice(1)]));}const straight=route(from,to,obstacles,r,bounds);if(straight)result.push(pathData(straight));return result;};
 for(const sign of [1,-1]){const pa=build(a,b,sign),pb=build(b,a,-sign);for(const x of pa)for(const y of pb){const score=Math.max(x.length,y.length);if(best&&score>=best.score)continue;if(pairClear(x,y,r))best={a,b,pa:x,pb:y,r,score,total:clamp(score/.32,650,2200)};}}
 return best;
}
export function sampleSwap(plan,t){const u=clamp(t/plan.total,0,1),done=u===1;return [plan.pa,plan.pb].map((path,i)=>{const p=samplePath(path,u),home=i?plan.b:plan.a;return {...p,x:p.x-home.x,y:p.y-home.y,action:done?'idle':'walk',frame:done?0:Math.floor(t/140)%4,done};});}
