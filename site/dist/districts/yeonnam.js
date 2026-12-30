// The path follows mapped footways. Rails, stalls and the cats are scenery
// for this walk, not a survey of the surviving tracks or actual businesses.
import {paintedModel} from './waterfront.js';
import {face,canopy,cream,iron,wood,planter,strand} from './streets.js';
import {cats,catClear} from './yeonpath.js';
import {yeonPath} from './yeonnam-data.js';
import {segments,lineDistance,obstructed,contains} from './geography.js';
const {sin,cos,atan2,PI}=Math;
const rails=segments(yeonPath.slice(21,36));
const green=0x256563,gold=0xeeb65f,ivory=0xffeec9;
const bulbs=[0xffda85,0xffb097,0xffe9b6];
export function railBed(x,z){
  if(x<2015||x>2370||z<3060||z>3470)return false;
  if(catClear(x,z)||Math.hypot(x-2356,z-3084)<6)return true;
  return rails.some(s=>lineDistance(x,z,s)<6.2)
}
function kitten(k,{target:[x,z],angle,pet},i){
  const p=face(k,x,z,angle);
  const [coat,patch,scarf,eye]=[
    [0xf29a45,0xb45229,0x219689,0x83bb83],
    [0x393446,0x1e2030,0xd74b54,0xffbb4f],
    [0xfff1d3,0x90523e,0x5962a2,0x81badd]
  ][i];
  const white=0xfff4dd,pink=0xff998d,ink=0x211b2b;
  // Painted slatted seat, cushion, enamel nameplate and two pots.
  for(const s of [-1,1]){
    for(const j of [-1,1])p.box(.69*s,.255,.283*j,.097,.51,.097,green);
    p.box(.69*s,.437,0,.12,.103,.985,green);
    planter(p,1.32*s,-.14,.47,s<0?0xec6384:0xffaf41);
    p.cyl(1.03*s,1.05,-.63,.043,2.09,green);
    p.cyl(1.03*s,2.15,-.63,.135,.232,gold,.08);
    p.ball(1.03*s,2.32,-.63,.163,.164,.163,0xffde95,true);
    p.glow(1.03*s,2.33,-.63,1.47,0xffbb60)
  }
  strand(k,p.point(-1.03,2.22,-.63),p.point(1.03,2.22,-.63),.126,7,bulbs,.046);
  for(let j=-2;j<3;j++)p.box(0,.512,j*.201,1.89,.094,.186,j%2?0xb16b49:0xca8551);
  p.box(0,.587,0,1.44,.068,.77,scarf);
  for(let j=-4;j<5;j++)p.box(.146*j,.624,0,.027,.009,.765,ivory);
  p.box(0,.399,.5,.86,.285,.052,green);
  p.sign(pet,0,.401,.529,.792,.234,'#214b50','#ffedac',true);
  p.wall(0,-.045,1.89,1.06,1.5);k.pool(x,z,angle,4.9,3.83,0xffbf75);
  const body=paintedModel(({oval,tube})=>{
    oval(0,.312,-.04,.287,.365,.249,coat);
    oval(0,.287,.115,.199,.283,.138,white);
    for(const s of [-1,1]){
      oval(.199*s,.16,-.041,.152,.157,.207,coat);
      oval(.122*s,.216,.183,.077,.16,.085,coat);
      oval(.122*s,.073,.225,.093,.074,.112,white);
      oval(.273*s,.065,.092,.082,.065,.097,white);
      for(let j=-1;j<2;j++)oval(.122*s+.035*j,.062,.326,.007,.017,.008,0xe0b493)
    }
    oval(0,.51,.008,.301,.09,.252,scarf);
    tube([0,.51,.233],[.092,.309,.258],.064,scarf,false,.084);
    oval(0,.463,.273,.066,.066,.06,gold,true);
    oval(0,.44,.329,.011,.018,.007,ink)
  });
  const head=paintedModel(({oval,tube})=>{
    oval(0,0,0,.423,.336,.341,coat);
    for(const s of [-1,1]){
      const color=i===2&&s===1?0xd47739:i===0?coat:patch;
      tube([s*.252,.155,-.018],[s*.351,.486,-.032],.178,color,false,.015,12);
      tube([s*.263,.212,.077],[s*.348,.421,.01],.082,pink,false,.008,10);
      if(i===2)oval(.233*s,.136,.113,.166,.152,.153,color);
      oval(.085*s,-.113,.264,.142,.122,.081,white);
      oval(.248*s,-.086,.254,.059,.025,.02,0xff9a8b);
      tube([0,-.104,.35],[s*.044,-.141,.349],.009,ink);
      tube([s*.044,-.141,.349],[s*.084,-.12,.346],.009,ink);
      for(let j=-1;j<2;j++)tube([s*.196,-.113+.024*j,.295],[s*.484,-.113+.089*j,.293],.0065,i===1?ivory:0x6d4034,false,.002);
      if(i===0)for(let j=0;j<2;j++)tube([s*.386,-.105+.075*j,.126],[s*.309,-.106+.067*j,.226],.028,patch,false,.005)
    }
    for(let j=-1;j<2;j++)tube([j*.086,.286,.152],[j*.078,.172+.025*Math.abs(j),.294],.04,patch,false,.005);
    oval(0,-.08,.349,.042,.028,.02,0xc45956)
  });
  const eyes=paintedModel(({oval})=>{
    for(const s of [-1,1]){
      const u=s*.155;
      oval(u,0,.314,.074,.086,.033,ink);
      oval(u,-.014,.326,.064,.066,.025,eye);
      oval(u,.013,.336,.05,.071,.023,ink);
      oval(u-.022,.046,.358,.02,.021,.011,0xffffff,true);
      oval(u+.027,-.023,.359,.012,.012,.006,0xffefc9,true)
    }
  });
  const tail=paintedModel(({tube,oval})=>{
    let a=[0,0,0];
    for(let n=1;n<=13;n++){
      const b=[.234*sin(n*.238),.224*(1-cos(n*.238)),.018*n];
      const c=n>=12?white:n%5<2?patch:coat;
      tube(a,b,.067,c);oval(...b,.067,.067,.067,c);a=b
    }
  });
  head.add(eyes);eyes.position.y=.027;body.add(head,tail);
  head.position.set(0,.821,.037);tail.position.set(.318,.112,-.103);
  body.position.set(x,.634,z);body.rotation.y=angle;k.group.add(body);
  k.tick(t=>{
    const phase=t+i*1.74;
    head.rotation.set(.065*sin(phase*1.62),.178*sin(phase*1.18),.114*cos(phase*1.43));
    tail.rotation.x=.34*sin(phase*2.3);tail.rotation.z=-.29+.33*cos(phase*2.07);
    eyes.scale.y=Math.min(1,.09+Math.abs(sin(phase*.872))*15)
  })
}

