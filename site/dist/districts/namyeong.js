// © OpenStreetMap contributors. The six bridge axes in the packed map's
// metre grid are ways 380059561/558/556/533/540/541, ordered west to east.
// Vertical clearances, paint, the rolling stock and its timetable are art.
import {paintedModel} from './waterfront.js';
import {face,cream,iron,ink} from './streets.js';
const spans=[
  [6277.4,5340.5,6277.6,5372.1],[6282,5340.2,6281.8,5371.2],
  [6286.2,5338.4,6286.5,5370.3],[6290.7,5337.4,6290.8,5369.5],
  [6294.6,5336.6,6294.9,5368.6],[6305,5341.7,6305,5366.6]
];
const blue=0x254379,teal=0x33716f,rust=0xdf5c43,lit=0xffe1a2;
export const underpass=(x,z)=>x>6268&&x<6318&&z>5325&&z<5383;

export function carriage(band=blue,stripe=rust){
  return paintedModel(({box,oval})=>{
    box(0,1.99,0,3,2.85,17.63,0xe0d9cb);
    box(0,.59,0,2.64,.67,17.31,ink);
    for(let i=-1;i<=1;i++)box(0,3.522,i*5.3,2.08,.27,3.23,0x8e8c96);
    for(const s of [-1,1]){
      box(s*1.505,2.35,0,.038,1.401,17.65,band);
      box(s*1.509,1.196,0,.059,.292,17.65,stripe);
      box(s*1.51,3.24,0,.038,.16,17.65,band);
      for(const i of [-6.47,-2.15,2.15,6.47]){
        box(s*1.55,2.03,i,.059,2.56,1.57,0xb6b4ac);
        box(s*1.589,2.03,i,.025,2.52,.061,ink);
        for(const j of [-1,1])box(s*1.587,2.369,i+j*.373,.042,.91,.523,lit,true);
        for(const j of [-1,1])box(s*1.539,2.355,i+j*1.484,.038,1.073,1.11,lit,true);
        for(const j of [-1,1]){
          const z=i+j*1.37;
          if((i>0)===(j>0)&&Math.abs(i)<3)continue;
          const y=i>0?2.146:2.245;
          oval(s*1.571,y,z,.043,.218,.17,0x695363);
          box(s*1.571,1.92,z,.067,.218,.622,0x695363)
        }
      }
      box(0,2.117,s*8.86,2.908,2.477,.11,band);
      box(0,2.364,s*8.935,2.551,1.142,.05,ink);
      for(const j of [-1,1])box(.998*j,1.334,s*8.949,.481,.212,.047,cream,true)
    }
  })
}
export function namyeong(k){
  supports(k);
  const model=carriage();
  for(const [i,[x,z,X,Z]] of spans.entries()){
    const dx=X-x,dz=Z-z,angle=Math.atan2(dx,dz),cx=(x+X)/2,cz=(z+Z)/2;
    const p=face(k,cx,cz,angle),len=Math.hypot(dx,dz),outer=i===0||i>=4;
    const width=i===5?4.07:4.49;
    p.box(0,5.84,0,width,.92,126,0x63596a);
    p.box(0,5.33,0,width,.17,len,teal);
    for(const side of [-1,1]){
      p.box(side*.732,6.402,0,.128,.216,126,ink);
      p.box(side*2.057,5.231,0,.175,.469,len,0x33515c);
      if(!outer)continue;
      p.box(side*2.062,6.97,0,.077,.102,126,iron);
      for(let j=-20;j<=20;j++)p.box(side*2.061,6.64,j*3,.073,.774,.078,iron)
    }
    for(let j=-3;j<=3;j++){
      p.box(0,5.194,j*3.45,3.51,.082,.165,lit,0,0,0,true);
      if(j%2===0)p.glow(0,5.069,j*3.45,1.82,lit)
    }
    if(!outer)continue;
    for(const side of [-1,1]){
      p.box(0,5.124,side*(len*.5-.35),4.41,.53,.92,teal);
      for(let j=-6;j<=6;j++){
        const u=side*2.139,v=j*2.02;
        p.box(u,5.817,v,.132,1.084,.188,0x63938b);
        p.rod([u,5.335,v-1.92],[u,6.283,v],.057,0x84afa1);
        p.rod([u,6.283,v-1.92],[u,5.335,v],.057,0x84afa1)
      }
    }
    if(i===4)continue;
    const s=i===5?1:-1;
    // A narrow sign fascia above the street, visible from both approaches.
    const edge=face(k,cx+s*2.29,cz,angle+s*Math.PI/2);
    edge.box(0,5.621,0,10.5,1.48,.151,ink);
    edge.sign('①   남영역    Namyeong',0,5.628,.094,10.34,1.341,'#163774','#fff5cc',true);
    for(const j of [-1,1]){
      edge.box(j*7.72,5.543,.103,4.57,.134,.124,lit,0,0,0,true);
      edge.glow(j*6,5.534,.302,1.26,lit)
    }
    const cars=Array.from({length:5},()=>model.clone());
    for(const car of cars){k.group.add(car);car.rotation.y=angle}
    let since;
    k.tick(t=>{
      since??=t;
      // Cars enter and leave in order at the ends of the drawn track.
      for(const [j,car] of cars.entries()){
        const v=s*(((t-since)*8.6+(s>0?13:104))%187-53-j*18.03);
        car.visible=Math.abs(v)<53;
        if(car.visible)car.position.set(...p.point(0,6.5,v))
      }
    })
  }
  // The northern wall of building 6127600. Its actual collision polygon
  // remains in the base pack. Keep the forecourt and underpass unobstructed.
  const front=face(k,6300.77,5365.37,Math.PI);
  front.box(0,2.48,.062,6.48,4.96,.211,blue);
  front.box(0,1.724,.193,5.71,3.439,.115,ink);
  for(let i=-2;i<=2;i++){
    front.box(i*1.08,1.66,.288,.991,3.18,.136,0xca9167,0,0,0,true);
    front.box(i*1.08,1.924,.373,.906,1.724,.042,0x655b65);
    front.box(i*1.08,2.351,.403,.831,.727,.024,0xf9c58b,0,0,0,true);
    front.box(i*1.08,1.421,.398,.832,.439,.023,0x84a5ad);
    front.box(i*1.08+.454,1.713,.396,.077,3.236,.118,blue);
    front.box(i*1.08,2.965,.414,.933,.163,.084,lit,0,0,0,true);
    front.box(i*1.08,1.118,.37,.988,.136,.064,blue)
  }
  for(const s of [-1,1]){
    front.box(s*.967,.559,.582,.312,1.114,.612,iron);
    front.box(s*.967,1.144,.591,.338,.095,.65,cream);
    front.box(s*.967,1.199,.686,.16,.027,.221,teal);
    front.box(s*.967,.822,.912,.162,.197,.057,0x66e9a5,0,0,0,true);
    front.box(s*.967,.338,.904,.215,.243,.03,0x858895)
  }
  front.sign('↑  타는 곳',0,2.865,.507,2.636,.534,'#1c343b','#ffefcf',true);
  front.sign('서울역  ←   1   →  용산',0,1.782,.482,3.835,.322,'#1e4275','#ffedce',true);
  front.box(0,3.61,.689,6.53,.241,1.84,iron);
  front.sign('①  남영역',0,4.274,.237,5.812,1.03,'#143883','#fffbdf',true);
  front.box(0,3.47,1.376,6.224,.068,.123,lit,0,0,0,true);
  const side=face(k,6304.22,5369.66,Math.PI/2);
  side.box(0,3.33,.021,8.32,6.68,.18,0x344c63);
  for(let i=-3;i<=3;i++){
    side.box(i*1.11,2.77,.182,.932,3.51,.116,0xf7b777,0,0,0,true);
    side.box(i*1.11,3.46,.266,1.092,.11,.095,iron)
  }
  side.box(0,4.71,.44,8.973,.21,1.37,blue);
  side.sign('남영역   ·   1호선',0,5.582,.166,6.633,1.092,'#183879','#fff1cf',true);
  k.pool(6300.77,5363.63,0,9.3,6.81,0xffb65a)
}

