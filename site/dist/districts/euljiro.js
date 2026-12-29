// 을지로 · corrugated shutters, condenser pipes and a neon printworks.
import {face,ink,iron,cream,half,blade,cable,planter,display,storefront,strand} from './streets.js';
const paints=[0xb27d65,0x8b8880,0xa65d4c,0xc0a38a,0x628284,0xa57972];
const neon=['#ff477b','#70fff0','#ffc764','#fc6979','#a4c5ff','#f883f8'];

function unit(p,x,y){
  p.box(x,y,.28,1.28,.71,.503,0xa99f94);
  p.box(x,y,.54,1.144,.581,.036,0x414455);
  for(let j=-3;j<=3;j++)p.box(x,y+j*.075,.572,1.181,.021,.043,0xc2b5a8);
  for(const a of [-1,1]){
    p.box(x+a*.46,y-.417,.312,.099,.071,.744,iron);
    p.rod([x+a*.46,y-.839,.081],[x+a*.46,y-.435,.562],.036,iron)
  }
  p.box(x+.42,y,.615,.13,.544,.061,cream)
}

function upper(p,width,h,index,side=false){
  const floors=Math.round((h-3.1)/3.08);
  const modules=Math.round(width/3.17),w=width/modules;
  for(let j=0;j<floors;j++){
    const y=3.24+(j+.5)*(h-3.2)/floors;
    p.box(0,y-1.45,.055,width,.162,.211,0x777078);
    for(let i=0;i<modules;i++){
      const u=(i-(modules-1)/2)*w;
      const warm=(i*3+j*5+index)%6,lit=warm===2||warm===4;
      p.box(u,y,.053,w-.45,1.68,.121,0x3b3a45);
      p.box(u,y,.131,w-.592,1.526,.04,lit?(j%2?0xffb471:0xffcc89):[0x514655,0x2d4959,0x7c787a,0x555772][warm%4],0,0,0,lit);
      p.box(u,y+.303,.163,w-.5,.054,.048,0x413747);
      for(let a of [-1,1])p.box(u+a*w*.138,y,.166,.046,1.552,.047,0x423742);
      p.box(u,y-.844,.118,w-.251,.111,.315,0x8d7d79);
      if(!side&&(i*3+j*2+index)%7===1)unit(p,u-.14,y-.694)
    }
  }
  for(let s of [-1,1]){
    const u=s*(width/2-.095);
    p.cyl(u,h/2,.184,.089,h-.06,0x5d5154);
    for(let j=0;j<=floors;j++)p.cyl(u,1.72+j*2.93,.184,.117,.104,0xbd8c69)
  }
}

