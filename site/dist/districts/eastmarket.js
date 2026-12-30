import {jaySign} from './jayangprints.js';
// Fictional street names and displays. A nearby OSM category influences the
// type of window, but does not identify the real shop or its owner.
import {eastRows} from './east-data.js';
import {face,wood,cream,brass,ink,iron,blade,strand,planter,storefront,canopy} from './streets.js';
import {shop,lantern} from './streetlife.js';
import {eastShop} from './eastshops.js';

export const destinations=[
  {zone:0,m:3113,title:'달고추 분식',key:'sindang',label:'신당 떡볶이 골목',spawn:[10606.68,2689.15,-1.427,.03],type:'snack',kind:16},
  {zone:1,m:5251,title:'종이별 작업실',key:'haengdang',label:'행당동 종이 공방',spawn:[12340.84,3544.72,-1.802,.03],type:'paper',kind:17},
  {zone:2,m:3108,title:'자양 온실',key:'jayang',label:'자양로 꽃집 거리',spawn:[16308.85,6279.65,-2.918,.03],type:'flower',kind:18},
  {zone:2,m:3453,title:'나루 도시락',key:'naru',label:'잠실대교 북단 도시락집',spawn:[16469.18,6568.71,-2.694,.03],type:'picnic',kind:19}
];
const host=b=>destinations.find(d=>d.m===b.metres&&d.zone===b.zone);
export const eastDoors=destinations.map(d=>{
  const [x,z,a]=eastRows.find(row=>row[5]===d.m&&row[6]===d.zone);
  return [x/10+1.75*Math.sin(a/10000),z/10+1.75*Math.cos(a/10000)]
});
export function reserved(x,z){
  // Preserve the walking and camera corridors from the two long approaches.
  if(z>6024&&z<6300&&Math.abs(x-16232.01-(z-6034.41)*.31427)<3.35)return true;
  if(x>10466&&x<10626&&Math.abs(z-2693.85+(x-10473.79)*.03495)<2.45)return true;
  if(x<10590||x>16500||z<2664||z>6605)return false;
  return eastDoors.some(([a,b])=>(a-x)**2+(b-z)**2<11.5**2)
}

