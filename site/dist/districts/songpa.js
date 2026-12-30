import {sunsetWindow} from './songpastreet.js';
import {songpaRows} from './songpa-data.js';
// A paper, film and print market between the bridge and the lake. The three
// permanent merchants stand at doors within reach of the mapped footway.
import {face,iron,brass,cream,strand} from './streets.js';
import {eastShop} from './eastshops.js';

// Each market plot has an individual sign. The distance along the path
// alone is ambiguous where stalls face one another.
const signs=[
  [3,'물빛 와플'],[10,'강가 전시'],[5,'바람 커피'],[0,'나루 꽃방'],[8,'샛별 조명'],
  [3,'강변 호떡'],[10,'바람 판화'],[11,'나루 서점'],[0,'여울 화원'],[7,'강변 화실'],
  [2,'다리 밑 서가'],[9,'리본 양장점'],[4,'나루 필름'],[11,'산문 서림'],[6,'자전거 가방'],
  [1,'강바람 제과'],[8,'물결 전구'],[4,'여울 사진실'],[11,'강가 중고책'],[6,'잠실 가죽'],
  [1,'잠실 만주'],[8,'유성 조명'],[3,'가로수 양과점'],[10,'오후 판화'],[5,'거리 다방'],
  [0,'송파 꽃집'],[7,'송파 그림장'],[2,'녹음 문고'],[9,'오늘 옷장'],[4,'골목 현상소'],
  [0,'잎새 정원'],[7,'연필 초상화'],[2,'계절 책장'],[9,'바늘 수선실'],[4,'송파 렌즈'],
  [11,'동네 북클럽'],[6,'매듭 가방'],[1,'버터 조각'],[8,'별빛 전등'],[3,'오후의 파이'],
  [10,'그림 편지'],[5,'밤의 원두'],[0,'수국 가게'],[8,'종이 갓'],[4,'노을 사진관'],
  [10,'포스터 가게'],[5,'창가 카페'],[0,'한 송이'],[7,'창문 갤러리'],[2,'잉크와 종이'],
  [9,'단추 양장점'],[4,'여름 인화실'],[11,'한 쪽 책방'],[6,'캔버스 백'],[1,'달콤 식빵'],
  [8,'초승달 등'],[4,'빛 한 컷'],[11,'아침 시집'],[6,'바느질 공방'],[1,'밤 단팥빵'],
  [8,'해 질 녘'],[3,'별 사탕'],[10,'빈 액자'],[5,'밀크 커피'],[0,'장미 꽃방'],
  [7,'거리 화랑'],[2,'그림책 가게'],[9,'여행 옷장'],[4,'네 컷 사진실'],[0,'피어나다'],
  [7,'호수 그림방'],[2,'뒤뜰 도서실'],[9,'비단 치마'],[4,'호수 필름'],[11,'달빛 책방'],
  [6,'산책 가방'],[1,'호수 꽈배기'],[10,'산책 엽서'],[3,'달무리 파이'],[10,'그림 우체국'],
  [5,'호수 로스터리'],[0,'들꽃 상점'],[8,'구름 조명'],[3,'조각 케이크'],[10,'작은 전시'],
  [5,'작은 찻집'],[0,'호반 꽃길']
];
export const songpaWindows=songpaRows.map(([x,z,,,,m],i)=>{
  const [n,title]=signs[i];
  return {x,z,m,n,title}
});
const windowsByLocation=new Map(songpaWindows.map(q=>[q.x+','+q.z,q]));
export const studios=[
  [5148,11,'narubooks','서점에 들어가기','책갈피 만들기','서우와 한강 책갈피 만들기'],
  [5554,4,'sunsetfilm','사진관에 들어가기','필름 꾸미기','여름과 세 장의 필름 인화하기'],
  [5951,10,'lakepost','엽서 가게에 들어가기','호수 엽서 그리기','우림과 석촌호수 엽서 그리기']
].map(([m,n,key,entrance,action,story],zone)=>{
  const [u,v,r]=songpaRows.find(q=>q[5]===m),angle=r/10000;
  const at=d=>[u/10+d*Math.sin(angle),v/10+d*Math.cos(angle)];
  const viewOffset=zone===2?-.221:.232;
  return {paperRoom:true,viewOffset,m,n,key,entrance,action,story,zone,title:windowsByLocation.get(u+','+v).title,door:at(1.379),spawn:[...at(4.614),angle+viewOffset,.043]}
});
const hosts=new Map(studios.map(d=>[d.m,d]));
export const studioStarts=studios.map(d=>[d.key,d.title,...d.spawn]);
export function vendorPoint(f){
  const b=f.booth;
  if(b?.songpa&&hosts.has(b.metres))return [b.x+1.379*Math.sin(b.angle),b.z+1.379*Math.cos(b.angle)]
}
export function songpaShop(k,f){
  const {x,z,angle,width:w,index,metres}=f.booth,p=face(k,x,z,angle);
  const zone=metres<5340?0:metres<5760?1:2;
  const host=hosts.get(metres);
  const {n,title}=windowsByLocation.get(Math.round(x*10)+','+Math.round(z*10));
  const stock=eastShop(x,z,n);
  stock.name=title;
  if(metres===5683&&n===8)sunsetWindow(k,f.booth);
  if(host){
    const [a,b]=vendorPoint(f);
    k.stalls.push({x:a,z:b,y:0,kind:7+zone,title:stock.name,store:host});
    p.box(0,3.778,.223,w-.2,.469,.189,iron);
    p.sign(['강바람 책갈피','노을 필름 현상','호수 손그림 전시'][zone],0,3.782,.34,3.252,.386,'#17434e','#ffe496',true);
    for(const s of [-1,1]){
      const u=s*1.876,c=[0xffcf7b,0x7fe9e4,0xff9d99][zone];
      p.rod([u,4.013,.26],[u,4.013,.582],.032,brass);
      p.rod([u,4.013,.563],[u,3.772,.563],.011,iron);
      p.ball(u,3.772,.563,.137,.178,.137,c,true);
      for(const y of [3.615,3.925])p.cyl(u,y,.563,.083,.055,brass);
      p.cyl(u,3.547,.563,.024,.114,c);
      p.glow(u,3.79,.567,1.33,c)
    }
  }else if(index%3!==2){
    const c=[0xfe9a6b,0x6ddccc,0xff83ac][zone];
    strand(k,p.point(-w/2,4.027,.418),p.point(w/2,4.027,.418),.341,11,[cream,c,0xffbd73],.068)
  }
  // Scalloped rooftop canopies echo the lakeside moon without repeating
  // a large sign on every upper floor.
  if(f.h<6&&index%4!==1){
    const c=[0x255469,0x713b51,0x39565a][zone];
    for(let j=0;j<=12;j++)p.box((j-6)*w/13,f.h+.32,.011,w/13+.004,.223+.25*Math.cos((j-6)*.26),.27,c);
    p.box(0,f.h+.222,0,w+.036,.063,.324,brass)
  }
  return {stock,n}
}

