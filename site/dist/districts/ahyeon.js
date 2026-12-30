import {lanternShops,lanternFront} from './lanternshops.js';
// A student shopping street gives way to a residential hill and an art lane.
// These little houses are game scenery in gaps, never replacements for OSM.
import {face,ink,iron,brass,cream,wood,planter,blade,storefront,display,strand} from './streets.js';
import {shop,lantern} from './streetlife.js';
import {mountThread} from './threadart.js';
import {pearFront} from './pear.js';
import {westShop} from './westshops.js';

const hosts=new Map([[2531,[6,10,'배꽃 리본 가게']],[3664,[9,11,'북아현 그림방']]]);
const paint=[0xa74249,0x486580,0xd3854f,0x498078,0x813951,0x64455b];
const salonNames=['배꽃 미용실','살롱 오후','이화 헤어','구름 파마','아현 이발관','노을 미장원','햇살 미용실','한결 머리방'];
export function studioDoor(f){
  const b=f.booth;
  if(b?.ahyeon&&hosts.has(b.metres))return [b.x+2*Math.sin(b.angle),b.z+2*Math.cos(b.angle)]
}

function salon(p,w,i,ewha){
  const tone=ewha?0xb75f75:0x317275;
  p.box(0,1.7,.033,w,3.4,.117,tone);
  storefront(p,iron);
  p.box(0,2.989,.18,w-.31,.835,.21,cream);
  p.sign(salonNames[(ewha?0:4)+Math.floor(i/7)%4],0,2.992,.301,w-.42,.75,'#4a2d46','#ffc687',true);
  blade(p,'헤\n어',w*.401,3.818,.76,1.73,'#662a42','#ffd2bf');
  for(const s of [-1,1]){
    const u=w*.308;
    p.box(s*u,1.317,.122,w*.321,2.239,.085,0xe9b38e,0,0,0,true);
    // High arched mirrors with brass bezels and paired vanity bulbs.
    for(const [z,r,c] of [[.198,.597,brass],[.228,.53,0x8bb5bb]]){
      p.rod([s*u,1.657,z],[s*u,1.657,z+.027],r,c,true);
      p.box(s*u,1.311,z,r*2,.733,.042,c,0,0,0,true)
    }
    for(let j=0;j<4;j++)for(const d of [-1,1])p.ball(s*u+d*.688,1.175+j*.29,.231,.058,.058,.048,cream,true);
    p.box(s*u,.948,.354,1.866,.091,.411,wood);
    p.cyl(s*u,.317,.797,.103,.609,iron);
    p.cyl(s*u,.056,.797,.287,.065,ink);
    p.box(s*u,.554,.754,.662,.243,.648,tone);
    p.box(s*u,.837,1.036,.679,.477,.139,tone,0,.124);
    for(let j=0;j<3;j++){
      const x=s*(u+.38+j*.17);
      p.cyl(x,1.105,.359,.067,.214,paint[(i+j)%6]);
      p.cyl(x,1.241,.359,.029,.082,cream)
    }
  }
  // Blue and pink helical barber pole outside the window.
  p.box(-w*.412,2.52,.435,.074,.071,.85,ink);
  for(let j=0;j<9;j++)p.cyl(-w*.412,1.432+j*.118,.82,.127,.118,[0xff3764,cream,0x63ddff,cream][j%4],.127,true);
  p.glow(-w*.412,1.882,.861,1.72,0xff726e)
}

