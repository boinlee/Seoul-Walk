import {face,iron,wood,brass,cream,strand} from './streets.js';
import {shop,lantern} from './streetlife.js';
import {creekTitles,lanternStudio} from './creekshops.js';

// Building ID and ordered wall origin in the map pack. Leave the named
// office buildings untouched. The shop names and displays are fictional.
const fronts=[
  [644800,6860.2,2279.5,'모전 등방'],
  [644800,6868.9,2279.6,'햇살 문구|석양 인쇄|노을 꽃집|종이극장|청계 다실|해질녘 사진관|홍시 제과'],
  [1670200,6926.8,2341.2,'물비늘 찻집|콩떡 방앗간|여우비 화랑|고요한 서가|그믐 사진관|달토끼 공방'],
  [10612800,6931.6,2287.2,'청계광장 만화방'],
  [1670000,6941.7,2288,'초승달 제과|낮잠 서점|한지 정원|모전 양장점|새벽 창문'],
  [5143600,7012.8,2283,'꽃배 공방'],
  [1670300,6983.6,2345.2,'달빛 초상화|보름 만두|반달 음반|종이별 서점|모전 붓집|산책 카메라'],
  [1670700,7039.1,2352.7,'자개 함|골목 편지|물새 화랑|청계 바구니|달항아리'],
  [1670500,7103.2,2360.8,'모퉁이 기타|마주침 제과|별밤 시집|물소리 공방|바람개비|연꽃 다방'],
  [1670600,7119.6,2370.5,'한지 상회'],
  [1670600,7151,2367.6,'세모 사진관|쪽빛 화방|빗물 서림|광통 인장|나비 옷장'],
  [1786500,7337,2317,'비단나비'],
  [14450900,7346.8,2323.6,'달개비 화원'],
  [1786700,7362.8,2324.5,'종로 유리등|바람 상점|가람 공예'],
  [2064100,7394.3,2390.7,'한낮의 차|민들레 서가|창가 스튜디오|채운 옷감|예지 공방|연등 서점|천변 꽃집|대나무 바구니|비 갠 오후'],
  [14451000,7381.5,2330.8,'꿈속 우체국'],
  [1786900,7392,2334.4,'매듭 공방|노을 포목|바늘과 실'],
  [1786900,7409.2,2338.2,'강바람 화원'],
  [14450500,7429.5,2343,'등불 서재|등잔 가게'],
  [1787700,7442.5,2342.8,'나루 만화|청룡 떡집'],
  [1790400,7462.3,2346.2,'여의주 장신구'],
  [1791100,7482.6,2351.1,'문양 양품점']
];
export const creekWalls=new Map(fronts.map(([id,x,z,list],i)=>[[id,x,z].join(':'),{i,names:list.split('|')}]));
const lamps=[0xff8b68,0xffce7a,0x86edcd,0xff9ac4];
function display(k,x,z,angle,w,name,seed){
  const p=face(k,x,z,angle),hue=lamps[seed%4];
  const n=/서가|서림|시집|만화|서점|책장|서재/.test(name)?4:/꽃|화원|정원/.test(name)?8:
    /사진관|카메라|스튜디오/.test(name)?10:/양장|옷|비단|자수|포목/.test(name)?6:
    /제과|떡|만두|국수|차|사탕|다실/.test(name)?3:/기타/.test(name)?1:/레코드|음반/.test(name)?0:9;
  const blade=name.split(' ').at(-1).slice(-3);
  shop(k,x,z,angle,w,n,2,true,{n,name,seed,blade,caption:blade+'\n어서오세요'});
  for(const d of [-1,1])lantern(p,d*(w*.5-.539),2.218,1.08,d>0?hue:0xffb254);
  if(seed%3===0)strand(k,p.point(-w*.483,3.434,.467),p.point(w*.483,3.434,.467),.572,9,[cream,hue,0xffa16d],.061)
}
export function creekFront(k,f,s,angle,owns,occupied){
  if(s.x<6840||s.x>7500||s.z<2270||s.z>2405)return false;
  const front=creekWalls.get([f.id,s.x,s.z].join(':'));
  if(!front)return false;
  const {names,i}=front,w=s.l/names.length;
  for(const [j,name] of names.entries()){
    const t=(j+.5)/names.length,x=s.x+t*s.dx,z=s.z+t*s.dz;
    if(!owns(x,z))continue;
    const seed=i*7+j,p=face(k,x,z,angle),tone=lamps[seed%4];
    display(k,x,z,angle,w-.079,name,seed);
    occupied.push([x,z]);
    if(f.h<6.39)continue;
    const trim=[0x553644,0x295453,0x373252][i%3];
    p.box(0,4.765,.041,w-.031,2.743,.134,trim);
    p.box(0,6.173,.333,w,.246,.823,iron);
    p.box(0,6.097,.763,w-.078,.074,.071,tone,0,0,0,true);
    for(let q=-1;q<=1;q++){
      const a=q*w*.291;
      p.box(a,4.789,.11,w*.256,2.14,.088,brass);
      p.box(a,4.792,.189,w*.241,1.996,.079,seed%4?0xffc588:tone,0,0,0,true);
      for(const d of [-1,1]){
        p.box(a+w*.046*d,4.798,.261,.055,2.101,.063,wood);
        p.box(a,4.798+d*.453,.259,w*.256,.065,.063,wood)
      }
    }
    p.box(0,3.659,.374,w-.073,.142,.791,wood);
    for(let t=-5;t<=5;t++){
      const a=t*w*.08,y=3.84+.137*Math.sin((t+seed)*5.567);
      k.bud(...p.point(a,y,.507),.325,.249,.302,t%2?0x87a546:0x37654b);
      if(t%3)k.bud(...p.point(a,y+.137,.672),.141,.145,.142,t%2?tone:0xffb36b,true)
    }
  }
  return true
}
export function creekMarket(k,f){
  const {x,z,angle,width,metres}=f.booth,i=(metres-1340)/9,name=creekTitles[i];
  const p=face(k,x,z,angle),y=f.h;
  display(k,x,z,angle,width,name,172+i);
  // A row of silk lanterns above the roofs of the canal-side workshops.
  for(const d of [-1,1])p.cyl(d*(width/2-.193),y+.512,0,.052,1.82,iron);
  strand(k,p.point(-width/2+.19,y+1.426,0),p.point(width/2-.19,y+1.426,0),.646,10,[0xffae62,cream,lamps[i%4]],.094);
  if(name!==lanternStudio.title)return;
  const top=y+1.285;
  p.box(0,top,-.124,4.631,2.553,.833,0x354158);
  p.box(-.342,top+1.428,-.15,1.875,.555,.524,iron);
  p.box(1.377,top+.792,.312,.756,.341,.141,cream,0,0,0,true);
  for(const [j,r] of [1.142,.934,.729,.538,.316].entries()){
    const v=.291+j*.136;
    p.rod([0,top,v],[0,top,v+.151],r,[brass,iron,0x85ffda,0x152c53,0x3c6e90][j],j===2)
  }
  p.ball(-.184,top+.162,1.027,.098,.111,.055,cream,true);
  p.sign('등불 세 컷',0,3.936,.745,3.89,.735,'#184759','#ffdc91',true);
  for(const d of [-1,1]){
    p.box(d*2.451,1.53,.484,1.061,1.753,.132,cream);
    for(let j=0;j<3;j++){
      p.box(d*2.451,1.019+.518*j,.568,.939,.468,.054,0x302f50);
      p.ball(d*2.451,1.014+.518*j,.632,.167,.167,.043,lamps[j],true)
    }
  }
  const [u,v]=lanternStudio.door;
  k.stalls.push({x:u,z:v,y:0,kind:lanternStudio.kind,title:name,printshop:lanternStudio})
}
