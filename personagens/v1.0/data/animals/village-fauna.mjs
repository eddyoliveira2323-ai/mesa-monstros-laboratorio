// Native 1 px masks. Gallery art only: no AI, collision, stats, or persistence.
const masks = [
 ["galinha", "Galinha", "Fazenda",
  ["#422e2b","#e2bd88","#f9e2b4","#b37b56","#bd5448","#dca156","#201c22"], `
..........55
.........2551
........1233716
..11...123331.
.1221.1233321.
.132112333321.
..1233333221..
...12222211...
....11111.....
......6.6.....
.....66.66....
`],
 ["lobo", "Lobo", "Bosque",
  ["#2a2d33","#536773","#80939a","#b7b4a2","#c1a26a","#201d22","#394958"], `
.................1..
..............11.12.
.............1231231
...11.......12333331
..13211.111123337376115
.133333133333337334431
133211123333337344441.
112...1233333334411...
......1223333221......
.......1171111771.....
........171...171.....
........171...171.....
........111...111.....
`],
 ["cervo", "Cervo", "Bosque",
  ["#3e302d","#8a5437","#c7824d","#e9b67c","#d5b087","#211a20","#633c31"], `
................5..5.
.............5..5.5..
..............55555..
..............55.5...
.............77.17...
............1231231..
............123336315
...........123333441.
..11......123334411..
.122111111233441.....
..1233333333441......
...12333333441.......
...1223333221........
....17.17.17.........
....17.17.17.........
....17.17.17.........
....11.11.11.........
`],
 ["javali", "Javali", "Bosque",
  ["#3c2929","#65433c","#986455","#c48669","#b1948a","#f2d2ac","#241b20"], `
......1.11.11..11....
.....1333333331131...
.11.13333333332131..
..113333222333332331
...1333322223333374311
...1333222233322224451
...1333222233222674551
....13333333322226611.
.....122222222211.....
......11.111.111......
......21.111.121......
......11.....111......
`],
 ["urso", "Urso", "Bosque",
  ["#352728","#674139","#966044","#ca926a","#e8b67c","#211b20","#51332f"], `
.....111..........11.
....12331.......11231.
...12333311...11223311.
..123333333111233333331
.12333333333323333434611
.12333333333323333444551
.12333333333323333444411
.123333333333233333311..
.1223333333333333331....
..1223333333333331......
...11223322112231.......
....177221...17331......
....177221...17731......
....111111...11111......
`],
];
const species = masks.map(([id,name,habitat,colors,grid]) => {
 const rows = grid.trim().split('\n');
 const width = Math.max(...rows.map(row => row.length));
 const pixels = Object.freeze(rows.flatMap((row,y) => [...row].flatMap((n,x) => {
  if(n === '.') return [];
  const color = colors[Number(n)-1]; if(!color) throw new RangeError('Invalid mask '+id+': '+n);
  return [Object.freeze([x,y,color])];
 })));
 return Object.freeze({id,name,habitat,width,height:rows.length,pixels});
});
export const villageFauna = Object.freeze(species);
const byId = new Map(species.map(animal => [animal.id,animal]));
// x/y is bottom center, aligned with terrain. The optional idle highlights are decorative.
export function drawVillageAnimal(ctx,id,x,y,{scale=1,direction='right',frame=0}={}) {
 const animal=byId.get(id);
 if(!animal) throw new RangeError('Unknown animal: '+id);
 if(!Number.isInteger(scale)||scale<1) throw new RangeError('Scale must be a positive integer');
 if(direction!=='right'&&direction!=='left') throw new RangeError('Direction must be left or right');
 const left=Math.round(x)-Math.floor(animal.width*scale/2), top=Math.round(y)-animal.height*scale;
 ctx.save();
 try {
  for (const [px,py,color] of animal.pixels) {
   ctx.fillStyle=color;
   const column=direction==='left'?animal.width-1-px:px;
   // A subtle sheen at the upper coat in the second idle frame; geometry and footing do not move.
   if(frame%2===1 && py===Math.floor(animal.height/3) && (px+py)%5===0) {
    const alpha=ctx.globalAlpha; ctx.globalAlpha=alpha*.91; ctx.fillRect(left+column*scale,top+py*scale,scale,scale); ctx.globalAlpha=alpha;
   } else ctx.fillRect(left+column*scale,top+py*scale,scale,scale);
  }
 } finally {ctx.restore();}
}
