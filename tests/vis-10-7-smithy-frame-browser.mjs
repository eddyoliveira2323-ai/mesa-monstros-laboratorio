import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=resolve(process.argv[2]??'.');
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{
 const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!p.startsWith(root+sep))throw Error('Path outside preview root');
 const bytes=await readFile(p);
 res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(bytes);
}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const b=await chromium.launch({headless:true});console.log('Chromium',b.version());
const check=async(width,height)=>{
 const page=await b.newPage({viewport:{width,height}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url());});
 try{
 await page.addInitScript(()=>{
  window.smokePaint={total:0,visible:0};
  const proto=CanvasRenderingContext2D.prototype, style=Object.getOwnPropertyDescriptor(proto,'fillStyle'), css=new WeakMap();
  Object.defineProperty(proto,'fillStyle',{configurable:style.configurable,enumerable:style.enumerable,get:style.get,set(v){css.set(this,v);style.set.call(this,v);}});
  const fill=proto.fillRect;
  CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){
   if(this.canvas.id==='map'&&/^(#909894|#d6d8d1|#c4c8c2)[\da-f]{2}$/.test(css.get(this))){
    const m=this.getTransform(),p=m.transformPoint({x,y}),q=m.transformPoint({x:x+w,y:y+h});
    window.smokePaint.total++;
    if(q.x>0&&q.y>0&&p.x<this.canvas.width&&p.y<this.canvas.height)window.smokePaint.visible++;
   }
   return fill.call(this,x,y,w,h);
  };
 });
 await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/vis-10-7.html');
 await page.waitForFunction(()=>document.querySelector('#map')?.dataset.startup==='ready',null,{timeout:9000});
 const open=()=>page.locator('#labToggle').click({timeout:3500}); const toggle=page.locator('#forgeLit');
 const data=()=>page.locator('#map').evaluate(c=>({rects:Number(c.dataset.smokeRects),height:c.height,cameraY:c.dataset.cameraY,zoom:c.dataset.zoom,drawn:c.dataset.drawn}));
 await open();await page.locator('#smithyArt').selectOption('t');await toggle.check();await page.locator('#forgeSmoke').check();await page.locator('#lightWeather').selectOption('wind');await page.locator('#smithyVisit').click({timeout:3500});
 await page.waitForFunction(()=>window.smokePaint.visible>0,null,{timeout:4000});
 const on={...await data(),...await page.evaluate(()=>window.smokePaint)};
 assert.equal(await page.locator('#map').getAttribute('data-x'),'98.500');assert.equal(await page.locator('#map').getAttribute('data-y'),'108.500');
 assert.ok(on.visible>0,JSON.stringify(on));assert.equal(await page.locator('#map').getAttribute('data-inspection-fits'),'true');

 await open();await toggle.uncheck();await page.locator('#smithyVisit').click({timeout:3500});
 const off=await data();
 assert.equal(off.rects,0);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({width,height,on,off}));
 return on.rects;
 }finally{await page.close();}
};
try{
 for(const x of [[740,320],[740,340],[740,360],[390,780],[1366,768]])await check(...x);
}finally{await b.close();server.close();}
