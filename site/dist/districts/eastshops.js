// Shop windows for the walk east. These compact bands follow the routes on
// the map. Names and stock belong to the game, not a business directory.
import {ink,iron,wood,brass,cream} from './streets.js';
import {windowStock} from './westshops.js';

const quarters=[
  [7870,9060,2340,2940,'을지로','세운 전파사|다온 인쇄|을지 조명|청록 필름|활자 서림|밤의 전구|을지 활판소|소리 수리|골목 사진관|금속 조명|인쇄 골목|을지 카메라'],
  [9060,9910,2240,3030,'동대문','새벽 원단|주름 양장점|동대문 단추|패턴 연구소|전시 포스터|시장 구두|빛과 디자인|새벽 재봉실|동대문 필름|밤의 원단|디자인 서가|가방 공방'],
  [9910,11020,2380,3130,'신당','신당 사진관|신당 제과|골목 수선실|중앙시장 꽃집|약수 커피|다정 양장점|동네 전파사|신당 문고|언덕 구둣방|인화 작업실|신당 조명|시장 포목점'],
  [11020,11720,2430,3250,'상왕십리','도선 제과|고개 서점|오후 사진실|단풍 꽃방|동네 전기|왕십리 로스터리|작은 조명|단추 수선실|도선 인쇄|시장 사진전|수제 구두|가죽 소품'],
  [11720,12650,2740,3330,'왕십리','광장 사진관|왕십리 양장|옛역 커피|기차역 제과|왕십리 꽃집|동네 전파사|차창 사진전|오래된 서림|도선 원단|왕십리 구두|철길 인쇄|역전 조명'],
  [11930,13100,3330,4310,'마장·행당','마조로 서림|행당 문고|한양 인쇄|강의실 커피|과제 필름|교내 전시실|행당 양장점|교정 꽃집|마조로 제과|오후 재봉실|학생 가방|산책 조명'],
  [12500,14400,4310,5730,'성수','유리 조명|성수 커피|종이 실험실|공간 사진전|벽돌 로스터리|가죽 공방|연무장 가방|성수 수제화|구두 수선|창고 사진관|슈즈 작업실|차고 갤러리'],
  [14400,15480,4920,6230,'화양','개강 문고|화양 커피|청춘 사진관|대학가 옷장|캠퍼스 인쇄|화양 양과점|골목 가방|화양 갤러리|밤샘 서점|소극장 조명|학기말 사진전|가을 꽃방'],
  [15480,16870,5240,6900,'자양','자양 꽃집|한강 제과|나루 사진실|강변 커피|자양 서점|강가 화실|산책 운동화|자양 수선|나루 가방|강변 필름|동네 전파사|노을 조명'],
  [16900,18670,7680,9440,'잠실','호수 꽃집|석촌 양과점|달빛 서점|호수 제과|잠실 사진관|송파 커피|소풍 가방|석촌 미술관|달빛 조명|잠실 옷장|호반 사진전|송파 문고'],
  [6930,8400,2040,2225,'종로','종로 시계|낙원 사진실|종로 서림|탑골 양과점|인사 화랑|모퉁이 꽃|낙원 전파사|종각 원두|수표 장식등|종로 양장|명함 인쇄|보신각 시계'],
  [6930,8400,2225,2340,'관철동','관철 시계|오전 다방|은빛 필름|야간 조명|꽃의 시간|관철 구두|청계 밤등|청계 제과|장통교 서점|골목 양장|관철 사진전|종각 라디오'],
  [6930,7870,2340,2510,'청계천','물빛 다방|장통 시계|하천 사진전|청계천 조명|계절 꽃집|물결 필름|광교 베이커리|청계 전파사|청계 등공방|수변 사진실|흐르는 책방|종이와 활자'],
  [6930,7870,2510,2875,'을지로입구','다동 인쇄소|을지 다방|남대문 시계|을지 가방|새벽 전기|을지 사진실|을지 양장|문턱 조명|다동 꽃집|골목 제과|활자 서림|을지 구두']
];
const names=[
  'radio paper light camera book light paper radio camera light paper camera',
  'roll dress roll dress print shoe light dress camera roll book bag',
  'camera bread dress flower coffee dress radio book shoe camera light roll',
  'bread book camera flower radio coffee light dress paper print shoe bag',
  'camera dress coffee bread flower radio print book roll shoe paper light',
  'book book paper coffee camera print dress flower bread dress bag light',
  'light coffee paper print coffee bag bag shoe shoe camera shoe print',
  'book coffee camera dress paper bread bag print book light print flower',
  'flower bread camera coffee book print shoe dress bag camera radio light',
  'flower bread book bread camera coffee bag print light dress print book',
  'clock camera book bread print flower radio coffee light dress paper clock',
  'clock coffee camera light flower shoe silk bread book dress print radio',
  'coffee clock print light flower camera bread radio silk camera book paper',
  'paper coffee clock bag radio camera dress light flower bread book shoe'
];
quarters.unshift([12270,12780,4550,4910,'서울숲','숲길 원두|꽃잎 사진실|초록문 서가|노을 꽃집|유리 온실|소풍 제과|숲길 가죽공방|나무 그늘|산책자 필름|아틀리에 숲|버터와 소금|잎새 조명']);
names.unshift('coffee camera book flower light bread bag coffee camera print bread light');
const stores=quarters.map(([l,r,t,b,place,line],i)=>({l,r,t,b,place,signs:line.split('|'),items:names[i].split(' ')}));
const goods={
  clock:['시계','시계 수리'],silk:['등공방','한지등 수업'],
  radio:['전파사','라디오 수리'],paper:['인쇄','활판 인쇄'],light:['조명','불빛 전시'],camera:['필름','당일 인화'],
  roll:['원단','새 원단'],coffee:['커피','오늘의 원두'],bag:['가방','가죽 소품'],shoe:['구두','맞춤 제작'],
  print:['전시','그림 전시',10],dress:['양장점','맞춤 수선',7],book:['책방','이달의 책',4],
  flower:['꽃집','오늘의 꽃',8],bread:['제과','갓 구운 빵',3]
};
const prefixes=['유월','느티나무','두 손','산책길','초승달','오후 네 시','초록문','소나기','오래된','새벽빛','가을날','은하수'];
export function eastShop(x,z,n){
  if(x<6930)return null;
  const q=stores.find(q=>q.l<=x&&x<q.r&&q.t<=z&&z<q.b);
  if(!q)return null;
  const seed=(Math.floor(x/23)*7+Math.floor(z/29)*11+n*17)%37;
  const item=q.items[n],[blade,caption,stock]=goods[item];
  const name=seed<24?q.signs[n]:prefixes[seed%prefixes.length]+' '+blade;
  return {item,name,blade,caption,place:q.place,seed,n:stock}
}

