import {regionAt,tile} from './regions.mjs';
import {T} from '../map-00/model.mjs';
export function sampler(maps){return (x,y)=>{x=Math.floor(x);y=Math.floor(y);const id=regionAt(x,y);return id?tile(maps[id],x,y):T.sea;};}
