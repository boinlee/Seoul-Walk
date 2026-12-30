// A fictional outdoor cinema on the open corner by exit 3. Poster art is
// drawn straight into the block's existing sign atlas, including at night.
import * as T from 'three';
import {alleyTheatre,chung} from './euljiwalk.js';
import {crossingLights} from './plazalights.js';
import {face,brass,cream,planter} from './streets.js';
const velvet=0x912f3a,ink=0x241d36,jade=0x165158,amber=0xffc673;
const prints=[
  ['첫차','#683a86','#feaaa0','#614778','#241f46'],
  ['남산의 저녁','#da415a','#ffce7e','#963a56','#411933'],
  ['한강의 밤','#0d315a','#60dcda','#1b5784','#16233f']
];
function poster(g,w,h,i){
  const [name,top,base,mid,fg]=prints[i];
  g.save();g.scale(w/200,h/300);
  function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
  function disc(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
  const sky=g.createLinearGradient(0,0,0,226);
  sky.addColorStop(0,top);sky.addColorStop(1,base);rect(0,0,200,300,sky);
  const ivory='#fff2c5';
  for(let j=1;j<=29;j++)disc(j*37%200,j*j*71%154,j%4?.64:1.62,ivory);
  disc(i===1?82:136,108,i===1?58:31,ivory);
  if(i===2)disc(126,99,29,top);
  for(let j=0;j<19;j++){
    const x=j*11,y=169+36*Math.sin(j*73)+12*Math.cos(j*29);
    rect(x,y,13,240-y,mid);
    for(let a=0;a<3;a++)for(let b=0;b<6;b++)if((b*17+j*7+a)%5===0)rect(x+a*3+3,y+4+b*6,1.7,3,ivory)
  }
  if(i===1){
    for(let x=0;x<200;x+=2)rect(x,179+.0048*(x-114)**2+2*Math.sin(x/7),2.2,90,fg);
    rect(107,89,7,107,fg);rect(109,37,3,67,fg);
    for(const j of [74,83,98,102])rect(96,j,29,4,fg);
    rect(99,86,23,10,fg);rect(108,56,5,5,ivory);disc(110,36,3,ivory)
  }else{
    rect(0,196,200,104,fg);rect(0,203,200,4,ivory);
    for(let j=0;j<5;j++){
      const x=j*48-8;disc(x,230,20,mid);rect(x-20,230,40,31,mid);
      for(let k=0;k<6;k++)rect(x-15+(k*23)%30,225+k*5,3+k,1.5,base)
    }
    if(!i){
      for(let j=0;j<3;j++){
        const x=j*71-34;rect(x,173,69,22,ivory);rect(x,189,69,4,top);
        for(let a=0;a<5;a++)rect(x+4+a*13,176,9,10,fg)
      }
      rect(0,167,200,1,fg);rect(27,135,3,61,fg)
    }else{
      for(let x=0;x<200;x+=2)rect(x,124+57*Math.abs(Math.sin((x-33)*.022)),2.2,3,ivory);
      for(let x=0;x<200;x+=8){
        const y=124+57*Math.abs(Math.sin((x-33)*.022));rect(x,y,1,196-y,ivory)
      }
      for(const x of [32,175])rect(x,114,5,82,fg)
    }
  }
  rect(0,255,200,45,fg);
  g.fillStyle=ivory;g.textAlign='center';g.font='bold 24px "Noto Sans CJK KR",sans-serif';
  g.fillText(name,100,286);g.font='bold 10px sans-serif';g.fillText('S E O U L    /    0 '+(i+1),100,22);
  g.restore()
}
function projector(p){
  const u=3.17;
  for(const [a,b] of [[.56,.38],[-.54,.38],[0,-.46]]){
    p.rod([u,1.31,.65],[u+a,.06,.65+b],.052,brass);
    p.rod([u,1.17,.65],[u+a*.54,.62,.65+b*.54],.076,ink)
  }
  p.box(u,1.57,.65,1.02,.644,.547,ink);
  p.box(u,1.59,.944,.772,.471,.056,jade);
  p.rod([u-.53,1.57,.65],[u-.817,1.57,.65],.174,brass);
  p.rod([u-.84,1.57,.65],[u-.925,1.57,.65],.204,ink);
  p.glow(u-.93,1.57,.65,1.12,amber);
  for(const s of [-1,1]){
    const x=u+s*.39;
    p.rod([x,2.137,.42],[x,2.137,.918],.365,ink);
    p.rod([x,2.137,.921],[x,2.137,.955],.327,brass);
    p.rod([x,2.137,.956],[x,2.137,.98],.058,cream);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3,b=x+.208*Math.cos(a),c=2.137+.208*Math.sin(a);
      p.rod([b,c,.954],[b,c,.968],.076,ink)
    }
  }
}
function booth(k,x,z){
  const p=face(k,x,z);
  k.shadow(x,.008,z,14,5);
  p.box(0,1.761,0,8.549,3.522,1.909,jade);
  p.box(0,1.59,.911,8.338,3.18,.133,ink);
  p.box(0,.251,.966,8.58,.502,.273,velvet);
  p.box(0,.469,1.106,8.513,.056,.051,brass);
  for(const u of [-4.18,-2.23,2.23,4.18]){
    p.box(u,1.68,.99,.195,3.36,.256,brass);
    p.box(u,1.76,1.127,.052,2.963,.034,amber,0,0,0,true)
  }
  for(let i=0;i<3;i++){
    const u=(i-1)*1.434;
    p.box(u,1.745,1.007,1.384,2.09,.134,brass);
    k.sign(prints[i][0]+' · 충무로',...p.point(u,1.745,1.084),1.317,1.98,0,null,null,true,(g,w,h)=>poster(g,w,h,i))
  }
  p.box(-3.205,1.664,1.001,1.578,2.371,.116,velvet);
  p.box(-3.205,1.747,1.087,1.31,1.211,.104,amber,0,0,0,true);
  p.box(-3.205,1.121,1.148,1.61,.134,.571,brass);
  p.sign('매 표 소',-3.205,2.607,1.124,1.399,.409,ink,'#ffddaa',true);
  for(let j=-2;j<=2;j++)p.box(-3.205+.221*j,1.855,1.17,.024,1.036,.046,ink);
  p.rod([-3.205,1.602,1.18],[-3.205,1.602,1.23],.201,brass);
  p.glow(-3.177,1.734,1.288,2.37,amber);
  p.box(3.178,1.564,1.004,1.695,2.645,.094,velvet);
  projector(face(k,x,z+.798));
  p.box(0,3.045,.39,8.966,.169,3.063,ink);
  p.box(0,3.628,.385,8.855,1.075,2.942,velvet);
  p.sign('충 무 로    골 목 극 장',0,3.619,1.87,6.46,.754,0x9d2739,'#ffedbc',true);
  p.box(0,4.211,.383,9.084,.118,3.161,brass);
  for(const s of [-1,1]){
    p.sign('오늘 상영',s*4.438,3.631,.377,2.578,.783,0x8a2433,'#ffe9b4',true,s*Math.PI/2);
    for(let j=0;j<3;j++)p.box(s*(3.625+j*.25),3.617,1.884,.127,.52-j*.129,.063,amber,0,0,0,true);
    planter(p,s*3.963,1.327,.296,0xff979a,.584);
    p.box(0,3.64+s*.429,1.892,8.841,.058,.142,ink)
  }
  // Approaching along Euljiro, the end boards are visible first.
  for(const side of [-1,1]){
    const end=face(k,x+4.287*side,z,side*Math.PI/2);
    end.box(0,1.524,.011,1.782,2.804,.086,ink);
    end.box(0,1.524,.069,1.72,2.707,.034,brass);
    k.sign('남산의 저녁 · 전단',...end.point(0,1.534,.098),1.61,2.421,side*Math.PI/2,null,null,true,(g,w,h)=>poster(g,w,h,1))
  }
  const bulbs=[0,1,2].map(()=>new T.MeshBasicMaterial());
  for(let j=0;j<37;j++)for(const s of [-1,1]){
    const u=(j-18)*.239,y=3.64+s*.433;
    p.ball(u,y,1.969,.066,.066,.057,0xffedbe,bulbs[j%3]);
    if(j%4===0)p.glow(u,y,1.989,1.059,0xffb555)
  }
  k.tick((time,night)=>bulbs.forEach((m,i)=>m.color.setScalar(.72+.27*Math.sin(time*4.2+i*2.094)+night*.28)));
  k.pool(x,z+1.96,0,12.81,6.22,0xff9455);
  p.shade(0,8.97,1.97)
}
export function theatreCorner(k,owns){
  const [x,z]=alleyTheatre.target;
  if(owns(x,z))booth(k,x,z);
  // Street seating on the open east side stays behind the walking line.
  if(owns(8206,2599)){
    const p=face(k,8206,2599);
    for(const u of [-7,0,7]){
      p.cyl(u,2.12,0,.072,4.24,ink);
      p.cyl(u,.222,0,.214,.443,brass,.146);
      p.ball(u,4.31,0,.139,.138,.141,amber,true);
      planter(p,u,.493,.402,0xffb18c,.737);
      if(u===7)continue;
      let last=[u,4.19,0];
      for(let i=1;i<=12;i++){
        const t=i/12,here=[u+t*7,4.19-3.21*t*(1-t),0];
        p.rod(last,here,.022,ink);last=here;
        p.cyl(here[0],here[1]-.059,0,.048,.135,brass);
        const c=i%2?amber:0xff9d88;
        p.ball(here[0],here[1]-.197,0,.095,.135,.103,c,true);
        if(i%2)p.glow(here[0],here[1]-.197,0,1.456,c)
      }
      for(const q of [u+2.07,u+4.93]){
        p.box(q,.449,.562,2.532,.158,.889,0xa95a3a);
        p.box(q,.992,.198,2.515,.631,.129,jade);
        for(const s of [-1,1]){
          p.box(q+s,.225,.571,.109,.447,.606,ink);
          p.box(q+s, .858,.215,.101,.859,.114,brass)
        }
      }
      k.pool(8206+u+3.5,2599.5,0,9.42,7.66,amber)
    }
  }
  crossingLights(k,owns,chung.slice(2,4),2.37);
  for(const index of [1,3]){
    const [a,b]=chung[index],[u,v]=chung[index+1],n=Math.ceil(Math.hypot(u-a,v-b)/2.43);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,X=a+(u-a)*t,Z=b+(v-b)*t;
      if(!owns(X,Z))continue;
      const p=face(k,X,Z,Math.atan2(u-a,v-b)),s=index===1?-1.29:1.29;
      p.box(s,.016,0,.294,.032,1.562,ink);
      for(let j=-2;j<=2;j++)p.box(s,.036,j*.293,.15,.019,.135,amber,0,0,0,true);
      if(i%2===0)p.glow(s,.066,0,1.056,amber)
    }
  }
}

