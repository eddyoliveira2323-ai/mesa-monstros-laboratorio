// Visual-only effects. The origin is an authored hand anchor, not the sprite center.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createEffect(kind,from,to,size,times,contact){
 if(!['arrow','cast','heal'].includes(kind)||!Number.isInteger(contact)||contact<0||contact>=times.length||!times.length||times.some(t=>!Number.isFinite(t)||t<=0)||![from.x,from.y,to.x,to.y,size].every(Number.isFinite)||size<=0)throw Error('invalid effect');
 const release=times.slice(0,contact).reduce((a,b)=>a+b,0),poseEnd=times.reduce((a,b)=>a+b,0),distance=Math.hypot(to.x-from.x,to.y-from.y);
 const flight=distance<1?0:clamp(distance/(kind==='arrow'?.85:.55),180,1100),impact=kind==='heal'?480:300,arrival=release+flight;
 return {kind,from,to,size,times,release,poseEnd,flight,arrival,impact,total:Math.max(poseEnd,arrival+impact)};
}
export function sampleEffect(p,elapsed){
 const t=clamp(elapsed,0,p.total),done=t>=p.total;
 let r=t,frame=0;while(frame<p.times.length-1&&r>=p.times[frame])r-=p.times[frame++];
 if(done)return {phase:'done',frame:0,done:true};
 if(t<p.release)return {phase:'charge',frame,done:false,x:p.from.x,y:p.from.y,progress:t/Math.max(1,p.release)};
 if(t<p.arrival){const u=(t-p.release)/p.flight,arc=p.kind==='arrow'?Math.min(p.size*.30,Math.hypot(p.to.x-p.from.x,p.to.y-p.from.y)*.08):0;return {phase:'flight',frame,done:false,x:p.from.x+(p.to.x-p.from.x)*u,y:p.from.y+(p.to.y-p.from.y)*u-4*arc*u*(1-u),progress:u,angle:Math.atan2(p.to.y-p.from.y-4*arc*(1-2*u),p.to.x-p.from.x)};}
 if(t<p.arrival+p.impact)return {phase:'impact',frame,done:false,x:p.to.x,y:p.to.y,progress:(t-p.arrival)/p.impact};
 return {phase:'recover',frame,done:false};
}
export function paintEffect(c,p,s){
 c.clearRect(0,0,c.canvas.width,c.canvas.height);
 if(s.done||s.phase==='recover')return;
 const q=Math.max(1,Math.round(p.size/32)),x=Math.round(s.x),y=Math.round(s.y),color=p.kind==='heal'?'#a4e5b6':p.kind==='arrow'?'#eac48b':'#b79ae8',light=p.kind==='heal'?'#e0ffe8':p.kind==='arrow'?'#fff0be':'#f2e3ff';
 const pixel=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
 const spark=(x,y,r)=>{pixel(x-r,y-q/2,r*2+q,q,light);pixel(x-q/2,y-r,q,r*2+q,light);};
 if(s.phase==='charge'){if(p.kind!=='arrow'){const r=q*(1+Math.floor(s.progress*2));pixel(x-r,y-r,2*r,2*r,color);spark(x,y,q);}return;}
 if(s.phase==='flight'){
  if(p.kind==='arrow'){const dx=Math.cos(s.angle),dy=Math.sin(s.angle);for(let i=0;i<8;i++)pixel(x-dx*i*q,y-dy*i*q,q,q,i<2?light:i>5?'#b8d2cf':'#926642');for(const sign of [-1,1])pixel(x-dx*q+sign*dy*q,y-dy*q-sign*dx*q,q,q,light);}
  else{for(let i=1;i<=4;i++){const a=Math.max(0,s.progress-i*.025);pixel(p.from.x+(p.to.x-p.from.x)*a,p.from.y+(p.to.y-p.from.y)*a,q*(i<3?2:1),q*(i<3?2:1),color);}pixel(x-2*q,y-q,5*q,3*q,color);pixel(x-q,y-2*q,3*q,5*q,color);pixel(x-q,y-q,3*q,3*q,light);}
 }else if(s.phase==='impact'){
  const r=q*(2+Math.floor(s.progress*6));for(let i=0;i<8;i++){const a=i*Math.PI/4;pixel(x+Math.cos(a)*r,y+Math.sin(a)*r,q,q,color);}if(s.progress<.65)spark(x,y,2*q);if(p.kind==='heal'){spark(x-3*q,y-3*q-Math.floor(s.progress*4)*q,q);spark(x+3*q,y-4*q,q);}
 }
}
