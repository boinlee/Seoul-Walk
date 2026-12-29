// 익선동 · a narrow tiled arcade opening onto a magnolia tea courtyard.
import {face,ink,wood,brass,cream,half,blade,cable,canopy,planter,display,storefront,cafeSet} from './streets.js';

function paper(p,u,y,v,hue,size=1){
  p.cyl(u,y+.37*size,v,.017*size,.36*size,ink);
  p.ball(u,y,v,.202*size,.281*size,.202*size,hue,true);
  for(let i=-3;i<=3;i++)p.cyl(u,y+i*.065*size,v,(.209-.007*i*i)*size,.011*size,0xb64a32);
  for(const s of [-1,1])p.cyl(u,y+.265*s*size,v,.118*size,.052*size,ink);
  p.cyl(u,y-.37*size,v,.042*size,.165*size,brass,.02*size);
  p.glow(u,y,v+.075*size,1.63*size,hue)
}

function vintage(k,s,z,name,bg,trim,index){
  const turn=-s*half,front=4.61;
  k.hanok((front+2.79)*s,z,turn,1);
  const p=face(k,front*s,z,turn);
  // Marquetry facade and restored illuminated display cases.
  p.box(0,1.43,.022,7.91,2.323,.083,0xd69975);
  storefront(p,trim,index===2?0xffd395:0xffad74);
  for(const a of [-1,1]){
    display(p,2.227*a,2.675,trim,index%2?0xf4a557:0xffc67e);
    for(let j=0;j<3;j++){
      const u=a*(1.425+j*.789);
      p.box(u,.953,.218,.744,.047,.363,wood);
      if(index===0||index===2){
        // Pairs of enamel cameras and leather cases.
        p.box(u,1.173,.223,.417,.329,.21,j===1?0x456363:0x784234);
        p.box(u,1.282,.23,.444,.092,.223,cream);
        p.box(u,1.37,.22,.153,.082,.115,ink);
        p.rod([u,1.173,.309],[u,1.173,.411],.115,ink);
        p.rod([u,1.173,.391],[u,1.173,.426],.077,0x498795);
        p.ball(u-.027,1.21,.429,.021,.021,.007,0xbdf3ff,true)
      }else{
        p.cyl(u,1.145,.231,.151,.325,j%2?0xa93831:0x35595a,.168);
        p.cyl(u,1.337,.231,.184,.046,brass);
        p.cyl(u,1.126,.231,.162,.098,cream)
      }
    }
    if(index===0||index===1)canopy(p,2.238*a,2.55,.025,2.73,trim,.82,9);
    paper(p,a*3.66,2.245,.668,index%2?0xff9a43:0xff5732);
    planter(p,a*3.181,.55,.355,index%2?0xffaa43:0xe35689);
    p.box(a*3.844,1.53,.077,.16,2.803,.185,wood)
  }
  p.box(0,2.718,.13,3.888,.582,.251,wood);
  p.sign(name,0,2.711,.264,3.767,.517,bg,'#ffe4a8',true);
  const bladeU=s===1?2.493:-2.493;
  blade(p,name.replace(/ /g,'').slice(0,2).split('').join('\n'),bladeU,2.08,.838,1.294,bg,'#ffe4b2');
  if(index===0){
    p.sign('문 열었어요',-.026,1.665,.189,1.041,.288,'#325d57','#fff2ce');
    p.box(1.856,.43,.648,1.588,.82,.8,0x874831);
    p.box(1.856,.858,.648,1.693,.094,.867,0xefbf8a);
    for(let j=0;j<5;j++){
      const u=1.25+j*.307;
      p.box(u,1.07,.62,.25,.348,.185,[0xc56556,0x487e7e,0xffdd88,0xdf9445,0xa94144][j]);
      p.box(u,1.084,.736,.149,.13,.044,cream)
    }
    p.wall(1.87,.659,1.6,.89,1.21)
  }
}

function gardenWall(k,x,z,len){
  const p=face(k,x,z);
  p.box(0,.843,0,len,1.686,.331,0xd39770);
  p.box(0,.311,0,len,.62,.39,0x827176);
  for(let j=0;j<3;j++)p.box(0,1.621+j*.094,0,len+.163,.112,.71-j*.189,[0x332e3e,0x555365,0x847c85][j]);
  for(let j=-3;j<=3;j++){
    const u=(len-.215)*j/6;
    p.box(u,.98,0,.116,1.299,.397,wood);
    p.rod([u,1.693,-.389],[u,1.693,.389],.067,ink)
  }
  p.wall(0,0,len,.44,1.89)
}

