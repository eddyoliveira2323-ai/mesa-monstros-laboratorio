import {skinPal,hairPal,I,mask} from './palette.mjs';
// v0.8 — modular, class-neutral appearance layers; legacy options pass through unchanged.
function styleHead(rows,opts,side,back){
 const kind=opts.hairStyle||opts.hair;
 if(kind!=='swept'&&kind!=='curly')return rows;
 return rows.map((row,y)=>{
  if(y>7)return row;
  const chars=[...row];
  for(let x=0;x<chars.length;x++){
   if(!'habg'.includes(chars[x]))continue;
   if(kind==='swept')chars[x]=((x+y*2)%9<3?'a':(x+y*2)%9===8?'b':'h');
   else chars[x]=((x%4===1&&y%3===1)?'g':(x+y)%4===0?'b':(x+y)%3===0?'a':'h');
  }
  // Rounded curls at the crown, on existing top row only (even airborne elves fit).
  if(kind==='curly'&&y===0){const first=row.indexOf('i'),last=row.lastIndexOf('i');if(first>=2&&last<row.length-2){chars[first-1]='i';chars[last+1]='i';}}
  if(kind==='curly'&&y===1){const first=row.indexOf('i'),last=row.lastIndexOf('i');if(first>=1&&last<row.length-1){chars[first-1]='i';chars[last+1]='i';}}
  return chars.join('');
 });
}
function styleTorso(rows,opts,side,back){
 if(!opts.outfit||opts.outfit==='shirt')return rows;
 return rows.map((row,y)=>{
  const center=(row.length-1)/2;
  return [...row].map((ch,x)=>{
   if(!'cmnuv'.includes(ch))return ch;
   const d=Math.abs(x-center);
   if(opts.outfit==='vest'){
    if(!'cmn'.includes(ch))return ch;
    if(back||side)return y===1||ch==='m'?'V':ch==='n'?'D':'L';
    return d<1.6?ch:d<3.2?'V':ch==='n'?'D':'L';
   }
   // Apron: bib and central cloth covering the belt; narrow side view and rear ties.
   if(back)return y===5&&d<4?'V':ch;
   if(y<2||d>(side?2.4:y<5?2.6:3.7))return ch;
   return y===2||x===Math.ceil(center-2)?'V':ch==='n'?'D':'L';
  }).join('');
 });
}
function appearanceHead(c,opts,side,back,headY,run,dwarf){
 const [ha,hh,hd,hg]=hairPal[opts.hairColor], [sk,ss]=skinPal[opts.skin],col={i:I,h:ha,a:hh,b:hd,g:hg,t:ss,s:sk,k:'#64402b',v:'#d7ac62',z:'#ac8952'};
 const offset=side&&run?(dwarf?1:2):0;
 const m=(x,y,rows)=>mask(c,x+offset,headY+y,rows,col);
 if(opts.hairStyle==='braid'){
  if(side)m(7,9,['.ii.','ihai','ibhi','.iai','.ihi','ibhi','.ihi','.iai','..v.','.ihi','..i.']);
  else if(back)m(13,9,['.iiii.','ihhaai','ibhahi','.ihabi','.ihahi','ibhahi','.ihabi','.ihahi','..vv..','..ihi.','...i..']);
  else m(8,10,['.ii.','ihai','ibhi','.iai','.ihi','ibhi','.ihi','.iai','..v.','.ihi','..i.']);
 }
 if(!back&&opts.beard&&opts.beard!=='none'){
  // Facial hair remains below the eyes and the nose; all genders/races may select it.
  if(opts.beard==='stubble'){
   if(side)m(15,12,['.bbbbi','..bbb.']);else m(11,12,['b.b.b.b.b.','.bbbbbbbb.']);
  }else if(opts.beard==='short'){
   if(side)m(15,12,['.ihhhi','ihahbi','.ibbi.','..ii..']);
   else m(10,11,['i.........i','ihh.....hhi','ihhaahhaabi','.ibhahhhbi.','..ibbbbi...','...iiii....']);
  }else if(opts.beard==='long'){
   if(side)m(15,12,['.ihhhi','ihahbi','ihhhbi','.ihabi','.ihhbi','.ibbi.','..ii..']);
   else m(10,11,['i.........i','ihh.....hhi','ihhaahhaabi','.ihhahhhbi.','.ihhahhhbi.','..ihahhbi..','..ibhhbbi..','...ibbi....','....ii.....']);
  }
 }
 if(opts.accessory==='headband'){
  if(side)m(11,5,['vvvvvvvv','zzzzzzzz']);else m(10,5,['vvvvvvvvvvvv','zzzzzzzzzzzz']);
 }else if(opts.accessory==='glasses'&&!back){
  // Open lens centres leave the two eye rows and the blinking pixels visible.
  if(side){const eye=dwarf?17:18;m(eye-2,8,['.vvv.','v...v','v...v','.vvv.']);m(eye-5,9,['vvvv']);}
  else{m(10,8,['.vvv...vvv.','v...vvv...v','v...v.v...v','.vvv...vvv.']);}
 }
}


export {styleHead, styleTorso, appearanceHead};
