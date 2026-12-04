import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import vm from 'node:vm';
const root=process.cwd(),html=await readFile(resolve(root,'mapa/map-03-1d-1.html'),'utf8');
const entry=html.match(/await import\(['"]([^'"]+)['"]\)/)?.[1];
assert.ok(entry,'HTML entrypoint missing');
const modules=new Map();
async function load(url){
 const id=new URL(url);id.search='';id.hash='';const key=id.href;
 if(!modules.has(key))modules.set(key,(async()=>{
  const source=await readFile(fileURLToPath(id),'utf8');
  return new vm.SourceTextModule(source,{identifier:key});
 })());
 return modules.get(key);
}
const main=await load(new URL(entry,pathToFileURL(resolve(root,'mapa/map-03-1d-1.html'))));
await main.link((specifier,ref)=>{assert.ok(specifier.startsWith('.'),'unexpected external import: '+specifier);return load(new URL(specifier,ref.identifier));});
assert.equal(main.status,'linked');
console.log(JSON.stringify({entry,linkedModules:modules.size}));
