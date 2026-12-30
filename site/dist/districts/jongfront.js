import {riverChimes} from './fishchimes.js';
import {face,iron,wood,brass,cream,blade,planter} from './streets.js';
import {sealShop} from './jongseal.js';
import {displaySeal} from './sealshop.js';
import {west,east,bank,jongCrossings} from './jongno.js';
import {crossingLights} from './plazalights.js';

const pine=0x1a4944,ruby=0xab3326,night=0x292330,oak=0x633730,gold=0xffd991;
function brush(p,x,y,l){
  p.rod([x,y,.396],[x,y-l,.396],.05,0xe19b48);
  p.cyl(x,y-l,.396,.079,.15,night);
  p.cyl(x,y-l-.174,.396,.019,.237,cream,.084);
  p.cyl(x,y-l-.327,.396,.006,.12,night,.036);
  p.cyl(x,y+.04,.396,.072,.063,ruby)
}
function lantern(p,x,y){
  p.rod([x,y+.4,.887],[x,y+.761,.887],.027,night);
  p.ball(x,y,.887,.336,.472,.336,0xff7943,true);
  for(let i=-3;i<=3;i++)p.cyl(x,y+.136*i,.887,.391*Math.sqrt(1-(i*.27)**2),.022,0xc84423);
  for(const d of [-1,1])p.cyl(x,y+d*.464,.887,.18,.105,brass);
  p.cyl(x,y-.637,.887,.043,.277,ruby,.072);
  for(let j=-2;j<=2;j++)p.cyl(x+j*.032,y-.847,.887,.016,.296,0xeb7350,.022,true);
  p.glow(x,y,1.301,2.534,0xff923d)
}
function sealFront(k){
  const {target:[x,z],angle}=sealShop,p=face(k,x,z,angle);
  p.box(0,1.973,.052,14.047,3.953,.115,pine);
  p.box(0,1.853,.173,4.681,2.544,.193,wood);
  p.box(0,1.885,.274,4.443,2.324,.099,brass);
  displaySeal(k,p);
  p.box(0,.674,.379,4.92,.164,.847,oak);
  p.box(0,3.546,.183,5.66,.96,.138,oak);
  p.sign('종 로   낙 관 방',0,3.565,.274,5.328,.811,0x612d27,'#ffe09c',true);
  for(const d of [-1,1]){
    p.box(d*4.66,1.652,.106,3.873,2.858,.163,night);
    for(const u of [2.556,4.699,6.827]){
      p.box(d*u,2.04,.206,.194,4.081,.385,wood);
      p.box(d*u,.311,.258,.251,.621,.479,brass)
    }
    for(let i=0;i<12;i++){
      const a=d*(2.793+i*.337);
      p.box(a,3.555,.17,.284,.692,.157,0xe9b266,0,0,0,true);
      p.box(a,3.575,.283,.045,.668,.084,oak)
    }
    for(const y of [3.26,3.564,3.872])p.box(d*4.774,y,.277,4.063,.046,.091,oak);
    p.box(d*5.746,1.571,.227,1.619,2.765,.17,wood);
    p.box(d*5.746,1.78,.328,1.363,2.096,.064,gold,0,0,0,true);
    for(let j=-3;j<=3;j++)p.box(d*5.746+j*.165,1.762,.382,.041,2.052,.073,oak);
    p.sign(d===1?'인감\n제작':'필방\n문구',d*5.746,1.947,.432,1.014,1.26,ruby,'#ffedbc',true);
    p.box(d*3.61,.624,.283,1.976,.149,.669,brass);
    p.box(d*3.61,2.993,.287,1.976,.098,.598,gold,0,0,0,true);
    lantern(p,d*2.57,3.133);
    planter(p,d*6.412,.743,.322,0xf6948c,.128)
  }
  for(let j=0;j<7;j++)brush(p,-4.373+j*.249,2.799,1.178+.349*Math.sin(j*2.6));
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){
    const u=2.849+j*.306,h=.837+i*.893;
    p.cyl(u,h,.352,.121,.313,j%2?oak:ruby);
    p.cyl(u,h+.245,.352,.087,.186,brass);
    p.ball(u,h+.387,.352,.125,.125,.125,[0x7ec0a4,0xfbc577,0xdb4033][(i+j)%3],true)
  }
  p.box(3.613,1.577,.353,1.948,.094,.539,wood);
  p.box(0,4.142,.497,14.255,.225,1.283,night);
  for(let j=-29;j<=29;j++){
    const u=j*.242;
    p.rod([u,4.347,-.01],[u,4.147,1.175],.093,iron);
    p.rod([u,4.147,1.178],[u,4.143,1.241],.112,j%3===0?brass:0x585160)
  }
  p.box(0,4.01,1.137,14.23,.049,.062,gold,0,0,0,true);
  blade(p,'낙\n관',6.56,3.85,1.143,1.733,ruby,'#fff1b5');
  p.shade(0,14.21,1.16);k.pool(x,z,angle,13.71,6.229,0xffad67)
}
export function jongArt(k,owns){
  if(owns(...sealShop.target))sealFront(k);
  riverChimes(k,owns);
  for(const path of jongCrossings){
    const l=Math.hypot(path[1][0]-path[0][0],path[1][1]-path[0][1]);
    crossingLights(k,owns,path,l>16?2.39:1.942)
  }
}
export function jongPaving(g,x,z,size,paving){
  if(x>8040||x+size<7711||z>2440||z+size<2163)return;
  g.save();g.lineCap='round';g.lineJoin='round';g.setLineDash([]);
  const edges=z<2300?[west.slice(1,5),west.slice(5,7),west.slice(7,9),east.slice(1,3),east.slice(3,6)]:
    [bank.slice(2,4),bank.slice(4,7)];
  for(const path of edges){
    g.beginPath();for(const q of path)g.lineTo(...q);
    g.lineWidth=3.362;g.strokeStyle='#d6ab7f';g.stroke();
    g.lineWidth=3.017;g.strokeStyle=paving;g.stroke()
  }
  g.restore()
}

