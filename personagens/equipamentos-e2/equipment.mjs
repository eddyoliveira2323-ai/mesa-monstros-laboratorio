// Visual preview only; property IDs match the official pinned candidate.
export const MATERIALS=Object.freeze({
 rustic:{label:'Rústico',metal:['#aab5bd','#e0e4dc','#5c6c77'],shaft:['#a57544','#d5ac72','#63452e']},
 bronze:{label:'Bronze',metal:['#bb8750','#f1c780','#785036'],shaft:['#8e6039','#c99561','#563924']},
 iron:{label:'Ferro',metal:['#818b97','#bcc7d0','#444e5b'],shaft:['#825c40','#ba8f60','#4b3429']},
 steel:{label:'Aço',metal:['#bccbd5','#f2f7f8','#6b7e93'],shaft:['#5e5146','#98806a','#382d29']},
 mithril:{label:'Mithril',metal:['#76c6c8','#d4ffff','#367d8d'],shaft:['#577584','#9ac5c2','#344754']}
});
export const RARITIES=Object.freeze({common:{label:'Comum',color:'#9da7a5'},rare:{label:'Raro',color:'#78b5ef'},special:{label:'Especial',color:'#b48bdf'}});
export const ELEMENTS=Object.freeze({none:{label:'Nenhum',color:null,mark:'—'},fire:{label:'Fogo',color:'#f5a24c',mark:'F'},water:{label:'Água',color:'#6ac8f2',mark:'A'},earth:{label:'Terra',color:'#d1a260',mark:'T'},wind:{label:'Vento',color:'#b9e1dd',mark:'V'},nature:{label:'Natureza',color:'#91d36b',mark:'N'},electricity:{label:'Eletricidade',color:'#f4de71',mark:'E'}});
export const DEFAULT_EQUIPMENT=Object.freeze({materialId:'rustic',rarityId:'common',enchantmentId:'none'});
export function validEquipment(p){return p&&Object.hasOwn(MATERIALS,p.materialId)&&Object.hasOwn(RARITIES,p.rarityId)&&Object.hasOwn(ELEMENTS,p.enchantmentId);}
const metalGroups=[['#aab5bd','#90aab6','#64818a'],['#e0e4dc','#cfdee0','#a7c0bd'],['#5c6c77','#405764','#415f6a']];
const shaftGroups=[['#a57544'],['#d5ac72','#bf9761'],['#63452e']];
// Applied exclusively inside the held-tool layer, never to the character,
// including when a garment shares an exact source color.
export function equipmentPaint(c,opts){
 const p=opts.equipment;if(opts.toolVersion||!validEquipment(p)||(p.materialId==='rustic'&&p.enchantmentId==='none'))return c;
 const mat=MATERIALS[p.materialId],el=ELEMENTS[p.enchantmentId];let color;
 return {set fillStyle(v){color=v},get fillStyle(){return color},fillRect(x,y,w,h){
  let index=metalGroups.findIndex(g=>g.includes(color)),group='metal';
  if(index<0){index=shaftGroups.findIndex(g=>g.includes(color));group='shaft';}
  const base=index<0||p.materialId==='rustic'?color:mat[group][index];
  c.fillStyle=base;c.fillRect(x,y,w,h);
  // Tiny inlaid elemental accents; no additional silhouette or alpha.
  if(el.color&&index>=0&&index!==2){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(elementPixel(p.enchantmentId,i,j)){c.fillStyle=el.color;c.fillRect(i,j,1,1);}}
 }};
}

 // E2: six different deterministic inlay motifs, on tool pixels only.
export function elementPixel(id,x,y){
 switch(id){
 case 'fire':return (x+y)%5===0||(x-y+40)%7===0;
 case 'water':return (y+Math.floor(x/3))%4===0;
 case 'earth':return x%4===1&&y%3!==0;
 case 'wind':return (y+Math.floor(x/2))%5===1;
 case 'nature':return (x+y)%4===0&&y%3!==1;
 case 'electricity':return (x+2*y)%5===0||((x-y+40)%8===0&&y%2===0);
 default:return false;
 }
}
