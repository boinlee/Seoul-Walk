import {seaByName} from './seabays.js';
import {charts,closedChart} from './ilgam.js';
import {lakeShopWalls} from './ilgamshops.js';
import {shop} from './streetlife.js';
import {face,iron,wood,brass,ink,cream,blade,planter,strand} from './streets.js';
import {cobbler} from './yeonmu.js';

const teal=0x215454,red=0x9f3b35;
const kinds={
  s:['shoe','구두','맞춤 제작'],h:['bag','가죽','가죽 공예'],a:['print','전시','작가의 방',10],
  c:['coffee','커피','오늘의 원두'],b:['bread','제과','갓 구운 빵',3],p:['paper','인쇄','소량 인쇄'],
  l:['light','조명','전구 수리'],r:['radio','수리','오디오 수리'],f:['flower','꽃집','오늘의 꽃',8],
  t:['dress','옷장','맞춤 수선',7],m:['camera','사진','당일 인화'],k:['book','서점','이달의 책',4]
};
// Match a specific edge, not every face of a building. Stock and names are
// fictional. Narrow walls keep recessed shelves and no projecting awnings.
const units=[
 [4965900,13688.9,5082.4,'m첫 골목 필름|c아침 볶는 집|s재단사의 구두|k공장 문고|l유리 전등|b공방 소금빵'],
 [4972300,13674.7,5118.1,'a철문 갤러리|h단추와 지갑|f공장 옆 꽃집|p연무장 활자|r낡은 주파수|t공장 작업복'],
 [7565000,13657.1,5150.6,'b버터와 벽돌|p원색 인쇄|h바느질 가방|s늘 신던 구두'],
 [8417000,13659.9,5164.8,'k작은 판형 서점'],
 [8417100,13656.6,5174.7,'t봄날 양장|f창가 화원'],
 [8418500,13649,5191.4,'h소가죽 연구소|l노란 유리등'],
 [8417200,13675.5,5254.2,'f우산 아래 꽃집'],
 [8417400,13710.6,5266.1,'a채색 전시|m무지개 필름|c빗소리 다방'],
 [18684500,13684.6,5293.5,'s나들이 구두|a우산 공예전|c붉은 벽돌집'],
 [8404400,13822.7,5322.4,'t열한길 재봉|b구름 마들렌'],
 [8398400,13814.8,5306.4,'k모퉁이 그림책|r작은 스피커|a공방 초대전|p초록 엽서'],
 [8398600,13879.6,5287.7,'h금속 장식|f올리브 정원|c초록 대문'],
 [8398500,13867.1,5292.6,'s새창 구두|l밤의 전등'],
 [8398100,13874.6,5274.1,'b열한길 제과|k잡지 창고|t옷본 작업실|h다정한 바느질|m숨은 인화실'],
 [8395100,13913.2,5203.2,'r수리 작업대|a지하의 조각|l철제 스탠드|c연무장 원두|b노을 바게트'],
 [8394900,13920.2,5177.3,'t천과 옷|m수동 카메라|k철길 옆 서점|s저녁 산책화'],
 [8388800,13900.3,5185.4,'a판화 전시장|f이끼 정원|p원목 인장'],
 [10610000,13931.4,5136.7,'c고가 밑 커피|s신발 수선실|h캔버스 가방|l유리구슬'],
 [18684900,14017.9,5149.4,'h가죽과 매듭|r나사 상회|@성수 한 켤레|p종이 봉투|k제화공의 서재'],
 [8394700,14037.7,5158,'s아차산 구둣방|b바통 제과|l아치 조명'],
 [8392500,14075.6,5175.7,'m성수 현상소|t원단 재단실'],
 [8392600,14130.9,5201,'p남빛 공판소|a나무판 전시|s발끝 구두|l철길 스탠드|h산책자 가방|c나무 카페|k소설 창고|b토요일 식빵'],
 [8392800,14160.2,5204.7,'f자작나무 화원|m전차 사진실|r축음기 수리'],
 [8392900,14200.8,5216.9,'c분홍 로스터리|s발걸음|h두툼한 지갑|t손바느질|l어스름 조명'],
 [8393100,14225.4,5236.2,'m성수역 사진방|f들꽃 다발|p메모지 공장'],
 [8393300,14258.2,5241.6,'t하늘빛 옷장|k주말 독립서점|a성수 도록전|s모서리 수제화'],
 [8393200,14288.2,5252.6,'b심야 크루아상|l밤 열 시 불빛|h실타래 공방|r턴테이블 수리'],
 [8393400,14316.2,5266.3,'m청춘의 인화|a콜라주 전시|k구름 시집'],
 [8393500,14341.1,5275.9,'a가오리 화랑|h여행자 지갑|c바람길 원두|l반딧불 조명'],
 [8393800,14388.9,5290.8,'p녹색 편지지|f자전거 꽃방|b사과 파이|m옥상 필름'],
 [8393700,14407.5,5297.8,'r스피커 공장|t붉은 재봉틀|k대학가 산문'],
 [8394100,14452.2,5316.3,'c수달 다방|s약속 구두|h별똥별 가방'],
 [8394200,14526.9,5346.4,'k화양 문고|t대학 옷장|b골목 도넛|f개강 꽃다발|m동아리 사진관'],
 [8394600,14586.5,5373.6,'p졸업 작품 인쇄|a신인 초대전|l해파리 등집'],
 [2350400,14632.1,5394.1,'k이층 만화방|c밤샘 로스터리|t졸업 정장|l원룸 조명|m추억 인화소|f라일락 정원|r청춘 전파사'],
 [2350500,14682.5,5415.7,'s캠퍼스 운동화|b학기말 과자점|a화양 풍경전|p과제 출력소|h대학생 가방|k꿈꾸는 서점|c두 정거장'],
 [1956100,14723.7,5430.1,'m방학 사진관|r악기 수리점|c만남의 커피|t축제 의상실|b크림 빵집']
];
export const craftWalls=new Map(units.map(([id,x,z,text])=>[id,{id,x,z,list:text.split('|')}]));

