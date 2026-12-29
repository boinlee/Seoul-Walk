// Positions on a mapped footway and a subject to look towards when opening
// the camera. Walkers can still orbit, zoom and hide their character.
import {crossings} from './crossings.js';
export const launch=[7547.58,2409.52];
export const landmarks=[
  {name:'동대문 DDP',spot:[9686.06,2703.99],target:[9656,2677],view:'은빛 곡선',button:'DDP 사진 찍기'},
  {name:'율곡 골목 전시',spot:[7890,1517.1],target:[7896.95,1528.6],view:'해와 달, 다섯 봉우리',
    button:'병풍 사진 찍기',radius:5.8,pitch:.033}
];
export const viewpoints=[...crossings,...landmarks];
