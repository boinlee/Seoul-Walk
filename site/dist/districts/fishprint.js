// Only the selected ink and a short inscription go in wander.v2. Both the
// illustrated keepsake and the fish in the live 3D scene use the same dyes.
export const inks=[
  ['수국 보라',0x9950ef,'#57279d','#f9b4fa'],
  ['새벽 파랑',0x227ae8,'#14367e','#76f9ff'],
  ['산딸기빛',0xe92d78,'#941743','#ffc5a3']
];
export function fishPrint(diary){
  const f=diary.pondFish;
  if(f&&Number.isInteger(f.ink)&&inks[f.ink]&&typeof f.name==='string'&&f.name.length<=20)return f
}
export function fishCard(cv,{ink,name}){
  cv.width=1040;cv.height=930;
  const g=cv.getContext('2d'),[,tint,deep,pale]=inks[ink];
  const hue='#'+tint.toString(16).padStart(6,'0'),cream='#fff4cf',blue='#123857',gold='#ffd566';
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const oval=(x,y,a,b,c,angle=0)=>{
    g.beginPath();g.ellipse(x,y,a,b,angle,0,2*Math.PI);g.fillStyle=c;g.fill()
  };
  function type(s,x,y,size,color,max=880){
    g.fillStyle=color;g.textAlign='center';g.font='bold '+size+'px "Noto Serif CJK KR",serif';g.fillText(s,x,y,max)
  }
  const path=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
  const sky=g.createLinearGradient(0,30,0,698);
  sky.addColorStop(0,'#15245b');sky.addColorStop(.62,'#108b9e');sky.addColorStop(1,'#74d5c1');
  rect(0,0,1040,930,cream);rect(20,20,1000,890,blue);rect(26,26,988,878,cream);rect(41,41,958,668,sky);
  for(let i=0;i<101;i++){
    const x=53+137*i%930,y=53+149*i%622;
    oval(x,y,1+i%3,1+i%3,cream);
    if(i%5===1){oval(x,y,9,1.6,gold);oval(x,y,1.6,13,gold)}
  }
  oval(551,397,268,268,'#ffb981');oval(551,397,249,249,'#ffdf99');
  g.strokeStyle=gold;g.lineWidth=3;g.beginPath();g.arc(551,397,287,0,Math.PI*2);g.stroke();
  for(let j=0;j<34;j++)rect(46+57*j%839,588+(j*111)%119,97,4,'#fff1b9ad');
  for(const d of [-1,1]){
    g.save();g.translate(382,423);g.scale(1,d);
    path('M35 0C-41 35 -74 179 -246 199C-152 122 -319 70 -219 8Q-118 -38 35 0',pale);
    path('M19 0C-67 36 -88 128 -221 168C-145 99 -248 29 -201 15Q-128 -21 19 0',hue);
    path('M27 0Q-84 11 -188 111Q-147 47 -151 1Z',deep);g.restore()
  }
  path('M438 322Q471 186 637 291L592 354Z',deep);
  oval(569,416,230,141,deep,-.07);oval(571,419,225,135,cream,-.07);
  oval(512,381,146,91,hue,-.1);oval(695,373,98,91,hue,.27);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const u=416+40*i+14*(j%2),v=345+j*39-i*3;
    oval(u,v,20,20,(i+j)%3?deep:cream);oval(u+7,v-3,19,19,(i+j)%3?hue:pale)
  }
  oval(529,495,99,29,hue,-.42);oval(528,494,71,9,pale,-.42);
  oval(726,381,39,42,cream);oval(733,382,26,31,blue);oval(744,368,9,10,'#fff');
  oval(740,438,25,12,'#ff9c85');oval(795,414,16,9,'#ef6553');
  path('M586 268L552 200L613 222L642 167L673 222L737 200L704 268Z',gold);
  oval(642,233,10,14,deep);
  for(const [x,y] of [[552,200],[642,167],[737,200]])oval(x,y,10,10,cream);
  for(let i=0;i<5;i++){
    const r=14+i*3,x=852+45*Math.sin(i*1.8),y=392-57*i;
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle='#c3fff7';g.stroke();oval(x+4,y-7,4,5,cream)
  }
  type('건대입구   ·   하늘 연못',520,100,33,cream);
  type(name||inks[ink][0]+' 금붕어',520,809,68,deep);
  type('S E O U L    W A L K     ✦     금붕어 그림방',520,869,26,blue)
}