export function build(k){
  vintage(k,-1,5.6,'온점 소품실','#365556',0x37726e,0);
  vintage(k,1,5.02,'다정 양과점','#883a35',0xc94537,1);
  vintage(k,-1,-4.95,'반월 사진관','#54435a',0x944736,2);
  vintage(k,1,-5.4,'동백 찻집','#31565b',0x356a68,3);
  // A timber gate doubles as the support for strings of silk lanterns.
  for(let j=0;j<2;j++){
    const z=-2.07-j*9.25;
    for(let s of [-1,1]){
      k.box(s*3.25,1.818,z,.227,3.633,.227,0x88422c);
      k.box(s*3.25,.267,z,.428,.55,.431,0x999094);
      k.box(s*3.25,3.348,z,.477,.285,.492,brass);
      k.wall(s*3.25,z,.399,.399,3.68);
      k.rod([s*3.25,2.88,z],[s*2.56,3.548,z],.087,wood)
    }
    k.box(0,3.546,z,7.89,.194,.36,wood);
    k.box(0,3.714,z,8.197,.18,.502,ink);
    k.box(0,3.879,z,7.796,.16,.35,0x5e4c50);
    if(j===0){
      k.box(0,3.491,z+.236,3.52,.974,.149,brass);
      k.sign('익 선 동',0,3.49,z+.319,3.43,.87,0,'#593327','#ffe8bd',true);
      k.sign('익 선 동',0,3.49,z-.275,3.43,.87,Math.PI,'#593327','#ffe8bd',true)
    }
    for(let i=-3;i<=3;i++){
      if(j===0&&Math.abs(i)<2)continue;
      paper(face(k,0,z),i*.867,2.926,.147,i%2?0xff6142:0xffcf65,.89)
    }
  }
  for(let j=0;j<4;j++){
    const z=7.57-j*5.42,from=[-4.29,4.39,z-.81],to=[4.29,4.05,z+.81];
    cable(k,from,to,.546);
    for(let i=0;i<8;i++){
      if(j===1&&(i===3||i===4))continue;
      const t=(i+.5)/8,x=from[0]+8.58*t,y=4.39-.34*t-2.184*t*(1-t);
      paper(face(k,x,z-.81+1.62*t),0,y-.37,.02,[0xff5549,0xffc055,0xff8c6a,0xffdbc0][(i+j)%4],.732)
    }
  }
  for(const s of [-1,1]){
    const x=s*16.96;
    for(const z of [-15.16,-5.23,5.34])k.hanok(x,z,-s*half,.946);
    for(const z of [-15.3,-4.16,6.28])k.hanok(s*26.4,z,-s*half,.975);
    k.hanok(s*6.3,-16.14,0,1.02);
    k.sign(s===1?'한옥 공방':'서울 재즈 살롱',s*6.31,2.637,-13.246,3.66,.495,0,'#552d29','#ffdda7');
    k.tree(s*3.217,-12.838,.967,s===1?1:0);
    for(const z of [9.9,-8.6])k.tree(s*12.529,z,.874,z<0?2:3);
    k.lamp(s*3.493,10.574);k.lamp(s*12.152,.017);
    k.lamp(s*21.583,10.031);k.lamp(s*21.871,-11.637);
    for(const z of [10.83,-10.12])gardenWall(k,16.29*s,z,6.132);
    for(let j=0;j<3;j++)planter(face(k,0,0),s*(11.443+j*.674),11.33,.363,0xdd517e);
    const porch=face(k,0,0,s*half);
    for(const z of [-5.08,5.2])cafeSet(porch,z,22.02)
  }
  for(let s of [-1,1]){
    k.tree(s*2.216,-19.259,1.072,s>0?3:1);
    k.box(s*2.796,.013,-3,.202,.026,33.786,0x9c7975);
    for(let j=0;j<25;j++)k.box(s*2.796,.029,13.228-j*1.364,.159,.018,1.318,0xe5b796);
    for(let j=0;j<10;j++){
      const x=3.648+j*2.551;
      planter(face(k,0,0),s*x,18.278,.33,j%2?0xa64050:0xfc9f55)
    }
    for(let j=0;j<4;j++)k.tree(s*(6.5+6.863*j),18.95,.86,j%2?1:0)
  }
}
