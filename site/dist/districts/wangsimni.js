import {screenEdge,cinemaFront} from './marquee.js';
// Each row identifies the start of a measured wall, not a real business.
// Keep the narrow paths against the long campus walls entirely flush.
import {shop} from './streetlife.js';
import {face,iron,wood,brass,cream,strand} from './streets.js';

const inventory={
  c:['coffee','커피','오늘의 원두'], h:['shoe','구두','구두 수선'], r:['radio','라디오','수리 접수'],
  b:['bread','제과','단팥빵',3],f:['flower','꽃집','꽃 한 다발',8],p:['paper','인쇄','엽서 인쇄'],
  s:['book','책방','이달의 책',4],a:['camera','필름','당일 인화'],t:['bag','가방','가죽 수선'],
  d:['dress','수선','맞춤 제작',7],v:['print','전시','오늘의 전시',10],l:['light','조명','스탠드 전시']
};
const rows=[
  [4733400,11829.1,3054.3,'d도선 맞춤옷|t갈색 가방|h철길 구둣방'],
  [4733500,11850,3070.9,'f출근길 꽃방|b아침 소금빵'],
  [4733700,11858.5,3078.8,'c왕십리 다방|a청춘 현상소|r수리공의 라디오'],
  [4733600,11870.4,3093.5,'s밤 기차 문고|p고운 활자'],
  [4733200,11885.9,3103.3,'b밤식빵 연구소|l무드등 상점|d셔츠 공방|h행운 수제화|v플랫폼 갤러리'],
  [4735100,11839.4,3110,'l불빛 창고|d왕십리 수선'],
  [4735200,11853.2,3123.4,'s역전 고서점|c로스터리 뜰|f마음 정원'],
  [4735400,11872.7,3145.9,'p연필과 종이|a역 앞 사진점|b크림 찹쌀빵'],
  [4738100,12023.4,3221,'c광장 찻집'],
  [4738100,12016.2,3225.8,'f오후의 리스'],
  [4737900,12010.3,3231.6,'b고래 과자점|s동네 만화방'],
  [4737500,12008.7,3245.8,'v한 평 전시실|r소리 상가'],
  [15551400,12512.7,3343.1,'c과제 한 잔|a카메라 대여|p한양 복사실'],
  [15554700,12541.1,3322.2,'t캠퍼스 백|s강의실 문고|f동아리 화원'],
  [15555100,12558.7,3330.8,'b커스터드 빵'],
  [529700,12708.7,3744.1,'r한양 오디오|v졸업 전시|c티룸 계단|a찰칵 사진관'],
  [534300,12773,3789.6,'s정문 책장|d실과 단추'],
  [534300,12768.2,3803.5,'a목요일 필름|f약속 꽃방|b꿀호떡 빵집'],
  [531100,12779.2,3850.1,'p어제의 신문|a일회용 카메라|r주파수 상점|c살곶이 커피|s여울 서점'],
  [531000,12734.2,3980.8,'c강가 다방|h걷는 구두|t산책 가방|b우유 크림빵|l노을 전구|p물결 엽서|v강변 사진전|f갈대 꽃집'],
  [4541100,12755,3958,'d보리 양장점|s성동 문학관|l불빛 공방|t두 손 가방|a바람 필름|c자전거 카페'],
  [17338500,12760.8,4312.7,'c다리 아래 커피|p바람 인쇄|h수제화 교실|t붉은 가죽|d월요일 의상실|f은행나무 정원'],
  [18686300,12775.3,4511.8,'l연무장 전구|v공장 미술실|c연필 로스터리|t성수 공방|h장인의 구두']
];
export const shopWalls=rows.map(([id,x,z,stock])=>({id,x,z,stock:stock.split('|')}));
export const frames=[
  [530800,12545.3,3413.9,11],[530700,12557.4,3479.2,11],
  [530700,12566.4,3543.5,8],[529600,12748.5,3921.9,4]
];
const indexed=new Map();
for(const r of [...shopWalls,...frames.map(([id,x,z,count])=>({id,x,z,count}))]){
  if(!indexed.has(r.id))indexed.set(r.id,[]);
  indexed.get(r.id).push(r)
}

