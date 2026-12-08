import {DEFAULT_STATE} from '../../palette.mjs';
// Proposed visual looks. Race/occupation follow SM-3; preview has no gameplay state.
const descriptions = [
 ['augusto','Augusto','Taverneiro','human','male',{skin:1,hair:'curly',hairColor:4,shirt:5,pants:1,outfit:'vest',beard:'short'}],
 ['lidia','Lídia','Horticultora','elf','female',{skin:0,hair:'long',hairColor:3,shirt:1,pants:1,outfit:'apron'}],
 ['marina','Marina','Pescadora','human','female',{skin:2,hair:'braid',hairColor:0,shirt:0,pants:1,outfit:'vest'}],
 ['toren','Toren','Ferreiro','dwarf','male',{skin:1,hair:'short',hairColor:3,shirt:3,pants:0,outfit:'apron',beard:'long'}],
 ['maelis','Maelis','Encantadora (mais adiante)','elf','female',{skin:1,hair:'long',hairColor:6,shirt:4,pants:0,outfit:'vest'}],
 ['lia','Lia','Carpinteira','dwarf','female',{skin:0,hair:'braid',hairColor:2,shirt:5,pants:0,outfit:'apron'}],
 ['bento','Bento','Criador de aves','human','male',{skin:2,hair:'curly',hairColor:0,shirt:2,pants:1,outfit:'apron',beard:'stubble'}],
 ['aldren','Aldren','Líder da aldeia','human','male',{skin:0,hair:'swept',hairColor:4,shirt:4,pants:0,outfit:'vest',beard:'short'}],
 ['nilo','Nilo','Mercador','dwarf','male',{skin:2,hair:'curly',hairColor:1,shirt:0,pants:1,outfit:'vest',beard:'short'}],
 ['marta','Marta','Criadora de animais','dwarf','female',{skin:2,hair:'long',hairColor:1,shirt:1,pants:1,outfit:'vest'}],
 ['kael','Kael','Caçador','elf','male',{skin:2,hair:'long',hairColor:1,shirt:1,pants:0,outfit:'vest',scarf:true}],
 ['elian','Elian','Bibliotecário','human','male',{skin:1,hair:'swept',hairColor:0,shirt:2,pants:0,outfit:'vest',accessory:'glasses'}],
 ['elysia','Elysia','Curandeira','elf','female',{skin:0,hair:'braid',hairColor:5,shirt:2,pants:0,outfit:'vest'}],
];
export const villageCast=Object.freeze(descriptions.map(([id,name,occupation,race,body,options])=>Object.freeze({
 id,name,occupation,appearance:Object.freeze({...DEFAULT_STATE,scarf:false,race,body,...options})
})));