export function sampleShoe(p,u,y,v,c){
  p.box(u,y+.043,v,.716,.086,.265,ink);
  p.box(u,y+.109,v,.714,.058,.267,0xffda91);
  p.box(u-.141,y+.236,v,.412,.235,.257,c);
  p.box(u+.129,y+.181,v,.421,.154,.251,c);
  p.box(u+.058,y+.281,v,.342,.121,.256,c,0,0,-.409);
  p.box(u-.178,y+.358,v,.337,.075,.283,cream);
  for(let j=0;j<3;j++)p.box(u-.007+j*.077,y+.33-j*.032,v+.131,.028,.123,.028,cream,0,0,-.36)
}
function entrance(k,p,w){
  p.shade(0,w,1.16);
  p.box(0,2.72,.013,w,5.44,.158,teal);
  p.box(0,1.264,.155,1.73,2.528,.172,wood);
  p.box(0,1.515,.254,1.466,1.661,.114,0xffba67,0,0,0,true);
  for(const s of [-1,1]){
    const u=s*2.221;
    p.box(u,1.42,.117,2.462,2.246,.253,0x532e29);
    for(let j=0;j<3;j++){
      const y=.427+j*.661;
      p.box(u,y,.393,2.39,.074,.532,brass);
      p.box(u,y+.566,.367,2.28,.041,.209,cream,0,0,0,true);
      for(const a of [-1,1])sampleShoe(p,u+.536*a,y+.039,.384,[red,teal,0xc77c35,0x9d80b6][(j+1+a)%4])
    }
    p.box(s*.65,1.074,.362,.071,.523,.074,brass);
    planter(p,s*3.273,.745,.415,0xff8468);
    p.cyl(s*2.866,4.564,.552,.261,.717,0xffb75c,.238,true);
    p.glow(s*2.866,4.53,.87,2.116,0xff9846)
  }
  p.sign(cobbler.title,0,3.128,.335,6.884,1.072,'#722d30','#ffdf96',true);
  p.sign('재단   ·   바느질   ·   완성',0,4.535,.235,4.842,.677,'#1f4647','#ffe9bc');
  p.box(0,3.847,.511,w,.169,1.253,wood);
  blade(p,'수\n제\n화',3.22,3.623,1.18,3.433,'#723136','#ffdd90');
  p.box(0,.048,.713,2.566,.046,1.264,red);
  const [x,z]=cobbler.door;
  k.pool(x,z,0,9,7,0xffb273);
  k.stalls.push({x,z,y:0,kind:cobbler.kind,title:cobbler.title,store:cobbler})
}

