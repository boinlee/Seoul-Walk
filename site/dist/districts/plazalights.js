import {spur} from './foxpath.js';
import {face,brass,cream} from './streets.js';
import {crossings} from './wangwalk.js';

const pine=0x20454a,mint=0x78ffda,ivory=0xffedaf;
const islands=[
  [11960.9,3171.4,.94],[11982.2,3188.7,.36],[11993.1,3209.9,.79]
];
// Two enamel faces read in opposite directions. The small flower boxes
// are on the refuge, outside both the road paint and the walking line.
function marker(k,x,z,angle){
  const p=face(k,x,z,angle);
  p.cyl(0,.133,0,.57,.258,pine,.53);
  p.cyl(0,.307,0,.51,.23,0x984934,.59);
  p.cyl(0,.446,0,.612,.068,brass);
  p.cyl(0,.482,0,.57,.043,0x462931);
  for(let j=0;j<23;j++){
    const a=j*2.4,r=.102*Math.sqrt(j+1),u=Math.cos(a)*r,v=Math.sin(a)*r;
    const h=.594+.13*Math.sin(j*3.72);
    p.ball(u,h,v,.154,.158,.152,j%2?0x46926d:0x26725b);
    p.ball(u,h+.155,v,.107,.086,.107,[0xffb171,0xffe8a9,0xf8717c,0xff9997][j%4]);
    p.ball(u,h+.221,v,.044,.036,.044,ivory,true)
  }
  p.cyl(0,2.09,0,.085,3.34,pine);
  for(const y of [.91,1.06,2.08,3.02,3.44,3.61])p.cyl(0,y,0,.128,.059,brass);
  p.box(0,2.55,0,2.19,.645,.176,pine);
  p.box(0,2.55,0,2.127,.57,.193,brass);
  for(const side of [-1,1]){
    p.sign(side===1?'시계탑  ↑':'8번 출구  ↑',0,2.55,side*.104,2.072,.523,side===1?'#205259':'#793a40','#ffeabe',true,side===1?0:Math.PI);
    p.rod([0,3.22,0],[side*.793,2.873,0],.031,brass);
    p.ball(side*1.083,2.55,0,.064,.082,.074,cream,true)
  }
  if(x===islands[1][0]){
    p.box(0,1.74,0,2.42,.612,.137,brass);
    for(const side of [-1,1])p.sign('별빛정원  '+(side===1?'→':'←'),0,1.74,side*.081,2.346,.54,'#533353','#ffefaa',true,side===1?0:Math.PI)
  }
  p.cyl(0,3.52,0,.24,.105,pine);
  p.ball(0,3.837,0,.296,.334,.296,ivory,true);
  p.cyl(0,4.109,0,.284,.136,pine,.079);
  p.ball(0,4.245,0,.075,.114,.075,brass);
  p.glow(0,3.834,0,2.73,0xffbb65);
  k.pool(x,z,angle,5.33,5.33,0xffbf74);
  p.wall(0,0,1.16,1.16,1.2)
}

export function plazaLights(k,owns,occupied){
  for(const [x,z,a] of islands){
    occupied.push([x,z]);
    if(owns(x,z))marker(k,x,z,a)
  }
  crossingLights(k,owns,spur.slice(0,2),1.47);
  for(const [n,path] of crossings.entries())crossingLights(k,owns,path,[1.55,2.39,2.39,1.92][n])
}
export function crossingLights(k,owns,path,w){
  const [x,z]=path[0],[u,v]=path.at(-1),l=Math.hypot(u-x,v-z);
  if(!owns((u+x)/2,(v+z)/2))return;
  const p=face(k,x,z,Math.atan2(u-x,v-z));
  // Flush reflectors follow the kerb. The centre stays clear for the
  // route arrows. The two rows of tactile studs are below the shoe sole.
  const count=Math.round(l/1.48);
  for(const side of [-1,1])for(let i=0;i<count;i++){
    const d=(i+.5)*l/count;
    p.box(side*w,.014,d,.147,.026,.48,pine);
    p.box(side*w,.034,d,.084,.018,.365,mint,0,0,0,true);
    if(i%2===0)p.glow(side*w,.059,d,.798,0x4edbba)
  }
  for(const d of [.18,l-.18]){
    p.box(0,.016,d,w*2-.22,.026,.503,0xe9a533);
    for(let j=-5;j<=5;j++){
      p.box(j*(w-.22)/5,.032,d,.041,.016,.358,0xffdc79)
    }
    p.box(0,.032,d+(d<1?.34:-.34),w*2,.019,.071,mint,0,0,0,true)
  }
}
