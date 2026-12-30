// One original illustration for each end wall, also printed in the walk diary.
// Draw once into the street's existing sign atlas at the current quality level.
import {threadWalk} from './threadwalk.js';
import {face,brass,cream} from './streets.js';
const palettes=[
  ['#185768','#68b59e','#ffdca0','#22465a','#f69d51'],
  ['#713d73','#f58d81','#ffce85','#623858','#ffcc70'],
  ['#272456','#685fa1','#fca395','#29234e','#d1bbfc'],
  ['#952e53','#ee7461','#ffd676','#752e44','#ffd477']
];
export function drawYarn(g,w,h,i){
  g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
  g.scale(w/900,h/610);g.lineCap='round';g.lineJoin='round';
  const [top,mid,light,shade,trim]=palettes[i],ink='#382531',milk='#fff0cd',rose='#f54568',gold='#ffca47';
  function oval(x,y,rx,ry,color,a=0){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fill()
  }
  function shape(d,fill,stroke,n=4){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=n;g.stroke(p)}
  }
  function star(x,y,r){
    g.save();g.translate(x,y);g.scale(r,r);shape('M0 -1 Q.08 -.1 .8 0 Q.09 .1 0 1 Q-.08 .1 -.8 0 Q-.07 -.1 0 -1',milk);g.restore()
  }
  function flower(x,y,r,color){
    g.save();g.translate(x,y);
    for(let j=0;j<5;j++){g.rotate(Math.PI*.4);oval(0,-r*.65,r*.48,r*.68,color)}
    oval(0,0,r*.41,r*.41,gold);g.restore()
  }
  function tie(x,y,r,color){
    g.save();g.translate(x,y);g.scale(r,r);
    for(const s of [-1,1]){
      g.save();g.scale(s,1);
      shape('M0 1 Q23 44 42 44 L32 57 L11 47 L0 10',color,ink,3);
      shape('M0 0 C32 -37 66 -37 57 8 Q54 38 5 9Z',color,ink,4);
      shape('M11 0 Q38 -16 46 -9',null,milk,4);
      g.restore()
    }
    flower(0,1,12,milk);g.restore()
  }
  function cat(x,y,r,black=false,sleep=false){
    const fur=black?'#38324c':'#e88237',belly=black?'#f4dcc3':'#fff3d4',accent=black?'#655479':'#bf5423';
    g.save();g.translate(x,y);g.scale(i===3&&!black?-r:r,r);
    // Curled tail, little cream boots and a tuxedo bib.
    const curl='M95 100 C235 133 241 -62 175 -13 Q146 14 193 25';
    shape(curl,null,ink,54);shape(curl,null,fur,44);
    shape('M-76 -28 Q-171 164 -47 139 L81 139 Q165 145 83 -29Z',fur,ink,7);
    oval(0,66,64,68,belly);
    for(const s of [-1,1]){
      oval(s*55,135,42,22,ink);oval(s*55,132,38,20,belly);
      shape('M'+(s*51)+' 137 l0 12',null,'#b87664',2)
    }
    shape('M-140 -72 C-158 -103 -156 -169 -134 -210 Q-90 -201 -60 -159 Q0 -175 60 -159 Q105 -207 135 -209 Q158 -161 141 -73 C169 39 -174 39 -140 -72Z',fur,ink,8);
    for(const s of [-1,1]){
      g.save();g.scale(s,1);
      shape('M86 -151 L128 -188 Q140 -167 131 -122 Z','#ffaaa0');
      shape('M101 -95 l39 -14 l-2 21 Z M106 -71 l35 -6 l-6 21 Z',accent);
      g.restore()
    }
    shape('M-107 -21 Q-9 -43 0 -127 Q20 -48 107 -21 C76 18 -70 20 -107 -21',belly);
    for(const s of [-1,1]){
      g.save();g.scale(s,1);oval(87,-43,24,11,'#ef9181');
      if(sleep)shape('M37 -67 Q63 -45 84 -70',null,ink,8);
      else{oval(60,-78,17,22,ink);oval(56,-86,7,7,milk);oval(66,-71,3,3,gold)}
      shape('M0 -36 Q10 -19 26 -36 M112 -43 l60 -10 M112 -30 l54 13',null,ink,4);
      g.restore()
    }
    shape('M-10 -48 Q0 -55 10 -48 L0 -38Z','#b66d67',ink,3);
    for(let j=-1;j<=1;j++)oval(j*21,-146,6,16,accent,j*.22);
    if(i===3)tie(0,28,.86,black?'#e887ed':rose);
    g.restore()
  }
  const sky=g.createLinearGradient(0,0,0,580);
  [top,mid,light].forEach((c,n)=>sky.addColorStop(n/2,c));g.fillStyle=sky;g.fillRect(0,0,900,610);
  for(let j=0;j<60;j++)oval(j*93%900,j*37%325,1+j%3,1+j%3,milk);
  for(let j=0;j<15;j++)star(27+(j*163)%844,36+(j*31)%234,5+j%4*3);
  if(i===2){
    oval(612,166,120,120,milk);oval(647,128,98,98,top);
    for(let a=0;a<7;a++)star(540+Math.cos(a)*116,152+Math.sin(a)*109,a%2?10:18)
  }else oval(i===1?270:670,179,111,111,light);
  for(let j=0;j<3;j++){
    const y=319+j*49;
    g.fillStyle=[mid,top,shade][j];g.beginPath();g.moveTo(0,610);
    for(let x=0;x<=900;x+=10)g.lineTo(x,y+43*Math.cos(x*.012+j)+19*Math.sin(x*.024-j));
    g.lineTo(900,610);g.fill()
  }
  for(let j=0;j<30;j++){
    const x=j*31,y=395+(47*j)%91;
    g.fillStyle=shade;g.fillRect(x,y,36,147);
    for(let b=0;b<3;b++)if((j+b)%3)oval(x+15,y+14+b*18,4,5,light)
  }
  if(i===1||i===2){
    shape('M101 407 L115 226 L127 226 L141 407 Z M93 215 L150 215 L144 245 L99 245 Z',shade);
    shape('M121 217 V118',null,shade,5);oval(121,119,6,6,rose);
    shape('M98 229 H145',null,light,4)
  }
  g.fillStyle=shade;g.fillRect(0,481,900,129);g.fillStyle=trim;g.fillRect(0,476,900,9);
  const yarn=[
    'M-5 530 C103 428 176 638 264 496 Q279 448 362 407 C497 317 434 243 344 256 S203 510 493 532 C695 565 802 378 910 430',
    'M-5 416 Q113 557 251 486 C447 390 142 219 312 127 Q442 60 515 176 C674 410 711 212 906 318',
    'M-5 421 Q156 523 310 491 C469 469 377 259 521 298 S482 514 668 457 Q813 411 909 528',
    'M-5 514 C88 325 155 515 356 527 C523 548 463 381 604 395 Q731 412 914 549'
  ][i];
  shape(yarn,null,milk,16);shape(yarn,null,rose,10);
  if(i===0){
    cat(476,297,1.21);
    oval(222,397,85,85,'#c52c5e');
    for(let j=0;j<6;j++)oval(222,397,74-j*9,76,'#ee4a70',.86);
    for(let j=0;j<6;j++)shape('M'+(158+j*8)+' '+(364-j*7)+' q70 41 100 96',null,'#ffa194',5);
    tie(477,261,.75,rose)
  }else if(i===1){
    cat(479,363,.93);
    for(const [x,y,r] of [[306,165,1.07],[684,176,.66]]){
      g.save();g.translate(x,y);g.rotate(-.48);g.scale(r,r);
      for(const s of [-1,1]){
        oval(32*s,-16,23,47,'#ffd261',s*.69);oval(26*s,23,16,28,'#ff855b',-s*.78);
        oval(40*s,-32,8,13,milk,s*.61)
      }
      oval(0,4,6,29,shade);g.restore()
    }
  }else if(i===2){
    cat(320,319,1.015,false,true);tie(521,298,.65,rose);
    for(let j=0;j<18;j++)oval(27+51*j,505,25,19,'#544379')
  }else{
    cat(509,359,.814,true,true);cat(280,326,.977,false,true);
    shape('M387 119 C356 79 296 118 387 173 C485 110 421 78 387 119Z','#ff8c99',milk,5)
  }
  for(const side of [0,1])for(let j=0;j<12;j++){
    const x=side?900-j*22:j*22,y=581-95*Math.exp(-j*.28)+Math.cos(j)*14;
    oval(x,y,15,49,'#427665',Math.sin(j));flower(x,y,15+j%4*4,j%2?milk:'#ffb095')
  }
  g.strokeStyle=milk;g.lineWidth=5;g.strokeRect(14,14,872,582);
  oval(62,62,29,29,milk);g.fillStyle=shade;g.font='bold 37px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),62,63);
  g.restore()
}

