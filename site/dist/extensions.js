import {memories} from './memory.js';
import {together} from './together.js';
import {headset} from './vr.js';
export function extensions(ctx){
  return {environment:memories(ctx),network:together(ctx),xr:headset(ctx)}
}
