import * as T from 'three';
import {diary} from '../journey.js';
import {makeKit} from './kit.js';
import {brass,cream,wood,iron,ink} from './streets.js';
import {tickets,ticketNumber} from './littleline.js';

const {sin,cos,PI}=Math;
const gold=0xffbf56,pearl=0xffefbf,red=0xbd4434,jade=0x1d696d;
function panorama(g,w,h,choice){
  g.save();g.scale(w/1200,h/520);
  const [,subtitle,,top,horizon]=tickets[choice];
  const sky=g.createLinearGradient(0,0,0,395);
  sky.addColorStop(0,top);sky.addColorStop(.8,horizon);sky.addColorStop(1,'#ffdc98');
  g.fillStyle=sky;g.fillRect(0,0,1200,520);
  const dot=(x,y,r,color)=>{
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()
  };
  const box=(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)};
  const sun=choice===1?329:891;
  dot(sun,156,74,'#ffba68');dot(sun,156,69,choice===2?'#fff5cf':'#ffe5a1');
  for(let j=0;j<57;j++)dot(j*173%1200,32+j*73%187,1+j%3,'#ffe8bf');
  for(let j=0;j<3;j++){
    g.fillStyle=[choice?'#d58476':'#669d81',choice?'#815674':'#2e7b75','#283c59'][j];
    g.beginPath();g.moveTo(0,460);
    for(let x=0;x<=1200;x+=8)g.lineTo(x,258+j*28+29*sin(x*.014-j*2)+22*sin(x*.026+j));
    g.lineTo(1200,480);g.fill()
  }
  for(let i=0;i<42;i++){
    const x=i*29,y=242+83*(.5+.5*cos(i*17.3)),col=i%2?'#294362':'#283655';
    box(x,y,30,380-y,col);
    for(let j=0;j<5;j++)for(let k=0;k<2;k++)if((j+k*3+i)%4)box(x+7+11*k,y+8+16*j,5,7,'#ffc268')
  }
  if(choice===2){
    g.fillStyle='#283655';g.beginPath();g.moveTo(376,306);
    g.quadraticCurveTo(390,87,420,50);g.lineTo(428,40);g.quadraticCurveTo(441,99,457,306);g.fill();
    for(let j=0;j<14;j++)box(413-j*1.421,85+j*13,18+2.84*j,4,'#ffc989')
  }else if(choice===1){
    box(742,126,14,160,'#392e4c');box(719,108,61,38,'#392e4c');box(745,41,8,71,'#372e4e');
    for(let j=0;j<5;j++)box(722+j*11,115,9,8,'#ffd994');dot(749,42,6,'#fff4c1')
  }else{
    for(let i=0;i<19;i++){
      const x=i*68,y=243+cos(i*1.72)*52;
      box(x-4,y+14,9,161,'#543e46');
      const tones=i%3?['#245456','#2c806f','#5da772','#a5cf80']:['#bf5266','#eb7880','#ffa39d','#ffdbad'];
      for(let j=0;j<24;j++){
        const a=j*2.4+i,b=44*Math.sqrt(j/24),u=x+cos(a)*b,v=y+sin(a)*b*.74;
        dot(u,v,16+6*cos(i+3*j),tones[Math.min(3,Math.max(0,Math.floor(1.54-1.34*sin(a)+.518*cos(j))))])
      }
      g.strokeStyle='#46384a';g.lineWidth=4;
      for(const d of [-1,1]){g.beginPath();g.moveTo(x,y+56);g.lineTo(x+20*d,y+23);g.stroke()}
    }
  }
  box(0,356,1200,164,'#335275');
  for(let i=0;i<170;i++)box(113*i%1200,360+i*71%160,9+i%38,3,i%4?'#71b8b4':'#ffda92');
  if(choice===1){
    box(0,316,1200,13,'#57354b');
    g.lineWidth=7;g.strokeStyle='#ef7449';
    for(let j=0;j<8;j++){
      const u=150*j;
      g.beginPath();g.moveTo(u,316);g.quadraticCurveTo(u+75,213,u+150,316);g.stroke();
      box(u-5,324,10,57,'#5d3550');dot(u,315,5,'#ffe3b4')
    }
  }
  if(choice===2)for(let j=0;j<3;j++){
    const x=[235,712,1046][j],y=[193,117,83][j];
    for(let k=0;k<14;k++){
      const a=k*PI/7;
      for(let q=1;q<=4;q++)dot(x+q*14*cos(a),y+q*14*sin(a)+q*q,2.4,j%2?'#a6f3da':'#ffd99f')
    }
  }
  g.font='bold 36px "Noto Sans CJK KR", "Apple SD Gothic Neo", sans-serif';g.textAlign='center';
  g.fillStyle='#fff1cb';g.fillText(subtitle,600,83);
  g.restore()
}
// A shallow travelling display, fully inside the lightbox except the rim.
function coaches(k,p,angle,paint){
  const train=new T.Group(),kit=makeKit(train);
  train.rotation.y=angle;k.group.add(train);
  for(const side of [-1,1]){
    const x=.694*side;
    kit.box(x,.102,0,1.332,.157,.272,ink);
    kit.box(x,.424,0,1.316,.591,.309,0xffffff,0,0,0,paint);
    kit.box(x,.498,.156,1.291,.273,.027,0x233d58);
    kit.box(x,.215,.162,1.297,.076,.034,pearl,0,0,0,true);
    kit.box(x,.738,0,1.345,.104,.347,0xffe8ac);
    kit.box(x,.827,0,.543,.096,.219,iron);
    for(let j=-2;j<=2;j++)kit.box(x+j*.087,.827,.117,.024,.071,.034,cream);
    kit.box(x+side*.608,.459,.19,.069,.389,.046,pearl);
    kit.ball(x+side*.56,.714,.191,.048,.046,.033,0xff9342,true);
    kit.box(x,.306,.18,1.117,.034,.04,brass);
    for(let i=-2;i<=2;i++){
      const u=x+.243*i;
      kit.box(u,.494,.183,.192,.191,.033,i%2?0xffd47a:0xc7f6f2,0,0,0,true);
      if(i%2===0){
        kit.ball(u,.487,.21,.049,.054,.022,ink);
        kit.ball(u,.41,.21,.066,.044,.022,ink)
      }
    }
    for(const d of [-1,1]){
      const u=x+.422*d;
      kit.ball(u,.049,.096,.121,.121,.083,ink);
      kit.ball(u,.049,.18,.067,.067,.018,gold);
      kit.ball(u,.049,.205,.026,.026,.013,cream,true)
    }
    for(const d of [-1,1]){
      const u=x+.244*d;
      kit.box(u,.437,.217,.177,.381,.029,0xffe5a5,0,0,0,true);
      kit.box(u,.499,.233,.139,.177,.023,0x34717c);
      kit.box(u,.435,.241,.017,.364,.014,ink)
    }
    kit.box(x+side*.636,.295,.181,.054,.091,.036,0xffee92,0,0,0,true)
  }
  kit.box(0,.142,0,.13,.102,.221,brass);kit.finish();
  // Braking and reversing at the ends keep the wheels on the same rails.
  k.tick(t=>train.position.set(...p.point(1.478*sin(.729*t),1.46,.722)))
}
export function trainWindow(k,p,angle){
  const width=6.58;
  p.box(0,2.066,.375,width,3.75,.156,wood);
  p.box(0,2.049,.465,width-.211,3.526,.037,0x153f53);
  for(const d of [-1,1]){
    p.box(d*3.19,2.084,.58,.139,3.726,.348,brass);
    p.box(0,2.064+d*1.78,.581,width,.145,.36,gold);
    p.box(d*3.088,2.18,.601,.037,3.276,.037,pearl,0,0,0,true);
    for(let i=0;i<11;i++)p.ball(d*3.19,.514+i*.302,.761,.032,.051,.053,i%2?gold:pearl,true);
    p.glow(d*2.797,3.579,.859,1.563,0xffcb71)
  }
  const texture=document.createElement('canvas');texture.width=1200;texture.height=640;
  const g=texture.getContext('2d'),map=new T.CanvasTexture(texture);map.colorSpace=T.SRGBColorSpace;
  const sheet=new T.Mesh(new T.PlaneGeometry(6.09,3.34),new T.MeshBasicMaterial({map}));
  sheet.rotation.y=angle;sheet.position.set(...p.point(0,2.066,.504));k.group.add(sheet);
  const paint=new T.MeshLambertMaterial({color:0xffffff,emissiveIntensity:.28});
  let previous=-1;
  const update=()=>{
    const choice=ticketNumber(diary.tinyRail);if(choice===previous)return;previous=choice;
    const [name,,tint,sky]=tickets[choice];
    paint.color.setHex(tint);paint.emissive.setHex(tint);
    panorama(g,1200,520,choice);
    g.fillStyle=sky;g.fillRect(0,520,1200,120);
    g.fillStyle='#ffedbd';g.font='bold 71px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText('성수역  →  '+name,600,576,698);
    map.needsUpdate=true
  };
  update();k.tick(update);coaches(k,p,angle,paint);
  for(let i=-4;i<=4;i++){
    p.box(i*.678,1.18,.613,.096,.371,.195,iron);
    for(const d of [-1,1])p.rod([i*.678,1.031,.723],[i*.678+d*.312,1.355,.723],.031,brass)
  }
  p.box(0,1.362,.663,6.1,.094,.226,ink);
  p.box(0,1.416,.778,6.1,.044,.117,0xffce72,0,0,0,true);
  p.box(0,4.968,.493,5.198,1.043,.135,ink);
  p.sign('성수역 작은 기차',0,4.971,.568,5.04,.926,'#994239','#ffefb8',true);
  for(const d of [-1,1])p.ball(d*2.838,4.968,.55,.12,.115,.111,pearl,true)
}
