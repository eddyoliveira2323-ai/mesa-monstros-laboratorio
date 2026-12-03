// Preserve the existing oak behavior and shared frame budget, add cherry petals.
import {drawPetals as oakPetals,petalAt,MAX_PETALS} from '../map-01-8c-1/petals.mjs';
export {MAX_PETALS};
export function drawPetals(c,trees,records,phaseAt,view,w,h,now,scale,season,enabled,stage){
 if(!enabled||season!=='spring'||stage!=='adult')return 0;
 let n=oakPetals(c,trees,records,phaseAt,view,w,h,now,scale,season,enabled,stage);
 for(const a of trees){
  if(n>=MAX_PETALS)break;
  if(a.species!=='cherry-ornamental'||phaseAt(records.get(a.id),now).phase!=='adult')continue;
  const bx=view.x+a.x*view.z,by=view.y+a.y*view.z;
  if(bx<-40*view.z||bx>w+40*view.z||by<0||by>h+65*view.z)continue;
  const p=petalAt(a,now,scale);if(!p)continue;
  const x=view.x+p.x*view.z,y=view.y+p.y*view.z,u=scale/4*view.z;
  if(x<0||x>w||y<0||y>h)continue;
  c.save();c.globalAlpha=p.alpha;c.fillStyle='#ed9d9e';c.fillRect(x,y,(p.flip?.5:1)*u,u*.75);c.fillStyle='#fff0e2';c.fillRect(x,y,u*.5,u*.5);c.restore();n++;
 }
 return n;
}
