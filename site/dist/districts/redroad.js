import {fair,badge} from './redfair.js';
import {windowStock} from './westshops.js';
// A fictional show on the Red Road pedestrian island. The approach follows
// Wausan-ro 35-gil. Leave the whole sight line open to the shopfronts.
import {stage,stands} from './redplots.js';
import {musician} from './hongdae.js';
import {face,ink,iron,wood,brass,cream,strand} from './streets.js';
export const audience=(x,z)=>x>2325&&x<2406&&z>3701&&z<3739;
const lights=[0xff5272,0xffbb61,0x69ede9,0xffe08e];
function poster(g,w,h){
  g.scale(w/720,h/400);
  const sky=g.createLinearGradient(0,0,0,400);
  for(const [stop,tone] of [[0,'#21133b'],[.45,'#762851'],[.86,'#f76a5d'],[1,'#ffba61']])sky.addColorStop(stop,tone);
  g.fillStyle=sky;g.fillRect(0,0,720,400);
  g.fillStyle='#ffb363';g.beginPath();g.arc(360,192,135,0,Math.PI*2);g.fill();
  for(let j=0;j<7;j++){
    g.fillStyle='#c5415a';g.fillRect(212,180+j*22,296,3+j*1.35)
  }
  for(let j=0;j<87;j++){
    const x=j*193%720,y=j*43%203;
    if(Math.hypot(x-360,y-192)<141)continue;
    const r=j%6?1.8:5;
    g.fillStyle='#fff1bd';g.fillRect(x-r,y,r*2,2);g.fillRect(x,y-r*1.5,2,r*3)
  }
  for(let i=0;i<45;i++){
    const x=i*16,h=88+32*Math.sin(i*3.65)+67*Math.abs(1-x/360);
    g.fillStyle=i%3?'#352144':'#4b274b';g.fillRect(x,400-h,17,h);
    g.fillStyle='#ffd585';
    for(let j=0;j<8;j++)if((i+j)%3)g.fillRect(x+5,410-h+j*13,4,5)
  }
  g.fillStyle='#231b39';g.fillRect(505,109,6,174);g.fillRect(495,140,26,17);g.fillRect(501,128,14,11);
  g.fillStyle='#ff97b7';g.fillRect(495,143,26,5);
  g.fillStyle='#39213f';g.font='italic bold 54px sans-serif';g.textAlign='center';
  g.fillText('LIVE',360,142)
}
// At the last bend the stairwell used to look like a dead end. Keep the
// shop flush with the mapped facade and point left into the performance lane.
export function recordCorner(k,x,z,angle){
  const p=face(k,x,z,angle),wine=0x922945,teal=0x25565b;
  p.shade(0,5.16,.55);
  p.box(0,3.212,.04,5.16,6.411,.089,teal);
  p.box(0,1.242,.113,1.084,2.47,.048,wood);
  p.box(0,1.487,.15,.899,1.752,.042,0xffbc76,0,0,0,true);
  p.box(.314,1.13,.231,.053,.625,.082,brass);
  p.sign('열림',0,1.688,.207,.621,.324,'#902938','#ffdea1');
  for(const s of [-1,1]){
    windowStock(p,s*1.453,1.779,{n:s<0?1:2,seed:7},s);
    p.box(s*1.453,2.235,.16,1.718,.398,.11,0xf9ba77,0,0,0,true);
    p.sign(s<0?'기타 수리':'중고 음반',s*1.453,.291,.144,1.722,.442,'#60233a','#ffedaa');
    p.box(s*2.471,3.247,.167,.099,6.36,.167,brass);
    for(let j=0;j<3;j++){
      p.box(s*(.651+j*.653),4.876,.136,.585,2.054,.079,j===1?wine:0x6b1f3b);
      p.box(s*(.651+j*.653),4.848,.196,.102,.66+j*.409,.048,j%2?0xffc578:0xff6782,0,0,0,true)
    }
  }
  p.box(0,3.042,.188,5.113,1.044,.256,wine);
  p.sign('노 을   음 반 사',0,3.046,.333,4.857,.922,'#881937','#ffebbc',true);
  p.box(0,3.643,.284,5.215,.134,.584,ink);
  p.box(0,6.172,.266,5.206,.159,.583,ink);
  for(const y of [3.757,6.05])for(let i=-10;i<=10;i++)
    p.ball(i*.231,y,.367,.048,.048,.056,0xffda84,true);
  let depth=.303;
  for(const [r,c] of [[1.03,brass],[.975,ink],[.816,0x54405e],[.759,ink],[.59,0x654864],[.532,ink],[.411,0xed4b55],[.079,cream]]){
    p.rod([0,4.917,depth],[0,4.917,depth+.029],r,c);depth+=.03
  }
  p.sign('←  레드로드 공연장',0,4.068,.612,4.162,.577,'#203947','#fff09a',true);
  p.glow(-1.875,3.69,.428,1.721,0xff9661)
}
function redStage(k){
  const [x,z,angle,w,d]=stage,p=face(k,x,z,angle);
  p.wall(0,0,w,d,5);
  p.box(0,.24,0,7.8,.48,4.56,ink);
  for(let i=-10;i<=10;i++)p.box(i*.368,.504,0,.362,.054,4.53,i%2?0xb6573a:0xc97c49);
  p.box(0,.24,2.294,7.69,.087,.041,0xff5874,0,0,0,true);
  p.box(0,2.37,-2.11,7.76,4.73,.25,ink);
  k.sign('redroad-live',...p.point(0,2.562,-1.967),7.35,4.05,angle,null,null,false,poster);
  for(const s of [-1,1]){
    const u=s*3.69;
    p.box(u,2.6,.25,.238,5.2,3.97,0x9c263d);
    p.box(u,2.66,2.236,.164,5.26,.094,0xff4d57,0,0,0,true);
    for(let j=-4;j<=4;j++)p.box(u+s*.134,2.71,j*.44,.151,4.98,.081,0xd7333a);
    p.sign('R E D   R O A D',u+s*.227,3.82,.13,3.77,.8,'#bd2139','#ffecc6',true,s*Math.PI/2);
    for(let i=0;i<9;i++)p.ball(u,1+i*.456,2.313,.068,.068,.068,cream,true);
    const a=2.81*s;
    p.box(a,1.336,1.435,1.03,1.61,.91,ink);
    for(const [y,r] of [[1.044,.406],[1.833,.221]]){
      for(const [v,scale,col] of [[1.91,1,0x6c5977],[1.94,.86,0x211d30],[1.96,.42,iron]])
        p.rod([a,y,v],[a,y,v+.035],r*scale,col)
    }
    for(let j=0;j<6;j++){
      const x=s*(1.286+j*.363);
      p.box(x,1.02,-1.81,.21,.68+.667*Math.sin(j*1.763),.126,lights[j%4],0,0,0,true)
    }
    strand(k,p.point(0,4.92,-1.8),p.point(u,4.41,2),.76,8,lights)
  }
  p.box(0,5.115,0,7.97,.271,4.76,0xa8203d);
  p.box(0,4.786,2.197,7.92,.977,.29,0xd22b49);
  p.sign('홍대   레드로드',0,4.804,2.355,6.22,.896,'#ba173e','#fff3d1',true);
  for(let i=-4;i<=4;i++){
    const tone=lights[(i+4)%4];
    p.cyl(i*.788,4.1,1.56,.184,.338,iron,.134);
    p.cyl(i*.788,3.92,1.56,.164,.046,tone,.164,true);p.glow(i*.788,3.859,1.61,1.82,tone);
    p.ball(i*.899,5.247,2.37,.068,.068,.068,0xffc361,true)
  }
  // Place the singer upstage, clear of the beret in the portrait lens.
  p.box(-1.37,.675,1.193,1.789,.291,1.328,ink);
  p.box(-1.37,.758,1.863,1.791,.058,.041,0xffc151,0,0,0,true);
  musician(k,...p.point(-1.37,.825,1.09),-.235,true);
  p.cyl(-1.931,.858,1.526,.168,.075,ink);p.cyl(-1.931,1.493,1.526,.024,1.21,iron);
  p.rod([-1.931,2.096,1.526],[-1.525,1.94,1.529],.033,brass);
  p.ball(-1.525,1.94,1.529,.071,.075,.068,ink);
  p.sign('오늘의 공연   •   어쿠스틱 기타',1.17,1.07,1.748,2.011,.717,'#25172d','#ffe3a2',true);
  p.box(1.17,.95,1.68,2.091,.818,.122,iron);
  k.pool(2340,3721.7,angle,14,9,0xff5457)
}

