import {face,brass,cream,wood,ink,planter} from './streets.js';

const teal=0x174b48,walnut=0x57312b,red=0x903f46;
const jackets=[0x426568,0x8c3538,0xf2c880,0x2f515e,0x80354d,0xe8894c,0x8a9159,0x785066,0xdfb569];
// Keep the packed shelves instanced. Each book has a different height and
// some have a small gilt label. All dimensions share the room's metre scale.
function shelves(p,x,z,width,levels,seed){
  const h=.39+levels*.604;
  p.box(x,h/2,z,width,h,.442,walnut);
  p.box(x,h-.039,z+.092,width+.133,.139,.651,wood);
  for(const s of [-1,1])p.box(x+s*width*.477,h/2,z+.133,.129,h,.566,wood);
  const n=Math.floor((width-.255)/.164),pitch=(width-.292)/n;
  for(let j=0;j<levels;j++){
    const y=.228+j*.604;
    p.box(x,y,z+.298,width,.079,.526,wood);
    for(let i=0;i<n;i++){
      const a=seed*67+i*11+j*37,u=x+(i-(n-1)/2)*pitch,l=.327+(a*17%16)*.012;
      p.box(u,y+.043+l/2,z+.358,pitch-.012,l,.286,jackets[a%9]);
      if(a%3===1)p.box(u,y+.145,z+.506,pitch*.75,.053,.019,cream)
    }
    if(!(j%2))p.box(x,y-.04,z+.529,width-.21,.021,.024,0xffc979,0,0,0,true)
  }
  p.wall(x,z+.12,width,.77,h)
}
function stack(p,x,y,z,n){
  for(let i=0;i<n;i++){
    const a=Math.sin(i*3+x*2)*.132,c=jackets[(i+Math.round(Math.abs(x)*4))%9];
    p.box(x,y+.056,z,.591,.105,.399,c,a);
    p.box(x+.018,y+.06,z+.019,.543,.063,.398,cream,a);y+=.11
  }
}
function lamp(p,x,y,z){
  p.cyl(x,y+.036,z,.19,.072,brass,.12);p.cyl(x,y+.379,z,.024,.694,brass);
  p.box(x,y+.724,z,.584,.228,.308,teal);
  p.box(x,y+.616,z,.55,.053,.303,0xffdc85,0,0,0,true);
  p.glow(x,y+.538,z,1.514,0xffc56c)
}
function moonWindow(g,w,h){
  g.save();g.scale(w/600,h/600);
  const sky=g.createLinearGradient(0,0,0,600);
  sky.addColorStop(0,'#182340');sky.addColorStop(.52,'#90618b');sky.addColorStop(1,'#e78562');
  g.fillStyle='#224c46';g.fillRect(0,0,600,600);
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  circle(300,300,296,'#cd864c');circle(300,300,282,'#562b35');circle(300,300,271,sky);g.clip();
  for(let j=0;j<89;j++)circle(j*137%600,j*239%335,j%4+1,'#ffefc3');
  circle(334,198,91,'#ffe3ad');
  for(let i=0;i<2;i++){
    g.fillStyle=i?'#302843':'#704463';g.beginPath();g.moveTo(0,620);
    for(let x=0;x<=600;x+=10)g.lineTo(x,387+87*i+41*Math.sin(x/98+i)+14*Math.cos(x/29+i));
    g.lineTo(600,619);g.fill()
  }
  g.fillStyle='#31273b';g.fillRect(218,244,13,199);g.fillRect(198,216,53,48);
  g.fillRect(207,204,35,18);g.fillRect(222,112,5,99);
  g.fillStyle='#ffe4a5';g.fillRect(201,226,47,12);circle(224,112,4,'#ff806b');
  for(let i=0;i<33;i++){
    const x=i*19,h=39+(i*27)%96;
    g.fillStyle='#222339';g.fillRect(x,491-h,22,h+119);
    g.fillStyle='#ffbb6d';for(let j=0;j<4;j++)if((j+i)%3)g.fillRect(x+6,503-h+j*21,6,8)
  }
  g.restore()
}
export function readingRoom(k){
  const p=face(k,0,0);
  k.sign('오월서림 달창',0,3.646,-6.617,4.102,4.102,0,null,null,false,moonWindow);
  p.box(0,1.555,-6.299,4.78,.128,.683,walnut);
  for(const side of [-1,1]){
    for(let j=0;j<2;j++)shelves(p,side*(3.385+j*2.236),-6.265,2.208,9,2+j+side);
    const q=face(k,side*6.634,0,-side*Math.PI/2);
    for(let j=-1;j<=1;j++)shelves(q,j*2.91,-.119,2.844,7,7+j+side);
    shelves(p,side*4.811,.739,2.532,3,4+side);
    planter(p,side*3.585,1.262,.517,0xffad7a);
    p.wall(side*3.585,1.262,.705,.826,.859);
    // Reading tables leave the central aisle free from the entrance.
    p.box(side*4.51,.746,3.533,2.395,.121,1.131,wood);
    for(const u of [-1,1])for(const v of [-1,1])
      p.box(side*4.51+u*1.004,.346,3.533+v*.421,.117,.692,.131,walnut);
    p.wall(side*4.51,3.533,2.395,1.131,.818);
    lamp(p,side*4.984,.818,3.533);stack(p,side*4.058,.818,3.534,3);
    for(const z of [-3.411,2.153]){
      const x=side*2.38;
      p.cyl(x,4.918,z,.024,2.603,brass);
      p.cyl(x,3.516,z,.426,.356,teal,.13);
      p.cyl(x,3.34,z,.441,.05,brass);
      p.ball(x,3.272,z,.202,.173,.202,0xffeca8,true);
      p.glow(x,3.234,z,2.771,0xffa942);k.pool(x,z,0,4.7,4.2)
    }
  }
  for(const s of [-1,1])p.rod([4.16+s*.396,.05,-4.517],[4.16+s*.396,5.271,-5.724],.061,wood);
  for(let i=1;i<=11;i++)p.box(4.16,i*.44,-4.535-i*.1,.82,.071,.152,brass);
  p.wall(4.16,-5.109,.941,1.24,4);
  p.box(0,.229,-3.912,5.3,.458,1.76,wood);p.wall(0,-3.912,5.3,1.76,.5);
  p.box(0,.493,-2.403,6.032,.989,1.18,walnut);
  p.box(0,1.046,-2.403,6.205,.132,1.282,wood);p.wall(0,-2.403,6.032,1.211,1.112);
  for(let j=-5;j<=5;j++)p.box(j*.528,.524,-1.793,.471,.832,.059,teal);
  p.sign('오 월 서 림',0,.57,-1.748,2.69,.614,'#21494b','#ffdc96',true);
  stack(p,1.78,1.119,-2.275,5);stack(p,2.526,1.119,-2.348,3);
  lamp(p,-2.24,1.119,-2.478);
  for(const s of [-1,1]){
    p.box(.42+s*.263,1.138,-2.173,.542,.047,.633,red,0,0,.085*s);
    p.box(.42+s*.248,1.171,-2.173,.489,.042,.585,cream,0,0,.106*s);
    for(let i=0;i<5;i++)p.box(.42+s*.237,1.204,-2.301+i*.081,.33,.012,.012,ink,0,0,.116*s)
  }
  p.sign('오늘의 책  ·  마지막 장은 당신에게',0,5.934,-6.438,5.062,.508,'#793035','#ffe3a3',true);
  k.pool(-2.07,-2.568,0,6.3,4.86)
}
