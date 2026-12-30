import {face,cream,iron,brass,strand,planter} from './streets.js';
import {posts,shadeTrees,benchSpot,counter,tethered,flowerBeds,crosswalk} from './kitepath.js';
import {shield} from './kitepaper.js';
const teal=0x174448,red=0x963d3d,gold=0xffdf94,mint=0x70ffda,ink=0x283449;
const {PI}=Math;

// A glazed upper workshop around three measured sides of the same corner.
// The kites and the framing stay attached to their bays across tile seams.
export function transom(k,p,w,j,wall,angle){
  const color=j%3===0?teal:j%3===1?red:ink;
  p.box(0,5.031,.046,w+.077,3.21,.112,color);
  for(let i=-2;i<=2;i++){
    const u=w*i*.187;
    p.box(u,5.02,.137,w*.175,2.757,.051,(i+j+2)%4?0xffc688:0x966053,0,0,0,true);
    p.box(u,5.819,.201,w*.184,.062,.056,iron);
    p.box(u,4.786,.201,.044,2.32,.056,iron)
  }
  p.box(0,3.537,.414,w+.08,.138,.961,brass);
  p.box(0,6.663,.324,w+.08,.29,.727,color);
  p.box(0,6.552,.737,w+.074,.055,.047,gold,0,0,0,true);
  for(const s of [-1,1]){
    p.rod([s*w*.43,5.897,.277],[s*w*.43,6.701,1.03],.045,brass);
    p.box(s*w*.468,4.119,.674,.085,1.21,.096,color)
  }
  for(const y of [3.79,4.05,4.383])p.box(0,y,.674,w*.938,.055,.059,color);
  if(wall===4348.6&&j===0){
    p.box(0,7.94,.142,w*.958,2.177,.257,teal);
    p.box(0,7.94,.304,w*.911,1.969,.106,brass);
    p.sign('성수 연 공방',0,7.94,.381,w*.883,1.851,'#183e4a','#ffdf91',true);
    for(const t of [-1,1]){
      p.box(t*1.99,1.864,.732,1.696,2.157,.21,teal);
      shield(k,...p.point(t*1.99,1.853,1.159),angle,0,.16*t,.716,t>0?0:1)
    }
  }else if(j%2===0||wall===4312.7){
    shield(k,...p.point(0,5.128,1.047),angle,-.08,.247*Math.sin(j*4.325),.866,j%3)
  }else{
    for(const s of [-1,1])planter(p,s*w*.309,.712,.369,0xff8564,3.641)
  }
  if(j%2===0)strand(k,p.point(-w*.49,6.719,.793),p.point(w*.49,6.719,.793),.482,9,[0xff9e76,gold,mint],.066)
}
function pole(k,x,z,a,title,sub,shade,side){
  const p=face(k,x,z,a);
  p.cyl(0,.136,0,.364,.267,iron,.283);p.cyl(0,2.04,0,.098,4.08,teal);
  for(const h of [.33,1.927,3.299,3.88])p.cyl(0,h,0,.132,.102,brass);
  p.ball(0,4.137,0,.258,.303,.258,gold,true);p.glow(0,4.121,0,2.808,0xffb86e);
  p.cyl(0,4.406,0,.333,.133,teal,.071);
  for(const [y,text,c,w] of [[2.827,title,shade,3.21],[2.196,sub,'#754439',2.751]]){
    p.box(0,y,0,w,.626,.174,teal);
    p.box(0,y,.099,w-.065,.551,.064,brass);
    p.sign(text,0,y,.141,w-.14,.501,c,'#fff9d3',true);
    p.sign(y>2.5?'성동교 남단':z>4350?'숲 우체국 ↑':z>4300?'성동교 ↑':'광나루로',0,y,-.097,w-.106,.529,c,'#fff3cf',true,PI)
  }
  p.rod([0,3.61,0],[side*1.77,3.61,0],.038,brass);
  p.rod([side*1.667,3.61,0],[side*1.667,3.39,0],.019,brass);
  shield(k,...p.point(side*1.692,2.936,.17),a,0,.24*side,.4,side<0?1:0);
  k.pool(x,z,a,4.994,5.638,0xffb584);p.wall(0,0,.626,.626,2.2)
}
export function crossingMarket(k,owns,occupied,bench){
  // The open diagonal between the camera and the river is the flight path.
  // Shade the rest stop on its south side, along the curve of the cycleway.
  for(const [x,z,size,kind] of shadeTrees){
    occupied.push([x,z]);if(!owns(x,z))continue;
    k.tree(x,z,size,kind);k.shadow(x,.025,z,3.4,2.8);
    const p=face(k,x,z,.045);
    p.cyl(0,.093,0,.658,.166,teal);
    p.cyl(0,.182,0,.647,.052,brass);
    p.cyl(0,.212,0,.571,.037,0x523e38);
    for(let i=0;i<15;i++){
      const a=i*PI*2/15;
      p.ball(.56*Math.cos(a),.251,.56*Math.sin(a),.051,.054,.051,gold,true)
    }
  }
  occupied.push(benchSpot);
  if(owns(...benchSpot)){
    const p=face(k,...benchSpot,1.616);
    bench(p);p.wall(0,0,1.9,.56,1.09);
    for(const side of [-1,1])planter(p,side*1.46,.019,.424,0xf56567)
  }
  occupied.push(counter);
  if(owns(...counter))kiteStall(k,face(k,...counter,-2.012));
  flyingPaper(k,owns,occupied);
  for(const [x,z,angle,main,sub,c,d] of posts){
    occupied.push([x,z]);if(owns(x,z))pole(k,x,z,angle,main,sub,c,d)
  }
  // Follow the actual 53 m crossing. No arch or posts in the traffic lanes.
  const [[x0,z0],[x1,z1]]=crosswalk;
  const p=face(k,x0,z0,Math.atan2(x1-x0,z1-z0)),l=Math.hypot(x1-x0,z1-z0);
  for(let i=0;i<35;i++){
    const v=(i+.5)*l/35,[x,,z]=p.point(0,0,v);
    if(!owns(x,z))continue;
    for(const s of [-1,1]){
      const u=s*2.411;
      p.box(u,.014,v,.175,.022,.638,ink);
      p.box(u,.033,v,.103,.021,.508,mint,0,0,0,true);
      if(i%2===0)p.glow(u,.048,v,.775,0x65ffbd)
    }
  }
  for(const v of [.21,l-.21]){
    const [x,,z]=p.point(0,0,v);
    if(!owns(x,z))continue;
    p.box(0,.021,v,4.65,.033,.549,0xeaa53c);
    p.box(0,.045,v+(v<1?.332:-.332),4.72,.023,.11,mint,0,0,0,true);
    for(let i=-9;i<=9;i++)p.box(i*.234,.046,v,.032,.021,.337,gold)
  }
  // A low ribbon of flowers leads round the corner on the landing.
  for(const [x,z] of flowerBeds){
    occupied.push([x,z]);
    if(!owns(x,z))continue;
    const f=face(k,x,z,-.189);
    f.box(0,.242,0,1.177,.484,.649,teal);f.box(0,.465,0,1.191,.072,.701,brass);
    for(let i=-2;i<=2;i++){
      k.bud(...f.point(.209*i,.566,0),.249,.241,.339,i%2?0x5f864c:0x398275);
      k.bud(...f.point(.209*i,.731,.13*Math.sin(i*9)),.149,.118,.15,i%2?0xff9a76:gold,true)
    }
    f.wall(0,0,1.18,.67,1.02)
  }
}

