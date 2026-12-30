// A 2:1 paper panorama. Both the shop prints and the puppet stage use
// this artwork. No network or image assets are needed when a block loads.
export function panorama(g,W,H,i){
  const {sin,cos,PI}=Math;
  let seed=1287+i;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function box(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function shape(c,points){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()
  }
  function disc(c,x,y,r,b=r){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,b,0,0,PI*2);g.fill()
  }
  function gleam(x,y,r,c){
    shape(c,[[x-r,y],[x-r*.19,y-r*.21],[x,y-1.48*r],[x+r*.19,y-r*.21],
      [x+r,y],[x+r*.19,y+r*.21],[x,y+1.48*r],[x-r*.19,y+r*.21]])
  }
  g.save();g.scale(W/960,H/480);
  g.beginPath();g.rect(0,0,960,480);g.clip();
  const sky=g.createLinearGradient(0,0,0,430);
  const palette=[['#31a6bc','#ffcfad','#fff4cb'],['#813d82','#ff7663','#ffd683'],['#181543','#324b9a','#c48bc2']][i];
  palette.forEach((color,j)=>sky.addColorStop(j/2,color));box(sky,0,0,960,480);
  const sun=i===1?299:690;
  for(let j=4;j>0;j--)disc('#ffe99c24',sun,148,60+11*j);
  disc('#fff3b3',sun,148,67);
  if(i===2)disc('#30397b',sun-23,129,60);
  for(let n=0;n<55;n++){
    const x=random()*948,y=random()*212;
    if(n%4===0)gleam(x,y,4+random()*5,'#fff9dd');
    else disc('#ffecbf',x,y,random()*2.4)
  }
  for(const [x,y] of [[126,129],[405,192],[796,86],[885,210]]){
    for(let a=-2;a<=2;a++)disc('#ffecd995',x+27*a,y,35,32-a*a*6);
    box('#fff5dc',x-108,y+8,218,5)
  }
  for(let layer=0;layer<3;layer++){
    const points=[[0,480]];
    for(let j=0;j<=24;j++)points.push([40*j,246+layer*43+59*sin(j*.49+layer*3)+29*sin(j*.93)+random()*19]);
    shape([['#91b5ab','#63918a','#36717b'],['#b65e72','#904970','#583d66'],['#505082','#423e78','#2a3055']][i][layer],[...points,[960,480]])
  }
  if(i===0){
    for(const [x,y,w] of [[246,263,285],[745,296,370],[462,356,348],[100,368,256]]){
      box('#b95c4f',x-w*.415,y+33,w*.83,130);
      for(let j=-2;j<=2;j++){
        const u=x+j*w*.154;
        box('#ffdd99',u-18,y+53,36,80);
        for(const d of [-1,0,1])box('#773d48',u+d*10,y+53,3,80);
        for(let b=1;b<=4;b++)box('#773d48',u-18,y+53+16*b,36,2)
      }
      for(const offset of [8,0])shape(offset?'#eb9160':'#302f52',[
        [x-w*.559,y-13+offset],[x-w*.368,y+offset],[x-w*.24,y-38+offset],[x+w*.24,y-38+offset],
        [x+w*.368,y+offset],[x+w*.559,y-13+offset],[x+w*.439,y+36+offset],[x,y+48+offset],[x-w*.439,y+36+offset]]);
      for(let k=-8;k<9;k++)disc('#797591',x+k*w*.054,y+46-k*k*.18,4)
    }
    for(const d of [-1,1]){
      const x=d===1?0:960;
      shape('#693554',[[x,405],[x+105*d,159],[x+279*d,55],[x+132*d,182],[x+54*d,423]]);
      for(let n=0;n<185;n++){
        const a=random()*281;
        disc(['#ee7492','#ffafba','#ffd5c5','#fff1d0'][n%4],x+a*d,139-a*.39+(random()-.5)*(255-.71*a),5+random()*21)
      }
    }
    for(let j=0;j<49;j++)disc('#ffb6b8',random()*960,random()*480,6,3)
  }else{
    for(let l=0;l<2;l++){
      for(let x=0;x<960;){
        const w=20+random()*57,y=(i===1?320:277)+l*36-random()*92;
        box(l?'#252845':'#533e6c',x,y,w,480-y);
        for(let b=x+5;b<x+w-4;b+=9)for(let a=y+8;a<407;a+=12)if(random()>.48)box(random()>.3?'#ffbc72':'#fff5bb',b,a,5,6);
        x+=w+4
      }
    }
    if(i===1){
      disc('#472941',688,367,201,158);
      for(let l=0;l<3;l++){
        const col=['#954568','#673657','#372741'][l];
        for(let x=473;x<960;x+=11){
          const y=234+56*l+.0027*(x-688+21*l)**2+random()*22;
          disc(col,x,y,15+random()*14);box(col,x-6,y,14,110);
          if(random()>.68)disc('#ffc970',x,y,2.5)
        }
      }
      for(let n=0;n<18;n++)disc('#ffbb6a',611+5*n,257+n*6,3);
      box('#75394b',681,89,14,145);box('#fff5ce',682,96,6,127);
      box('#e9a069',664,199,49,12);box('#ffd59a',649,207,79,7);
      for(let x=657;x<=718;x+=12)box('#ef7656',x,215,7,15);
      box('#613048',656,99,64,23);box('#fc6342',662,86,52,12);
      box('#ffe384',652,105,72,9);box('#fff5ce',686,20,4,68);disc('#fff3a9',688,22,6)
    }else{
      box('#235084',0,344,960,140);
      for(let n=0;n<450;n++){
        const x=random()*960;
        box(Math.abs(x-681)<random()*72?'#fff3bc':['#5b98b1','#bea7df','#283f75','#e89eb7'][n%4],x,344+random()*132,random()*28+2,random()*4)
      }
      for(let j=0;j<6;j++){
        const x=160*j;
        for(let r=0;r<=32;r++){
          const h=32*Math.sin(r*PI/32);box('#fb7254',x+r*5,305-h,6,h);
          if(r%4===0)box('#572748',x+r*5,313-h,5,h-5)
        }
        box('#423358',x,313,160,15);box('#eb8372',x+7,328,25,28);
        for(let k=0;k<12;k++)disc('#fff6ba',x+k*13.33,310,3.3)
      }
    }
  }
  g.restore()
}

