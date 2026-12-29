// A paper, film and print market between the bridge and the lake. The three
// permanent merchants stand at doors within reach of the mapped footway.
import {face,iron,brass,cream,strand} from './streets.js';
import {eastShop} from './eastshops.js';

const shopNames=[
  '나루 꽃방|강바람 제과|다리 밑 서가|물빛 와플|나루 필름|바람 커피|자전거 가방|강변 화실|샛별 조명|리본 양장점|강가 전시|나루 서점',
  '송파 꽃집|잠실 만주|녹음 문고|가로수 양과점|노을 사진관|거리 다방|잠실 가죽|송파 그림장|유성 조명|오늘 옷장|오후 판화|동네 북클럽',
  '장미 꽃방|호수 꽈배기|그림책 가게|달무리 파이|네 컷 사진실|호수 로스터리|산책 가방|호수 그림방|구름 조명|여행 옷장|산책 엽서|달빛 책방'
].map(v=>v.split('|'));
const hosts=new Map([[5148,[11,7]],[5554,[4,8]],[5951,[10,9]]]);
export function vendorPoint(f){
  const b=f.booth;
  if(b?.songpa&&hosts.has(b.metres))return [b.x+1.379*Math.sin(b.angle),b.z+1.379*Math.cos(b.angle)]
}
export function songpaShop(k,f,n){
  const {x,z,angle,width:w,index,metres}=f.booth,p=face(k,x,z,angle);
  const zone=metres<5340?0:metres<5760?1:2;
  const host=hosts.get(metres);
  if(host)n=host[0];
  const stock=eastShop(x,z,n);
  stock.name=shopNames[zone][n];
  if(host){
    const [a,b]=vendorPoint(f);
    k.stalls.push({x:a,z:b,y:0,kind:host[1],title:stock.name});
    p.box(0,3.778,.223,w-.2,.469,.189,iron);
    p.sign(['강바람 책갈피','노을 필름 현상','호수 손그림 전시'][zone],0,3.782,.34,3.252,.386,'#17434e','#ffe496',true);
    for(const s of [-1,1])p.glow(s*1.85,3.79,.367,1.63,0xffde93)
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
