import {booth as recordShop} from './moonrecord.js';
import {ringFair} from './ringfair.js';
import {skyLamps} from './lanternpath.js';
import {lanterns} from './wonhyo.js';
import {tinyTrain} from './littleline.js';
import {wordViews} from './wordwalk.js';
import {pencilView} from './pencils.js';
import {spoolCat} from './sindang.js';
import {flight} from './sogang.js';
import {butterfly} from './grovepath.js';
import {whale} from './whalepath.js';
import {threadWalk} from './threadwalk.js';
import {windGarden} from './windpath.js';
import {bakery,stationPin} from './namwalk.js';
import {tiger,gallery} from './marketwalk.js';
import {fishView} from './jongno.js';
import {sealShop} from './jongseal.js';
import {alleyTheatre} from './euljiwalk.js';
import {eveningPaper} from './samil.js';
import {ginkgo} from './ginkgo.js';
import {kiteHouse} from './kitepath.js';
import {paperScenes} from './pagewalk.js';
import {wildlife} from './wildpath.js';
import {carousel,cinema} from './filmwalk.js';
import {airfield,stampGarden} from './airmail.js';
import {exhibition} from './ceramics.js';
import {creekScenes} from './creekpath.js';
import {comic} from './wausan.js';
import {hillScenes} from './hillpath.js';
import {exhibits} from './transfer.js';
import {garlands,typewriter} from './bangsan.js';
import {riverScenes} from './jamsilway.js';
import {skyViews} from './ilgam.js';
import {umbrellas} from './yeonmu.js';
import {riverViews,paperBird} from './jungnang.js';
import {murals} from './campusart.js';
import {tramDesk} from './tramline.js';
import {historicViews} from './historyplots.js';
import {lookout,orrery} from './downtown.js';
import {cats} from './yeonpath.js';
import {mirror,lake} from './forestpath.js';
import {floatingStage} from './mapo-data.js';
// Positions on a mapped footway and a subject to look towards when opening
// the camera. Walkers can still orbit, zoom and hide their character.
import {crossings} from './crossings.js';
export const launch=[7547.58,2409.52];
import {stage} from './majopath.js';
import {fox} from './foxpath.js';
export const landmarks=[
  fox,stage,ringFair,recordShop,...skyLamps,
  ...lanterns,tinyTrain,...wordViews,pencilView,spoolCat,flight,whale,windGarden,...threadWalk,...paperScenes,...wildlife,...historicViews,tramDesk,...cats,...murals,...riverViews,paperBird,kiteHouse,umbrellas,...skyViews,...riverScenes,ginkgo,eveningPaper,alleyTheatre,sealShop,fishView,tiger,gallery,bakery,...garlands,typewriter,...exhibits,...hillScenes,comic,...creekScenes,exhibition,airfield,stampGarden,carousel,cinema,
  {name:'을지로 빛마당',spot:lookout,target:orrery,stars:true,
    view:'별이 도는 밤',button:'별빛 고르기',radius:11,pitch:-.16},
  butterfly,
  {name:'서울숲 꽃그늘길',spot:[12459.55,4987.28],target:[12451.5,4983.5],grove:true,
    view:'꽃사슴과 아기 사슴',button:'꽃사슴 사진 찍기',radius:10,pitch:.129},
  {name:'서울숲 거울연못',spot:mirror,target:[12447.22,5073.19],grove:true,lotus:true,
    view:'수련등과 반딧불',button:'수련등 색 고르기',radius:17,pitch:.093},
  {name:'서울숲 호수',spot:lake,target:[12231.5,5015.6],grove:true,
    view:'오리 가족의 소풍',button:'오리 가족 사진 찍기',radius:12.5,pitch:.208},
  {name:'여의도 물빛무대',spot:[2454.15,6438.75],target:floatingStage,
    fireworks:true,view:'한강 불꽃',button:'불꽃놀이 보기',radius:10.45,pitch:-.264},
  {name:'아차산로 고가길',spot:[14127.7,5185.4],target:[14144.4,5176.4],
    train:true,view:'초록 전동차',button:'고가철도 사진 찍기',radius:7.5,pitch:-.257},
  {name:'홍대 레드로드',spot:[2339.5,3728.48],approach:[2337,3727],target:[2339.8,3718],view:'기타 버스킹',
    button:'거리 공연 보기',concert:true,radius:10.6,pitch:-.045},
  {name:'달빛 분수',spot:[17849.9,8864.1],target:[17826,8900],view:'물 위에 뜬 초승달',
    button:'분수 빛 고르기',fountain:true,radius:10.6,pitch:-.097},
  {name:'롯데월드타워',spot:[17837.2,8847.1],target:[17902.95,8597.2],view:'하늘로 열린 두 날개',
    button:'타워 사진 찍기',radius:6.7,pitch:-.525},
  {name:stationPin.title,spot:[stationPin.x,stationPin.z],target:stationPin.aim,view:'불 켜진 전동차',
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
