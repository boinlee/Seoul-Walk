// Original backlit aquarium art. Painted at sign-atlas resolution only when
// the station block loads. No per-frame texture uploads.
const tones=[
  ['#05294d','#1783a1','#96f4cc','#ffc552','해마의 숲'],
  ['#202052','#68479b','#fa98ac','#ffd19a','해파리 우산'],
  ['#083054','#116883','#86e4ed','#ff9467','가오리 우편선'],
  ['#0e305a','#21769e','#7dffdd','#ffd775','바다거북의 낮잠'],
  ['#251e53','#545285','#f296bb','#ffb95f','별을 쫓는 물고기'],
  ['#0b2145','#145790','#6cdce1','#ffe491','고래가 오는 밤']
];
export const panelTitle=i=>tones[i][4];
export function tidePrint(g,W,H,i,variant=0){
  const [deep,blue,water,gold]=tones[i];
  const pi=Math.PI,tau=pi*2;
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();g.scale(W/720,H/320);
  const oval=(x,y,r,h,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,a,0,tau);g.fill()};
  const fill=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
  const stroke=(d,c,w)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))};
  const ring=(x,y,r)=>{g.strokeStyle='#c9ffffa6';g.lineWidth=1.6;g.beginPath();g.arc(x,y,r,0,tau);g.stroke();oval(x-r*.27,y-r*.58,r*.26,r*.16,'#e8ffff')};
  const twinkle=(x,y,r)=>{
    g.save();g.translate(x,y);g.scale(r,r);fill('M0 -1.5 Q.07 -.1 1 0 Q.07 .1 0 1.5 Q-.08 .13 -1 0 Q-.07 -.11 0 -1.5','#fff5c1');g.restore()
  };
  const fish=(x,y,r,c,d)=>{
    g.save();g.translate(x,y);g.scale(d*r,r);
    fill('M-1 0 Q0 -1 1 0 Q0 1 -1 0 M-.84 0 L-1.47 -.55 L-1.47 .55Z',c);
    if(r>13){oval(.53,-.02,.121,.121,deep);oval(-.31,-.04,.082,.357,'#fff0c6')}
    g.restore()
  };
  const sea=g.createLinearGradient(0,0,0,320);sea.addColorStop(0,water);sea.addColorStop(.21,blue);sea.addColorStop(.94,deep);
  g.fillStyle=sea;g.fillRect(0,0,720,320);
  for(let j=0;j<10;j++){
    const x=87*j+30*Math.sin(4*j+i);
    fill('M'+x+' 0 h'+(16+j%3*24)+' l-155 250 h-39Z','#e8fff614')
  }
  for(let j=0;j<64;j++)oval((j*67+13*i)%724,11+Math.cos(j*13)*9,(j*9)%45+10,1+j%3,'#dbfbf685');
  for(let j=0;j<53;j++){
    const x=(37*i+j*67)%712,y=(j*47+variant*76)%239+14;
    if(j%9===0)twinkle(x,y,5+j%7);else oval(x,y,j%3+1,j%3+1,'#dcffff7d')
  }
  for(let j=0;j<18;j++){
    const x=(71*j+52*variant)%810-42,y=120+47*Math.sin(j*.48+i);
    fish(x,y,5+(13*j)%7,'#8ed9e7a6',1)
  }
  for(let j=0;j<2;j++){
    g.beginPath();g.moveTo(0,320);
    for(let x=0;x<740;x+=8)g.lineTo(x,241+j*33+18*Math.sin(x/87+i*4+j)+13*Math.cos(x/55+j*8));
    g.lineTo(735,320);g.fillStyle=j?'#101d3f':deep;g.fill()
  }
  for(const side of [-1,1]){
    g.save();g.translate(side<0?0:720,320);g.scale(-side,-1);
    for(let j=0;j<14;j++){
      const x=j*15,h=(236-x*.9)*(.64+.34*Math.sin(j*9.7+i+side));
      g.save();g.translate(x,0);g.rotate(.21*Math.sin(j));
      fill('M0 0 Q-35 '+h*.68+' 6 '+h+' Q4 '+h*.68+' 18 0Z',[blue,'#31909d','#53afa5','#1f596f'][j%4]);g.restore()
    }
    for(let j=0;j<5;j++){
      g.save();g.translate(j*48+24,2);g.scale(.6+.34*Math.cos(j+i),.9+.3*Math.sin(j+side));g.rotate(.45*Math.sin(j));
      g.lineCap='round';stroke('M0 0 Q-8 57 6 86 M-2 32 Q-35 39 -32 59 M-1 49 Q23 53 26 74 M0 69 L-16 82 M-21 41 L-38 42',j%2?'#ed847d':gold,9);g.restore()
    }
    for(let j=0;j<9;j++)oval(j*36,9,31,9+13*Math.sin(j)**2,j%2?'#152d47':'#254365');
    g.restore()
  }
  for(let j=0;j<9;j++)ring(102+(j%3)*236+Math.sin(j*71)*35,53+(j*73)%215,3+(j*7)%9);
  if(i<5){
    g.save();g.translate(360+(variant?53:-24),143);g.scale(variant?-1:1,1);
    if(i===0){
      stroke('M6 28 C-12 75 -67 48 -46 91 C-29 125 6 92 -17 82',gold,14);
      fill('M-15 -57 C-69 -64 -63 0 -41 17 L-47 42 Q-13 75 18 37 C49 2 -5 -21 13 -28 L62 -28 L61 -51 L29 -48 Q19 -81 -8 -72 L-34 -93 L-28 -68 L-52 -77Z',gold);
      oval(-33,8,18,29,'#f47967',-.44);oval(11,-48,6,7,deep);oval(13,-50,2,2,'white');
      for(let j=0;j<4;j++)oval(10,12*j-3,9,3,'#fff1ce')
    }else if(i===1){
      for(const x of [-119,0,106]){
        g.save();g.translate(x,x===0?-14:31);if(x!==0)g.scale(.56,.56);
        for(let n=-2;n<=2;n++)stroke('M'+n*22+' 0 q-33 20 -5 54 t-4 77',n%2?'#ffbbb5':'#ffeecc',5);
        fill('M-75 4 C-65 -104 65 -104 75 4 Q56 25 36 7 Q19 24 0 7 Q-17 24 -37 7 Q-53 21 -75 4','#fc969f');
        oval(-23,-46,21,8,'#ffdbb9',-.49);oval(20,-21,7,7,'#ffedc4');g.restore()
      }
    }else if(i===2){
      stroke('M-34 18 Q-157 78 -202 24',water,5);
      fill('M-118 35 Q-49 -34 -52 -94 Q44 -48 108 0 Q9 81 -68 85 Q-40 39 -118 35',water);
      fill('M-93 28 Q-19 8 81 -5 Q16 42 -68 56Z','#fff5cc');
      oval(49,-11,6,6,deep);oval(51,-13,2,2,'white')
    }else if(i===3){
      for(const d of [-1,1])for(const t of [-1,1])oval(62*d,53*t,19,53,'#78c2a1',d*t*-.815);
      oval(99,0,32,27,'#86dba2');oval(112,-9,5,5,deep);
      oval(0,0,92,67,'#d2e58a');oval(0,0,83,58,'#367d70');
      for(let j=-1;j<=1;j++)for(let t=-1;t<=1;t++)if(!j||!t)oval(j*47,t*36,20,14,'#72ba75')
    }else{
      for(let j=-3;j<=3;j++)fish(44*j,34*Math.sin(j*1.28),j?18:29,j%2?gold:'#ff9782',1);
      twinkle(175,-49,23)
    }
    g.restore()
  }
  for(let j=0;j<6;j++)fish(167+81*j,239+21*Math.sin(j*1.65+variant),8+j%3*3,j%2?gold:'#ffc5a6',-1);
  g.restore()
}
