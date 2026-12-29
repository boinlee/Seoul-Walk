// A fictional street exhibition. Design the entire eight-leaf screen on one
// coordinate system, then crop it into four canvases for close-up detail.
import {face,brass,wood,ink,planter} from './streets.js';
function paint(g,w,h,section){
  g.scale(w/300,h/260);g.translate(-section*300,0);
  const gold='#eab563',paper='#fff1c7';
  function ellipse(x,y,a,b,col,tilt=0){
    g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,tilt,0,Math.PI*2);g.fill()
  }
  function stroke(path,c,r){
    g.lineCap='round';g.lineWidth=r;g.strokeStyle=c;g.stroke(new Path2D(path))
  }
  const sky=g.createLinearGradient(0,0,0,210);
  sky.addColorStop(0,'#183850');sky.addColorStop(.76,'#559293');sky.addColorStop(1,'#f0ab7d');
  g.fillStyle=sky;g.fillRect(0,0,1200,260);
  for(let j=0;j<78;j++)ellipse((j*167)%1200,(j*29)%103,1.25,.89,paper);
  for(const x of [225,975]){
    ellipse(x,56,35,35,gold);ellipse(x,56,33,33,x<600?'#ef5e42':paper);
    for(let i=0;i<3;i++){
      const a=x+(i-1)*82,y=80+i*11;
      stroke('M'+a+' '+y+'h-53q-18 -1 -8 -9q10 -5 10 3h-16',paper,1.6)
    }
  }
  for(const i of [-2,2,-1,1,0]){
    const x=600+i*177,y=30+Math.abs(i)*22;
    for(let j=0;j<9;j++){
      const u=y+j*19;
      const d='M'+(x-239)+' 235 Q'+(x-94)+' '+(u+107)+' '+(x-51)+' '+(u+36)+
        ' Q'+x+' '+(u-30)+' '+(x+51)+' '+(u+36)+' Q'+(x+95)+' '+(u+98)+' '+(x+233)+' 236Z';
      const p=new Path2D(d);
      g.fillStyle=['#468879','#24646a','#17495b'][j%3];g.fill(p);
      stroke(d,j%3?'#82b997':gold,j%3?1:2)
    }
  }
  for(let j=0;j<5;j++){
    for(let x=(j%2)*21;x<=1220;x+=42){
      const y=221+12*j;
      ellipse(x,y,25,19,'#204f63');
      for(let i=0;i<3;i++)stroke('M'+(x-21+i*5)+' '+y+'q'+(21-i*5)+' '+(-32+i*8)+' '+(42-10*i)+' 0',i?'#60a5a1':paper,1.8)
    }
  }
  for(const right of [false,true]){
    g.save();if(right){g.translate(1200,0);g.scale(-1,1)}
    stroke('M30 260 C108 198 21 153 126 72','#643130',21);
    stroke('M32 260 C107 203 25 154 126 72','#bf6036',11);
    for(let i=0;i<5;i++){
      const x=[134,58,139,46,178][i],y=44+i*29;
      stroke('M74 '+(y+52)+' Q'+x+' '+(y+38)+' '+x+' '+y,'#a24c32',8);
      for(let j=-1;j<=1;j++){
        ellipse(x+j*27,y+8*Math.abs(j),35,15,gold);
        ellipse(x+j*27,y+8*Math.abs(j)+2,35,15,'#205345');
        for(let k=-3;k<=3;k++)ellipse(x+j*27+k*7,y+6*Math.abs(j),1,6,'#5b9469',k*.34)
      }
    }
    g.restore()
  }
}
export function gallery(k,x,z,angle,length){
  const p=face(k,x,z,angle),w=length-.18;
  const span=w-2.42;
  p.box(0,1.66,.055,w,3.32,.11,0x582d2e);
  p.box(0,1.59,.147,span+.12,2.54,.11,brass);
  for(let i=0;i<4;i++){
    const u=span*((i+.5)/4-.5);
    k.sign('율곡 병풍 '+i,...p.point(u,1.59,.206),span/4,2.42,angle,null,null,false,
      (g,w,h)=>paint(g,w,h,i))
  }
  for(let i=-4;i<=4;i++)p.box(span*i/8,1.59,.224,.048,2.48,.041,wood);
  for(const s of [-1,1]){
    const u=s*(w/2-.607);
    p.sign(s<0?'해\n와\n달':'오\n봉\n도',u,1.59,.164,.751,2.086,'#813936','#ffe9b6');
    p.box(s*(w/2-.061),1.61,.148,.122,3.24,.173,ink);
    planter(p,u,.45,.362,0xffac5f)
  }
  p.box(0,3.064,.241,w,.189,.416,ink);
  p.box(0,2.969,.398,w-.17,.049,.061,0xffcd85,0,0,0,true);
  p.box(0,.199,.183,w,.213,.286,wood);
  p.shade(0,w,.414);
  for(let i=-2;i<=2;i++){
    const [a,,b]=p.point(i*2.58,0,.74);
    k.pool(a,b,angle,5.6,4.8,0xffb768);p.glow(i*2.58,2.948,.392,1.27,0xffcc82)
  }
}
