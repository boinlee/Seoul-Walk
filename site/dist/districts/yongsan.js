// These are game market units fitted to a measured walking route, not
// surveyed building footprints. The packaged OSM tiles never contain them.
import {marketRows,tradePins} from './yongsan-data.js';
import {face,ink,iron,cream,wood,brass} from './streets.js';
import {eastWindow} from './eastshops.js';
import {windowStock} from './westshops.js';

const {sin,cos,abs,floor,hypot}=Math;
const quarters=[
  [7210,7770,4650,5120,'해방촌','해방 뜨개실|신흥 직물|고개 빵방|옥상 사진실|남산 재봉실|능선 커피|달개비 꽃집|언덕 레코드|소월 책장|동네 식탁|신흥 니트|바늘과 실',
    'yarn roll bread camera dress coffee flower record book meal yarn dress'],
  [6590,7210,4530,5080,'후암동','후암 문고|골목 필름|낮은 의자|후암 양과점|돌계단 꽃집|바위길 식당|소월 안경|겨울 뜨개방|아지트 음반|골목 과일|노을 젤라토|우체국 옆 커피',
    'book camera coffee bread flower meal glasses yarn record grocery cream coffee'],
  [6310,6590,4670,5570,'남영동','남영 만두|한입 김밥|골목 빙수|숙대앞 문고|열차 다방|남영 국수|시계 수리실|주말 과일|선린 안경|느린 레코드|철길 꽈배기|나들이 사진관',
    'meal meal cream book coffee meal clock grocery glasses record bread camera'],
  [5910,6310,5070,5760,'갈월·청파','청파 안경|남영 사진실|청파 문고|여행 가방|역전 커피|철길 국수|청파 제과|리본 수선|푸른 생화|고갯길 슈퍼|동네 극장|바늘꽃 공방',
    'glasses camera book bag coffee meal bread dress flower grocery print yarn'],
  [5350,5910,5330,6060,'효창','효창 미술실|공원앞 문고|원효 과일|철길 꽃방|낮달 사진관|산책 샌드위치|골목 젤라토|정원 커피|효창 양장점|청년 식당|고래 음반|야구장 분식',
    'print book grocery flower camera bread cream coffee dress meal record meal'],
  [4730,5500,5960,6470,'용산','용산 모니터|원효 전자|은하 오락실|용산 카메라|기판 연구실|전자 음반|초록 전파사|원효 칼국수|별빛 오락실|원효 커피|동네 부품|파랑 조명',
    'screen radio game camera board record radio meal game coffee board light'],
  [4410,4850,6170,6650,'원효대교 북단','원효 슈퍼|저녁 음반|강변 국수|한강 필름|둔치 커피|파도 빙수|철교 자전거|강바람 제과|원효 분식|주말 사진전|다리 밑 서가|수면 조명',
    'grocery record meal camera coffee cream bike bread meal print book light']
].map(([x1,x2,z1,z2,place,names,items])=>({x1,x2,z1,z2,place,names:names.split('|'),items:items.split(' ')}));
const goods={
  yarn:['뜨개방','손뜨개 수업'],glasses:['안경','테 고르기'],grocery:['과일','오늘 도착'],meal:['식당','따뜻한 한 끼'],
  screen:['모니터','화면 수리'],board:['부품','기판 수리'],game:['오락실','동전 게임'],cream:['빙수','한 스쿱'],
  bike:['자전거','바퀴 수리'],record:['음반','오늘의 음반',0],bread:['제과','갓 구운 빵',3],
  dress:['양장점','맞춤 수선',7],book:['책방','이달의 책',4],flower:['꽃집','오늘의 꽃',8],print:['화실','그림 전시',10],
  roll:['원단','봄 신상'],camera:['사진','필름 인화'],coffee:['커피','오늘의 원두'],clock:['시계','시계 수리'],
  radio:['전파사','라디오 수리'],light:['조명','전등 수리'],bag:['가방','가죽 소품']
};
const prefixes=['창가','산책길','마당','토요일','봄동','보름','등나무','유리문','아랫동네','오래된','돌담','여우'];
export function localTrade(x,z,n){
  const q=quarters.find(q=>x>=q.x1&&x<q.x2&&z>=q.z1&&z<q.z2);
  if(!q)return;
  let item=q.items[n],d=10.8;
  // A mapped shop or cafe can choose the stock in the nearest display.
  // Do not copy a proprietor's name, telephone number or address.
  for(const [a,b,type] of tradePins){
    if(abs(a/10-x)>d||abs(b/10-z)>d)continue;
    const r=hypot(a/10-x,b/10-z);
    if(r<d){item=type;d=r}
  }
  const seed=(floor(x*1.12)+floor(z*2.3)+n*31)%97;
  const [blade,caption,stock]=goods[item];
  const name=q.items[n]===item&&seed%4?q.names[n]:prefixes[seed%prefixes.length]+' '+blade;
  return {yongsan:true,name,place:q.place,item,n:stock,seed,blade,caption}
}