export function craftFront(k,f,s,angle,owns,occupied,seaFront){
  const row=craftWalls.get(f.id)||lakeShopWalls.get(f.id);
  if(!row||s.x!==row.x||s.z!==row.z)return gable(k,f,s,angle,owns,occupied);
  const n=row.list.length,w=s.l/n-.083;
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,x=s.x+s.dx*t+.079*Math.sin(angle),z=s.z+s.dz*t+.079*Math.cos(angle);
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),tag=row.list[j],id=Math.floor(x*.4+z*.38)+j*3;
    if(tag[0]==='@')entrance(k,p,w);
    else{
      const [item,blade,caption,num]=kinds[tag[0]];
      const host=seaByName.get(tag.slice(1));
      shop(k,x,z,angle,w,id%12,8,true,{item,blade,caption:host?.caption||caption,n:num,name:tag.slice(1),seed:id,sea:host?.sea});
      if(host){
        seaFront(k,p,w,host);
        occupied.push([x,z]);continue
      }
      // Steel factory windows and metal sills over the small shopfronts.
      const trim=[teal,0x653b33,0x3b4150,0x783739][id%4];
      p.box(0,4.716,.018,w+.07,2.516,.124,trim);
      for(let i=-1;i<=1;i++){
        const u=i*w*.315;
        p.box(u,4.806,.096,w*.3,1.814,.076,(id+i)%4?0xffbf80:0x775362,0,0,0,true);
        p.box(u,4.806,.148,.047,1.877,.055,trim);
        p.box(u,5.078,.153,w*.314,.075,.063,trim)
      }
      for(const y of [3.681,5.998])p.box(0,y,.147,w+.082,.158,.481,trim);
      if(id%3===1)strand(k,p.point(-w*.46,5.865,.481),p.point(w*.46,5.865,.481),.681,9,[0xffac73,cream,0xff7a6d],.067)
    }
    occupied.push([x,z])
  }
  return true
}

