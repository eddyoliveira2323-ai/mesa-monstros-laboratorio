// Ícones de inventário RP-0. Máscaras originais 16 × 16; não mudam itens ou salvamentos.
export const ITEM_ICON_SIZE = 16;
const outline = '#30262a'; // contorno compartilhado com Equipamentos E2
const item = (id, name, group, colors, rows) => Object.freeze({
  id, name, group, colors: Object.freeze({x:outline,...colors}), rows: Object.freeze(rows),
});
const fish = (id, name, group, colors, rows) => item(id, name, group, colors, rows);
export const ITEM_ICONS = Object.freeze([
 item('turnip_seed','Sementes de nabo','fazenda',
  {s:'#cc9e60',h:'#f0cc8d',d:'#9c7047',g:'#68a05c',l:'#aed080',p:'#663b42'},[
  '......xxxx......','.....xhhhx......','.....xsssx......','....xxxxxxx.....',
  '...xhhhssssx....','...xhsdddssx....','...xssgxgssx....','...xsglglssx....',
  '...xssggdssx....','...xsppppssx....','...xspdspssx....','...xssdddssx....',
  '...xdddddddx....','....xxxxxxx.....',
 ]),
 item('turnip','Nabo','fazenda',
  {g:'#457e4c',l:'#86b864',h:'#ffeadd',p:'#d290a9',v:'#ae607a',r:'#ccb1a2'},[
  '...xx.....xx....','...xlx...xlx....','....xgx.xlgx....','.....xgxlgx.....',
  '......xggx......','....xxvvvvxx....','...xppppppvvx...','..xphhhhpppvx...',
  '..xhhhhhhppvx...','..xhhhhhhprrx...','...xhhhhhrrx....','....xhhhrrx.....',
  '.....xxrx.......','.......x........',
 ]),
 item('chicken_feed','Ração','fazenda',
  {s:'#b47b4a',h:'#e3af71',d:'#855331',g:'#ddad51',l:'#ffe397',m:'#94562f'},[
  '................','...xx.x.x.x.....','...xgxgxgxgx....','..xglgglgggx....',
  '..xgglgmglgx....','..xggmgmgggx....','..xxxxxxxxxx....','..xhhhhhhhhx....',
  '...xhsssssxx....','...xsssdssx.....','....xssddx......','....xddddx......',
  '.....xxxx.......','................',
 ]),
 item('egg','Ovo','fazenda',
  {h:'#fff4dc',c:'#efdabb',s:'#d7b093',d:'#ac796e'},[
  '................','......xxx.......','.....xhhcx......','....xhhhccx.....',
  '....xhhhccx.....','...xhhhhhcsx....','...xhhhhccsx....','..xhhhhhccssx...',
  '..xchhhhcsssx...','..xccchccssdx...','..xssccssdddx...','...xdddddddx....',
  '....xxxxxxx.....','................',
 ]),
 item('wood','Madeira','materiais',
  {b:'#9a5d3c',h:'#bd8256',d:'#704733',c:'#e2ac74',r:'#bc8759',s:'#875c45'},[
  '................','.......xxxxx....','.....xxhbbbdx...','...xxhhbbbbdx...',
  '..xcxxbbbbdx....','.xcchxbbbdx.....','.xcrcxddx.......','..xxxxxx........',
  '.......xxxxxx...','.....xxhbbbdx...','...xxhbbbbdx....','..xcxxbbddx.....',
  '.xcchxddxx......','.xcrcx.x........','..xxx...........',
 ]),
 item('iron','Minério de ferro','materiais',
  {h:'#a6ada7',b:'#777f7a',d:'#515552',r:'#8c6354',c:'#c29272',s:'#b8c0b6'},[
  '................','................','.......xxx......','.....xxshbx.....',
  '...xxhhbhbdx....','..xshrbbdddx....','..xhrcbbbrddx...','.xhhbbbbrcddx...',
  '.xbbhbddrbddx...','.xbbddbbbdddx...','..xbddrbbbddx...','...xdddddddx....',
  '....xxxxxxx.....','................',
 ]),
 item('hay','Feno','fazenda',
  {l:'#e1c16d',s:'#b98941',h:'#f3dc93',d:'#8c6236',t:'#996347'},[
  '................','................','...xxxxxxxx.....','..xlhhlhhlhx....',
  '.xlllhlllhllx...','.xsstssssstlx...','.xlsthlhhltlx...','.xhstlhlhstlx...',
  '.xlstlstlstlx...','.xsstssssstlx...','.xsstdsssstsx...','..xddtdddttx....',
  '...xxxxxxxx.....','................',
 ]),
 item('milk','Leite','fazenda',
  {r:'#668894',g:'#8eafb1',d:'#436575',h:'#f3e9d9',c:'#d7ded8',b:'#b0c1be'},[
  '.....xxxx.......','....xrggx.......','....xrgdx.......','.....xhcx.......',
  '.....xhcx.......','....xhhccx......','...xhhhccbx.....','...xhhcccbx.....',
  '...xhdggrbx.....','...xhdrrdbx.....','...xhccbbbx.....','...xccbbbbx.....',
  '....xxxxxx......','................',
 ]),
 fish('lambari','Lambari','pesca',
  {h:'#c2d2c2',s:'#87a99f',b:'#547e7e',d:'#596d69',r:'#c99b61'},[
  '................','................','................','........x.......',
  '.......xbx...xx.','....xxxssxxxxrx.','..xxhhssbssssrx.',
  '.xhhxhhssbbbbx..','..xxhhhssxxxxrx.','....xxxbdx...xx.','.......xx.......',
  '................','................','................',
 ]),
 fish('carpa','Carpa do Carvalho','pesca',
  {h:'#ebc47c',s:'#ce9656',b:'#a36443',d:'#70483e',r:'#b77b48'},[
  '................','................','......xxx.......','.....xrrrx......',
  '....xxxxssxx....','..xxhhshssbbx.xx','.xhxhshssbsbxxrx',
  '.xhsshssbsbbrsrx','..xsshsbsbbdxxrx','...xssbbddd.x.xx','....xxxddxxx....',
  '.......xxx......','................','................',
 ]),
 fish('bagre','Bagre de Pedra','pesca',
  {h:'#9eaf9b',s:'#738c7b',b:'#526761',d:'#3c514b',r:'#8f9977'},[
  '................','................','........x.......','.......xdx......',
  '....xxxssdx..xx.','..xxhsssbxxxxdx.','xxhxhssbsbbssdx.',
  '.xhhhssbbbbddx..','x.xxxhssbbxxdx..','....xxddxx..xx..','.....xxx........',
  '................','................','................',
 ]),
]);
const catalog = new Map(ITEM_ICONS.map(entry => [entry.id, entry]));
export const itemIcon = id => catalog.get(id) ?? null;
export function drawItemIcon(ctx, id, {x=0, y=0, scale=1}={}) {
  const entry = itemIcon(id);
  if (!entry || !Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(scale) || scale < 1) return false;
  const savedFill = ctx.fillStyle;
  try {
    entry.rows.forEach((row,j) => [...row].forEach((pixel,i) => {
      const color=entry.colors[pixel];
      if (!color) return;
      ctx.fillStyle=color;
      ctx.fillRect(x+i*scale,y+j*scale,scale,scale);
    }));
  } finally { ctx.fillStyle=savedFill; }
  return true;
}
