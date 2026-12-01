import assert from 'node:assert/strict';
import {drawSprite as before} from '../personagens/v1.0/renderer.mjs';
import {drawSprite as now} from '../personagens/combate-c1/renderer.mjs';
import {COMBAT_SPECS,combatPose} from '../personagens/combate-c1/combat.mjs';
import {DEFAULT_STATE} from '../personagens/v1.0/palette.mjs';
function canvas(){return {p:Array(1280).fill(''),flip:false,stack:[],outside:0,clearRect(){this.p.fill('');this.outside=0},save(){this.stack.push(this.flip)},restore(){this.flip=this.stack.pop()},translate(){},scale(x){if(x===-1)this.flip=!this.flip},fillRect(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){let xx=this.flip?31-i:i;if(xx<0||xx>=32||j<0||j>=40){this.outside++;continue}this.p[j*32+xx]=this.fillStyle}}}}
function inspect(c){const p=c.p;let first=p.findIndex(Boolean),total=p.filter(Boolean).length,q=[first],seen=new Set(q);for(let k=0;k<q.length;k++){let i=q[k],x=i%32,y=Math.floor(i/32);for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,n=b*32+a;if(a>=0&&a<32&&b>=0&&b<40&&p[n]&&!seen.has(n)){seen.add(n);q.push(n)}}}return {connected:seen.size===total,bottom:Math.floor(p.findLastIndex(Boolean)/32),outside:c.outside}}
let checked=0,preserved=0,cycles=0,groups=0,armMax=0;const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
for(const hair of ['short','long','swept','curly','braid'])for(const beard of ['none','stubble','short','long'])for(const outfit of ['shirt','vest','apron'])for(const accessory of ['none','glasses','headband']){
 const k=groups++;
 for(const race of ['human','elf','dwarf'])for(const body of ['male','female'])for(const dir of ['down','up','left','right']){
 const o={...DEFAULT_STATE,race,body,skin:k%5,hair,hairColor:k%8,shirt:k%6,pants:k%4,scarf:k%2===0,beard,outfit,accessory,blink:false};
 for(const act of ['idle','walk','run'])for(let f=0;f<(act==='run'?6:4);f++){const a=canvas(),b=canvas();before(a,dir,act,f,o);now(b,dir,act,f,o);assert.deepEqual(a.p,b.p);preserved++;}
 for(const [act,spec] of Object.entries(COMBAT_SPECS)){const set=new Set;for(let f=0;f<spec.times.length;f++){
 const c=canvas();now(c,dir,act,f,o);const g=inspect(c),p=combatPose(dir,act,f,o);armMax=Math.max(armMax,dist(p.shoulder,p.elbow)+dist(p.elbow,p.grip),dist(p.otherShoulder,p.otherElbow)+dist(p.otherElbow,p.support));
 assert.ok(g.connected&&g.outside===0&&g.bottom>=35&&g.bottom<=39,JSON.stringify({race,body,dir,act,f,g}));checked++;set.add(c.p.join('|'));
 }assert.ok(set.size>=4);cycles++;}
 }}
assert.equal(checked,116640);assert.equal(preserved,60480);assert.equal(cycles,25920);assert.ok(armMax<8);
console.log(JSON.stringify({checked,preserved,cycles,armMax,groups,node:process.version}));
