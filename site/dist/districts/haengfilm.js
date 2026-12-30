// One moving train across eleven illustrated frames. Both the street panels
// and the full-resolution album use these drawing commands.
const palettes=[
  ['#695691','#fc9495','#ffdaa5','#976083','#72446a','#4b345c','#332747','#22a291'],
  ['#117ca3','#89d7df','#fff2b6','#478ba0','#326879','#20505f','#20384b','#e6633b'],
  ['#884482','#fa735a','#ffbf65','#c25453','#82375a','#4e2856','#31213e','#188886'],
  ['#100f38','#35487d','#bd7797','#49436b','#362e58','#1f234a','#15142f','#357ac0']
];
export const periods=['첫차','한낮','노을','막차'];
export const scenes=['벚꽃 사이로','바람에 실린 종이새','기와 위로 지는 해','별이 쏟아지는 강'];
export const phaseOf=(i,n=11)=>Math.min(3,Math.floor(4*i/(n-1)));
export function print(g,w,h,i,n){
  const t=i/(n-1),part=phaseOf(i,n),v=4*t-part;
  const [sky,mid,light,far,city,hill,ink,stripe]=palettes[part],cream='#fff1bf',night=part===3;
  const {sin,cos,PI}=Math;
  const rect=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
  const oval=(x,y,rx,ry,col,angle=0)=>{
    g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,2*PI);g.fill()
  };
  const shape=(col,...ps)=>{
    g.beginPath();for(const [x,y] of ps)g.lineTo(x,y);g.closePath();g.fillStyle=col;g.fill()
  };
  const line=(col,width,...ps)=>{
    g.beginPath();for(const [x,y] of ps)g.lineTo(x,y);g.strokeStyle=col;g.lineWidth=width;g.stroke()
  };
  const vertical=(a,b,...colors)=>{
    const ramp=g.createLinearGradient(0,a,0,b);colors.forEach((c,j)=>ramp.addColorStop(j/(colors.length-1),c));return ramp
  };
  const twinkle=(x,y,r,col)=>shape(col,[x,y-r*1.6],[x+r*.22,y-r*.22],[x+r,y],[x+r*.22,y+r*.22],[x,y+r*1.6],[x-r*.22,y+r*.22],[x-r,y],[x-r*.22,y-r*.22]);
  g.save();g.scale(w/800,h/400);g.lineJoin='round';g.lineCap='round';
  rect(0,0,800,400,'#271f36');
  for(let j=0;j<21;j++)for(const y of [8,378])rect(18+j*37,y,21,13,'#f5c893');
  g.save();g.beginPath();g.rect(14,30,772,340);g.clip();
  rect(14,30,772,340,vertical(30,267,sky,mid,light));
  const sx=[535,345,504,575][part]+v*65,sy=[152,111,129,108][part]+(part===2?38:-27)*v;
  const sun=night?38:part===1?31:62;
  const rim=g.createRadialGradient(sx,sy,sun*.75,sx,sy,sun*2.46);
  rim.addColorStop(0,'#fff4b37a');rim.addColorStop(1,'#ffb46400');
  oval(sx,sy,sun*2.46,sun*2.46,rim);oval(sx,sy,sun,sun,cream);
  if(night){
    oval(sx+13,sy-10,sun*.92,sun*.91,'#35487d');
    for(let j=0;j<67;j++){
      const x=22+(87*j+14*i)%750,y=37+109*j%116;
      if(Math.hypot(x-sx,y-sy)>40)twinkle(x,y,j%8===1?4.8:1.85,cream)
    }
    for(let j=0;j<3;j++){
      const x=256+132*j-89*v,y=58+29*j+32*v;
      line('#ffd498',1.8,[x,y],[x+91,y-36]);twinkle(x,y,5,cream)
    }
  }else{
    for(let j=0;j<9;j++){
      const x=60+j*172%742-v*40,y=85+j*67%91;
      const col=part===1?'#fff8ddde':'#ffe3bb9e';
      if(part===1){
        for(let q=0;q<6;q++)oval(x-45+q*16,y,18,7+14*sin(q*.61),col)
      }
      oval(x,y,56+j%3*19,2+j%3,col,-.05)
    }
  }
  for(let j=0;j<3;j++){
    const ridge=[[12,290]];
    for(let x=12;x<812;x+=13)ridge.push([x,174+23*j+sin(x*.016+j)*20+cos(x*.033-j)*5+sin(x*.14+j)*2]);
    shape([far,city,hill][j],...ridge,[808,290])
  }
  const tx=part===2?647:250;
  rect(tx-3,87,6,95,hill);rect(tx-2,56,4,36,hill);
  shape(hill,[tx-13,94],[tx+13,94],[tx+9,111],[tx-9,111]);
  rect(tx-14,92,28,5,ink);rect(tx-10,99,20,3,'#ffc781');oval(tx,55,2.6,2.6,'#ff8969');
  for(let j=0;j<32;j++){
    const x=14+j*25,y=198-(j*47+part*5)%42;
    rect(x,y,24,258-y,j%3?city:hill);
    for(let q=0;q<4;q++)for(let s=0;s<2;s++)if((q+j+s*3)%4<2)rect(x+4+s*10,y+7+q*11,5,4,night?'#ffcd82':light)
  }
  rect(14,255,772,120,vertical(256,378,night?'#393769':city,night?'#1b254d':mid));
  for(let j=0;j<98;j++){
    const y=261+(j*13)%109;
    rect(20+(j*73+7*i)%763,y,9+j%23,1.9,j%3?far:light);
    rect(sx+sin(j*13)*34,y,9+j%37,1.5,cream)
  }
  if(part===2){
    // Swept tile eaves, warm paper windows and narrow wooden frames.
    for(let j=0;j<5;j++){
      const x=29+170*j,y=192+(j*17)%28;
      rect(x,y,147,67,hill);
      for(let k=0;k<7;k++)rect(x+8+19*k,y+14,14,36,'#ffa246');
      rect(x,y+30,147,3,ink);
      g.beginPath();g.moveTo(x-26,y-8);g.quadraticCurveTo(x+20,y+3,x+33,y-24);
      g.lineTo(x+109,y-24);g.quadraticCurveTo(x+125,y+4,x+171,y-8);
      g.quadraticCurveTo(x+71,y+34,x-26,y-8);g.fillStyle=ink;g.fill();
      line('#ffc477',3,[x+25,y-28],[x+33,y-24],[x+108,y-24],[x+117,y-28])
    }
  }
  const y=part===2?285:248;
  for(let j=-1;j<6;j++){
    const x=65+j*149;
    rect(x,y,15,97,ink);
    line(hill,8,[x+5,y+51],[x+67,y+11],[x+108,y+11],[x+154,y+51]);
    for(let q=0;q<8;q++)oval(x+5,y+95+q*3,11+q,1,city)
  }
  rect(14,y,772,12,ink);rect(14,y+12,772,2,cream);
  const left=33+360*t;
  for(let j=0;j<3;j++){
    const x=left+j*124;
    g.beginPath();g.roundRect(x,y-52,123,49,[8,8,3,3]);g.fillStyle=cream;g.fill();g.strokeStyle=ink;g.lineWidth=3;g.stroke();
    rect(x+2,y-18,119,9,stripe);rect(x+42,y-57,48,5,ink);
    for(let q=0;q<5;q++){
      const u=x+9+21*q;rect(u,y-44,16,19,ink);
      rect(u+2,y-42,12,11,night?'#ffb559':'#548696');
      if((q+j)%3===0)oval(u+7,y-31,3,5,ink)
    }
    for(const u of [x+18,x+99])oval(u,y-3,6,6,ink);
    if(j===2){oval(x+118,y-13,3,3,cream);twinkle(x+121,y-12,8,cream)}
  }
  if(part===1){
    for(let j=0;j<4;j++){
      const x=292+j*120+v*42,y=108+j%2*42-25*v,z=j%2?26:39;
      shape('#fffdf2',[x-z,y],[x+z,y-z*.69],[x,y+z*.24]);
      shape('#ffa066',[x-z*.21,y],[x+z,y-z*.69],[x-z*.16,y+z*.39]);
      shape('#fcdf9d',[x,y+z*.12],[x+z,y-z*.69],[x+z*.5,y+z*.48])
    }
  }
  if(!night){
    const flowers=[['#b85079','#fa90ab','#ffe4d9'],['#16504c','#38a070','#c1db64'],['#ae3334','#f78524','#ffcf54']][part];
    for(const d of [1,-1]){
      const x=d===1?14:786,yy=d===1?155:90;
      line(ink,11,[x,yy+72],[x+63*d,yy-14],[x+139*d,yy-36]);
      for(let j=0;j<59;j++){
        const u=x+d*((17*j)%140),a=yy-38+cos(j*8)*29+sin(j*.84)*13;
        oval(u,a,14+j%9,9+j%8,flowers[j%3],sin(j*.44))
      }
      for(let j=0;j<49;j++){
        const u=x+d*((53*j)%167),a=yy-18+(41*j%117)-v*14;
        oval(u,a,3.8,2.14,flowers[(j+1)%3],j*.81)
      }
    }
  }
  // The traveller stays beside the parapet as the day changes.
  rect(14,353,772,21,ink);
  for(let j=0;j<24;j++)rect(j*34,319,4,35,ink);
  rect(14,317,772,5,ink);
  const hx=177+69*t;
  for(const d of [-1,1])rect(hx+d*6-3,336,6,21,ink);
  oval(hx,325,16,20,'#bd4a3b');oval(hx,303,17,15,ink);
  oval(hx-3,293,20,8,'#dd4839');oval(hx+12,286,3,4,'#be412d');
  rect(hx-12,318,22,20,'#813c37');rect(hx-10,319,18,6,'#ed9560');rect(hx-3,322,5,6,cream);
  g.restore();
  rect(27,41,221,43,'#261b39db');g.fillStyle=cream;g.textAlign='left';g.textBaseline='middle';
  g.font='bold 27px sans-serif';g.fillText(periods[part]+'  /  행당동',42,64,191);
  rect(706,41,63,43,'#261b39db');g.textAlign='center';g.fillStyle=cream;
  g.fillText(String(i+1).padStart(2,'0'),755,64);g.restore()
}