let cells;
export function marketLayer(id){
  if(!/^[4-7]-[4-6]$/.test(id))return [];
  if(!cells){
    cells=new Map();
    marketRows.forEach(([a,b,r,w,d,metres],i)=>{
      const x=a/10,z=b/10,angle=r/10000,s=sin(angle),c=cos(angle);
      const xy=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
      const p=[xy(-w/20,0),xy(w/20,0),xy(w/20,-d/10),xy(-w/20,-d/10)];
      const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),[cx,cz]=xy(0,-d/20);
      const h=[4.13,7.39,4.19,4.46,7.64][(floor(metres/45)+i)%5];
      const unit={kind:'b',id:820000000+i*100,h,p,cx,cz,holes:[],style:i%3?2:0,name:'',
        x1:Math.min(...xs),x2:Math.max(...xs),z1:Math.min(...zs),z2:Math.max(...zs),
        booth:{x,z,angle,width:w/10,depth:d/10,index:i,metres}};
      for(let u=floor(unit.x1/1024);u<=floor(unit.x2/1024);u++)
        for(let v=floor(unit.z1/1024);v<=floor(unit.z2/1024);v++){
          const tile=u+'-'+v;
          if(!cells.has(tile))cells.set(tile,[]);
          cells.get(tile).push(unit)
        }
    })
  }
  return cells.get(id)||[]
}
// Old saves may be standing on open paving where a market now opens.
// Keep the saved walk and orientation. Only clear the occupied footprint.
export function shopExit({booth:{x,z,angle}}){
  return [x+1.39*sin(angle),z+1.39*cos(angle)]
}

