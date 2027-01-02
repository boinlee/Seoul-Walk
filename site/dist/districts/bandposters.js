// Two walls on Sinchon-ro, read eastwards. The illustrated panels share
// the street's sign atlas and use no animation loop or extra textures.
import {face,ink,brass} from './streets.js';

const titles=['일렉 기타','건반 교실','드럼 연습실','노래 녹음실','금요일 첫 무대','고양이 밴드','한밤의 합주','신촌 앙코르'];
const colors=['#f88977','#5cdfd4','#ffc866','#b794ff','#ff83a2','#5de8d9','#ffb44c','#c9a4ff'];
const dark='#251b3c',ivory='#fff3cf',lemon='#ffe075',rose='#ff596f',aqua='#61e7d2';
function paint(g,w,h,n){
  g.save();g.scale(w/480,h/310);g.lineCap=g.lineJoin='round';
  const booth=n===8,accent=booth?rose:colors[n],night=n>3,part=n%4;
  const path=(d,c=null,weight=6,line=dark)=>{
    const p=new Path2D(d);
    if(c){g.fillStyle=c;g.fill(p)}
    if(weight){g.lineWidth=weight;g.strokeStyle=line;g.stroke(p)}
  };
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()};
  const sky=g.createLinearGradient(0,0,0,310);
  sky.addColorStop(0,night?'#261941':'#392654');sky.addColorStop(1,accent);
  rect(0,0,480,310,sky);
  if(night){
    dot(96+n*29,97,69,'#fff2ae');
    for(let i=0;i<18;i++){
      const y=206-56*Math.sin(i*17+n)**2;
      rect(i*28,y,29,180,dark);
      for(let j=0;j<3;j++)if((j+i+n)%3)rect(i*28+6,y+10+j*17,10,7,lemon)
    }
    for(const side of [0,480]){
      g.save();g.translate(side,0);if(side)g.scale(-1,1);
      path('M0 0H124Q118 85 42 133Q65 211 51 310H0Z','#972655');
      path('M33 0Q29 94 12 124M74 0Q67 70 27 121M16 162L21 297',null,9,'#f65473');
      path('M0 128L48 126L49 146L0 150Z',lemon,4);g.restore()
    }
  }else{
    for(let i=0;i<19;i++){
      g.save();g.translate(240,158);g.rotate(i*.331);
      path('M0 0L330 -24V24Z','#ffefb330',0);g.restore()
    }
    for(let x=0;x<480;x+=13)for(let y=0;y<310;y+=16)dot(x,y+x%2*8,2.4,'#37144745');
    dot(240,151,135,dark);dot(240,151,127,accent);dot(240,151,120,dark);
    for(let j=0;j<5;j++){
      g.beginPath();g.arc(240,151,115-j*9,0,Math.PI*2);g.lineWidth=2;g.strokeStyle='#a798bb75';g.stroke()
    }
    dot(240,151,63,accent)
  }
  for(const [x,y,r] of [[104,93,14],[378,50,18],[412,219,11],[67,197,17],[352,136,9],[147,46,9]]){
    g.save();g.translate(x,y);g.scale(r/15,r/15);
    path('M0 -20Q3 -2 16 0Q2 2 0 20Q-2 2 -16 0Q-3 -2 0 -20',ivory,0);g.restore()
  }
  const fur=[ivory,'#ffd09c','#a3c1e2','#fff0db'][part];
  if(night){
    g.save();g.translate(235,booth?170:137);g.rotate(booth?0:[-.12,.09,-.07,.14][part]);
    path('M-53 34Q-109 75 -100 190H99Q111 80 47 34Z',accent,9);
    path('M-90 -26L-86 -102Q-68 -103 -39 -73Q0 -84 41 -73Q69 -105 88 -101L91 -24C142 104 -139 103 -90 -26Z',fur,9);
    path('M-74 -50L-74 -82L-49 -61ZM49 -61L74 -82L76 -47Z',rose,0);
    path('M-31 -75Q-23 -38 -15 -74M-7 -77Q1 -26 9 -77M16 -75Q24 -37 32 -74','#ba684e',4,'#ba684e');
    for(const d of [-1,1]){
      dot(d*65,6,12,'#fc9287');
      if(part%2)dot(d*43,-11,9,dark);
      else path('M'+(d*42-13)+' -7 q13 -20 26 0',null,8);
      path('M'+(d*79)+' 2l'+(d*31)+' -7M'+(d*80)+' 14l'+(d*24)+' 7',null,4)
    }
    path('M-8 0H8L0 8ZM-21 13Q-11 26 0 8Q10 27 21 13',dark,5);
    if(booth){
      path('M-73 -95 Q0 -164 73 -95 L56 -69H-56Z','#c62d4d',7);
      path('M-57 -69H57Q0 -23 -57 -69Z',dark,4);
      dot(0,-91,15,lemon);dot(0,-91,8,'#eb8840');
      for(const side of [-1,1]){
        g.save();g.translate(side*78,111);g.rotate(side*.19);
        rect(-49,-25,98,50,lemon);rect(-35,-18,51,6,dark);rect(-35,-4,39,5,dark);
        for(let i=0;i<5;i++)rect(24,i*10-25,3,5,dark);
        dot(side*31,19,21,dark);dot(side*31,19,15,fur);g.restore()
      }
      g.restore();g.restore();return
    }
    g.restore()
  }
  g.save();
  g.translate(240,night?239:151);g.rotate([-.39,-.12,.09,-.29][part]);
  if(night)g.scale(.78,.78);
  if(part===0){
    path('M-105 -65C-188 -105 -213 80 -121 69Q-85 50 -47 58L-2 35L-31 12L-13 -50Q-64 -33 -105 -65Z',rose,9);
    path('M-99 -29C-164 -80 -191 41 -125 43Q-71 20 -50 27L-65 -24Z',ivory);
    path('M-85 -15H112L139 -31H195V9L110 15H-85Z','#985037',6);
    for(let i=-1;i<=1;i++)path('M-138 '+i*7+'H180',null,2,ivory);
    for(let j=0;j<4;j++)path('M'+(142+j*15)+' -31v-12',null,7,ivory)
  }else if(part===1){
    path('M-173 -68H173V66H-173Z','#216573',9);
    for(let i=0;i<17;i++){
      const x=-153+i*18;rect(x,-11,16,61,ivory);
      if(![2,6].includes(i%7))rect(x+11,-11,12,37,dark)
    }
    rect(-153,-51,107,26,dark);for(let i=0;i<8;i++)dot(-26+i*24,-39,7,i%3?aqua:rose)
  }else if(part===2){
    for(const d of [-1,1]){
      path('M0 11L'+(d*123)+' -88',null,10,ivory);dot(d*123,-88,10,lemon)
    }
    path('M-119 -23V52Q-13 111 119 52V-23Z',rose,9);
    for(let i=-3;i<3;i++)path('M'+(i*35)+' 4l17 57 18 -57',null,5,lemon);
    g.scale(1,.27);dot(0,-80,126,dark);dot(0,-80,117,ivory)
  }else{
    path('M-30 23L-84 132M-78 122Q-163 82 -171 156',null,11);
    path('M-61 -35L-12 -3L-70 108L-102 86Z',aqua,8);
    dot(17,-40,64,dark);dot(17,-40,55,ivory);
    g.translate(17,-40);g.rotate(.54);
    for(let i=-2;i<=2;i++){
      const r=42-Math.abs(i)*6;path('M-'+r+' '+(i*16)+'h'+r*2,null,7)
    }
  }
  g.restore();
  if(night)for(const d of [-1,1]){dot(236+73*d,241-d*11,22,dark);dot(236+73*d,241-d*11,16,fur)}
  g.strokeStyle=ivory;g.lineWidth=4;g.strokeRect(9,9,462,292);
  rect(13,13,56,38,dark);g.fillStyle=ivory;g.font='bold 24px sans-serif';g.textAlign='center';
  g.fillText('0'+(n+1),41,40);
  g.restore()
}