// Posters, vinyl, flower presses and independent zines under a line of bulbs.

const tints=[0xff7b64,0x6dd6cc,0xffcb61,0xed7299,0xa88fe1,0x78d0bd];
export function artWalk(k,owns){
  if(owns(...stage))redStage(k);
  for(const [i,[x,z,angle,w,d]] of stands.entries()){
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),c=[0x913249,0x205163,0x9d4234][i%3];
    p.wall(0,0,w,d,3.45);
    k.stalls?.push({x,z,y:.493,title:fair[i].pin.title,kind:100+i,fair:fair[i],wall:k.walls.at(-1)});
    p.box(0,1.421,-.811,w,2.853,.158,ink);
    p.box(0,.587,.506,w,1.177,.733,c);
    p.box(0,1.183,.504,w+.114,.109,.926,wood);
    for(const s of [-1,1]){
      p.box(s*2.149,1.703,.818,.137,3.42,.128,iron);
      p.box(s*2.149,1.73,-.843,.137,3.46,.128,iron);
      p.ball(s*2.149,3.487,.818,.099,.118,.099,cream,true);
      p.glow(s*2.149,3.487,.818,1.333,0xff9356)
    }
    p.box(0,3.028,0,w+.194,.15,d+.28,c,0,.092);
    p.sign(fair[i].name,0,2.875,1.149,3.341,.625,'#4e1a35','#ffda97',true);
    // Keep the merchant visible through the centre. Each stall gets a
    // different trade, right down to the objects on the counter.
    for(let j=-2;j<=2;j++){
      const u=j*.782,col=tints[(j+2+i)%6];
      p.box(u,1.808,-.711,.723,1.289,.097,cream);
      p.box(u,1.884,-.647,.612,.981,.062,col);
      if(i===0){
        p.rod([u,1.871,-.607],[u,1.871,-.561],.277,ink);
        p.rod([u,1.871,-.556],[u,1.871,-.531],.107,col)
      }else if(i===1||i===4){
        const y=1.741+(j+2)*.067;
        p.ball(u+.092,y+.223,-.574,.122,.125,.033,cream,true);
        for(let n=-2;n<=2;n++){
          const h=.285+.226*Math.sin(n*5+j*2.68);
          p.box(u+n*.117,1.4+h/2,-.558,.116,h,.079,ink);
          if(h>.27)p.box(u+n*.117,1.56,-.51,.055,.051,.025,cream,true)
        }
      }else{
        k.sign('레드로드 판화 '+i,...p.point(u,1.88,-.588),.583,.583,angle,null,null,true,
          (g,w,h)=>{g.fillStyle='#fff0c7';g.fillRect(0,0,w,h);badge(g,w/2,h/2,w*.97,i,fair[i].ink)})
      }
      if(!j)continue;
      if(i===2){
        p.cyl(u,1.41,.526,.109,.379,j>0?0x59829b:0xf0a246,.184);
        for(let l=-1;l<=1;l++){
          const a=u+l*.204,y=1.947-.146*Math.abs(l);
          p.rod([u,1.46,.536],[a,y,.556],.019,0x409658);
          for(let b=0;b<5;b++)p.ball(a+Math.sin(b*1.257)*.087,y+Math.cos(b*1.257)*.087,.549,.069,.069,.058,l?col:cream);
          p.ball(a,y,.603,.063,.066,.045,0xffcb49,true)
        }
      }else if(i===0){
        p.box(u,1.369,.528,.672,.303,.616,0xc98649);
        for(let r=0;r<3;r++)p.box(u,1.528+r*.051,.696-r*.135,.547,.52,.036,tints[(r+j+2)%6],0,-.109);
        p.rod([u,1.625,.728],[u,1.625,.746],.13,ink)
      }else if(i===4){
        p.box(u,1.445,.578,.635,.405,.364,j<0?iron:wood);
        p.box(u,1.685,.578,.26,.128,.248,ink);
        p.box(u+.216,1.546,.765,.128,.091,.02,cream,true);
        for(let h=0;h<4;h++){
          const v=.745+h*.047;
          p.rod([u,1.443,v],[u,1.443,v+.05],.173-h*.03,[brass,ink,0x3997af,ink][h])
        }
        p.ball(u-.035,1.479,.942,.027,.026,.019,cream,true)
      }else if(i===5){
        const a=1.52;
        p.ball(u,a,.498,.268,.261,.119,col);
        p.ball(u,a+.224,.497,.204,.187,.124,col);
        p.box(u,a+.508,.533,.097,.688,.094,wood);
        p.box(u,a+.857,.539,.163,.197,.106,wood);
        p.rod([u,a+.083,.59],[u,a+.083,.655],.085,ink);
        for(const d of [-1,1])p.rod([u+d*.021,a-.088,.645],[u+d*.021,a+.863,.607],.007,cream,true)
      }else{
        for(let r=0;r<3;r++){
          p.box(u,1.299+r*.087,.513,.606,.091,.624,tints[(r+j+2+i)%6],r*.045);
          p.box(u,1.303+r*.087,.513,.585,.054,.64,cream,r*.045)
        }
        p.box(u,1.502,.519,.637,.048,.684,col)
      }
    }
    for(let j=-8;j<=8;j++){
      const u=j*.264;
      p.box(u,2.558,1.068,.265,.194,.098,j%2?c:cream);
      p.ball(u,2.446,1.071,.131,.065,.055,j%2?c:cream);
      if(j%2===0)p.ball(u,2.343,1.079,.043,.065,.047,0xffce73,true)
    }
    p.sign(fair[i].who+'의 가게',0,.604,.906,2.419,.526,fair[i].ink,'#fff5cc',true);
    for(const d of [-1,1]){
      const u=d*1.748;
      p.box(u,.608,.897,.744,.74,.046,brass);
      k.sign('레드로드 도장 '+i,...p.point(u,.608,.932),.658,.658,angle,null,null,true,
        (g,w,h)=>{g.fillStyle='#fff0c7';g.fillRect(0,0,w,h);badge(g,w/2,h/2,w*.96,i,fair[i].ink)})
    }
    const end=stands[i+1];
    if(end)strand(k,p.point(2.149,3.481,.818),face(k,...end).point(-2.149,3.481,.818),.482,9,[cream,0xffc057,0xff7493]);
    k.pool(x,z+1.618,angle,7.88,5.64,tints[i])
  }
}
