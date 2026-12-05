import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),out=resolve(root,'artifacts/hyb-02-4b');await mkdir(out,{recursive:true});
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(root+sep))throw Error();res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let b;
try{b=await chromium.launch({headless:true});for(const [width,height] of [[1920,1080],[1366,768],[740,360],[390,780],[320,640]]){
const page=await b.newPage({viewport:{width,height}}),errors=[],raster=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('request',r=>{if(/hyb-0[12].*\.png/i.test(r.url()))raster.push(r.url());});
await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/hyb-02-4b.html');
const map=page.locator('#map');
await page.waitForFunction(()=>['ready','error'].includes(document.querySelector('#map').dataset.startup),null,{timeout:30000});
assert.equal(await map.getAttribute('data-startup'),'ready',errors.join('\n'));
assert.equal(await map.getAttribute('data-training-cells'),'100');
assert.equal(await map.getAttribute('data-building-count'),'13');
await page.locator('#labToggle').click();
await page.locator('#townView').click();
await page.screenshot({path:out+'/vila-'+width+'x'+height+'.png'});
for(const [id,x,y] of [['toren',99.5,107.5],['torenhome',98.5,121.5],['helena',119.5,95.5],['training',107.5,94.5]]){
 if(!await page.locator('#labPanel').evaluate(el=>el.open))await page.locator('#labToggle').click();
 await page.locator('#sample').selectOption(id);
 await page.waitForFunction(({x,y})=>Math.abs(+document.querySelector('#map').dataset.x-x)<.01&&Math.abs(+document.querySelector('#map').dataset.y-y)<.01,{x,y},{timeout:10000});
 assert.equal(await map.getAttribute('data-region'),'village');
 await page.screenshot({path:out+'/'+id+'-'+width+'x'+height+'.png'});
}
assert.deepEqual(errors,[]);assert.deepEqual(raster,[]);await page.close();
console.log('Browser checked',width,height);
}}finally{await b?.close();server.close();}
