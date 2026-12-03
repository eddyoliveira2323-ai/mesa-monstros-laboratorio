// Quiet ambient spring petals: deterministic time windows, visible adult oaks only.
export const MAX_PETALS=18;
const hash=(x,y,k)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+91,668265263)^Math.imul(k+17,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
export function petalAt(a,now,scale=4){
 const x=a.cellX,y=a.cellY,s=scale/4,period=6500+Math.floor(hash(x,y,41)*4500),offset=Math.floor(hash(x,y,42)*period);
 const elapsed=((now+offset)%period+period)%period;
 if(elapsed>=1900)return null;
 const t=elapsed/1900,cycle=Math.floor((now+offset)/period),q=k=>hash(x,y,cycle+k);
 const dx=(q(44)-.5)*26,dy=-29-q(45)*13;
 return {x:a.x+(dx+(q(46)-.35)*9*t+Math.sin(t*7+q(47)*6)*2)*s,y:a.y+(dy*(1-t)+.3*t)*s,alpha:Math.min(1,elapsed/100,(1900-elapsed)/280),flip:Math.floor(elapsed/160)%2};
}
export function drawPetals(c,trees,records,phaseAt,view,w,h,now,scale,season,enabled,stage){
 if(!enabled||season!=='spring'||stage!=='adult')return 0;
 let n=0;
 for(const a of trees){
  if(n>=MAX_PETALS)break;
  if(a.species!=='oak'||phaseAt(records.get(a.id),now).phase!=='adult')continue;
  const bx=view.x+a.x*view.z,by=view.y+a.y*view.z;
  if(bx<-40*view.z||bx>w+40*view.z||by<0||by>h+60*view.z)continue;
  const p=petalAt(a,now,scale);if(!p)continue;
  const x=view.x+p.x*view.z,y=view.y+p.y*view.z,u=scale/4*view.z;
  if(x<0||x>w||y<0||y>h)continue;
  c.save();c.globalAlpha=p.alpha;c.fillStyle='#f2c6bc';c.fillRect(x,y,(p.flip?.5:1)*u,u*.75);c.fillStyle='#fff0db';c.fillRect(x,y,u*.5,u*.5);c.restore();n++;
 }
 return n;
}