export function mountThread(k,f){
  const {metres,angle}=f.booth;
  const e=threadWalk.find(t=>t.metres===metres&&t.side===-Math.sign(angle));
  if(!e)return;
  const {target:[x,z],width:w,angle:a}=e,p=face(k,x,z,a),h=w*61/90;
  p.box(0,1.863,-.034,w+.158,h+.189,.124,0x522e38);
  p.box(0,1.863,.036,w+.072,h+.074,.042,brass);
  k.sign(e.name,...p.point(0,1.863,.061),w,h,a,null,null,true,(g,W,H)=>drawYarn(g,W,H,e.part));
  p.box(0,3.538,.019,w+.286,.129,.428,0x365959);
  p.box(0,3.459,.189,w+.197,.045,.048,0xffcb86,0,0,0,true);
  for(let j=-3;j<=3;j++){
    const u=j*.624;
    p.ball(u,3.47,.24,.051,.06,.057,cream,true);
    if(j%2)p.glow(u,3.478,.245,.781,0xffb264)
  }
  for(const s of [-1,1])for(let j=0;j<10;j++){
    const u=s*(w/2+.078+Math.sin(j*2.7)*.073),y=3.471-j*.106;
    k.bud(...p.point(u,y,.133),.102,.14,.093,j%2?0x5c9161:0x316553);
    if(j%3===0)k.bud(...p.point(u,y,.213),.063,.072,.057,s===-1?0xffc46d:0xffb4a0,true)
  }
}

export function printThread(canvas,diary){
  canvas.width=1440;canvas.height=1190;
  const g=canvas.getContext('2d');
  g.fillStyle='#ffefd5';g.fillRect(0,0,1440,1190);
  g.lineWidth=4;g.strokeStyle='#ac5c48';g.strokeRect(23,23,1394,1144);
  g.textAlign='center';g.fillStyle='#6b3443';g.font='bold 54px serif';
  g.fillText('고양이의 실타래',720,99);
  g.fillStyle='#935654';g.font='bold 24px sans-serif';
  g.fillText('이대 옷장길    ·    북아현로11길',720,146);
  for(const e of threadWalk){
    const x=53+e.part%2*678,y=181+Math.floor(e.part/2)*489;
    g.save();g.translate(x,y);
    if(diary.landmarkPhotos.includes(e.name))drawYarn(g,655,433,e.part);
    else{
      g.fillStyle='#f1d6b9';g.fillRect(0,0,655,433);g.fillStyle='#9a624f';g.font='bold 37px serif';g.fillText(e.name,328,222)
    }
    g.fillStyle='#623344';g.font='bold 25px sans-serif';g.fillText(e.view,328,468);
    g.restore()
  }
}