// A shallow display fits the diagonal wall opposite the theatre.
export function cameraShop(k,x,z,angle,width){
  const p=face(k,x,z,angle),pearl=0xf5d5a6,oak=0x7d3f2e;
  p.box(0,1.678,.043,width-.08,3.349,.131,jade);
  p.box(.94,1.419,.118,5.497,1.891,.132,ink);
  p.box(-2.78,1.201,.182,1.611,2.38,.11,oak);
  p.box(-2.78,1.518,.256,1.381,1.493,.054,amber,0,0,0,true);
  p.sign('수리 접수',-2.789,1.689,.293,1.114,.423,jade,'#fff1c5',true);
  p.box(-2.153,1.001,.328,.063,.456,.076,brass);
  for(const s of [-1,1]){
    p.box(s*3.735,1.681,.173,.129,3.384,.236,brass);
    p.box(0,2.875+s*.414,.223,width-.157,.06,.164,brass)
  }
  p.sign('충 무   렌 즈   수 리 점',-.592,2.868,.176,5.692,.67,jade,'#fff2c1',true);
  p.sign('중고 매입',2.918,2.868,.204,1.421,.557,velvet,'#ffddab',true);
  for(let i=0;i<2;i++){
    const y=.537+i*.908;
    p.box(.927,y,.368,5.485,.089,.596,oak);
    p.box(.927,y-.038,.642,5.468,.031,.061,amber,0,0,0,true);
    for(let j=0;j<5;j++){
      const u=-1.202+j*1.068,body=[ink,pearl,velvet,0x466666,0x895343][(2*i+j)%5];
      if(i===0&&j>2){
        for(let h=-1;h<=1;h++){
          p.cyl(u+h*.302,y+.25,.374,.14,.407,h?0xeabc48:0x277f71);
          p.cyl(u+h*.302,y+.46,.374,.151,.047,ink);
          p.cyl(u+h*.302,y+.533,.374,.058,.108,ink);
          p.cyl(u+h*.302,y+.227,.374,.142,.128,cream)
        }
      }else{
        p.box(u,y+.298,.334,.88,.484,.254,body);
        p.box(u,y+.533,.327,.883,.114,.288,pearl);
        p.box(u+.028,y+.636,.353,.299,.136,.207,ink);
        p.box(u-.299,y+.609,.328,.115,.068,.141,brass);
        p.box(u+.293,y+.431,.475,.123,.064,.042,cream,true);
        for(const [r,d,c] of [[.22,.493,brass],[.183,.547,ink],[.149,.597,0x376079],[.109,.622,ink]]){
          p.rod([u,y+.302,d-.037],[u,y+.302,d+.03],r,c)
        }
        p.ball(u-.05,y+.369,.664,.038,.039,.017,cream,true)
      }
    }
  }
  p.box(0,3.396,.389,width,.146,.955,ink);
  p.box(0,3.311,.804,width,.034,.111,amber,0,0,0,true);
  for(let j=-1;j<=1;j++){
    p.cyl(j*2.7,2.435,.638,.201,.118,brass,.123);
    p.ball(j*2.7,2.327,.638,.107,.099,.098,cream,true);
    p.glow(j*2.7,2.292,.689,1.392,amber)
  }
  k.pool(x,z,angle,7.46,5.49,amber)
}