const colors=[0xf0995b,0x79c3b7,0xb55548,0xeeb449,0x6e95b7,0xf2dfbf,0xc27791];
function wheel(p,x,y,v,r,c){
  p.rod([x,y,v],[x,y,v+.039],r,c)
}
function vintage(p,x,y,c,camera){
  p.box(x,y,.314,.636,.394,.178,camera?ink:c);
  p.box(x,y+.149,.325,.657,.094,.176,camera?cream:wood);
  if(camera){
    p.box(x,y+.229,.355,.199,.089,.156,iron);
    p.box(x-.225,y+.148,.418,.125,.057,.035,0xffcc6f);
    for(const [j,col] of [cream,ink,0x497b94,0x222237].entries())wheel(p,x+.046,y-.024,.407+j*.028,.158-.032*j,col);
    wheel(p,x+.023,y+.008,.527,.022,0xc7f4ff)
  }else{
    p.rod([x+.193,y+.203,.306],[x+.328,y+.42,.321],.012,cream);
    for(let i=-2;i<=2;i++)p.box(x-.123+i*.061,y-.037,.411,.033,.211,.018,ink);
    for(const d of [-1,1])wheel(p,x+.192,y-.04+d*.076,.412,.053,cream)
  }
}
function shoe(p,x,y,c){
  p.box(x,y,.317,.691,.082,.225,cream);
  p.box(x-.113,y+.138,.328,.446,.231,.208,c);
  p.box(x+.199,y+.069,.33,.294,.109,.216,c);
  p.box(x+.091,y+.156,.337,.36,.086,.192,c,0,0,-.387);
  p.box(x-.231,y+.26,.322,.211,.059,.205,wood);
  for(let i=0;i<3;i++)p.box(x+.101*i-.035,y+.157-.024*i,.447,.024,.099,.023,cream,0,0,-.384)
}
function bag(p,x,y,c){
  p.box(x,y,.32,.547,.372,.175,c);
  p.box(x,y+.096,.418,.547,.206,.047,wood);
  for(const d of [-1,1])p.box(x+d*.125,y+.25,.324,.034,.208,.052,brass);
  p.box(x,y+.345,.33,.286,.037,.056,wood);
  p.box(x,y+.036,.457,.091,.104,.048,brass)
}
export function eastWindow(p,u,w,shop,side){
  const {item,n}=shop;
  if(n!==undefined){windowStock(p,u,w,shop,side);return}
  const seed=shop.seed+(side===1?3:0);
  const color=i=>colors[(seed+i+14)%7];
  const two=w>=1.79;
  p.box(u,1.273,.194,w-.117,1.405,.05,item==='coffee'?0x683e37:seed%2?0x3f4a59:0x434344);
  p.box(u,1.955,.255,w-.13,.046,.137,0xffcf8a,0,0,0,true);
  p.box(u,.602,.311,w-.039,.078,.34,wood);
  if(item==='silk'){
    for(let j=-1;j<=1;j++){
      const a=u+j*w*.283,y=1.22+.14*j;
      p.box(a,(y+1.96)/2,.341,.021,1.96-y,.025,brass);
      p.cyl(a,y,.346,.15,.336,[0xff8074,0xffdc7d,0x71e1d0][j+1],.15,true);
      for(const t of [-1,1])p.cyl(a,y+t*.173,.346,.124,.039,wood);
      p.cyl(a,y-.285,.347,.026,.192,0xe1493a);
      p.glow(a,y,.44,.71,0xffb170)
    }
    return
  }
  if(item==='clock'){
    const r=Math.min(w*.283,.401);
    wheel(p,u,1.42,.257,r,brass);wheel(p,u,1.42,.295,r-.047,cream);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,d=r-.086;
      p.box(u+Math.sin(a)*d,1.42+Math.cos(a)*d,.34,.017,j%3?.033:.063,.016,ink,0,0,-a)
    }
    for(const a of [-1.04,.87])p.rod([u,1.42,.356],[u+Math.sin(a)*r*.68,1.42+Math.cos(a)*r*.68,.356],.019,ink);
    wheel(p,u,1.42,.363,.036,0xbf5636);
    for(let j=-1;j<=1;j++){
      const x=u+w*.267*j;
      p.box(x,.781,.311,.265,.266,.18,color(j));
      wheel(p,x,.803,.402,.11,cream);wheel(p,x,.802,.441,.029,ink)
    }
    return
  }
  if(item==='light'){
    for(const d of [-1,0,1]){
      const x=u+d*w*.283,y=(d?.991:1.415)+.09*((seed+d)%3);
      p.box(x,(1.965+y)/2,.331,.022,1.965-y,.027,brass);
      p.cyl(x,y,.333,.151,.192,color(d),.055);
      p.ball(x,y-.115,.336,.098,.116,.099,d?0xffcc68:0xfff7d7,true)
    }
    return
  }
  if(item==='roll'){
    for(let i=-2;i<=2;i++){
      const h=.848+((seed+i+3)%3)*.155,x=u+w*.171*i;
      p.cyl(x,.64+h/2,.32,Math.min(.132,w*.078),h,color(i));
      p.box(x,.95,.441,Math.min(.236,w*.14),.091,.027,cream);
      p.cyl(x,.66+h,.32,.044,.065,brass)
    }
    return
  }
  for(let j=0;j<2;j++){
    const y=.658+j*.628;
    if(j)p.box(u,y-.03,.32,w-.096,.049,.31,brass);
    for(const d of two?[-1,1]:[0]){
      const x=u+d*w*.224,c=color(j+d);
      if(item==='camera'||item==='radio')vintage(p,x,y+.211,c,item==='camera');
      else if(item==='bag')bag(p,x,y+.197,c);
      else if(item==='shoe')shoe(p,x,y+.108,c);
      else if(item==='paper'){
        for(let i=0;i<5;i++){
          p.box(x+.011*(i%2),y+.047+.095*i,.336,.645,.091,.226,color(i+j+d));
          p.box(x-.067,y+.047+.095*i,.457,.414,.052,.018,cream)
        }
      }else if(item==='coffee'){
        // Gusseted paper bags and an enamel cup on a brass saucer.
        p.box(x-.143,y+.225,.322,.29,.448,.166,c);
        p.box(x-.143,y+.452,.32,.307,.047,.189,wood);
        wheel(p,x-.143,y+.238,.407,.083,cream);
        p.cyl(x+.19,y+.033,.33,.17,.048,brass);
        p.cyl(x+.19,y+.143,.324,.096,.184,cream,.123);
        p.cyl(x+.19,y+.236,.324,.103,.011,0x4b3028);
        p.box(x+.313,y+.167,.326,.085,.104,.057,cream)
      }
    }
  }
}
