// Match the two endpoints of each bay to the packed Seoul street geometry.
// The signs and window stock are invented for the game.
import {bookshop} from './sinchon.js';
import {face,blade,planter,brass,cream,iron,wood,strand} from './streets.js';
import {shop} from './streetlife.js';
import {windowStock} from './westshops.js';

const pine=0x1e5251,red=0x913e3b,oak=0x633831;
const books=[0xb24c39,0xebb448,0x428082,0x525577,0x8f3548,0xd38d55,0xffdda6];
const signs=['음반','악기','레코드','제과','서점','문구','옷장','수선','꽃집','화실','사진','극장'];
const rows=[
  // Both sides of the Myeongmul-gil bend and the street leading to the
  // station. Match a specific OSM edge before replacing a procedural bay.
  [4908500,3512.6,3446.7,'1현악기 수리실|4오선지 서점|9모퉁이 판화'],
  [4938900,3555.4,3442.7,'5우표와 소인'],
  [4938800,3567.8,3445.7,'3반달 도넛|8라일락 화원'],
  [18937700,3656.7,3439.4,'6단풍 카디건|7진주 옷핀'],
  [18981000,3686.3,3438.3,'9우리 둘의 초상'],
  [18516000,3694.2,3439.2,'5낱장 편지지'],
  [18981100,3712.2,3440,'3역전 계란빵|4플랫폼 서림|5첫차 엽서'],
  [18981200,3731.8,3448.7,'8민들레 한 송이|6봄비 옷방'],
  [18981700,3757.5,3472.8,'9바람 그림집|3배꽃 와플'],
  [6146200,2774.6,3678.5,'9동교 판화|4작은 서가'],
  [19489100,2843.9,3662.6,'3단팥 식빵|8골목 정원'],
  [19489200,2863.1,3660.5,'4삼월 문고|8동교 화원'],
  [19024700,2986.6,3720,'3오븐과 빵'],
  [1856800,3381.1,3544.6,'5기억 문구점'],
  [1856800,3375.5,3549.7,'9명물 갤러리|8화분 가게|3따뜻한 식빵'],
  [18515500,3920.3,3451.6,'6첫 외출|7배꽃 옷수선|6햇살 셔츠'],
  [19489300,2867.9,3674.8,'6고운 셔츠|7구두와 단추|5신촌 연필'],
  [10691500,2970.6,3713.7,'3잼과 버터|8가로수 꽃방'],
  [19013200,2996.1,3725.9,'9여백 화실|4건너편 문고|0봄밤 레코드'],
  [6302100,3129.7,3739.7,'5별빛 만년필|4연세로 고서'],
  [11329800,3162.3,3715.8,'9연세로 화랑'],
  [11329800,3168.7,3709.1,'1파란 현악사'],
  [1851600,3181.8,3663.3,'0청춘 음악사|3골목 크루아상|8수국 한 다발'],
  [1541300,3210.4,3653.8,'9화방 오솔길|5오늘의 공책'],
  [17637900,3271.4,3617.1,'6캠퍼스 셔츠|7바늘 상점|6실과 옷감'],
  [1855600,3337,3588.5,'4헌 교과서|5여름 잉크'],
  [17723300,...bookshop.wall.slice(0,2),'books'],
  [1856500,3354.8,3571.1,'3종이봉투 빵집'],
  [1856600,3379.4,3555.4,'2명물 음반|1낡은 기타|0초록 턴테이블'],
  [1856900,3397.3,3532.9,'8온실 꽃집|9초록 물감|5공방 종이별'],
  [11329500,3424.2,3505.6,'3종소리 제과'],
  [4936900,3434.6,3500.2,'4명물 문학관'],
  [4936700,3441.4,3491.6,'9노을 미술관'],
  [4935600,3476.6,3454.8,'6스무 살 옷장|7바느질 교실'],
  [4908600,3530.8,3445.6,'1기타와 피아노|2별밤 소리사'],
  [18936600,3605.4,3442.9,'8역전 꽃다발|4철길 책방|3기차표 과자|9시간의 색|5엽서 수집'],
  [18937200,3639,3439.4,'7봄날 단추|6구름 옷장|7리본 수선실|8나팔꽃 정원'],
  [18937800,3673.9,3439.1,'3딸기 크림빵|2역 앞 음악사'],
  [18984200,3797.5,3483.9,'6이화 리본|7진주 단추'],
  [18984200,3797.7,3495.1,'5다락 문구점'],
  [18515200,3828.5,3503.3,'6배꽃 블라우스|8꽃잎 정원|3가을 타르트|9저녁 수채화|5다정한 종이']
];
export const campusShops=rows.map(([id,x,z,names])=>({id,x,z,units:names.split('|')}));
const byId=new Map();
for(const row of campusShops){
  if(!byId.has(row.id))byId.set(row.id,[]);
  byId.get(row.id).push(row)
}