// Shop windows wrap the two blank north-facing corners. The pendants and
// rings use the existing instanced metal, glass and emissive batches.
const jewellers=[
  ['종로 은세공','은반지',0x234647,0x9beecb],
  ['비취 보석','목걸이',0x403554,0x95ddeb],
  ['한결 금방','순금',0x6d3041,0xffb87e],
  ['해월 진주','진주',0x394369,0xffdfcb],
  ['반지 공방','반지',0x663d33,0xffdc7d],
  ['소월 금은방','예물',0x174657,0xfca8aa]
];
function necklace(p,u,stone,pearls){
  p.box(u,.743,.289,.914,.168,.495,brass);
  p.cyl(u,1.364,.296,.524,1.087,night,.233);
  let last;
  for(let i=-6;i<=6;i++){
    const v=i/6,y=1.181+.62*v*v;
    const pt=[u+v*.301,y,.867-.225*v*v];
    if(pearls)p.ball(...pt,.057,.06,.056,stone,true);
    else if(last)p.rod(last,pt,.022,0xffd16d,true);
    last=pt
  }
  p.box(u,1.104,.885,.164,.164,.047,stone,0,0,.785,true);
  p.glow(u,1.105,.946,.737,stone)
}
function rings(p,u,stone){
  p.box(u,.764,.334,1.014,.228,.505,wood);
  for(let j=0;j<2;j++){
    const x=u+(j-.5)*.419,y=1.239+j*.22;
    p.rod([x,.87,.34],[x,y-.196,.34],.047,brass);
    p.rod([x,y,.241],[x,y,.478],.231,0xffc16e,true);
    p.rod([x,y,.478],[x,y,.488],.165,night);
    p.box(x,y+.241,.433,.158,.16,.135,stone,0,0,.785,true);
    p.glow(x,y+.241,.487,.813,stone)
  }
}
function goldWindow(k,x,z,angle,w,i){
  const [title,subtitle,color,stone]=jewellers[i],p=face(k,x,z,angle);
  p.box(0,1.89,.081,w-.024,3.78,.179,color);
  p.box(-.57,1.504,.183,w-1.524,2.075,.077,0x26192a);
  p.box(w/2-.697,1.35,.238,1.072,2.476,.139,brass);
  p.box(w/2-.698,1.42,.315,.936,2.156,.093,gold,0,0,0,true);
  p.sign(subtitle,w/2-.692,1.659,.371,.88,.451,color,'#ffedba',true);
  p.box(w/2-1.094,1.164,.408,.05,.413,.088,wood);
  for(let j=0;j<3;j++){
    const a=-.581+(j-1)*(w-1.779)/3;
    if(i%2===0)rings(p,a,stone);else necklace(p,a,stone,i===3);
    p.cyl(a,2.381,.726,.159,.151,brass,.088);
    p.ball(a,2.293,.726,.086,.062,.079,cream,true);
    p.glow(a,2.247,.861,1.29,gold)
  }
  for(const side of [-1,1]){
    p.box(side*(w/2-.092),1.924,.207,.105,3.855,.268,brass);
    p.box(0,3.142+side*.503,.267,w-.07,.052,.158,gold,0,0,0,true)
  }
  p.box(-.584,.556,.477,w-1.346,.126,.931,brass);
  p.box(0,3.862,.43,w,.182,1.088,iron);
  p.sign(title,0,3.131,.229,w-.482,.87,color,'#ffe4a4',true);
  if(i%2===0)blade(p,subtitle.split('').join('\n'),-w/2+.193,3.746,.812,1.628,color,'#ffeca6');
  k.pool(x,z,angle,6.469,5.826,stone)
}
export function jewelRow(k,f,s,angle,owns,occupied){
  let stock;
  if(f.id===1796100&&s.x===7723.8&&s.z===2223.5)stock=[0];
  else if(f.id===1800800&&s.x===7888.5&&s.z===2213.9)stock=[1,2,3,4,5,0];
  else if(f.id===13209700&&s.x===7906.3&&s.z===2151)stock=[4,5];
  else return false;
  stock.forEach((n,j)=>{
    const t=(j+.5)/stock.length,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))return;
    goldWindow(k,x,z,angle,s.l/stock.length,n);occupied.push([x,z])
  });
  return true
}