// The back of each window is recessed behind the modelled goods. Paint
// small items on a shared sheet rather than adding a mesh per spool.
export function cabinet(g,W,H,tone){
  const row=['#8d403b','#5b3655','#154653'][tone],pots=['#e68556','#d0a156','#5fb4af','#eb947d','#beb6ce'];
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const light=g.createLinearGradient(0,0,0,H);
  light.addColorStop(0,'#ffdf99');light.addColorStop(.21,row);light.addColorStop(1,'#271731');
  rect(light,0,0,W,H);
  g.save();g.scale(W/600,H/170);
  for(let j=0;j<5;j++){
    const x=120*j;
    rect('#311e34',x,0,6,170);rect('#bc794d',x,0,2,170);
    for(let i=0;i<6;i++){
      const h=12+(i*7+j*17)%15,a=x+12+16*i;
      rect(pots[(i+j)%5],a,46-h,13,h);rect('#ffe3a9',a+1,40,10,3);
      rect('#543542',a,46-h,13,2)
    }
    for(let i=0;i<4;i++){
      const a=x+11+26*i;rect(row,a,66,23,45);rect('#ab6a53',a,64,23,4);
      rect('#db9d6b',a+7,79,10,9)
    }
    for(let i=0;i<2;i++){
      rect('#432133',x+10+i*52,117,48,44);rect('#eba65e',x+30+i*52,123,9,4)
    }
  }
  rect('#382036',0,46,600,11);rect('#eda962',0,47,600,4);
  rect('#d88d5b',0,108,600,4);
  for(let j=0;j<5;j++){
    const glow=g.createRadialGradient(60+j*120,0,1,60+j*120,0,94);
    glow.addColorStop(0,'#fff4bdba');glow.addColorStop(1,'#ffa46600');rect(glow,j*120-45,0,200,117)
  }
  g.restore()
}

export function programme(g,W,H,act){
  const name=['봄날의 편지','남산의 노을','한강의 밤'][act];
  g.save();g.scale(W/600,H/300);
  g.fillStyle=['#124c54','#782944','#342757'][act];g.fillRect(0,0,600,300);
  g.lineWidth=3;g.strokeStyle='#f8bf69';g.strokeRect(12,12,576,276);
  for(let n=0;n<24;n++){
    g.fillStyle='#ffd388';g.beginPath();g.arc(44+n%12*46,n<12?29:271,4,0,Math.PI*2);g.fill()
  }
  g.textAlign='center';g.textBaseline='middle';
  for(const [y,sz,c,t] of [[81,30,'#ffca7d','마조로  ·  종이극장'],[151,66,'#fff1c9',name],[224,29,'#ffca7d','제 '+(act+1)+' 막    ✦    달토끼의 서울 여행']]){
    g.font='bold '+sz+'px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
    g.fillStyle=c;g.fillText(t,300,y,510)
  }
  g.restore()
}
