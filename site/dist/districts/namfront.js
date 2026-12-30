import {east,west,namCrossings,bakery} from './namwalk.js';
import {crossingLights} from './plazalights.js';
import {face,brass,cream,iron,wood,ink,blade,planter} from './streets.js';
import {paintedModel} from './waterfront.js';
import {diary} from '../journey.js';
import {ticketIndex} from './breadpass.js';
import {shop} from './streetlife.js';

export function namArt(k,owns){
  for(const path of namCrossings)crossingLights(k,owns,path,2.39)
}
export function namPaving(g,x,z,size,paving){
  if(x>6441||x+size<6210||z>5377||z+size<5267)return;
  g.save();g.lineCap='round';g.lineJoin='round';g.setLineDash([]);
  for(const path of [east.slice(1,3),[east[3],namCrossings[1][0]],east.slice(4,6),west.slice(1)]){
    g.beginPath();for(const q of path)g.lineTo(...q);
    g.lineWidth=3.36;g.strokeStyle='#dca56e';g.stroke();
    g.lineWidth=3.02;g.strokeStyle=paving;g.stroke()
  }
  g.restore()
}

const scarlet=0xae3430,blue=0x184657,gold=0xffd486;

function express(){
  return paintedModel(({box,tube,oval})=>{
    const wheel=(x,y,r)=>{
      tube([x,y,.109],[x,y,.172],r,ink,false,r,12);
      tube([x,y,.173],[x,y,.181],r*.73,brass,true,r*.73,12);
      tube([x,y,.182],[x,y,.189],r*.37,scarlet)
    };
    for(let j=0;j<3;j++){
      const x=-1.36+j*.776;
      box(x,.298,0,.728,.255,.268,[blue,scarlet,blue][j]);
      box(x,.423,0,.748,.058,.295,brass,true);
      for(const d of [-1,1])wheel(x+d*.209,.126,.119);
      box(x,.226,.147,.683,.045,.021,gold,true);
      box(x+.382,.243,0,.102,.045,.081,iron)
    }
    box(1.154,.249,0,1.09,.225,.309,scarlet);
    box(.843,.651,0,.391,.658,.328,blue);
    box(.841,.747,.173,.271,.29,.041,gold,true);
    box(.844,1.029,0,.577,.114,.423,scarlet);
    tube([.997,.562,0],[1.614,.562,0],.214,blue,false,.214,12);
    for(const x of [1.12,1.48,1.607])tube([x,.562,0],[x+.043,.562,0],.226,brass,true,.226,12);
    tube([1.427,.748,0],[1.427,1.058,0],.069,scarlet,false,.133,12);
    oval(1.649,.562,.019,.067,.117,.124,cream,true);
    wheel(.862,.207,.196);wheel(1.244,.179,.168);wheel(1.555,.149,.138);
    box(1.216,.192,.21,.765,.039,.035,cream,true)
  })
}
// Each carriage is loaded with one of three pastries. Keep the train and
// bread in the same coordinate system as the brass rail above the awning.
function pastry(kind){
  return paintedModel(({oval,box})=>{
    if(kind===0){
      oval(0,0,0,.31,.229,.174,0xe17b37,true);
      oval(0,.173,.024,.131,.064,.133,0x713129);
      for(let i=-2;i<=2;i++)oval(.068*i,.075+.029*Math.cos(i*2),.158,.019,.032,.017,cream,true)
    }else if(kind===1){
      oval(0,-.02,0,.284,.24,.154,0xeda94b,true);
      oval(0,.084,0,.183,.168,.126,0xc96a31,true);
      oval(0,-.098,.087,.265,.117,.071,0x903a27);
      for(let i=-1;i<=1;i++)box(i*.11,.041,.141,.031,.123,.028,cream,true,0,-.18)
    }else{
      oval(0,-.072,0,.297,.153,.162,0xfcaf62,true);
      oval(0,.006,.012,.291,.122,.163,cream,true);
      for(let i=-1;i<=1;i++){
        oval(i*.139,.135,.034,.092,.116,.097,0xfb4648,true);
        oval(i*.139,.222,.034,.074,.033,.062,0x74ad53)
      }
    }
  })
}
function rollingSign(k,p,angle){
  const train=express();
  k.group.add(train);train.rotation.y=angle;
  const loaves=[0,1,2].map(pastry);
  for(const bun of loaves)train.add(bun);
  let prev=-1;
  k.tick(t=>{
    train.position.set(...p.point(.915*Math.sin(t*.85),3.678,.578));
    const order=ticketIndex(diary.breadOrder)?diary.breadOrder:0;
    if(order===prev)return;
    prev=order;
    for(let i=0;i<3;i++)loaves[i].position.set(-1.36+((i+2-order)%3)*.776,.673,0)
  })
}
function breadFront(k,f){
  const {x,z,angle,width:w}=f.booth,p=face(k,x,z,angle);
  p.box(0,1.747,.098,w,3.5,.22,scarlet);
  p.box(0,1.444,.211,w-.298,2.506,.108,blue);
  p.box(.016,1.329,.294,1.146,2.602,.093,brass);
  p.box(.016,1.346,.349,.979,2.451,.064,wood);
  p.box(.016,1.677,.395,.792,1.526,.064,gold,0,0,0,true);
  p.sign('OPEN',.016,1.701,.449,.763,.329,blue,'#ffe2a0',true);
  p.box(-.377,1.079,.462,.063,.351,.071,cream);
  for(const d of [-1,1]){
    p.box(d*1.713,1.351,.287,1.935,2.139,.13,0x64382e);
    for(let j=0;j<3;j++){
      const y=.438+j*.58;
      p.box(d*1.706,y,.528,1.973,.112,.666,brass);
      p.box(d*1.706,y-.051,.853,1.949,.043,.033,gold,0,0,0,true);
      for(let u=0;u<4;u++){
        const a=d*(1.012+u*.461),col=[0xea8a35,0xffc075,0xde6a36][j];
        p.ball(a,y+.21,.613,.182,.153,.178,col,true);
        if(j===1){
          p.ball(a,y+.299,.62,.178,.075,.172,cream,true);
          p.ball(a,y+.409,.623,.081,.094,.083,0xf14e40,true)
        }else for(let m=-1;m<=1;m++)p.ball(a+m*.061,y+.289,.745,.018,.033,.019,cream,true)
      }
    }
    for(const u of [.677,1.709,2.739])p.box(d*u,1.374,.88,.048,2.153,.042,wood);
    p.box(d*1.708,2.326,.619,2.067,.105,.654,scarlet);
    p.sign(d===1?'갓 구운 밤빵':'딸기 크림빵',d*1.708,2.327,.962,1.949,.308,blue,'#ffde8d',true);
    p.box(d*2.848,1.343,.232,.169,2.69,.54,wood);
    p.rod([d*2.614,3.52,.648],[d*2.614,3.94,.648],.056,brass);
    p.ball(d*2.614,4.034,.648,.142,.154,.144,cream,true);
    p.glow(d*2.614,4.042,.651,1.9,gold)
  }
  p.box(0,2.988,.378,w+.138,.926,.697,blue);
  p.sign(bakery.name,0,2.99,.742,4.299,.716,blue,'#ffdfa1',true);
  for(const h of [2.57,3.407,3.633]){
    p.box(0,h,.569,w+.166,.056,.387,brass);
    if(h!==3.633)p.box(0,h,.774,w+.13,.023,.034,gold,0,0,0,true)
  }
  for(let i=-12;i<=12;i++)p.box(i*.231,3.519,.552,.116,.168,.301,wood);
  for(const d of [-1,1])for(let j=-1;j<=1;j++)p.ball(2.479*d,2.986+.242*j,.814,.079,.079,.071,cream,true);
  blade(p,'빵\n집',2.824,3.125,1.044,1.878,scarlet,'#ffedba');
  rollingSign(k,p,angle);
  p.shade(0,w,1.05);k.pool(x,z,angle,7.189,6.16,0xffaa4b)
}