function bookstore(k,p,w){
  p.box(0,3.19,.043,w,6.38,.168,pine);
  for(const y of [.21,2.5,3.93,6.272])p.box(0,y,.223,w+.064,.14,.443,oak);
  p.box(0,1.257,.143,1.672,2.498,.165,oak);
  p.box(0,1.459,.257,1.34,1.817,.085,0xffba66,0,0,0,true);
  p.box(0,1.31,.328,.07,2.291,.107,wood);
  p.sign('들어오세요',0,1.97,.396,1.158,.318,'#923739','#ffdf91');
  for(const side of [-1,1]){
    p.box(side*.108,1.104,.42,.057,.468,.091,brass);
    for(let j=0;j<3;j++){
      const u=side*(1.56+j*1.324);
      p.box(u,1.41,.18,1.232,2.11,.146,oak);
      p.box(u,1.501,.27,1.119,1.821,.062,0xffc46d,0,0,0,true);
      p.box(u,5.096,.167,1.187,1.994,.173,wood);
      p.box(u,5.099,.275,1.017,1.801,.071,0xfdbb71,0,0,0,true);
      p.box(u,5.099,.344,.049,1.914,.073,oak);
      p.box(u,5.435,.344,1.146,.078,.082,oak);
      for(let row=0;row<3;row++){
        const y=.422+row*.492;
        p.box(u,y,.409,1.234,.061,.468,wood);
        for(let i=-3;i<=3;i++){
          const n=i+3+row*11+j*5+side+1,h=.279+.038*(n%5);
          p.box(u+i*.152,y+h/2+.034,.421,.142,h,.258,books[n%7]);
          if(n%3===0)p.box(u+i*.152,y+.156,.556,.122,.028,.02,cream)
        }
      }
    }
    planter(p,side*1.13,.946,.402,0xffb178);
    p.box(side*4.976,3.077,.317,.153,6.117,.348,brass);
    for(let j=0;j<4;j++){
      const u=side*(.852+j*1.118);
      p.cyl(u,3.889,.918,.137,.193,pine,.069);
      p.ball(u,3.771,.913,.1,.087,.101,cream,true)
    }
    // A gilded open book above the door.
    p.box(side*.433,5.132,.417,.904,.946,.099,brass,0,0,side*.189);
    p.box(side*.433,5.132,.51,.807,.834,.082,cream,0,0,side*.189);
    for(let j=0;j<4;j++)p.box(side*.419,4.947+j*.131,.57,.551,.022,.018,oak,0,0,side*.189)
  }
  p.box(0,3.204,.31,w-.213,1.232,.306,brass);
  p.sign('오 월 서 림',0,3.21,.475,5.043,1.121,'#194846','#ffdf9a',true);
  for(const side of [-1,1])p.sign(side<0?'헌책  ·  고서':'시집  ·  소설',side*3.716,3.221,.48,2.24,.865,'#71332e','#ffe3b3');
  blade(p,'헌\n책\n방',4.781,4.829,1.18,3.403,'#204542','#ffcf87');
  p.shade(0,w,1.05);
  const [x,z]=bookshop.door;
  k.pool(x,z,0,9.4,7.16,0xffb363);
  k.stalls.push({x,z,y:0,kind:bookshop.kind,title:bookshop.title,store:bookshop})
}

export function campusFront(k,f,s,angle,owns,occupied,plushCounter){
  const row=byId.get(f.id)?.find(r=>r.x===s.x&&r.z===s.z);
  if(!row)return false;
  const count=row.units.length,w=s.l/count-.083;
  row.units.forEach((name,i)=>{
    const t=(i+.5)/count,x=s.x+s.dx*t+.089*Math.sin(angle),z=s.z+s.dz*t+.089*Math.cos(angle);
    if(!owns(x,z))return;
    const p=face(k,x,z,angle);
    if(name==='books')bookstore(k,p,w);
    else{
      const n=Number(name[0]),seed=Math.floor(x+z+i*1.34);
      const item={name:name.slice(1),n,seed,blade:signs[n],caption:['새 음반','기타 수리','오늘의 음악','갓 구운 빵','시와 소설','편지지','새 옷','치수 수선','오늘의 꽃','그림 전시'][n]};
      const counter=plushCounter?.(k,x,z,angle,w,item);
      if(counter)shop(k,x,z,angle,w,n,7,true,counter);
      else if(f.id===6146200){
        // The pavement narrows to 1.48 m here. Use inset cases only.
        p.box(0,1.787,.026,w,3.574,.094,pine);
        p.sign(item.name,0,2.854,.129,w-.36,.911,'#922d40','#ffdc9d',true);
        for(const j of [-1,0,1])windowStock(p,j*1.887,1.814,item,j)
      }else shop(k,x,z,angle,w,n,7,true,item);
      if(!counter&&f.h>6.09){
        const trim=[pine,red,oak,0x384965][seed%4],bays=Math.round(w/1.72);
        p.box(0,4.789,.012,w-.07,2.374,.138,trim);
        for(let j=0;j<bays;j++){
          const u=(j+.5-bays/2)*(w-.228)/bays,span=(w-.228)/bays;
          p.box(u,4.794,.102,span-.13,1.868,.094,(j+seed)%4?0xf7b576:0x555469,0,0,0,true);
          p.box(u,5.176,.169,span-.07,.078,.112,trim);
          p.box(u,4.783,.164,.047,1.921,.093,trim)
        }
        p.box(0,3.8,.219,w,.151,.594,iron);
        p.box(0,5.953,.152,w+.066,.129,.443,trim);
        if(seed%3===0)strand(k,p.point(-w*.47,4.625,.606),p.point(w*.47,4.625,.606),.51,11,[0xffca81,0xff9266,0xffefc2],.062)
      }
    }
    occupied.push([x,z])
  });
  return true
}