// Set the two rows of crossheads behind the existing pavements. Open bays
// keep the long views from the footpath and let walkers pass under the deck.
function supports(k){
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const z=s<0?5339-j*14:5374+j*13;
    const width=s>0&&!j?21.52:30.91,x=6275.7+width/2;
    k.box(x,4.883,z+(6290-x)*.151,width,.98,1.79,0x536374,.15);
    k.box(x,4.422,z+(6290-x)*.151,width,.122,1.84,0x779195,.15);
    for(const u of [6278.2,6286.55,6294.62,6305]){
      if(s>0&&u===6305&&j===0)continue;
      const v=z+(6290-u)*.151;
      k.box(u,2.31,v,1.52,4.62,1.74,0x9e9192);
      k.box(u,.537,v,1.87,1.072,1.92,0x655664);
      k.box(u,4.765,v,3.782,1.216,2.22,0x656773);
      k.wall(u,v,1.87,1.92,5.2);
      for(const side of [-1,1]){
        k.box(u+side*.773,2.58,v,.066,2.817,.895,teal);
        k.box(u+side*.817,2.652,v,.072,2.638,.112,lit,0,0,0,true)
      }
      if(!j)k.glow(u,3.798,v-s,1.88,lit)
    }
  }
  for(const x of [6277.65,6305]){
    for(const dz of [-1,1]){
      for(const i of [-1,1]){
        k.box(x+i*1.972,8.237,5354+dz*50,.182,4.075,23,iron);
        k.box(x+i*1.985,8.215,5354+dz*50,.192,.197,23,teal)
      }
      k.box(x,10.346,5354+dz*50,4.318,.418,23,teal)
    }
    for(let i=-2;i<=2;i++){
      const z=5354+15.7*i;
      for(const u of [-1,1])k.box(x+u*1.894,8.993,z,.113,5.556,.131,iron);
      k.box(x,11.647,z,4.022,.138,.199,iron)
    }
    k.box(x,11.137,5354,.035,.043,78,ink)
  }
}