// Hand-painted, flush gable signs along approaches where a second line of
// awnings could intrude on the adjacent lane.
const art=new Map([
 [14478600,[15407.4,5632.8,'일감호','달토끼의 종이배','#3a3458','#9d5282','moonboat']],
 [4429100,[15667.1,5413.3,'가오리연','동쪽 물가','#17525c','#237f78','kites']],
 [14873700,[15577.1,5684.3,'섬 전망길','은하를 헤엄치는 고래','#213e60','#3c6e9b','starwhale']],
 [13763900,[15757.5,5721.2,'별빛길','세 별자리 산책','#3a335b','#7c4f8a','moonboat']],
 [13764100,[15798.1,5721.7,'고래의 꿈','자양동 그림 골목','#1e3c5a','#307891','starwhale']],
 [13765600,[15827,5714.9,'연의 노래','소풍 가는 날','#235359','#b25b49','kites']],
 [15263600,[15537.3,5746,'물가의 별','일감호 저녁 산책','#353354','#8e4a64','moonboat']],
 [18684900,[13983.4,5137,'한 켤레','수제화 공방  20 m','#194e54','#e76645']],
 [7565000,[13665.4,5127.5,'연무장길','우산 정원  ↑','#823b42','#61c0b7']],
 [8392600,[14079.9,5182.3,'판화 교실','일곱 가지 잉크','#4b4368','#ea8a37']],
 [8405900,[13881.1,5351.1,'화실','열한길  2층','#365c58','#e06c56']],
 [8395100,[13901.5,5235.8,'나무와 빛','연무장길 전시','#564375','#64afa2']],
 [8393800,[14364.2,5282.1,'산책자의 책','시집과 소설','#823a41','#e6a649']],
 [2350500,[14641.4,5398.6,'건대 앞','화양동 사진전','#275065','#c5595e']]
]);
function workshopSign(g,w,h,title,caption,bg,accent,chart){
  g.save();g.scale(w/640,h/480);
  const pale='#ffe7b9';
  g.fillStyle=bg;g.fillRect(0,0,640,480);g.strokeStyle=pale;g.lineWidth=5;g.strokeRect(13,13,614,454);
  g.fillStyle=accent;g.beginPath();g.arc(320,156,121,0,2*Math.PI);g.fill();
  g.fillStyle=pale;g.lineWidth=12;g.lineJoin='round';g.lineCap='round';
  if(chart){
    const points=charts[chart].map(([x,y])=>[110+x*4.2,33+y*2.65]);
    g.strokeStyle=pale;g.lineWidth=6;g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    if(closedChart(chart))g.closePath();
    g.stroke();g.shadowBlur=12;g.shadowColor='#ffbb67';
    for(const [x,y] of points){g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fill()}
    g.shadowBlur=0
  }else if(title==='한 켤레'){
    g.beginPath();g.moveTo(191,102);g.lineTo(191,210);g.lineTo(454,210);g.quadraticCurveTo(463,168,385,165);
    g.lineTo(292,89);g.lineTo(278,99);g.quadraticCurveTo(248,134,191,102);g.closePath();g.fill();
    g.strokeStyle=bg;g.beginPath();g.moveTo(191,190);g.lineTo(454,190);g.stroke();
    for(let i=0;i<3;i++){g.beginPath();g.moveTo(279+i*24,121+i*18);g.lineTo(295+i*24,103+i*18);g.stroke()}
  }else if(title==='연무장길'){
    g.beginPath();g.arc(320,156,102,Math.PI,2*Math.PI);g.fill();g.beginPath();g.moveTo(320,148);g.lineTo(320,214);g.arc(296,214,24,0,Math.PI);g.stroke()
  }else{
    for(let i=-1;i<=1;i++){
      g.save();g.translate(320+i*71,152);g.rotate(i*.19);g.fillRect(-58,-76,116,152);
      g.fillStyle=i?bg:'#cf5646';g.fillRect(-49,-64,98,103);g.fillStyle=pale;g.beginPath();g.arc(0,-12,24,0,Math.PI*2);g.fill();g.restore()
    }
  }
  g.textAlign='center';g.font='bold 78px sans-serif';g.fillText(title,320,358,558);
  g.font='bold 45px sans-serif';g.fillText(caption,320,431,530);g.restore()
}
function gable(k,f,s,angle,owns,occupied){
  const r=art.get(f.id);
  if(!r||r[0]!==s.x||r[1]!==s.z)return false;
  const t=f.id===18684900?.208:.5,x=s.x+s.dx*t,z=s.z+s.dz*t;
  if(owns(x,z)){
    const p=face(k,x,z,angle),w=Math.min(6.61,s.l-.46),height=w*.75;
    p.box(0,3.154,.109,w+.32,height+.27,.241,wood);
    k.sign('거리 벽화 '+r[2],...p.point(0,3.154,.243),w,height,angle,null,null,false,(g,a,b)=>workshopSign(g,a,b,...r.slice(2)));
    for(const side of [-1,1]){
      p.box(side*.35*w,3.504+height/2,.58,.118,.116,1.18,ink);
      p.cyl(side*.35*w,3.407+height/2,1.041,.312,.211,brass,.16);
      p.glow(side*.35*w,3.315+height/2,1.041,1.912,0xffda76)
    }
    occupied.push([x,z])
  }
  return true
}