// A hand-painted view of the station over the crossing. Draw once into
// the block's shared sign atlas, including the broad side wall of the shop.
function mural(g,w,h){
  g.save();g.scale(w/960,h/300);
  function rect(x,y,a,b,col){g.fillStyle=col;g.fillRect(x,y,a,b)}
  const sun='#ffeb9b',cream='#fff2c8',navy='#18334a',jade='#166059';
  function disk(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  const sky=g.createLinearGradient(0,0,0,210);
  sky.addColorStop(0,'#6960a8');sky.addColorStop(.59,'#f19082');sky.addColorStop(1,'#ffce85');
  rect(0,0,960,300,sky);disk(734,98,67,sun);
  for(let j=0;j<26;j++){
    const x=j*37,y=157+Math.cos(j*1.92)*32;
    rect(x,y,38,91,j%2?'#77577b':'#865772');
    for(let r=0;r<3;r++)rect(x+6+r*9,y+7,5,8,sun)
  }
  for(const [x,y] of [[564,39],[837,73],[520,58],[791,46]]){
    g.beginPath();g.moveTo(x-15,y);g.lineTo(x,y+6);g.lineTo(x+13,y-3);g.lineWidth=4;g.strokeStyle=navy;g.stroke()
  }
  rect(0,205,960,95,jade);
  for(let j=0;j<10;j++){
    const x=j*103;
    rect(x+9,217,7,83,navy);rect(x+11,217,96,7,navy);
    for(const s of [1,-1]){
      g.beginPath();g.moveTo(x+10,s>0?221:292);g.lineTo(x+108,s>0?292:221);g.lineWidth=7;g.strokeStyle=navy;g.stroke()
    }
  }
  for(let j=0;j<4;j++){
    const x=112+j*190;
    rect(x,129,186,76,cream);rect(x,140,186,41,'#274a73');
    rect(x,186,186,7,'#de5335');
    for(let k=0;k<6;k++){
      rect(x+9+k*29,147,20,25,k%3===1?sun:'#ffb96a');
      if(k%3===1){rect(x+7+k*29,142,24,57,'#b49b91');rect(x+11+k*29,147,16,27,cream)}
    }
    rect(x+15,124,67,6,navy);rect(x,198,186,10,navy)
  }
  for(const d of [0,1])for(let j=0;j<65;j++){
    const a=Math.sin(j*13.36)*46,x=d?911+a:46+a,y=125+104*Math.cos(j*2.9);
    disk(x,y,16+6*Math.cos(j*1.75),['#cc462c','#ec6a20','#f6a623','#ffca40'][j%4])
  }
  g.font='900 57px "Noto Serif CJK KR",serif';g.fillStyle=cream;
  g.fillText('남 영 역 의  저 녁',159,89);
  g.restore()
}
function wall(k,p,angle){
  p.box(0,2.16,.105,11.76,4.336,.212,blue);
  p.box(0,2.192,.228,11.207,3.754,.082,brass);
  k.sign('남영역의 저녁',...p.point(0,2.197,.284),10.96,3.512,angle,null,null,true,mural);
  for(let i=-2;i<=2;i++){
    p.box(i*2.4,4.341,.443,.112,.117,.89,iron);
    p.box(i*2.4,4.285,.853,.842,.149,.241,blue);
    p.box(i*2.4,4.191,.853,.749,.065,.189,gold,0,0,0,true);
    p.glow(i*2.4,4.09,.857,1.739,gold);
    const [x,,z]=p.point(i*2.4,0,.662);k.pool(x,z,angle,3.316,5.861,0xffaa6a)
  }
  for(const d of [-1,1])planter(p,d*5.365,.833,.471,0xe78a46)
}
function timepiece(k,p,angle,u,y,r,moving){
  for(const [d,w,col] of [[.301,1,ink],[.373,.935,brass],[.425,.854,cream]])
    p.rod([u,y,d-.11],[u,y,d],w*r,col,col===cream);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    p.box(u+.746*r*Math.sin(a),y+.746*r*Math.cos(a),.448,.039*r,.121*r,.043,blue,0,0,-a)
  }
  for(const i of [0,1]){
    const l=(i?.702:.48)*r,col=i?scarlet:blue;
    if(!moving){
      const a=u*(i?1.8:3.28);
      p.rod([u,y,.473],[u+l*Math.sin(a),y+l*Math.cos(a),.473],.029,col);continue
    }
    const hand=paintedModel(q=>q.box(0,l*.42,0,i?.045:.076,l*1.113,.034,col));
    hand.position.set(...p.point(u,y,.487+i*.044));k.group.add(hand);
    k.tick(()=>hand.rotation.set(0,angle,-Math.PI*2*k.climate.minutes/(i?60:720),'YXZ'))
  }
  p.rod([u,y,.467],[u,y,.591],.078*r,brass)
}
function watchmaker(k,p,angle){
  p.box(0,2.02,.087,12.436,4.058,.19,0x285953);
  for(let j=-2;j<=2;j++){
    const u=j*2.39;
    p.box(u,1.506,.189,2.244,2.549,.102,wood);
    p.box(u,1.525,.249,2.096,2.398,.063,ink);
    if(j===0){
      p.box(u,1.443,.337,1.237,2.484,.143,gold,0,0,0,true);
      p.sign('수 리',0,1.313,.42,1.106,.53,blue,'#ffe1a2',true)
    }else{
      timepiece(k,p,angle,u,1.735,.779,false);
      p.box(u,.719,.541,2.182,.106,.713,brass);
      for(const d of [-1,0,1]){
        p.box(u+.626*d,.562,.367,.468,.174,.085,cream,0,0,0,true);
        p.box(u+.626*d,.785,.62,.38,.062,.186,wood)
      }
      p.glow(u,2.253,.6,1.764,gold)
    }
    p.box(u,2.762,.432,2.383,.102,.934,brass);
    p.box(u,2.69,.862,2.269,.057,.084,gold,0,0,0,true);
    p.box(u+1.186,1.403,.266,.115,2.811,.24,brass)
  }
  p.sign('남 영    시 계 점',0,3.345,.246,6.738,.95,0x19413e,'#ffdda0',true);
  p.box(0,4.027,.438,12.657,.154,1.075,iron);
  timepiece(k,p,angle,0,5.583,1.553,true);
  for(const d of [-1,1]){
    p.sign(d<0?'태엽 시계':'손목 시계',d*4.692,3.315,.23,2.566,.788,wood,'#ffedcb',true);
    blade(p,'시\n계',d*6.05,3.389,1.251,1.932,blue,'#ffedba');
    planter(p,d*5.642,1.081,.366,0xfc8956)
  }
  p.shade(0,12.56,1.078)
}
export function namWindow(k,f,s,angle,owns,occupied){
  const stock=f.id===16427400&&s.x===6385?travel:
    f.id===20153500&&s.x===6448.7?stationery:null;
  if(stock){
    stock.forEach(([name,item,blade,caption,n],i)=>{
      const t=(i+.5)/stock.length,x=s.x+t*s.dx,z=s.z+t*s.dz;
      if(!owns(x,z))return;
      const seed=i*11+7;
      shop(k,x,z,angle,s.l/stock.length,seed%12,5,true,{name,item,blade,caption,n,yongsan:true,seed});
      occupied.push([x,z])
    });
    return true
  }
  const picture=f.id===16427500&&s.x===6392.4;
  if(!picture&&!(f.id===20153600&&s.x===6445))return false;
  // The first eight metres of the east wall are behind an existing stall.
  const t=picture?.5:1-6.37/s.l,x=s.x+s.dx*t,z=s.z+s.dz*t;
  if(owns(x,z)){
    const p=face(k,x,z,angle);
    if(picture)wall(k,p,angle);else watchmaker(k,p,angle);
    occupied.push([x,z]);k.pool(x,z,angle,11.765,6.578,0xffb767)
  }
  return true
}

// Four consecutive booths used to have the same dinner display. Retain
// the fitted stall footprints and vary the stock across the two corners.
const travel=[
  ['여행 가방 수선','bag','가방','손잡이 손질'],
  ['갈월 사진관','camera','사진','필름 인화'],
  ['숙대 앞 꽃수레','flower','꽃집','한 송이 꽃',8]
];
const stationery=[['은하 문구','book','문구','여행 수첩',4],['밤별 화방','print','화방','작은 그림',10]];
const counterGoods={
  143:['오늘의 과일','grocery','과일','제철 한 상'],
  144:['기찻길 음반','record','음반','재즈 음반',0],
  145:['남영 로스터리','coffee','커피','오늘의 원두'],
  149:['마지막 책방','book','책방','여행 책자',4],
  156:['용산 전파사','radio','수리','라디오 수리']
};
export function namCounter(k,f){
  const {index,x,z,angle,width}=f.booth;
  if(index===146){breadFront(k,f);return true}
  const goods=counterGoods[index];if(!goods)return false;
  const [name,item,blade,caption,n]=goods;
  shop(k,x,z,angle,width,index%12,5,true,{name,item,blade,caption,n,yongsan:true,seed:index%83});
  return true
}