function block(k,x,z,ry,w,d,h,index,name,detail=false,roof=false){
  const p=face(k,x,z,ry);
  p.box(0,h/2,-d/2,w,h,d,paints[index%paints.length]);
  p.wall(0,-d/2,w,d,h);
  p.box(0,h-.075,-d/2,w+.241,.15,d+.248,0x6d6668);
  upper(p,w,h,index);
  const [fx,,fz]=p.point(-Math.sign(Math.sin(ry)||1)*w/2,0,-d/2);
  if(ry)upper(face(k,fx,fz),d,h,index+1,true);
  if(ry&&Math.abs(x)>17){
    const [a,,b]=p.point(0,0,-d);
    const back=face(k,a,b,ry+Math.PI);upper(back,w,h,index+1,true);
    for(let j=-1;j<=1;j++)display(back,j*2.64,2.4,iron,j===0?0xf69571:0x7ab5aa,j===0);
    back.sign(name,0,2.73,.29,4.46,.67,'#402c39','#ffca76',true)
  }
  if(!roof){
    p.box(w*.168,h+.692,-d*.59,w*.377,1.38,d*.452,0x807e78);
    p.box(w*.168,h+1.419,-d*.59,w*.408,.157,d*.487,iron);
    p.cyl(-w*.283,h+1.211,-d*.768,.069,2.488,iron);
    for(let j=0;j<4;j++)p.box(-w*.283,h+1.678+.19*j,-d*.768,1.4-j*.14,.044,.04,iron)
  }
  const t=neon[index%neon.length];
  p.box(0,1.231,.042,w-.25,2.407,.086,0x655756);
  storefront(p,0x423744,roof?0x8decde:0xffbe83);
  if(roof){
    // Entrance to the stairwell. The floor slab itself ends at y=9.4.
    p.box(.7,1.234,.26,1.68,2.49,.271,0x3d3a47);
    p.box(.7,1.209,.416,1.458,2.279,.045,0x577473);
    p.sign('옥상\n↑',.7,1.634,.456,1.024,1.151,'#24343f','#84fff8',true);
    p.box(.132,1.081,.49,.05,.412,.085,cream)
  }
  for(let side of [-1,1]){
    const span=w/2-1.59,center=side*(1.168+span/2);
    if((index+side+3)%3===1&&!roof){
      p.box(center,1.244,.16,span,2.41,.19,0x506068);
      for(let j=1;j<16;j++)p.box(center,.145*j,.263,span,.031,.077,0x859397);
      p.box(center,.088,.318,span,.151,.11,iron);
      p.sign('주차 금지',center,1.355,.326,1.391,.555,'#eee0bc','#a83128')
    }else{
      display(p,center,span,iron,side>0?0x62878a:0xffa759,side<0);
      if(detail){
        for(let row=0;row<2;row++)for(let col=-1;col<=1;col++){
          const x=center+col*span*.281;
          p.box(x,.9+.657*row,.285,span*.223,.494,.205,[0xf7b642,0xe35578,0x48c2be,0xef7e4b][(col+row+1)%4]);
          p.box(x,.923+.657*row,.404,span*.174,.193,.056,cream)
        }
      }
    }
  }
  p.box(0,2.805,.251,w-.204,.853,.5,ink);
  p.sign(name,0,2.807,.51,w-.34,.747,detail?'#352436':'#f3dfb8',detail?t:'#342f43',detail);
  if(detail){
    for(let s of [-1,1])p.box(0,2.809+.427*s,.538,w-.226,.034,.038,parseInt(t.slice(1),16),0,0,0,true);
    blade(p,name.replace(/ /g,'').slice(0,5).split('').join('\n'),Math.sign(-Math.sin(ry))*(w/2-.942),4.083,1.092,3.591,'#312133',t);
    const col=parseInt(t.slice(1),16);
    for(let side of [-1,1])p.glow(side*w*.311,2.756,.641,2.55,col);
    p.box(0,2.414,.636,w-.122,.072,1.256,0x4d4d5c,0,.117);
    for(let j=-2;j<=2;j++)p.box(j*(w/5.41),2.366,.73,.053,.08,1.107,iron,0,.117);
    p.box(0,2.297,1.204,w-.122,.046,.049,col,0,0,0,true)
  }
  return p
}

function paperStacks(p,x,v){
  p.box(x,.092,v,1.617,.162,.939,0x876249);
  for(let j=0;j<3;j++){
    const h=.69+j*.17,u=x+(j-1)*.481;
    p.cyl(u,h/2+.181,v,.196,h,j%2===0?0xe1b987:0xb97250);
    p.cyl(u,h+.188,v,.17,.022,cream);p.cyl(u,h+.21,v,.062,.02,ink);
    p.cyl(u,h*.62+.137,v,.201,.078,0xa94046)
  }
  p.wall(x,v,1.59,.923,1.22)
}

function roofStudio(k){
  // Keep the middle of the roof and its north vista open to Camera mode.
  const y=9.4;
  for(let s of [-1,1]){
    const x=9.55+s*4.911,z=2.5+s*6.422;
    for(let i=0;i<=8;i++)k.cyl(x,y+.544,-3.87+12.74*i/8,.035,1.082,iron);
    for(let i=0;i<=7;i++)k.cyl(4.69+9.72*i/7,y+.544,z,.035,1.082,iron);
    for(let h of [.4,1.07]){
      k.box(x,y+h,2.5,.081,.072,12.9,iron);
      k.box(9.55,y+h,z,9.819,.072,.081,iron)
    }
  }
  for(let x of [4.77,14.33]){
    for(let z of [-3.81,8.74])k.cyl(x,y+1.52,z,.041,3.02,iron);
    strand(k,[x,y+3.02,-3.81],[x,y+3.02,8.74],.512,12,[0xffb637,0xffebb5],.082)
  }
  strand(k,[4.77,y+3.02,-3.81],[14.33,y+3.02,-3.81],.476,12,[0xff7885,0xffca6a]);
  const p=face(k,0,0);
  for(let x of [5.43,13.56])for(let z of [-3.3,8.082])planter(p,x,z,.445,0xdb6069,y);
  // Raised studio lettering over the side railing and a film camera on a tripod.
  for(let x of [5.108,8.62])k.box(x,y+1.213,8.688,.064,2.427,.059,iron);
  k.box(6.861,y+2.328,8.688,4.288,1.204,.204,ink);
  k.sign('옥상사진관',6.861,y+2.328,8.58,4.216,1.132,Math.PI,'#312439','#ff7cbb',true);
  k.sign('옥상사진관',6.861,y+2.328,8.801,4.216,1.132,0,'#312439','#ff7cbb',true);
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3;
    k.rod([12.7+.42*Math.cos(a),y,1+.42*Math.sin(a)],[12.7,y+1.242,1],.027,iron)
  }
  k.box(12.7,y+1.387,1,.583,.367,.355,ink);
  k.rod([12.7,y+1.382,.848],[12.7,y+1.382,.582],.115,iron)
}

