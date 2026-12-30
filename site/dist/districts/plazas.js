import {fairSpace,letterRoof,bookCounter} from './wordmarket.js';
import {wordClear} from './wordwalk.js';
import {fishCard} from './fishprint.js';
import {pondStand,roofBadge,workshop} from './pondlane.js';
import {potteryClear} from './ceramics.js';
import {keepClear} from './transfer.js';
import {forecourt} from './historyplots.js';
import {inVillage} from './saemunan.js';
import {railBed} from './yeonnam.js';
import {bookClear} from './sinchon.js';
import {clearVenue} from './downtown.js';
import {reserved} from './eastmarket.js';
import {clearStop} from './busway.js';
import {cycleClear} from './cyclepath.js';
import {lawnSpace} from './yeouido.js';
// Temporary bookstalls, print tables and gardens on open paving. They stand
// well back from the mapped walking lanes and never replace a footprint.
import {audience} from './redroad.js';
import {underpass} from './namyeong.js';
import {face,wood,cream,brass,cafeSet,planter,strand} from './streets.js';
import {nearest,obstructed,lineDistance,contains} from './geography.js';

const titles=[
  ['계동 책방','처마 아래 그림','소반 도예'],
  ['서촌 고서점','궁궐 판화','청자 공방'],
  ['물길 문고','다리 밑 사진전','물빛 그릇'],
  ['산책 도서관','남산 풍경화','솔잎 찻잔'],
  ['익선 헌책방','골목 사진관','모란 도자기'],
  ['활자 서점','을지 인쇄전','세운 소품'],
  ['나루 책방','한강 엽서','피크닉 컵'],
  ['독립 서점','홍대 포스터','연남 공방'],
  ['성수 독립출판','뚝섬 사진전','연무장 도예'],
  ['호수 문고','석촌 그림장','송파 공예']
];
// Neighbouring stands along the same road should not share the same sign.
const alternatives=[
  ['새벽 서가','종이책 산책','책갈피 문고','구름 책장','보름달 서점','오후의 문장','바람 문고','햇살 서재','동네 만화방','은행잎 서가','풀잎 책방','표지와 속지'],
  ['산책 엽서','빛과 그늘','오후 필름','한 컷 상점','서울 인화실','모퉁이 사진','노을 판화','작은 풍경','오래된 사진','우편함 화실','하늘 사진관','그림 수집가'],
  ['달항아리','도자기 상점','작은 찻잔','분청 그릇','소담 화병','흙과 불','골목 가마','봄날 접시','유리와 흙','채색 도자기','초록빛 자기','반달 소반']
];
const colors=[0x39706c,0xb25049,0x476083,0xb87938];
const spines=[0xce5951,0x718f89,0xeabe6a,0x597391,0xe19476,0xf5e0af];
function print(p,x,y,z,j,w){
  const h=w*1.3;
  p.box(x,y,z,w+.08,h+.08,.067,wood);
  p.box(x,y,z+.041,w,h,.023,cream);
  p.box(x,y,z+.057,w*.87,h*.78,.022,j%2?0x537387:0xe48868);
  p.ball(x+(j%3?w*.18:-w*.18),y+h*.18,z+.082,w*.141,w*.141,.021,0xffdfa1);
  if(j%3===0){
    p.box(x+.061*w,y+.071*h,z+.087,w*.024,h*.36,.023,0x4b455f);
    p.box(x+.061*w,y+.154*h,z+.091,w*.142,h*.067,.024,0x4b455f)
  }
  for(const s of [-1,1]){
    p.box(x+s*w*.139,y-.114*h,z+.091,w*.46,h*.163,.018,s<0?0x516259:0x774861,0,0,s*.28)
  }
  p.box(x,y-h*.301,z+.11,w*.87,h*.179,.019,j%2?0xd79d73:0x417776)
}
export function stall(k,x,z,a,theme,variant,seed,festival){
  const nearPond=pondStand(x,z);
  if(nearPond)variant=nearPond[3];
  const campus=x>12696&&x<12788&&z>3738&&z<3842&&!festival;
  if(campus)variant=z<3776?0:x<12744?1:2;
  const block=(Math.floor(x/21)+2*Math.floor(z/21)+[2,0,1][variant])%4;
  const series=(Math.floor(x/8)+Math.floor(z/13)*3+seed)%4;
  const local=x>15368&&x<15731&&z>5220&&z<5653?['일감호 시집','가오리연 그림','달토끼 찻잔']:
    x>14830&&x<16220&&z>5400&&z<5970?(x<15457?['화양동 문고','대학가 엽서','캠퍼스 그릇']:['자양 헌책','별빛 사진전','물결 도예']):titles[theme];
  const title=campus?['대학가 독립지','축제 기념사진','오리 찻잔'][variant]:festival?festival.title:nearPond?nearPond[2]:block?alternatives[variant][block-1+series*3]:local[variant];
  const tint=festival?.tint??nearPond?.[4]??(campus?variant:(seed+variant)%4);
  const p=face(k,x,z,a),color=colors[tint];
  if(festival)letterRoof(p,festival);
  if(nearPond||campus)roofBadge(p,variant,color);
  const shade=['#28524c','#883938','#394f69','#835327'][tint];
  // Give each approach a working display, including narrow side views.
  for(const side of [-1,1]){
    const [u,,v0]=p.point(side*2.34,0,0);
    const end=face(k,u,v0,a+side*Math.PI/2);
    end.box(0,.641,-.145,2.38,1.284,.24,wood);
    for(let i=0;i<3;i++){
      const y=.158+i*.412;
      end.box(0,y,.01,2.27,.068,.402,0xe3a665);
      for(let j=0;j<5;j++){
        const u=(j-2)*.418,c=spines[(seed+i*2+j)%spines.length];
        if(variant===0){
          for(let q=0;q<3;q++){
            const h=.21+.037*((q+j+i)%4);
            end.box(u+(q-1)*.119,y+h/2+.038,.083,.103,h,.172,spines[(seed+q+j+i)%6])
          }
        }else if(variant===1){
          end.box(u,y+.204,.089,.259,.318,.084,cream);
          end.box(u,y+.22,.138,.219,.237,.021,c)
        }else{
          end.cyl(u,y+.116,.08,.108,.153,i===1?0xafdbcc:cream,.147);
          end.cyl(u,y+.201,.08,.147,.022,c)
        }
      }
    }
    end.box(0,1.4,0,2.41,.104,.395,0xffce83);
    end.box(.384*side,2.162,0,1.347,.533,.085,wood);
    end.sign(['오늘의 책','한 장의 서울','손 빚은 그릇'][variant],.384*side,2.162,.058,1.295,.482,shade,'#fff7ce',true);
    const v=-.167;
    end.rod([0,3.28,v],[0,3.917,v],.037,wood);
    end.rod([-.98,3.29,v],[.98,3.29,v],.034,wood);
    end.box(0,3.575,v,1.69,.646,.097,wood);
    end.sign(title,0,3.575,v+.059,1.64,.602,shade,'#fff0bc',true);
    end.box(0,3.93,v,1.877,.061,.227,0xffda89,0,0,0,true);
    end.glow(0,3.89,0,2.44,0xffae5c);
    for(const sign of [-1,1]){
      const u=sign*2.185;
      p.rod([u,2.582,side*1.52],[u,2.167,side*1.52],.018,wood);
      p.ball(u,2.149,side*1.52,.181,.254,.181,variant===1?0xff9676:0xffcf72,true);
      p.cyl(u,1.895,side*1.52,.093,.083,wood);
      p.cyl(u,1.772,side*1.52,.038,.211,0xd35343)
    }
    p.box(0,2.48,side*1.536,5.37,.049,.072,0xffca73,0,0,0,true);
    for(let j=-5;j<=5;j++)p.box(j*.47,1.003,side*1.249,.304,.314,.056,j%2?cream:color);
  }
  // Folded canvas, timber frame and a lit sign at each end of the walkway.
  for(const s of [-1,1]){
    p.box(0,2.96,s*.732,5.44,.123,1.69,color,0,.38*s);
    p.box(0,2.583,s*1.498,5.39,.226,.076,color);
    for(const t of [-1,1])p.box(s*2.34,1.4,t*1.165,.143,2.8,.143,wood);
    p.rod([s*2.34,2.21,1.164],[s*1.756,2.73,1.164],.061,wood);
    p.box(s*2.37,1.91,.77,.087,1.14,.702,shade);
    p.sign(['책\n방','사\n진','도\n예'][variant],s*2.42,1.91,.77,.664,1.104,shade,'#ffe0a5',false,s*Math.PI/2)
  }
  p.box(0,3.26,0,5.57,.101,.177,cream);
  // An open counter on both sides lets a walker approach from a side lane.
  p.box(0,.498,-1.13,4.66,.994,.17,0x9b6247);
  for(let i=-5;i<=5;i++)p.box(i*.414,.516,-1.224,.398,.952,.057,0xc98e61);
  p.box(0,1.032,-1.08,4.74,.103,.514,0xefc58c);
  p.box(0,2.58,-1.557,3.48,.591,.103,wood);
  p.sign(title,0,2.58,-1.615,3.41,.542,shade,'#fff1c5',false,Math.PI);
  strand(k,p.point(-2.31,2.459,-1.26),p.point(2.31,2.459,-1.26),.206,7,[0xffedb0,0xffcd78],.064);
  const back=face(k,x,z,a+Math.PI);
  p.box(0,2.58,1.557,3.48,.591,.103,wood);
  p.sign(title,0,2.58,1.615,3.41,.542,shade,'#fff1c5');
  strand(k,p.point(-2.31,2.459,1.26),p.point(2.31,2.459,1.26),.206,9,[0xffedb0,0xffcd78],.064);
  p.box(0,.51,.812,4.491,.991,.722,color);
  p.box(0,1.027,.812,4.61,.093,.842,0xf0bd7c);
  for(let j=0;j<3;j++)p.box(0,.28+j*.222,1.178,4.392,.037,.027,0xedbd75);
  if(festival){
    bookCounter(p,festival);bookCounter(back,festival)
  }else for(let j=-2;j<=2;j++){
    const u=j*.844;
    if(title===workshop){
      // Keep a sightline to the seller between the easels, even in the rain.
      if(!j)continue;
      const hue=(j+3)%3;
      for(const side of [-1,1]){
        const q=side===1?p:back;
        q.box(u,1.42,1.011,.738,.674,.067,brass);
        k.sign('금붕어 그림 '+hue,...q.point(u,1.424,1.052),.688,.617,a+(side===1?0:Math.PI),null,null,true,(g,w,h)=>{
          const c=document.createElement('canvas');fishCard(c,{ink:hue,name:''});g.drawImage(c,0,0,w,h)
        })
      }
      continue
    }
    if(j){
      print(back,u,1.514,1.088,seed+j,.576);
      print(p,u,1.514,-1.013,seed+j,.576)
    }
    if(variant===0){
      for(let i=-2;i<=2;i++){
        const h=.246+(i+j+5)%3*.064,v=u+i*.14;
        p.box(v,1.087+h/2,.87,.124,h,.311,spines[(i+j+seed+6)%6]);
        p.box(v,1.173,1.031,.105,.036,.014,cream)
      }
    }else if(variant===1)print(p,u,1.431,.811,seed+j,.482);
    else{
      p.cyl(u,1.201,.783,.139,.247,j%2?0xb4dbca:0xf8e5b0,.221);
      p.cyl(u,1.33,.783,.201,.018,0x82584b);
      p.cyl(u+.287,1.17,1.008,.081,.176,0x7c9c9a,.101)
    }
  }
  planter(p,-2.43,1.486,.419,0xe28276);
  k.pool(x,z,a,8.2,7.4,0xf8b55e);
  p.wall(0,0,4.87,2.54,3.08);
  const counters=[-1,1].map(side=>[x+side*4.12*Math.sin(a),z+side*4.12*Math.cos(a)]);
  k.stalls.push({x,z,kind:variant+4,title,letterStand:festival,goods:festival?.goods,fishpaint:title===workshop,counters,wall:k.walls.at(-1)})
}
function terrace(k,x,z,a,seed){
  const p=face(k,x,z,a);
  p.box(0,.037,0,5.82,.069,4.92,0x9caa61);
  cafeSet(p,0,.211,true);
  for(const s of [-1,1]){
    p.box(s*2.285,.287,0,.814,.564,4.46,0x9d5341);
    p.box(s*2.285,.584,0,.929,.128,4.55,0xecc794);
    for(let i=-4;i<=4;i++){
      p.ball(s*2.285,.832,i*.445,.451,.384,.412,i%2?0x829b48:0x596d41);
      if(i%2===0)p.ball(s*2.285,1.142,i*.445,.153,.138,.152,(i+seed)%3?0xffc65c:0xef8580)
    }
    p.wall(s*2.285,0,.81,4.45,.96)
  }
  p.wall(0,.213,1.29,1.24,1.68)
}
export function plazas(k,features,roads,points,occupied,owns){
  const patches=[];
  const parks=features.filter(f=>f.kind==='p');
  const clear=(x,z)=>{
    if(fairSpace(x,z)||wordClear(x,z)||keepClear(x,z)||forecourt(x,z)||inVillage(x,z)||railBed(x,z)||bookClear(x,z)||potteryClear(x,z)||clearVenue(x,z)||clearStop(x,z)||reserved(x,z)||cycleClear(x,z)||lawnSpace(x,z)||audience(x,z)||underpass(x,z)||!owns(x,z)||occupied.some(([u,v])=>Math.hypot(x-u,z-v)<4.06))return false;
    if(patches.some(([u,v])=>Math.hypot(x-u,z-v)<12.2))return false;
    if(roads.some(r=>lineDistance(x,z,r.line)<r.f.width/2+3.96))return false;
    if(parks.some(f=>contains(f,x,z)))return false;
    for(let i=0;i<=12;i++){
      const angle=i*Math.PI/6,r=i?3.79:0;
      if(obstructed(features,x+Math.cos(angle)*r,z+Math.sin(angle)*r))return false
    }
    return true
  };
  for(const {line:s,f} of roads){
    if(f.bridge||f.type===4||f.type===0&&f.width<8.2)continue;
    const dx=s.dx/s.l,dz=s.dz/s.l,a=Math.atan2(-dz,dx),step=18.34;
    const first=((f.id%14+1-s.offset)%step+step)%step;
    for(let u=first;u<s.l;u+=step){
      const cx=s.x+dx*u,cz=s.z+dz*u,seed=(f.id+Math.floor((s.offset+u)/step))%997;
      for(const side of seed%2?[1,-1]:[-1,1]){
        const d=side*(f.width/2+7.42),x=cx-dz*d,z=cz+dx*d;
        if(!clear(x,z))continue;
        const theme=nearest(points,x,z);
        if(theme===3||theme===1&&x>6450&&x<7130&&z<1650)continue;
        const angle=a+(side===1?Math.PI:0);
        if(seed%4===1)terrace(k,x,z,angle,seed);
        else stall(k,x,z,angle,theme,seed%3,seed);
        patches.push([x,z]);
        if(patches.length>=3)return;
        break
      }
    }
  }
}