// The wooden rack faces the red cycleway. Display a real set of bamboo
// frames, winding reels and dyed paper rather than a repeated shop texture.
function kiteStall(k,p){
  p.box(0,.127,0,4.83,.242,1.97,0x7b4032);
  p.box(0,.591,.155,4.526,.765,1.428,0x195250);
  p.box(0,1.02,.144,4.803,.159,1.581,brass);
  for(let j=-8;j<=8;j++)p.box(j*.258,.536,.888,.224,.609,.053,j%2?0x934b32:0xb66a44);
  p.sign('손으로 만든 방패연',0,.611,.964,2.97,.548,'#173b4a','#ffdb87',true);
  for(const s of [-1,1]){
    p.cyl(s*2.162,1.799,-.509,.079,3.576,teal);
    p.ball(s*2.162,3.61,-.509,.13,.172,.13,gold,true);
    p.rod([s*1.963,3.217,-.503],[s*1.963,2.77,.696],.063,brass);
    planter(p,s*2.718,.52,.511,0xf56252)
  }
  for(let j=-6;j<=6;j++){
    p.box(j*.369,3.106,-.021,.366,.099,1.493,j%2?0xffefc6:0xa84339,0,.216);
    p.box(j*.369,2.856,.708,.366,.258,.073,j%2?0xffefc6:0xa84339);
    p.ball(j*.369,2.73,.714,.182,.11,.058,j%2?0xffefc6:0xa84339)
  }
  for(let j=0;j<3;j++){
    const u=(j-1)*1.424;
    shield(k,...p.point(u,2.036,-.014),-2.012,-.05,.149*(j-1),.59,j);
    for(let i=-1;i<=1;i++){
      const x=u+i*.34;
      p.cyl(x,1.328,.59,.118,.411,[0x5b97bc,0xff9167,0xffc56f][(i+1+j)%3]);
      for(const y of [1.142,1.518])p.cyl(x,y,.59,.146,.044,brass)
    }
  }
  strand(k,p.point(-2.23,2.863,.817),p.point(2.23,2.863,.817),.198,11,[gold,cream],.062);
  p.wall(0,.15,4.66,1.593,1.91);p.shade(0,4.941,1.01);
  const [x,,z]=p.point(0,0,1);k.pool(x,z,-2.012,6,5.4,gold)
}

// Three tethered demonstration kites above the dry refuge. Each kite
// and its string are disposed with their own 48 m street cell.
function flyingPaper(k,owns,occupied){
  for(const [j,[x,z,h,dx,dz]] of tethered.entries()){
    occupied.push([x,z]);
    if(!owns(x,z))continue;
    const p=face(k,x,z);
    p.cyl(0,.352,0,.462,.734,teal,.37);
    p.cyl(0,.722,0,.379,.082,brass);p.ball(0,.899,0,.192,.222,.192,gold,true);
    const radius=1.03+.127*j,ry=.278-.276*j,roll=.335*(j-1);
    shield(k,x+dx,h,z+dz,ry,-.076,roll,radius,j);
    for(let i=0;i<10;i++){
      const point=t=>[t*dx+.481*Math.sin(t*PI),.941+(h-.941)*t-.723*Math.sin(PI*t),t*dz-.262*Math.sin(t*PI)];
      p.rod(point(i/10),point((i+1)/10),.017,0xeab55d,true);
      if(i%2===0){
        p.ball(...point((i+.5)/10),.069,.084,.069,cream,true);
        p.glow(...point((i+.5)/10),.897,0xffc674)
      }
    }
    p.wall(0,0,.874,.874,1.17);k.pool(x,z,0,4,4,gold)
  }
}
