// Original silent short and lobby prints. All motion is a function of film
// time, so pausing for a photograph also stops the tram and the reflections.
const {sin,cos,PI}=Math;
export const duration=22;
export const filmTitle='달을 따라가는 전차';
const type='"Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
function art(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const circle=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()};
  const stroke=(coords,w,c)=>{
    g.beginPath();coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.lineWidth=w;g.strokeStyle=c;g.stroke()
  };
  const label=(str,x,y,w,h,c)=>{
    g.fillStyle=c;g.font='bold '+h+'px '+type;g.textAlign='center';g.fillText(str,x,y,w)
  };
  return {rect,circle,stroke,label}
}
function tram(g,t,red){
  const {rect,circle,stroke}=art(g),ink='#30283c',light='#ffdfa1';
  stroke([[-54,-111],[5,-143],[56,-111]],6,ink);rect(-31,-146,76,4,ink);
  rect(-148,-113,296,18,ink);rect(-154,-101,308,87,red);
  rect(-157,-112,314,6,light);rect(-150,-104,300,68,'#fff1bf');
  for(let j=-4;j<=4;j++){
    const x=j*32;
    rect(x-14,-98,28,54,ink);rect(x-12,-96,24,50,light);
    rect(x-12,-82,24,2,red);
    if(j!==1&&j!==-3){
      circle(x,-70+3*sin(j),6,ink);circle(x,-56,10,ink);rect(x-8,-61,16,16,ink)
    }
  }
  rect(-154,-34,308,4,light);rect(-159,-19,318,11,ink);
  for(const x of [-113,-78,88,123]){
    circle(x,-6,14,ink);circle(x,-6,8,'#a38578');
    stroke([[x-7*sin(t*7),-6-7*cos(t*7)],[x+7*sin(t*7),-6+7*cos(t*7)]],3,ink)
  }
  circle(154,-29,6,'#fffccf');
  const glow=g.createRadialGradient(155,-29,1,155,-29,46);
  glow.addColorStop(0,'#fff9cb');glow.addColorStop(1,'#ffed8700');circle(155,-29,46,glow)
}
const styles=[
  ['#654c88','#fca385','#853f59','#ec5233'],['#192652','#927297','#4d3861','#419787'],
  ['#325571','#f7b37d','#674155','#cf472e'],['#522744','#d69068','#743651','#2c7880']
];
function skyline(g,t,palette,night){
  const {rect,circle,stroke}=art(g);
  const [top,base,far]=palette,ink='#292742';
  const sky=g.createLinearGradient(0,0,0,369);sky.addColorStop(0,top);sky.addColorStop(1,base);rect(0,0,960,540,sky);
  for(let i=0;i<118;i++){
    const x=(i*97.659)%960,y=(i*71.184)%235;
    g.globalAlpha=(night?.86:.37)*(.67+.33*sin(i+t*2));circle(x,y,i%4?.95:1.78,'#fff4c7')
  }
  g.globalAlpha=1;
  const moonX=633+51*cos(.137*t),moonY=139+38*cos(.162*t);
  for(let j=6;j>=0;j--)circle(moonX,moonY,70+9*j,j?'#ffdfaa0c':'#fff4bd');
  for(let i=0;i<12;i++){
    const x=(119*i+7*t)%1280-170,y=61+i*14;
    rect(x,y,86+(i%5)*23,4,'#ffe0bd66');rect(x+45,y-5,69,3,'#ffe0bd53')
  }
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,395);
    for(let x=0;x<970;x+=5)g.lineTo(x,255+j*51+31*sin(x*.008+j*4+t*.016)+9*sin(x*.032+j*4));
    g.lineTo(960,400);g.fillStyle=[far,'#513b56',ink][j];g.fill()
  }
  const tx=280-t*2.8;
  stroke([[tx-8,249],[tx,118],[tx+9,249]],6,ink);
  rect(tx-23,134,46,20,ink);rect(tx-20,138,40,4,'#ffae8a');rect(tx-3,77,6,59,ink);circle(tx,76,4,'#f87968');
  for(let j=0;j<49;j++){
    const x=(j*23+1150-t*7)%1127-60,h=32+(83*j%89);
    rect(x,393-h,22,h,ink);
    for(let i=0;i<5;i++)if((i+j)%3)rect(x+4+(i%2)*9,400-h+i*6,5,4,i%3?'#f88672':'#ffdc89')
  }
  rect(0,385,960,155,night?'#363562':'#86556d');
  for(let i=0;i<522;i++){
    const y=392+(i*27.37)%154,x=(i*64.719)%957+sin(t*1.25+i*2)*12;
    rect(x,y,5+(9*i%32),1+i%3,Math.abs(x-moonX)<46+sin(y)*21?'#ffcf90af':i%2?'#f599924d':'#322d575e')
  }
}
export function frame(g,t,posterMode=false){
  const {rect,circle,stroke,label}=art(g),night=t>=11,palette=styles[night?1:0],ink='#282338';
  skyline(g,t,palette,night);
  g.save();g.translate(0,11);
  for(let i=-2;i<8;i++){
    const x=i*194-(t*23)%194;
    rect(x,350,21,118,ink);
    g.beginPath();g.arc(x+107,453,96,PI,2*PI);g.strokeStyle=ink;g.lineWidth=14;g.stroke();
    rect(x+8,197,6,149,ink);rect(x-13,201,49,4,ink);
    circle(x+30,218,7,'#ffcf77')
  }
  rect(0,195,960,2,ink);rect(0,342,960,21,ink);rect(0,345,960,3,'#ffaf73');
  const x=posterMode?456:-165+(t%11)*118;
  g.save();g.translate(x,332);tram(g,t,palette[3]);g.restore();
  g.save();g.translate(x,422);g.scale(1,-.57);g.globalAlpha=.24;tram(g,t,palette[3]);g.restore();
  for(let i=0;i<63;i++){
    const x=(i*79-t*93+2900)%1190-87,y=413+i*3%97+11*cos(i*.97+t);
    stroke([[x,552],[x+15,y]],3,'#282538');circle(x+15,y,4,i%2?'#ffbe66':'#f28074')
  }
  g.restore();
  for(let i=0;i<29;i++){
    const x=(i*127.63-t*39+2100)%1040-37,y=(i*113+t*(12+i%4))%570;
    g.save();g.translate(x,y);g.rotate(i+t);g.scale(.45+Math.abs(cos(t*1.72+i)),1);
    g.beginPath();g.moveTo(0,0);g.arc(0,0,3+i%7,-1.1,1.12);g.fillStyle=i%2?'#fff29c':'#ffbe5e';g.fill();g.restore()
  }
  if(!posterMode){
    const caption=t<4.2?filmTitle:t<9?'종이 울리면, 저녁이 출발해요.':t<12?'':t<18?'창마다 하나씩, 작은 달이 떴어요.':'다음 정거장은 당신이 걷던 골목.';
    if(caption){
      g.shadowColor=ink;g.shadowBlur=7;g.shadowOffsetY=3;
      label(caption,480,t<4.2?99:498,769,t<4.2?52:31,'#fff3d5');g.shadowBlur=0;g.shadowOffsetY=0
    }
    // A brief iris closes between the two runs of the tram.
    const fade=Math.max(0,1-Math.abs(t-11)*2.4);
    if(fade){g.globalAlpha=fade;rect(0,0,960,540,ink);g.globalAlpha=1}
  }
}
export function poster(g,w,h,i){
  g.save();g.scale(w/430,h/600);
  const {rect,circle,label}=art(g),ink='#2f2336',paper='#fff2c8';
  g.save();g.translate(-304,0);g.scale(1.13,1.12);skyline(g,8,styles[i],i%2);g.restore();
  circle(239,184,94,paper);circle(235,187,87,styles[i][1]);
  g.save();g.translate(208,406);g.scale(1.17,1.17);tram(g,3,styles[i][3]);g.restore();
  rect(0,417,430,183,ink);rect(0,423,430,5,paper);
  label('종 로   달 극 장',215,69,332,35,paper);
  label(['달을 따라가는 전차','밤의 종착역','강 위의 첫차','창가에 앉아'][i],215,502,389,42,paper);
  label(i?'기 획   전 시':'오 늘   상 영',215,559,236,24,'#f99a6d');
  g.restore()
}
