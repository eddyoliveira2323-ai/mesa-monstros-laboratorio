// Visual-only effects. The origin is an authored hand anchor, not the sprite center.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createEffect(kind,from,to,size,times,contact){
 if(!['arrow','cast','heal'].includes(kind)||!Number.isInteger(contact)||contact<0||contact>=times.length||!times.length||times.some(t=>!Number.isFinite(t)||t<=0)||![from.x,from.y,to.x,to.y,size].every(Number.isFinite)||size<=0)throw Error('invalid effect');
 const release=times.slice(0,contact).reduce((a,b)=>a+b,0),poseEnd=times.reduce((a,b)=>a+b,0),distance=Math.hypot(to.x-from.x,to.y-from.y);
 const flight=distance<1?0:clamp(distance/(kind==='arrow'?.66:.43),320,1450),impact=kind==='heal'?780:620,arrival=release+flight;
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

// Larger pixel-art silhouettes, high-contrast outlines and longer trails.
export function paintEffect(c,p,s){
 c.clearRect(0,0,c.canvas.width,c.canvas.height);
 if(s.done||s.phase==='recover')return;
 const q=Math.max(2,Math.min(4,Math.round(p.size/22))),x=Math.round(s.x),y=Math.round(s.y);
 const color=p.kind==='heal'?'#78e6a0':p.kind==='arrow'?'#eac48b':'#b79ae8',light=p.kind==='heal'?'#e9fff0':p.kind==='arrow'?'#fff5d2':'#f7eaff',dark=p.kind==='heal'?'#214d3a':p.kind==='arrow'?'#503722':'#38294f';
 const pixel=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
 const block=(x,y,w,h,col)=>{pixel(x-1,y-1,w+2,h+2,dark);pixel(x,y,w,h,col);};
 const spark=(x,y,r)=>{block(x-r,y-q/2,r*2+q,q,light);block(x-q/2,y-r,q,r*2+q,light);};
 const orb=(x,y,r)=>{block(x-r,y-r/2,r*2,r,color);block(x-r/2,y-r,r,r*2,color);pixel(x-q,y-q,2*q,2*q,light);};
 if(s.phase==='charge'){
  if(p.kind!=='arrow'){const r=q*(2+Math.floor(s.progress*2));orb(x,y,r);for(let i=0;i<4;i++){const a=i*Math.PI/2+s.progress*Math.PI;block(x+Math.cos(a)*(r+q*2),y+Math.sin(a)*(r+q*2),q,q,color);}}
  return;
 }
 if(s.phase==='flight'){
  if(p.kind==='arrow'){
   const dx=Math.cos(s.angle),dy=Math.sin(s.angle),length=12;
   for(let i=length;i>=0;i--)block(x-dx*i*q-q/2,y-dy*i*q-q/2,q,q,i<3?light:i>9?'#c1dfd9':'#b4844c');
   for(const sign of [-1,1])for(let i=1;i<=3;i++)block(x-dx*i*q+sign*dy*i*q,y-dy*i*q-sign*dx*i*q,q,q,light);
   for(const sign of [-1,1])block(x-dx*11*q+sign*dy*2*q,y-dy*11*q-sign*dx*2*q,q,q,'#c1dfd9');
  }else{
   for(let i=7;i>=1;i--){const a=Math.max(0,s.progress-i*.018);const r=q*(i<4?2:1);block(p.from.x+(p.to.x-p.from.x)*a-r/2,p.from.y+(p.to.y-p.from.y)*a-r/2,r,r,color);}
   orb(x,y,3*q);spark(x,y,q);
  }
 }else if(s.phase==='impact'){
  const r=q*(3+Math.floor(s.progress*5));for(let i=0;i<12;i++){const a=i*Math.PI/6;block(x+Math.cos(a)*r,y+Math.sin(a)*r,q,q,color);}
  if(p.kind==='heal'){for(const [dx,dy] of [[-4,-2],[4,-3],[0,-6]])spark(x+dx*q,y+dy*q-Math.floor(s.progress*3)*q,q*2);}
  else{spark(x,y,s.progress<.5?3*q:2*q);for(const sign of [-1,1])block(x+sign*(r+q),y-q*2,q,q,light);}
 }
}