function home(p,w,d,h,i){
  const color=paint[i%6],back=i%3?0x964f41:0xad715d;
  p.box(0,1.72,.044,w-.14,3.435,.114,back);
  const s=i%2?1:-1,door=-s*w*.286;
  p.box(door,1.202,.138,1.498,2.41,.094,ink);
  p.box(door,1.177,.203,1.276,2.254,.067,color);
  for(let j=0;j<4;j++)p.box(door,1.257+j*.243,.251,.939,.137,.057,0xffc476,0,0,0,true);
  p.rod([door+.487,.843,.296],[door+.487,1.256,.296],.028,brass);
  p.box(door,.112,.415,1.717,.224,.765,iron);
  p.box(door,2.618,.453,2.046,.159,1.061,iron,0,.132);
  p.shade(door,2.1,1.041);
  p.sign(String(i%83+1)+'–'+(i%7+1),door,2.927,.159,.589,.327,'#234872','#f9eed3');
  const u=s*w*.177;
  display(p,u,w*.412,color,i%5?0xffce84:0x64516c);
  for(let j=-2;j<=2;j++)p.box(u+j*w*.085,1.654,.235,.072,1.454,.066,wood);
  p.box(u,.702,.33,w*.472,.24,.522,0xa96543);
  for(let j=-5;j<=5;j++){
    p.ball(u+j*w*.038,.918,.299,.177,.149,.136,j%2?0x979f53:0x4a704f);
    if(j%2)p.ball(u+j*w*.038,1.04,.337,.099,.09,.091,i%2?0xff97b1:0xffc552)
  }
  lantern(p,door+.954*s,2.198,.541);
  if(i%4===0)planter(p,s*w*.408,.542,.387);
  // Capped gable, weather strips and an attic vent at either end.
  const rise=.937,run=d/2+.22,angle=Math.atan2(rise,run);
  for(const side of [-1,1]){
    const extent=Math.hypot(run,rise);
    p.box(0,h+.175+rise/2,-d/2+side*run/2,w+.442,.176,extent+.091,iron,0,side*angle);
    for(let j=-5;j<=5;j++)p.box(j*w*.096,h+.298+rise/2,-d/2+side*run/2,.049,.076,extent+.094,ink,0,side*angle);
    for(let j=0;j<6;j++)p.box(side*w*.496,h+.246+.146*j,-d/2,.127,.151,(6-j)*run/3,back)
  }
  p.box(0,h+1.211,-d/2,w+.53,.144,.22,color)
}

function art(p,w,i){
  // A framed exhibition on the side wall. The printed mats face pedestrians
  // approaching from either end of the block.
  for(const s of [-1,1]){
    const v=-2.23;
    p.box(s*(w/2+.116),1.859,v,.146,2.685,1.881,cream);
    p.box(s*(w/2+.207),1.956,v,.068,2.096,1.651,paint[(i+s+6)%6]);
    p.rod([s*(w/2+.241),2.403,v-.313],[s*(w/2+.256),2.403,v-.313],.35,0xffd786,true);
    for(const a of [-1,1])p.box(s*(w/2+.255),1.438,v+a*.318,.056,.269,1.025,a<0?0x457476:0x255066,0,.52*a);
    p.box(s*(w/2+.142),3.246,v,.351,.061,1.985,brass);
    p.box(s*(w/2+.288),3.197,v,.092,.048,1.953,0xffc678,0,0,0,true)
  }
}
export function westFrontage(k,f){
  const {x,z,angle,width:w,depth:d,index:i,metres:m}=f.booth,p=face(k,x,z,angle);
  const ewha=m<2730,residential=m>=2730&&m<3500;
  const host=hosts.get(m),lamp=!residential&&!ewha&&lanternShops.get(x);
  mountThread(k,f);
  if(residential&&i%4!==1){
    home(p,w,d,f.h,i);
    k.pool(x,z,angle,5.1,6.24,0xffba63);
    return
  }
  if(!host&&!lamp&&!residential&&i%7===1){
    salon(p,w,i,ewha);k.pool(x,z,angle,6.92,7,0xff6a80)
  }else{
    const themes=ewha?[6,3,7,8,10,5,6,4,9,7,8,11,3]:residential?[8,4,3,10,5]:[9,0,11,5,8,4,10,3,1,7,6,2,4];
    const n=lamp?lamp.n:host?host[0]:themes[(i+Math.floor(i/14))%themes.length];
    const stock=lamp||westShop(x,z,n);
    if(host){
      stock.name=host[2];stock.blade=ewha?'리본':'그림';stock.ribbon=ewha;
      stock.caption=ewha?'배꽃 리본':'그림 엽서';
      const [u,v]=studioDoor(f);k.stalls.push({x:u,z:v,y:0,kind:host[1],title:stock.name,
        ribbon:ewha?{angle,at:(a,b)=>[x+a*Math.cos(angle)+b*Math.sin(angle),z-a*Math.sin(angle)+b*Math.cos(angle)]}:null});
      if(ewha)pearFront(k,p,w,angle);
      else{
        p.box(0,3.984,.291,3.537,.599,.146,iron);
        p.sign('동네 수채화 전시',0,3.989,.373,3.457,.536,'#723752','#fff9b2',true)
      }
    }
    shop(k,x,z,angle,w,n,7,i%4!==0||!!host,stock);
    if(lamp)lanternFront(k,p,angle,w,lamp,d);
    else if(!ewha&&!residential&&i%3)art(p,w,i)
  }
  if(!host&&!lamp&&i%3!==0)strand(k,p.point(-w*.48,4.326,.717),p.point(w*.48,4.326,.717),.481,10,
    ewha?[0xff95be,cream,0xf6ad59]:[0x82efe0,0xffad5d,cream],.063)
}