export function posterStrip(k,s,angle,owns,album){
  const w=s.l/4;
  for(let j=0;j<4;j++){
    const t=(j+.5)/4,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))continue;
    const n=(album?3:7)-j,p=face(k,x,z,angle),tint=Number('0x'+colors[n].slice(1));
    // Keep all trim flush with the old 10.7 cm envelope. Walkers pass
    // within 60 cm of the second wall in both directions.
    p.box(0,1.871,.036,w-.04,3.704,.062,ink);
    p.box(0,3.64,.081,w-.08,.045,.04,tint,0,0,0,true);
    p.sign(titles[n],0,3.11,.097,w-.24,.778,'#35213e',colors[n],true);
    k.sign('신촌로 공연 포스터 '+n,...p.point(0,1.47,.093),w-.23,2.32,angle,'transparent',ivory,true,
      (g,w,h)=>paint(g,w,h,n));
    for(const d of [-1,1])p.box(d*(w/2-.087),1.83,.082,.046,3.46,.038,brass);
    p.box(0,.21,.081,w-.08,.048,.042,tint,0,0,0,true);
    p.glow(0,3.55,.106,1.16,tint)
  }
}

// The return wall faces the alley between the two strips. The booth and
// the show times are scenery. No pole, projecting awning or interaction zone.
export function boxOffice(k,s,angle,owns){
  const t=1.62/s.l,x=s.x+s.dx*t,z=s.z+s.dz*t;
  if(!owns(x,z))return;
  const p=face(k,x,z,angle),wine=0x76223e,gold=0xffcf74;
  p.box(0,1.83,.038,3.16,3.65,.067,wine);
  p.box(0,1.8,.089,2.78,1.9,.058,brass);
  k.sign('별밤 매표소',...p.point(0,1.81,.122),2.65,1.71,angle,'transparent',ivory,true,
    (g,w,h)=>paint(g,w,h,8));
  p.sign('별밤 소극장',0,3.13,.097,2.82,.643,'#361835',ivory,true);
  p.sign('매 표 소',0,.504,.098,2.397,.522,'#441833',lemon,true);
  for(const side of [-1,1]){
    p.box(side*1.506,1.81,.09,.075,3.6,.068,brass);
    for(let i=0;i<7;i++)p.ball(side*1.49,.46+.46*i,.128,.053,.059,.053,gold,true)
  }
  for(let i=-5;i<=5;i++)p.ball(i*.273,3.516,.125,.043,.046,.043,gold,true);
  p.box(0,.92,.145,2.89,.087,.246,brass);
  p.glow(0,3.48,.182,2.29,gold)
}
