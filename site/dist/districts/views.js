// Positions on a mapped footway and a subject to look towards when opening
// the camera. Walkers can still orbit, zoom and hide their character.
import {crossings} from './crossings.js';
export const launch=[7547.58,2409.52];
export const landmarks=[
  {name:'남영역 철길',spot:[6328.6,5345.8],target:[6305,5354],view:'불 켜진 전동차',
    button:'전동차 사진 찍기',radius:7,pitch:-.116},
  {name:'남산 봉수대',spot:[7731.9,4220.3],target:[7732.73,4210.98],view:'다섯 연기 굴뚝',
    button:'봉수대 사진 찍기',radius:4.25,pitch:-.052},
  {name:'남산팔각정',spot:[7734.9,4241.3],target:[7785.8,4296],view:'처마 위 서울타워',
    button:'팔각정 사진 찍기',radius:4.35,pitch:-.264},
  {name:'동대문 DDP',spot:[9686.06,2703.99],target:[9656,2677],view:'은빛 곡선',button:'DDP 사진 찍기'},
  {name:'율곡 골목 전시',spot:[7890,1517.1],target:[7896.95,1528.6],view:'해와 달, 다섯 봉우리',
    button:'병풍 사진 찍기',radius:5.8,pitch:.033}
];
export const viewpoints=[...crossings,...landmarks];