// The two outside signs have a second face for the reverse walk.
function marker(k,x,z,a,text){
  const p=face(k,x,z,a);
  for(const s of [-1,1]){
    p.cyl(s*.97,1.19,0,.068,2.38,green);
    p.ball(s*.97,2.42,0,.113,.116,.113,gold);
    p.sign(text,0,1.919,s*.084,2.39,.515,'#21504f','#fff0ba',true,s<0?PI:0);
    p.sign('경 의 선',0,1.505,s*.081,1.21,.217,'#f2cf86','#583d3c',true,s<0?PI:0)
  }
  p.box(0,1.919,0,2.54,.64,.154,gold);
  p.box(0,1.505,0,1.26,.27,.143,green);
  p.wall(0,0,2.1,.23);p.glow(0,2.2,.2,2.69,0xffb269)
}
function canopyLights(k,x,z,a){
  const p=face(k,x,z,a);
  for(const side of [-1,1]){
    p.cyl(side*2.32,2.265,0,.061,4.53,green);
    p.cyl(side*2.32,.32,0,.135,.64,green,.087);
    p.cyl(side*2.32,4.48,0,.116,.095,gold);
    p.ball(side*2.32,4.62,0,.11,.13,.11,ivory,true);
    p.wall(side*2.32,0,.15,.15)
  }
  strand(k,p.point(-2.32,4.44,0),p.point(2.32,4.44,0),.57,15,bulbs,.063);
  for(let j=-3;j<=3;j++){
    const u=j*.59,h=3.33+.036*j*j+.11*(j%2),c=bulbs[(j+3)%3];
    p.rod([u,3.87+.105*u*u,0],[u,h,0],.011,iron);
    // Enamel cat faces alternate with tiny paper stars.
    if(j%2===0){
      p.ball(u,h,0,.166,.147,.094,c,true);
      for(const side of [-1,1]){
        p.cyl(u+side*.102,h+.126,0,.07,.146,c,.001,true);
        for(const v of [-1,1])p.ball(u+side*.061,h+.012,.089*v,.017,.023,.014,iron)
      }
    }else for(let r=0;r<5;r++){
      const t=PI*.4*r;p.box(u+.068*sin(t),h+.068*cos(t),0,.076,.19,.041,c,0,0,-t,true)
    }
    p.glow(u,h,0,1.64,c)
  }
  k.pool(x,z,a,7,8,0xffba67)
}
export function railway(k,features,owns){
  cats.forEach((cat,i)=>{if(owns(...cat.target))kitten(k,cat,i)});
  for(const s of rails){
    const a=atan2(-s.dx,-s.dz),n=Math.floor(s.l/.85);
    if(n<4)continue;
    const sign=s.offset>122&&s.offset<190?-1:1;
    const at=(d,w)=>[s.x+(d*s.dx-w*s.dz)/s.l,s.z+(d*s.dz+w*s.dx)/s.l];
    const w=sign*3.97;
    // Keep crossings clear. The canopy alternates between the two banks.
    for(let d=5;d<s.l-1;d+=9.7){
      const m=Math.floor((s.offset+d)/9.7),[x,z]=at(d,m%3?sign*6.26:-sign*3.03);
      if(!owns(x,z)||catClear(x,z)||obstructed(features,x,z))continue;
      if(!features.some(f=>f.kind==='p'&&contains(f,x,z)))continue;
      if(features.some(f=>f.kind==='r'&&f.lines.some(line=>lineDistance(x,z,line)<f.width*.5+.16)))continue;
      k.tree(x,z,.92+.24*sin(m*42),m%3);
      for(let j=0;j<8;j++){
        const r=1+.37*cos(j*6.17);
        k.bud(x+r*sin(j*2.4),.233,z+r*cos(j*2.4),.513,.346,.398,j%2?0x6c9146:0x447457)
      }
    }
    for(let d=11;d<s.l-5;d+=24){
      const [x,z]=at(d,0);
      if(!owns(x,z)||catClear(x,z))continue;
      const edges=[at(d,2.32),at(d,-2.32)];
      if(edges.some(([u,v])=>obstructed(features,u,v)))continue;
      if(features.some(f=>f.kind==='r'&&f.type<2&&f.lines.some(l=>lineDistance(x,z,l)<f.width/2+2.5)))continue;
      canopyLights(k,x,z,a)
    }
    for(let j=0;j<n;j++){
      const d=(j+.5)*s.l/n,[x,z]=at(d,w);
      if(!owns(x,z)||catClear(x,z)||obstructed(features,x,z))continue;
      const p=face(k,x,z,a),m=Math.round(d+s.offset);
      p.box(0,.033,0,2.13,.069,.237,j%2?0x895a41:0x78513a);
      for(const side of [-1,1]){
        p.box(.712*side,.096,0,.086,.092,s.l/n+.002,iron);
        p.box(.712*side,.146,0,.101,.018,s.l/n+.002,0xb59369);
        if((m+side*3)%13<4)continue;
        const [u,,v]=p.point(side*(1.13+.124*sin(j)),0,0);
        k.bud(u,.18,v,.367,.252,.481,j%2?0x487462:0x79924e);
        for(let h=0;h<5;h++){
          const col=[0xffb859,0xff7887,0xffe6b2,0xe38daf][(m+h)%4];
          k.bud(u+.24*cos(h*2.4),.374+.084*sin(j+h),v+.293*sin(h*2.4),.106,.093,.108,col,h===0)
        }
      }
      if(j%7===3){
        p.cyl(-sign*1.125,.395,0,.047,.79,green);
        p.cyl(-sign*1.125,.83,0,.106,.227,0xffda7a,.114,true);
        p.cyl(-sign*1.125,.961,0,.144,.063,green,.045);
        p.glow(-sign*1.125,.81,0,1.34,0xffb255);
        k.pool(x,z,a,5.1,4.5,0xffa34e)
      }
    }
    if(s.l>23){
      const [x,z]=at(s.l*.44,w);
      if(owns(x,z)&&!catClear(x,z)&&!obstructed(features,x,z))marker(k,x,z,a,s.offset<80?'경의선숲길':s.offset<215?'연남동 철길':'동진시장 방면')
    }
  }
}
const fabrics=[0xe98964,0xf4c579,0x699b98,0x6184a5,0xd76872,0xeeb597];
export function dongjin(k,s,angle,owns){
  const bays=Math.round(s.l/5),width=s.l/bays;
  for(let j=0;j<bays;j++){
    const u=(j+.5)/bays,x=s.x+u*s.dx,z=s.z+u*s.dz;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),c=j%2?0xa14345:green;
    p.box(0,1.66,.092,width,3.34,.164,0x653e39);
    p.box(0,1.46,.193,width-.29,2.54,.061,0xffba68,0,0,0,true);
    for(const side of [-1,1])p.box(side*(width*.5-.141),1.53,.306,.173,3.03,.261,wood);
    p.box(0,3.157,.278,width-.08,.799,.38,c);
    p.sign(['동진시장','손바느질','보자기','작은 매듭','모시와 삼베','조각보'][j],0,3.16,.478,width-.29,.611,'#693339','#fff1b1',true);
    canopy(p,0,2.824,.23,width-.063,c,1.01,13);
    strand(k,p.point(-width*.47,2.268,1.26),p.point(width*.47,2.268,1.26),.14,10,bulbs,.061);
    for(let line=0;line<3;line++){
      p.box(0,.46+line*.567,.394,width-.31,.102,.508,wood);
      for(let q=-4;q<=4;q++){
        const color=fabrics[(q+6+j+line*2)%6],u=q*(width-.51)/9;
        p.box(u,.731+line*.567,.39,(width-.64)/9,.439,.331,color);
        p.box(u,.78+line*.567,.567,(width-.64)/9,.048,.022,cream);
        p.box(u,.78+line*.567,.58,.048,.44,.025,cream)
      }
    }
    p.shade(0,width,1.28)
  }
}
export function sewingStall(k,owns){
  if(owns(2350.34,3084.94)){
    const gate=face(k,2350.34,3084.94,-1.966);
    for(const side of [-1,1]){
      gate.cyl(2.21*side,2.22,0,.061,4.44,green);
      gate.box(0,4.17,.138*side,4.51,.847,.096,green);
      gate.sign('동 진 시 장',0,4.17,.203*side,3.93,.694,'#225451','#ffe8b3',true,side===1?0:PI);
      gate.box(0,4.17+.44*side,0,4.81,.082,.439,gold)
    }
    strand(k,gate.point(-2.21,3.71,0),gate.point(2.21,3.71,0),.26,14,bulbs,.081);
    for(const side of [-1,1]){
      const end=gate.point(side*2.21,3.64,0);
      strand(k,gate.point(side*2.21,4.39,9.4),end,.483,14,bulbs,.062)
    }
    k.pool(2350.34,3084.94,0,7,8)
  }
  const x=2356.38,z=3084.26;
  if(!owns(x,z))return;
  const a=-.986,p=face(k,x,z,a);
  k.stalls.push({x,z,y:0,title:'동진시장 매듭 가게',kind:22});
  for(const side of [-1,1]){
    p.cyl(side*1.23,1.24,0,.044,2.48,green);
    p.box(side*.93,.52,.245,.59,1,.516,wood);
    for(let i=0;i<4;i++)p.box(side*.93,1.08+.093*i,.245,.493,.077,.429,fabrics[i+(side+1)]);
    p.wall(side*.93,.245,.56,.51,1.1)
  }
  canopy(p,0,2.66,-.59,2.87,0xb13c41,1.5,11);
  p.sign('동진시장  ·  매듭',0,2.401,.967,2.499,.36,'#82393c','#fff0ac',true);
  k.pool(x,z,a,5.6,5.6)
}