// OSM traffic islands 522900257 and 522900253. Preserve the red cycleway
// (544143972) through the centre. The lighted frames are game wayfinding.
const islands=[
  [[17628.9,8482.6],[17639.8,8501.8],[17645.3,8509.3],[17644.2,8512.5],[17637.8,8515.7],[17621.2,8522.1],[17619.4,8519],[17624.1,8512.6],[17628.4,8504.2],[17629.6,8494.8]],
  [[17658.5,8553.5],[17667,8550.3],[17672.6,8547.9],[17675.9,8553.6],[17686.9,8569.5],[17676.4,8560.7],[17669.9,8557.5]]
];
export function islandPaint(g,x,z,w){
  if(x>17690||z>8570||x+w<17619||z+w<8480)return;
  g.save();
  for(const ring of islands){
    g.beginPath();for(const [a,b] of ring)g.lineTo(a,b);g.closePath();
    g.fillStyle='#ccbaa4';g.fill();
    g.lineWidth=.31;g.strokeStyle='#f5d68f';g.stroke()
  }
  g.beginPath();
  for(const [a,b] of [[17637.8,8515.7],[17644.4,8523.5],[17659.4,8541.2],[17667,8550.3]])g.lineTo(a,b);
  g.lineCap='butt';g.lineWidth=3.89;g.strokeStyle='#f6e5be';g.setLineDash([.55,.6]);g.stroke();
  g.setLineDash([]);g.lineWidth=2.68;g.strokeStyle='#ab5044';g.stroke();
  g.lineWidth=.096;g.setLineDash([1.48,1.96]);g.strokeStyle='#ffedb1';g.stroke();
  g.restore()
}
export function junction(k,owns){
  const angle=Math.atan2(29.2,34.7);
  for(const [i,[x,z]] of [[17635.3,8512.6],[17669.6,8553.54]].entries()){
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle+i*Math.PI);
    for(const side of [-1,1]){
      const u=side*3.27;
      p.cyl(u,2.866,0,.128,5.73,0x344650);
      p.cyl(u,.317,0,.214,.634,iron);
      p.wall(u,0,.264,.264,5.5);
      p.cyl(u,4.93,0,.197,.67,0xffdfa4,.197,true);
      p.box(u,5.729,0,.553,.102,.643,iron);
      p.glow(u,5.01,0,2.183,0xffd18c);
      p.box(u,2.836,.181,.687,1.244,.341,0x213242);
      p.box(u,3.107,.372,.446,.432,.065,0x172731);
      p.ball(u,2.584,.403,.163,.161,.077,0x79f2b1,true);
      p.box(u,.651,0,.309,.094,.319,0xf9b039)
    }
    p.box(0,4.351,0,6.873,.167,.227,iron);
    p.box(0,4.927,0,5.94,1.374,.222,0x273849);
    for(const side of [-1,1]){
      const toLake=side===(i?1:-1);
      p.sign(toLake?'석촌호수   ↑   잠실역':'잠실대교   ↑   한강',0,5.114,side*.136,5.761,.782,
        '#126575','#fff5de',true,side<0?Math.PI:0);
      p.sign(toLake?'SEOKCHON LAKE     JAMSIL':'JAMSIL BRIDGE     HANGANG',0,4.571,side*.138,5.762,.327,
        '#14365a','#f5dd9e',false,side<0?Math.PI:0)
    }
    p.box(0,4.224,0,5.832,.068,.209,0xffdb86,0,0,0,true);
    k.pool(x,z,angle,8.11,6.739,0xffb365)
  }
}
