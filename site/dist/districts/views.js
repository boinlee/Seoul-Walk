// Positions on a mapped footway and a subject to look towards when opening
// the camera. Walkers can still orbit, zoom and hide their character.
import {crossings} from './crossings.js';
export const landmarks=[
  {name:'동대문 DDP',spot:[9686.06,2703.99],target:[9656,2677],view:'은빛 곡선'}
];
export const viewpoints=[...crossings,...landmarks];