const hues=[0xdd694d,0xe79a45,0x7cbab2,0xb65b76,0xfce4a4,0x9691c4];
function monitor(p,u,y,color,i){
  p.box(u,y,.348,.538,.424,.223,0xe3d2b3);
  p.box(u,y,.474,.471,.361,.048,ink);
  p.box(u,y,.505,.423,.311,.023,color,0,0,0,true);
  for(let j=-1;j<=1;j++)p.box(u+.083*j,y-.067+.024*((j+i+2)%3),.524,.077,.092,.014,0x284644);
  p.box(u,y-.219,.347,.262,.047,.209,iron)
}
export function tradeWindow(p,u,w,shop,side){
  const {item,n,seed}=shop;
  if(n!==undefined){windowStock(p,u,w,shop,side);return}
  if(['roll','camera','coffee','clock','radio','light','bag'].includes(item)){
    eastWindow(p,u,w,shop,side);return
  }
  const color=i=>hues[(seed+i+12+side)%6];
  p.box(u,1.297,.209,w-.112,1.424,.05,item==='yarn'?0x704346:0x293848);
  p.box(u,1.942,.29,w-.14,.049,.157,0xffd8a0,0,0,0,true);
  p.box(u,.597,.312,w-.074,.097,.39,wood);
  if(item==='game'){
    p.box(u,1.183,.309,.633,1.121,.361,color(2));
    p.box(u,1.362,.455,.58,.47,.153,ink);
    p.box(u,1.375,.54,.526,.374,.028,0x34446c,0,0,0,true);
    p.box(u,1.721,.445,.711,.159,.342,0xff9280,0,0,0,true);
    p.box(u,1.055,.494,.721,.13,.347,iron);
    for(const s of [-1,1]){
      p.box(u+s*.118,1.404,.566,.103,.089,.016,s<0?0xffd664:0x91ede0,0,0,0,true);
      p.ball(u+s*.171,1.149,.534,.052,.059,.052,0xf27844)
    }
    return
  }
  if(item==='bike'){
    for(const s of [-1,1]){
      const x=u+s*.301;
      for(let j=0;j<12;j++){
        const pt=i=>[x+.203*sin(i*Math.PI/6),.89+.203*cos(i*Math.PI/6),.346];
        p.rod(pt(j),pt(j+1),.031,cream)
      }
      p.rod([x,.89,.345],[u,1.175,.345],.036,color(1));
      p.rod([x,.89,.345],[u,.902,.345],.042,color(1))
    }
    p.rod([u-.082,1.186,.345],[u+.061,1.186,.345],.047,cream);
    p.rod([u+.3,.898,.348],[u+.237,1.351,.348],.027,color(1));return
  }
  for(let j=0;j<2;j++){
    const y=.898+j*.651;
    if(j)p.box(u,1.236,.342,w-.092,.066,.299,wood);
    const count=Math.max(1,floor((w-.112)/(item==='screen'?.68:item==='yarn'||item==='grocery'?.297:.554)));
    for(let i=0;i<count;i++){
      const x=u+(w-.17)*((i+.5)/count-.5),c=color(i+2*j);
      if(item==='screen')monitor(p,x,y,c,i);
      else if(item==='board'){
        p.box(x,y,.339,.456,.431,.073,0x297364);
        p.box(x,y,.391,.161,.191,.044,ink);
        for(let m=-2;m<=2;m++)p.box(x+.066*m,y-.18,.405,.042,.065,.024,brass);
        for(const s of [-1,1])p.box(x+.157*s,y+.03,.401,.061,.238,.027,c)
      }else if(item==='yarn'||item==='grocery'){
        p.ball(x,y-.113,.367,.131,.131,.118,c);
        if(item==='yarn')p.box(x,y-.11,.475,.11,.169,.018,cream);
        else p.box(x+.046,y+.014,.356,.093,.074,.042,0x798e47,0,0,.51)
      }else if(item==='glasses'){
        for(const s of [-1,1]){
          p.rod([x+s*.098,y,.34],[x+s*.098,y,.396],.102,c);
          p.rod([x+s*.098,y,.397],[x+s*.098,y,.414],.076,0x496078)
        }
        p.box(x,y+.032,.364,.081,.028,.033,brass);
        p.box(x,y-.164,.32,.024,.152,.041,cream)
      }else{
        p.cyl(x,y-.167,.366,.099,.153,cream,.181);
        p.cyl(x,y-.099,.366,.161,.026,0x6e3224);
        p.ball(x,y-.035,.366,.124,.088,.116,item==='cream'?c:0xffe7b3);
        if(item==='cream')p.ball(x-.027,y+.081,.364,.094,.094,.09,color(i+1));
        else for(const a of [-1,1])p.rod([x+.03*a,y-.08,.321],[x+.114+.04*a,y+.225,.317],.012,brass)
      }
    }
  }
}
export function roofTrim(k,f){
  const {x,z,width:w,depth:d,angle,index:i}=f.booth,p=face(k,x,z,angle);
  const copper=i%3?0x753b35:0x284955;
  p.box(0,f.h+.112,-d/2,w+.132,.22,d+.164,iron);
  p.box(0,3.554,.021,w+.114,.176,.351,copper);
  p.box(0,3.423,.218,w,.044,.078,0xffcc7a,0,0,0,true);
  for(const s of [-1,1]){
    p.box(s*(w/2-.09),f.h/2,0,.164,f.h,.178,copper);
    p.box(s*w*.5,3.52,-d/2,.167,.181,d,copper)
  }
  if(f.h>6){
    for(const s of [-1,1]){
      const u=s*w*.236;
      p.box(u,5.34,.091,w*.402,2.083,.171,iron);
      p.box(u,5.376,.193,w*.368,1.852,.063,(i+s)%4?0xefad72:0x455168,0,0,0,true);
      for(let j=-1;j<=1;j++)p.box(u+j*w*.083,5.39,.247,.058,1.954,.07,copper);
      p.box(u,5.818,.252,w*.388,.051,.073,copper);
      p.box(u,4.423,.325,w*.448,.107,.71,wood)
    }
    for(let j=-7;j<=7;j++)p.box(j*w*.061,4.786,.628,.036,.807,.045,iron);
    p.box(0,5.19,.624,w*.899,.071,.065,iron)
  }
  // Vent slats and conduit break up the end walls.
  const s=i%2?1:-1;
  p.box(s*(w/2+.044),2.49,-d*.666,.112,1.21,1.57,iron);
  for(let j=-3;j<=3;j++)p.box(s*(w/2+.115),2.49+j*.141,-d*.666,.064,.052,1.372,0xd4ad8f);
  p.box(s*(w/2+.067),1.72,-d*.31,.089,3.44,.094,brass)
}