export function build(k){
  const press=block(k,-4.435,5.6,half,10.489,8.57,9.53,0,'세운인쇄',true);
  paperStacks(press,3.041,.787);
  press.sign('명함  ·  제본  ·  활판',-2.978,1.7,.448,3.425,.463,'#7f1f34','#ffead1');
  block(k,4.55,2.5,-half,13,10,9.4,1,'옥상사진관',true,true);
  roofStudio(k);
  block(k,-3.91,-6.101,half,9.68,8.643,12.51,2,'대광조명',true);
  block(k,4.865,-10.4,-half,9.655,8.4,9.482,5,'을지다방',true);
  block(k,-6.67,-15.925,0,10.554,7.412,8.947,3,'종로철공소',true);
  for(const s of [-1,1]){
    const names=s===1?['삼일기계','동양전기','아크릴 가공']:['옛날 찻집','은하전파사','대흥사'];
    for(let j=0;j<3;j++){
      const z=-15.33+10.735*j;
      const p=block(k,19.438*s,z,-s*half,9.266,8.639,j===1?12.433:6.45,j+(s>0?0:3),names[j]);
      if(j%2===0)paperStacks(p,-2.851,.781)
    }
    for(let z of [-12.41,1.05,11.201]){
      const x=s*16.721;k.lamp(x,z);k.lamp(s*28.711,z)
    }
    for(let j=0;j<7;j++){
      const x=s*(5.4+3.631*j);
      k.box(x,.094,17.721,3.39,.177,.226,0xb7a497);
      if(j%2===1)k.tree(x,18.807,.797,2)
    }
    for(let j=-8;j<=6;j++)k.box(2.3*s,.011,2*j,.084,.014,1.94,0xe8a44a);
    for(let j=0;j<3;j++){
      const x=(2.842+.115*j)*s;
      cable(k,[x,6.621+j*.201,-15],[x,7.224+j*.189,8.493],1.666,.017)
    }
    for(let z of [-14.732,8.493]){
      const x=3.135*s;
      k.cyl(x,3.67,z,.119,7.345,0x73666b,.093);
      for(let i=0;i<4;i++)k.cyl(x,.579+i*.205,z,.137,.098,i%2?ink:0xe5ae4b);
      for(let i=0;i<2;i++)k.box(x,6.437+i*.611,z,1.431,.086,.111,iron);
      k.wall(x,z,.283,.28,6.9)
    }
  }
  for(let j=0;j<6;j++){
    const z=8.41-j*4.32;
    cable(k,[-4.677,5.721+j*.15,z],[5.06,5.281+j*.121,z-.998],.631+j*.146);
    cable(k,[-4.759,5.899+j*.14,z],[5.072,5.391+j*.125,z-.899],.602+j*.143,.014)
  }
  // Old steel service footbridge with the remaining district lights.
  for(const z of [-15.01,-13.29]){
    k.box(0,4.151,z,10.358,.295,.133,iron);
    k.box(0,5.698,z,10.358,.148,.145,iron);
    for(let i=0;i<13;i++){
      const A=-5.08+i*.788;
      k.rod([A,4.176,z],[A+.395,5.702,z],.052,iron);
      k.rod([A+.395,5.702,z],[A+.788,4.176,z],.052,iron)
    }
  }
  k.box(0,4.231,-14.152,10.317,.127,1.786,0x3a4754);
  k.box(0,4.967,-13.166,5.458,1.644,.211,ink);
  k.sign('을 지 로',0,4.967,-13.051,5.292,1.518,0,'#442337','#ff755b',true);
  k.sign('인 쇄 골 목',0,4.967,-15.128,4.705,1.035,Math.PI,'#342937','#ffc567');
  for(const x of [-2,0,2])k.glow(x,4.952,-12.983,1.848,0xff493c);
  // Crossing bars lead into the pedestrian shortcut behind the workshops.
  for(let j=-4;j<=4;j++)k.box(j*.637,.024,12.432,.369,.03,1.63,0xf1dec8);
  for(let j=0;j<3;j++){
    const z=10.51-j*1.182;
    k.box(-2.603,.021,z,.491,.02,.772,iron);
    for(let a=-3;a<=3;a++)k.box(-2.603,.037,z+a*.1,.436,.013,.041,0x9b958a)
  }
}
