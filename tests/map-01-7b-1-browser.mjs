import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=resolve(fileURLToPath(new URL('..',import.meta.url))),mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=createServer(async(req,res)=>{try{const f=resolve(root,'.'+new URL(req.url,'http://local').pathname);if(!f.startsWith(root+sep))throw Error('path');const data=await readFile(f);res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,checks=0;
try{browser=await chromium.launch({headless:true});for(const [width,height] of [[1366,768],[1920,1080],[390,780],[740,360],[320,640]]){const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/map-01-7b-1.html');const c=page.locator('#map');await page.waitForFunction(()=>document.querySelector('#map').dataset.region==='village');
 await page.waitForFunction(()=>document.querySelector('#map').dataset.treeStatus==='ready');assert.equal(await c.getAttribute('data-tree-mode'),'drawn');await page.locator('#labToggle').click();await page.locator('#treeMode').selectOption('off');await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-zoom'),'5');assert.equal(await c.getAttribute('data-ground-height'),'704');checks+=2;
 assert.equal(await c.getAttribute('data-volumes'),'false');assert.equal(await c.getAttribute('data-low-decor'),'false');assert.equal(await c.getAttribute('data-drawn'),'1');checks+=3;
 assert.equal(await c.getAttribute('data-ground-mode'),'combined');checks++;
 assert.equal(await c.getAttribute('data-hydro-mode'),'refined');checks++;
 assert.equal(await c.getAttribute('data-coast-mode'),'refined');checks++;
 assert.equal(await c.getAttribute('data-vegetation-mode'),'balanced');assert.ok(Number(await c.getAttribute('data-vegetation-total'))>0);checks+=2;
 const sample=async(id)=>{await page.locator('#labToggle').click();await page.locator('#sample').selectOption(id);await page.waitForFunction(()=>!document.querySelector('#labPanel').open);};
 const noBlank=async()=>{const n=await c.evaluate(el=>{const g=el.getContext('2d'),{width:w,height:h}=el;let bad=0;for(const [x,y] of [[0,0],[w-1,0],[0,h-1],[w-1,h-1],[1,Math.floor(h/2)],[w-2,Math.floor(h/2)],[Math.floor(w/2),1],[Math.floor(w/2),h-2]]){const p=g.getImageData(x,y,1,1).data;if(p[0]===25&&p[1]===41&&p[2]===36)bad++;}return bad;});assert.equal(n,0);checks++;};
 const cross=async(key,id)=>{await page.keyboard.down(key);await page.waitForFunction(id=>document.querySelector('#map').dataset.region===id,id);await page.keyboard.up(key);checks++;await noBlank();};
 await noBlank();await sample('farm-east');await noBlank();assert.equal(await c.getAttribute('data-ground-width'),'352');checks++;await cross('ArrowRight','village');
 await sample('village-west');await noBlank();await cross('ArrowLeft','farm');await sample('village-north');await noBlank();await cross('ArrowUp','forest');assert.equal(await c.getAttribute('data-ground-height'),'312');checks++;await sample('forest-south');await noBlank();await cross('ArrowDown','village');
 assert.equal(await c.getAttribute('data-transitions'),'4');assert.equal(await c.getAttribute('data-zoom'),'5');checks+=2;
 await page.locator('#overview').click();assert.equal(await c.getAttribute('data-overview'),'true');await page.locator('#follow').click();assert.equal(await c.getAttribute('data-overview'),'false');checks+=2;
 await page.locator('#zoomQuick').click();assert.equal(await c.getAttribute('data-zoom'),'6.25');checks++;await noBlank();
 for(const id of ['farm-east','village-west','village-north','forest-south']){await sample(id);for(const z of ['.75','1','1.5','2','2.5']){await page.locator('#labToggle').click();await page.locator('#zoom').selectOption(z);await page.locator('#labClose').click();await noBlank();}}
 await sample('mine');assert.equal(await c.getAttribute('data-region'),'forest');await sample('beach');assert.equal(await c.getAttribute('data-region'),'beach');checks+=2;
 await page.locator('#reset').click();assert.equal(await c.getAttribute('data-region'),'farm');assert.equal(await c.getAttribute('data-x'),'39.500');checks+=2;
 await sample('farmpond');assert.equal(await c.getAttribute('data-raster-scale'),'2');assert.ok(Number(await c.getAttribute('data-water-tiles'))>0);checks+=2;
 const phase=await c.getAttribute('data-water-phase');await page.waitForFunction(p=>document.querySelector('#map').dataset.waterPhase!==p,phase);checks++;
 await page.locator('#labToggle').click();await page.locator('#waterAnimation').uncheck();await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-water-phase'),'0');await noBlank();checks++;
 await sample('pier');assert.ok(Number(await c.getAttribute('data-water-tiles'))>0);checks++;
 await sample('plaza');await page.locator('#labToggle').click();await page.locator('#volumes').check();await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-volumes'),'true');assert.equal(await c.getAttribute('data-original-collision'),'true');assert.ok(Number(await c.getAttribute('data-drawn'))>1);checks+=3;
 await page.locator('#labToggle').click();await page.locator('#volumes').uncheck();await page.locator('#collision').check();await page.locator('#lowDecor').check();await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-drawn'),'1');assert.equal(await c.getAttribute('data-original-collision'),'true');assert.equal(await c.getAttribute('data-low-decor'),'true');checks+=3;
 await page.locator('#labToggle').click();await page.locator('#collision').uncheck();await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-original-collision'),'false');checks++;await noBlank();
 await sample('village-west');const px=await c.getAttribute('data-x'),py=await c.getAttribute('data-y');
 for(const mode of ['grass','trail','previous','combined']){await page.locator('#labToggle').click();await page.locator('#groundMode').selectOption(mode);await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-ground-mode'),mode);assert.equal(await c.getAttribute('data-x'),px);assert.equal(await c.getAttribute('data-y'),py);checks+=3;await noBlank();}
 await sample('village-rural');await noBlank();await cross('ArrowLeft','rural');await sample('bento');assert.equal(await c.getAttribute('data-region'),'rural');await sample('marta');assert.equal(await c.getAttribute('data-region'),'rural');await sample('rural-east');await cross('ArrowRight','village');
 await sample('village-south');await noBlank();await cross('ArrowDown','beach');await sample('pier');assert.equal(await c.getAttribute('data-region'),'beach');await sample('beach-north');await cross('ArrowUp','village');checks+=3;
 assert.equal(await c.getAttribute('data-transitions'),'8');checks++;
 for(const id of ['village-rural','rural-east','village-south','beach-north']){await sample(id);for(const z of ['.75','1','1.5','2','2.5']){await page.locator('#labToggle').click();await page.locator('#zoom').selectOption(z);await page.locator('#labClose').click();await noBlank();}}
 await page.locator('#labToggle').click();await page.locator('#zoom').selectOption('.75');await page.locator('#labClose').click();
 for(const id of ['farmpond','forestlake','forestbridge','westbridge']){await sample(id);assert.ok(Number(await c.getAttribute('data-freshwater'))>0,'freshwater '+id+' '+width+'x'+height);checks++;await noBlank();}
 await page.locator('#labToggle').click();await page.locator('#hydroMode').selectOption('previous');await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-hydro-mode'),'previous');checks++;await noBlank();
 await page.locator('#labToggle').click();await page.locator('#hydroMode').selectOption('refined');await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-hydro-mode'),'refined');checks++;await noBlank();
 await sample('plaza');for(const zoom of ['.75','1','1.5']){await page.locator('#labToggle').click();await page.locator('#zoom').selectOption(zoom);await page.locator('#labClose').click();await page.keyboard.down('ArrowDown');await page.waitForTimeout(500);await page.keyboard.up('ArrowDown');await noBlank();assert.equal(await c.getAttribute('data-region'),'village');checks++;}
 await sample('pier');assert.ok(Number(await c.getAttribute('data-sea-tiles'))>0);checks++;await noBlank();
 const cx=await c.getAttribute('data-x'),cy=await c.getAttribute('data-y');
 for(const mode of ['previous','expanded','refined']){await page.locator('#labToggle').click();await page.locator('#coastMode').selectOption(mode);await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-coast-mode'),mode);assert.equal(await c.getAttribute('data-x'),cx);assert.equal(await c.getAttribute('data-y'),cy);assert.ok(Number(await c.getAttribute('data-sea-tiles'))>0);checks+=4;await noBlank();}
 await page.locator('#labToggle').click();await page.locator('#waterAnimation').check();await page.locator('#labClose').click();await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.surfDraws)>0);checks++;
 await sample('beachevent');assert.equal(await c.getAttribute('data-region'),'beach');assert.equal(await c.getAttribute('data-ground-height'),'440');assert.equal(await c.getAttribute('data-ground-width'),'1440');checks+=3;await noBlank();
 await page.locator('#labToggle').click();await page.locator('#eventZone').check();await page.locator('#labClose').click();await noBlank();await page.locator('#overview').click();await page.locator('#follow').click();await noBlank();
 await sample('beachshore');await noBlank();await sample('pier');assert.equal(await c.getAttribute('data-y'),'175.500');checks++;
 await sample('beachevent');assert.equal(await c.getAttribute('data-coast-mode'),'refined');assert.equal(await c.getAttribute('data-region'),'beach');checks+=2;await noBlank();
 await page.locator('#labToggle').click();await page.locator('#zoom').selectOption('.75');await page.locator('#labClose').click();await sample('river-mouth');assert.equal(await c.getAttribute('data-region'),'beach');assert.equal(await c.getAttribute('data-mouth-mode'),'true');assert.ok(Number(await c.getAttribute('data-freshwater'))>0);assert.ok(Number(await c.getAttribute('data-sea-tiles'))>0);checks+=4;await noBlank();
 await page.locator('#labToggle').click();await page.locator('#mouthMode').uncheck();await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-mouth-mode'),'false');checks++;await noBlank();
 await page.locator('#labToggle').click();await page.locator('#mouthMode').check();await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-mouth-mode'),'true');checks++;await noBlank();
 await sample('river-curve');assert.ok(Number(await c.getAttribute('data-freshwater'))>0);checks++;
 await sample('beachevent');const vx=await c.getAttribute('data-x'),vy=await c.getAttribute('data-y');let last=-1;
 for(const mode of ['off','light','balanced','dense']){await page.locator('#labToggle').click();await page.locator('#vegetationMode').selectOption(mode);await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-vegetation-mode'),mode);assert.equal(await c.getAttribute('data-x'),vx);assert.equal(await c.getAttribute('data-y'),vy);const total=Number(await c.getAttribute('data-vegetation-total'));assert.ok(total>=last);if(mode==='off')assert.equal(total,0);last=total;checks+=4;await noBlank();}
 await page.locator('#labToggle').click();await page.locator('#collision').uncheck();await page.locator('#treeTest').click();await page.waitForFunction(()=>!document.querySelector('#labPanel').open);assert.equal(await c.getAttribute('data-region'),'forest');assert.equal(await c.getAttribute('data-tree-mode'),'drawn');assert.ok(Number(await c.getAttribute('data-tree-count'))>0);checks+=3;await noBlank();
 for(let i=1;i<=3;i++){await page.locator('#chop').click();await page.waitForFunction(()=>Number(document.querySelector('#map').dataset.axeFrame)>=0);await page.waitForFunction(n=>Number(document.querySelector('#map').dataset.treeHits)===n,i);await page.waitForTimeout(400);}
 await page.waitForFunction(()=>document.querySelector('#map').dataset.treePhase==='fallen');checks++;await noBlank();assert.equal(await c.getAttribute('data-tree-cleared'),'false');checks++;
 await page.locator('#chopTarget').selectOption('stump');
 for(let i=1;i<=2;i++){await page.locator('#chop').click();await page.waitForFunction(n=>Number(document.querySelector('#map').dataset.stumpHits)===n,i);await page.waitForTimeout(400);}
 await page.waitForFunction(()=>document.querySelector('#map').dataset.stumpPhase==='removed');assert.equal(await c.getAttribute('data-tree-cleared'),'true');assert.equal(await c.getAttribute('data-log-phase'),'idle');checks+=3;await noBlank();
 await page.locator('#chopTarget').selectOption('log');
 for(let i=1;i<=2;i++){await page.locator('#chop').click();await page.waitForFunction(n=>Number(document.querySelector('#map').dataset.logHits)===n,i);await page.waitForTimeout(400);}
 await page.waitForFunction(()=>document.querySelector('#map').dataset.treePhase==='removed');checks++;await noBlank();
 await page.locator('#labToggle').click();await page.locator('#treeSeason').selectOption('winter');await page.locator('#treeReset').click();await page.locator('#labClose').click();assert.equal(await c.getAttribute('data-tree-hits'),'0');assert.equal(await c.getAttribute('data-tree-season'),'winter');checks+=2;
 assert.deepEqual(errors,[]);checks++;await page.close();}
 console.log(JSON.stringify({checks}));}finally{await browser?.close();server.close();}