const red=0xb53834,jade=0x24665c,gold=0xffc56c;
const roots=[
  '시장|초저녁|다홍|신당|초승달|오거리|부엌|다정|중앙|모퉁이|정든|서울|햇살|골목|새벽',
  '마조로|한양|교정|담벼락|여백|첫 장|청춘|쉬는 시간|오후|산책|행당|가을|한낮|풀잎|초록',
  '강바람|나루|능동|자양|햇빛|노을|하루|돌담|느티나무|보름달|갈대|건널목|샛별|강변|아침'
].map(s=>s.split('|'));
const counters=['떡볶이','꼬마김밥','어묵','만두','국수','도시락'];
const special=['오늘의 떡볶이','꼬마김밥 포장','따끈한 어묵','찐만두 한 판','잔치국수','한강 소풍'];
export function riceBox(p,x,y,z,kind=1){
  p.box(x,y+.025,z,.729,.076,.448,ink);
  p.box(x,y+.079,z,.681,.056,.394,0xf4d19a);
  for(let i=-2;i<=2;i++){
    const u=x+.127*i;
    if(kind===1||kind===5){
      p.rod([u,y+.171,z-.152],[u,y+.171,z+.071],.068,0x273939);
      p.rod([u,y+.171,z+.071],[u,y+.171,z+.079],.054,cream);
      p.rod([u,y+.171,z+.079],[u,y+.171,z+.085],.026,i%2?0xf77b35:0xeebd37);
      p.ball(u,y+.146,z+.134,.051,.038,.043,i>0?0xe86437:0xffc73c)
    }else if(kind===3){
      p.ball(u,y+.16,z,.065,.068,.137,cream);p.box(u,y+.2,z,.018,.063,.21,0xffd390)
    }else{
      p.rod([u,y+.118,z-.12],[u+.018,y+.142,z+.114],.044,0xe4542a)
    }
  }
}
export function pot(p,u,y,v,kind=0){
  p.cyl(u,y+.091,v,.304,.192,iron,.382);
  p.cyl(u,y+.19,v,.391,.036,cream);
  p.cyl(u,y+.21,v,.366,.028,kind===0?0xce3923:0xd79649);
  for(const s of [-1,1])p.box(u+s*.41,y+.126,v,.181,.062,.156,ink);
  for(let i=0;i<9;i++){
    const x=u+.237*Math.sin(2.4*i),z=v+.219*Math.cos(i*2.4);
    if(kind===2){
      p.rod([x,y+.219,z],[x+(x-u)*.56,y+.89,z+.036],.013,0xe7b778);
      for(let j=0;j<4;j++)p.box(x+(x-u)*.1*j,y+.267+j*.089,z,.104,.097,.061,j%2?0xf7c480:0xf5ae57,0,0,j%2?.32:-.32)
    }else{
      p.rod([x-.069,y+.244,z],[x+.067,y+.251,z+.056],.036,i%3?0xff9e53:0xffc77e);
      if(i%2===1)p.ball(x,y+.287,z,.049,.023,.032,0x61a63b)
    }
  }
}
export function bouquet(p,x,y,z,color,full=false){
  p.cyl(x,y+.175,z,.165,.337,full?jade:0x9d4c3e,.208);
  p.cyl(x,y+.32,z,.219,.046,brass);
  for(let i=0;i<(full?11:6);i++){
    const a=i*2.4,u=x+Math.sin(a)*.214,v=z+Math.cos(a)*.181,h=y+.618+.153*Math.cos(i*4.7);
    p.rod([x,y+.28,z],[u,h,v],.014,0x4c8451);
    p.ball(u,h-.127,v,.074,.117,.055,i%3?0x428055:0x7fa94e);
    p.ball(u,h,v,.093,.068,.091,i%3?color:cream);
    if(full){
      for(let j=0;j<5;j++)p.ball(u+.076*Math.cos(j*1.257),h+.075*Math.sin(j*1.257),v+.045,.062,.066,.051,i%3?color:cream);
      p.ball(u,h,v+.112,.043,.042,.04,0xffb544)
    }
  }
}
export function prints(p,x,y,z,i){
  const c=[0x2f6870,0xc26e44,0x754453,0x45678d][i%4];
  p.box(x,y,z,.48,.667,.046,cream);
  p.box(x,y+.04,z+.026,.429,.522,.019,c);
  p.rod([x+.084,y+.148,z+.04],[x+.084,y+.148,z+.049],.071,0xffd784);
  for(let j=0;j<5;j++){
    const h=.11+.154*(1+Math.sin(j*3.44+i))*.5;
    p.box(x+.079*(j-2),y-.2+h*.5,z+.046,.067,h,.023,0x28324a);
    p.box(x+.079*(j-2),y-.192+h*.6,z+.062,.039,.031,.014,gold,0,0,0,true)
  }
}
function specialty(k,f,b,name,type,n){
  const {x,z,angle,width:w,index:i}=b,p=face(k,x,z,angle);
  const flower=type==='flower',paper=type==='paper',meal=!flower&&!paper;
  const col=flower?jade:paper?0x305879:[red,0xad432d,0x884035,0x244c58][i%4];
  const banner=flower?'꽃다발':paper?'종이 공방':counters[n];
  p.box(0,1.729,-.055,w,3.46,.19,col);
  storefront(p,wood,0xffddaa);
  p.shade(0,w,1.23);
  for(const side of [-1,1]){
    const u=side*(w*.242+.458),width=(w-1.963)*.5;
    p.box(u,1.424,.091,width,1.988,.086,0x49323b);
    for(let j=0;j<6;j++)p.box(u-width*.5+(j+.5)*width/6,1.52,.155,width/6-.04,1.775,.036,meal?0xee985c:0xf7ca86,0,0,0,true);
    p.box(u,.425,.265,width,.85,.479,wood);
    for(let j=0;j<8;j++)p.box(u+width*((j+.5)/8-.5),.431,.513,width/8-.037,.699,.054,i%2?0x985b3d:0xba714a);
    p.box(u,.883,.48,width+.112,.087,.766,0xf2c284);
    if(meal){
      if(side<0){
        pot(p,u-.417,.931,.493,n%2?2:0);pot(p,u+.444,.931,.493,n%3?0:2)
      }else{
        for(const s of [-1,1]){
          riceBox(p,u+s*.404,.931,.544,n);
          p.box(u+s*.406,1.224,.434,.769,.063,.522,brass);
          riceBox(p,u+s*.404,1.265,.447,n===0?1:3)
        }
      }
      p.sign(side===1?special[n]:'포장 됩니다',u,1.997,.245,width*.88,.432,'#fff0cd','#873528');
      lantern(p,u+side*.672,2.195,.974,side>0?0xff7e47:gold)
    }else if(flower){
      for(let j=-1;j<=1;j++)bouquet(p,u+j*.591,.924,.477,[0xff7266,0xffcc5b,0xfe9cac][j+1],true);
      for(let j=0;j<8;j++){
        const x=u+width*(j/8-.44);
        p.rod([x,2.4,.445],[x,2.13+.12*Math.sin(j*2.1),.56],.026,0x517755);
        p.ball(x,2.18+.15*Math.sin(j*2.1),.56,.137,.181,.139,0x4c864a)
      }
      planter(p,u,1.098,.419,0xff9398)
    }else{
      for(let j=-1;j<=1;j++)prints(p,u+.577*j,1.359,.494,i+j+4);
      p.sign(side>0?'독립 출판':'오늘의 그림',u,1.981,.255,width*.886,.443,'#24314a','#fff1b4')
    }
  }
  p.box(0,3.02,.146,w-.033,.891,.22,ink);
  p.sign(name,0,3.023,.269,w-.214,.786,col,'#fff2ca',true);
  if(meal){
    p.box(0,2.576,.569,w+.153,.094,1.101,col);
    for(let j=0;j<11;j++){
      const x=w*((j+.5)/11-.5);
      p.box(x,2.348,1.068,w/11-.031,.458,.041,i%3?col:0xb4632a);
      p.box(x,2.173,1.095,w/11-.027,.053,.022,cream)
    }
  }else canopy(p,0,2.76,.151,w+.12,col,1.028,17);
  blade(p,banner.replace(' ','').split('').join('\n'),w*.405,3.945,.811,2.35,'#342638',flower?'#8ef8c4':paper?'#88d4ff':'#ff866d');
  strand(k,p.point(-w*.49,3.729,.724),p.point(w*.49,3.729,.724),.216,13,[gold,cream,paper?0x88deff:0xff9a77],.073);
  k.pool(x+Math.sin(angle),z+Math.cos(angle),angle,w*1.64,7,flower?0x8fe4bc:0xff9b5a)
}
function emblem(p,type,u){
  // Cut-out blade sign visible lengthwise down the street.
  const c=type==='paper'?0x64e4f0:type==='flower'?0x93efb3:0xff9351;
  p.box(u,4.56,.77,.133,.088,1.78,iron);
  for(const s of [-1,1]){
    const disc=(y,v,r,d,col)=>p.rod([u,y,v],[u+s*d,y,v],r,col,true);
    disc(4.044,1.03,.826,.071,c);disc(4.044,1.03,.751,.085,0x322d42);
    if(type==='flower'){
      for(let i=0;i<6;i++)disc(4.044+.333*Math.sin(i*1.047),1.03+.333*Math.cos(i*1.047),.192,.109,0xff98a6);
      disc(4.044,1.03,.209,.13,gold)
    }else if(type==='paper'){
      for(let i=0;i<5;i++){
        const xy=t=>[u+s*.12,4.044+Math.cos(t)*.543,1.03+Math.sin(t)*.543];
        p.rod(xy(i*2.5133),xy((i+1)*2.5133),.042,gold,true)
      }
    }else{
      p.box(u+s*.097,3.877,1.03,.045,.259,.712,0xf08056,0,0,0,true);
      p.box(u+s*.097,4.037,1.03,.045,.067,.949,cream,0,0,0,true);
      for(let j=-1;j<=1;j++)for(let m=0;m<4;m++){
        const at=n=>[u+s*.121,4.126+n*.086,1.03+j*.231+.049*Math.sin(n*1.8)];
        p.rod(at(m),at(m+1),.025,cream,true)
      }
    }
  }
  p.glow(u,4.035,1.06,3.21,c)
}
const tag=['꽃집','제과','사진실','커피','서점','화실','구두','수선','가방','필름','전파사','조명'];
export function marketFront(k,f){
  const b=f.booth,{x,z,angle,width:w,zone,trade,metres:m}=b;
  const vendor=host(b),i=b.local;
  const p=face(k,x,z,angle),base=roots[zone][(i*7+Math.floor(i/13))%15];
  const food=trade==='meal'&&(i%3===0||zone===0&&i%3===2)||trade==='grocery'&&i%2;
  const type=vendor?.type||(food?'snack':null);
  let panel;
  if(type){
    const n=type==='picnic'?5:vendor?0:(i*5+Math.floor(m/70))%6;
    panel={name:vendor?.title||base+' '+counters[n],item:type,caption:type==='flower'?'오늘의 꽃':special[n]};
    specialty(k,f,b,panel.name,type,n)
  }else{
    const n=trade==='coffee'?3:zone===2&&m===3100?4:(i*7+Math.floor(i/11))%12;
    const stock=eastShop(x,z,n);
    if(stock){
      const suffix=zone===2?tag[n]:stock.blade;
      stock.name=base+' '+suffix;
      if(trade==='coffee')Object.assign(stock,{name:base+' 커피',blade:'커피',caption:'오늘의 원두',item:'coffee',n:undefined});
      panel=stock;
      shop(k,x,z,angle,w,n,zone===0?5:8,true,stock)
    }else shop(k,x,z,angle,w,n,8)
  }
  if(vendor){
    const [a,b]=eastDoors[destinations.indexOf(vendor)];
    k.stalls.push({x:a,z:b,y:0,kind:vendor.kind,title:vendor.title,store:vendor});
    emblem(p,type,-w*.404);
    p.sign('어서 오세요',0,1.827,.193,.972,.317,'#264b47','#fff4ce',true);
    for(const side of [-1,1])p.glow(side*.741,2.382,.82,1.55,0xffaa55)
  }
  // Printed end panels are visible through gaps in the frontage.
  for(const side of [-1,1]){
    if((zone===0||zone===2)&&panel){jaySign(k,p,b,side,panel);continue}
    const u=side*(w*.5+.102);
    p.sign(vendor?.title||['신당 골목장','행당 예술길','자양 나루길'][zone],u,2.843,-b.depth*.44,b.depth*.71,.72,
      ['#803d30','#284451','#13483f'][zone],'#ffdd99',true,Math.sign(u)*Math.PI/2)
  }
}