// A traveller follows the elevated train past different skylines over a day.
function print(g,w,h,i,n){
  g.save();g.scale(w/800,h/400);
  const phase=i/(n-1),ink='#322636',cream='#ffeabc';
  const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
  const ramp=g.createLinearGradient(0,0,0,360);
  const colors=[['#403568','#ef9889'],['#44769c','#ffe6a6'],['#a46388','#ff9e64'],['#292655','#bf6583']][Math.min(3,Math.floor(phase*4))];
  ramp.addColorStop(0,colors[0]);ramp.addColorStop(1,colors[1]);
  box(0,0,800,400,ink);box(14,30,772,340,ramp);
  for(let j=0;j<21;j++)for(const y of [8,378])box(18+j*37,y,21,13,cream);
  const sun=110+phase*562;
  disc(sun,183-77*Math.sin(phase*Math.PI),68,cream);
  if(phase>.67)for(let j=0;j<45;j++)disc(24+(j*97)%737,47+(j*17)%119,j%3+1,cream);
  for(let j=0;j<30;j++){
    const x=15+j*25,y=240-((i*13+j*43)%117);
    box(x,y,24,276-y,j%3?'#60445f':'#453556');
    for(let q=0;q<6;q++)if(q%3!==j%3)box(x+7,y+9+q*14,9,5,'#ffbc80')
  }
  box(15,277,770,92,'#654960');
  for(let j=0;j<95;j++)box(20+j*101%733,283+j*31%80,9+j%21,3,j%3?'#a26875':cream);
  for(let j=0;j<5;j++)box(78+j*152,252,18,64,ink);
  box(15,254,770,14,ink);box(15,269,770,3,cream);
  for(let j=0;j<3;j++){
    const x=30+j*124+phase*363;
    box(x,198,120,52,ink);box(x+3,201,114,42,cream);
    box(x+3,232,114,9,'#287968');
    for(let q=0;q<5;q++)box(x+9+21*q,207,16,19,ink);
    disc(x+18,250,6,ink);disc(x+99,250,6,ink)
  }
  g.fillStyle=cream;g.textAlign='left';g.font='bold 32px sans-serif';
  g.fillText(['첫차','한낮','노을','막차'][Math.min(3,Math.floor(phase*4))]+'  /  행당동',42,80);
  g.textAlign='right';g.fillText(String(i+1).padStart(2,'0'),757,80);
  g.restore()
}
function screening(k,p,angle,w,i,n){
  p.box(0,1.692,.012,w,3.384,.098,0x483540);
  p.box(0,1.731,.084,w-.18,2.691,.058,brass);
  k.sign('행당동 필름 '+i+'/'+n,...p.point(0,1.73,.142),w-.231,2.616,angle,null,null,false,
    (g,W,H)=>print(g,W,H,i,n));
  for(const y of [.21,3.192])p.box(0,y,.122,w,.057,.055,0xffc370,0,0,0,true);
  p.box(w/2-.073,1.654,.106,.098,3.493,.176,iron);
  p.box(0,3.449,.056,w,.189,.36,wood);
  p.shade(0,w,.21)
}

export function wangsimniFront(k,f,s,angle,owns,occupied){
  if(f.id===screenEdge[0]&&s.x===screenEdge[1]&&s.z===screenEdge[2])return cinemaFront(k,s,angle,owns,occupied);
  const row=indexed.get(f.id)?.find(r=>r.x===s.x&&r.z===s.z);
  if(!row)return false;
  const count=row.count||row.stock.length,w=s.l/count-.055;
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,x=s.x+t*s.dx+.057*Math.sin(angle),z=s.z+t*s.dz+.057*Math.cos(angle);
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle);
    if(row.count)screening(k,p,angle,w,i,count);
    else{
      const tag=row.stock[i],id=Math.floor(x*.22+z)+i*5;
      const [item,blade,caption,n]=inventory[tag[0]];
      shop(k,x,z,angle,w,id%12,8,true,{item,blade,caption,n,seed:id,name:tag.slice(1)});
      const tint=[0x34525b,0x834234,0x543751,0x465747][id%4];
      p.box(0,4.58,0,w+.021,2.26,.102,tint);
      for(const side of [-1,1]){
        p.box(side*w*.229,4.603,.068,w*.424,1.74,.065,id%3?0xffc77c:0x896866,0,0,0,true);
        p.box(side*w*.229,4.603,.128,.074,1.783,.065,iron);
        p.box(side*w*.229,5.08,.109,w*.429,.063,.084,iron)
      }
      for(const y of [3.5,5.669])p.box(0,y,.184,w+.081,.117,.531,wood);
      if(id%2)strand(k,p.point(-w*.469,5.622,.664),p.point(w*.469,5.622,.664),.69,11,[0xffcf80,0xf5ffdb,0xff8762],.077)
    }
    occupied.push([x,z])
  }
  return true
}

export const filmStand={name:'행당동 필름 골목',door:[12583.62,3546.4],spawn:[12574.2,3544.23,-1.647,.025]};
export const frameTitle=i=>['첫차','한낮','노을','막차'][Math.min(3,Math.floor(i*.4))];
export function framePrint(canvas,i){
  canvas.width=1440;canvas.height=720;
  print(canvas.getContext('2d'),canvas.width,canvas.height,i,11)
}
export function filmCart(k,owns){
  const [x,z]=filmStand.door;
  if(!owns(x,z))return;
  const angle=-2.398,p=face(k,x,z,angle);
  p.box(0,.396,-.745,3.621,.752,.753,0x295859);
  p.box(0,.82,-.745,3.806,.132,.923,wood);
  for(const side of [-1,1]){
    const u=side*1.695;
    p.cyl(u,1.461,-.87,.055,2.927,brass);
    p.cyl(u,2.891,-.87,.115,.152,iron);
    p.ball(u,3.017,-.87,.112,.143,.112,cream,true);
    p.glow(u,3.02,-.87,1.39,0xffcb78);
    for(let j=0;j<8;j++)p.box(side*(.715+.104*j),1.064,-.753,.073,.391,.561,[0xfdc872,0xc76755,0x376672,0xffedd1][j%4]);
    k.sign('행당동의 하루 '+side,...p.point(side*1.06,1.697,-.733),1.325,.666,angle,null,null,false,(g,w,h)=>print(g,w,h,side<0?0:10,11))
  }
  p.box(0,2.546,-.81,3.833,.667,.333,iron);
  p.sign('행 당 필 름   ·   즉 석 인 화',0,2.546,-.63,3.74,.606,'#7c3242','#ffe8b2',true);
  strand(k,p.point(-1.69,2.227,-.641),p.point(1.69,2.227,-.641),.23,11,[0xffc789,0x8bf9db],.055);
  k.pool(x,z,0,5,5);k.stalls.push({kind:25,title:filmStand.name,x,z,y:0,film:true})
}