// A shallow exhibition in the tightest stretches of Donggyo-ro 46-gil.
// The ink and paper stay within 17 cm of the wall, leaving the lane clear.
function paper(g,w,h,i){
  const palette=[['#364861','#617887','#e99a70'],['#873e4b','#e3997d','#f3ca75'],['#2b535a','#649889','#eeac70']];
  const [ink,mid,accent]=palette[i%3];
  g.save();g.scale(w/400,h/300);
  g.fillStyle='#ffebc7';g.fillRect(0,0,400,300);
  g.fillStyle=ink;g.fillRect(14,14,372,226);
  const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};
  const m=i%2?122:279;
  disk(m,94,52,'#ffcf81');
  for(let j=0;j<23;j++)disk(24+16*j,32+(j*17+i*19)%57,j%5?1:2,'#fff2c9');
  for(let j=0;j<16;j++){
    const x=14+j*23.25,y=94+Math.floor(33*(1+cos(j*2.43+i)));
    g.fillStyle=mid;g.fillRect(x,y,24,240-y);
    for(let v=y+7;v<227;v+=14){
      g.fillStyle=(j+v)%3?accent:ink;
      g.fillRect(x+4,v,5,7);g.fillRect(x+13,v,5,7)
    }
  }
  g.fillStyle=accent;g.fillRect(14,215,372,25);
  const x=400-m;
  disk(x,193,36,ink);disk(x,144,41,ink);
  for(const side of [-1,1]){
    g.fillStyle=ink;g.beginPath();g.moveTo(x+side*10,112);g.lineTo(x+side*39,84);g.lineTo(x+side*37,141);g.fill();
    disk(x+side*15,140,6,'#fff0c5');disk(x+side*15,140,3,'#262334')
  }
  g.beginPath();g.moveTo(x+19,215);g.bezierCurveTo(x+85,245,x+119,188,x+73,186);
  g.strokeStyle=ink;g.lineWidth=12;g.lineCap='round';g.stroke();
  g.fillStyle=ink;g.font='bold 23px sans-serif';g.textAlign='center';
  g.fillText(['철길의 저녁','연남의 작은 창','고양이의 하루','달빛이 내린 골목','봄밤의 시장','지붕 위의 소풍'][i],200,278);
  g.restore()
}
export function catGallery(k,x,z,angle,width,id){
  const p=face(k,x,z,angle),w=Math.min(width-.31,4.6),i=id%6;
  const color=[green,wood,0x654753][i%3];
  p.box(0,1.52,.026,w,2.77,.051,color);
  for(const side of [-1,1]){
    p.box(0,1.52+1.281*side,.088,w+.068,.097,.091,wood);
    p.box(w*.46*side,1.51,.081,.093,2.61,.116,gold);
    for(let j=0;j<5;j++)p.box(side*(1.47+.092*j),1.52,.084,.039,2.44,.066,0xd29a67)
  }
  p.box(0,1.49,.079,2.69,2.067,.087,gold);
  k.sign('연남판화'+i,...p.point(0,1.49,.129),2.58,1.935,angle,null,null,true,
    (g,w,h)=>paper(g,w,h,i));
  p.box(0,2.704,.135,2.59,.044,.062,0xffdb95,0,0,0,true)
}
