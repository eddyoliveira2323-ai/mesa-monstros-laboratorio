import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=resolve(process.argv[2]??'.');
const mime={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
  const file=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
  try {
    if(!file.startsWith(root+sep))throw Error('invalid path');
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream'});
    res.end(data);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try{
 for(const [width,height] of [[1366,768],[740,360],[390,780],[320,640]]){
  const page=await browser.newPage({viewport:{width,height}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+': '+r.url());});
  await page.goto('http://127.0.0.1:'+server.address().port+'/mapa/vis-10-7.html');
  await page.locator('#map[data-startup=ready]').waitFor();
  await page.getByRole('button',{name:'Testes'}).click();
  await page.getByRole('button',{name:'Galeria da aldeia'}).click();
  const dialog=page.getByRole('dialog',{name:'Galeria da aldeia'});
  assert.equal(await dialog.locator('figure').count(),Number(process.argv[3]??31));
  const active=await page.evaluate(()=>{
    const modal=document.querySelector('#artReview');
    return modal.scrollWidth<=modal.clientWidth &&
      [...modal.querySelectorAll('canvas')].every(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((n,i)=>i%4===3&&n));
  });
  assert.ok(active,'pixels drawn and no horizontal overflow');
  const first=dialog.locator('canvas').first();
  const old=await first.evaluate(c=>c.toDataURL());
  await dialog.getByLabel('Direção').selectOption('up');
  await dialog.getByLabel('Quadro').selectOption('2');
  assert.notEqual(await first.evaluate(c=>c.toDataURL()),old);
  await page.keyboard.press('Escape');
  assert.equal(await dialog.count(),0);
  await page.getByRole('button',{name:'Fechar testes'}).click();
  assert.equal(await page.locator('#map').getAttribute('data-startup'),'ready');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'x'+height+': mapa, galeria, quadros, saída e retorno OK.');
 }
}finally{await browser.close();server.close();}
