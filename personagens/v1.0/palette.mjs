const DEFAULT_STATE={race:'dwarf',body:'male',dir:'down',action:'idle',frame:0,playing:true,speed:1,travel:false,grid:false,reduced:false,skin:0,hair:'short',hairColor:0,shirt:0,pants:0,scarf:true,outfit:'shirt',beard:'none',accessory:'none'};
const skinPal=[['#f3c79a','#d89770','#a9614c','#ffe0b5'],['#c68d62','#a76848','#754333','#e5ab7a'],['#906044','#714735','#4d302b','#b87b53']];
const hairPal=[['#76503a','#ae7441','#4b312b','#d49351'],['#41424b','#62616c','#26252e','#82818a'],['#ba8c43','#eed083','#89612f','#f5e2a1'],['#a24d35','#d77d4a','#693228','#ed9e5b']];
const shirtPal=[['#365b82','#527da1','#243b58'],['#54774e','#7a9a5e','#344f3b'],['#c2af87','#e0cfa8','#82775d']];const pantsPal=[['#444d62','#626c7b','#303742'],['#68513f','#8a6b4b','#45352c']];
skinPal.push(['#f5d9ba','#dba98a','#a56d59','#ffebd4'],['#ad7551','#835036','#54372d','#ce936b']);
hairPal.push(['#b8b2aa','#e0dbd3','#77747a','#f3efdf'],['#dcc7a1','#f4e5c7','#a58b70','#fff4df'],['#5b456f','#9474b4','#392c4c','#c8a5dd'],['#476d5b','#7eb192','#2b4b3c','#afcf9b']);
shirtPal.push(['#813e45','#b96363','#512c39'],['#684b82','#9571b0','#423054'],['#a3753e','#d5a659','#624a2f']);
pantsPal.push(['#4f6043','#788664','#343e31'],['#77665a','#a6947f','#4c403a']);
const I='#30262a';const wood=['#68452f','#97683e','#442d28'];
function rect(c,col,x,y,w,h){if(w>0&&h>0){c.fillStyle=col;c.fillRect(x,y,w,h)}}
// Pixel masks: each character is a logical pixel; transparent dots are skipped.
function mask(c,x,y,rows,colors){rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(colors[row[i]])rect(c,colors[row[i]],x+i,y+j,1,1)})}

export {DEFAULT_STATE, skinPal, hairPal, shirtPal, pantsPal, I, wood, rect, mask};
