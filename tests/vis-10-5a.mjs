import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const [page,base,index]=await Promise.all(['mapa/vis-10-5a.html','mapa/vis-10-4.html','index.html'].map(p=>readFile(p,'utf8')));
const script=s=>s.match(/\.\/vis-10-4\/lab\.mjs\?v=1/)?.[0];
assert.ok(script(page)&&script(page)===script(base));
const guard=page.match(/<select id="guardArt">([\s\S]*?)<\/select>/)[1];
assert.match(guard,/<option value="e" selected>/);assert.ok(!guard.includes('value="f"'));
assert.ok(index.includes('mapa/vis-10-5a.html'));assert.ok(!index.includes('href="mapa/vis-10-5.html"'));
const ids=s=>Array.from(s.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
assert.deepEqual(ids(page),ids(base));console.log('VIS-10.5A: exact approved renderer, clean default, same controls, new index.');
