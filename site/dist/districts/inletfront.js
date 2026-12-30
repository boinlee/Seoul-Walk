import {inletRows} from './inletshops-data.js';
import {face,canopy,blade,brass,wood,cream,ink,iron,planter,display,storefront,strand} from './streets.js';
import {inletName,spans} from './inletwalk.js';

const {sin,cos,PI}=Math;
const palette=[
  [0x823b43,0xeb7752,0xffdc9c,'화방'],[0x124b59,0x239690,0x99f4e0,'유리'],
  [0x914032,0xeb8552,0xffe5af,'빵집'],[0x295f56,0xa23d60,0xffbcbb,'꽃집'],
  [0x594341,0x358787,0xffd494,'다실'],[0x37446c,0x7788bb,0xffca7c,'서점'],
  [0x2a6476,0x63bdcf,0xf6f0d3,'우유'],[0x493658,0xba5568,0xffcf78,'조명']
];
const css=c=>'#'+c.toString(16).padStart(6,'0');

// The larger rooftop signs and the smaller window pieces share a silhouette.
function rabbit(p,x,y,z,r,pink){
  const c=pink?0xffb3a7:0xffcd7c;
  for(const s of [-1,1]){
    p.ball(x+s*r*.44,y+r*.82,z,r*.289,r*.781,r*.32,c);
    p.ball(x+s*r*.44,y+r*1.064,z+r*.27,r*.123,r*.401,r*.074,0xec806c,true)
  }
  p.ball(x,y,z,r,r*.78,r*.76,c);
  for(const s of [-1,1]){
    p.ball(x+s*r*.371,y+r*.099,z+r*.707,r*.088,r*.096,r*.088,ink);
    p.ball(x+s*r*.515,y-r*.166,z+r*.662,r*.134,r*.082,r*.057,0xf0776e)
  }
  p.ball(x,y-r*.072,z+r*.768,r*.078,r*.061,r*.049,0xb54f55)
}
function fish(p,x,y,z,r,tint){
  p.ball(x,y,z,r,r*.572,r*.314,tint,true);
  for(const s of [-1,1]){
    p.rod([x+.79*r,y,z],[x+1.33*r,y+s*.46*r,z],r*.142,brass);
    p.ball(x+r*.99,y+s*r*.23,z,r*.313,r*.17,r*.088,tint,true)
  }
  p.ball(x-r*.541,y+r*.11,z+r*.268,r*.084,r*.084,r*.054,ink);
  for(let i=0;i<3;i++)p.ball(x+r*(.055+i*.223),y+.061*r,z+r*.286,.062*r,.218*r,.034*r,cream,true)
}
const wax=[0xee6351,0xffbb4f,0x46c5a2,0x5395cf,0xc06a98];
function crayon(p,x,y,z,r,c){
  p.cyl(x,y,z,r,5.72*r,c);p.cyl(x,y+3.48*r,z,r,1.29*r,c,.29*r);
  p.cyl(x,y-.25*r,z,1.039*r,2.71*r,cream);
  for(const side of [-1,1])p.cyl(x,y-.25*r+side*r,z,1.064*r,r*.22,c)
}
function goods(p,u,y,i,t){
  const z=.369;
  switch(t){
    case 0:
      for(let j=-2;j<=2;j++)crayon(p,u+j*.114,y+.178+.035*sin(j),z,.05,wax[(i+j+6)%5]);break;
    case 1:
      p.rod([u,y+.627,z],[u,y+.326,z],.011,brass);
      fish(p,u,y+.282,z,.241,i%2?0x71e5d2:0xffab78);break;
    case 2:
      p.cyl(u,y+.034,z,.29,.068,cream);rabbit(p,u,y+.213,z,.218,i%2);break;
    case 3:
      p.cyl(u,y+.093,z,.099,.186,0xb3554b,.143);
      for(let j=0;j<5;j++){
        const a=j*2.4,tip=[u+.169*sin(a),y+.396+.089*cos(a),z+.101*cos(a)];
        p.rod([u,y+.138,z],tip,.016,0x4c8859);p.ball(...tip,.094,.113,.081,wax[(i+j)%5],true)
      }break;
    case 4:
      p.cyl(u,y+.121,z,.131,.238,i%2?cream:0x7bd1b2,.169);
      p.cyl(u,y+.246,z,.143,.019,0x67352e);
      p.ball(u+.163,y+.111,z,.071,.075,.048,cream);break;
    case 5:
      for(let j=-2;j<=2;j++){
        const h=.343+.127*sin(i+j+2);
        p.box(u+.103*j,y+h/2,z,.094,h,.254,wax[(i+j+6)%5]);
        p.box(u+.103*j,y+h*.7,z+.131,.057,.048,.011,cream)
      }break;
    case 6:
      for(const dx of [-.132,.132]){
        p.cyl(u+dx,y+.151,z,.092,.302,cream);
        p.cyl(u+dx,y+.33,z,.092,.064,cream,.059);
        p.cyl(u+dx,y+.392,z,.067,.06,0x4faac5);
        p.cyl(u+dx,y+.147,z,.098,.081,dx<0?0xe98078:0x338daa)
      }break;
    default:
      p.cyl(u,y+.164,z,.033,.328,wood);
      p.cyl(u,y+.39,z,.232,.224,i%2?0xffaf65:0xffe191,.115,true);
      p.glow(u,y+.31,z,.831,0xffbb5d)
  }
}

// Small, illustrated enamel panels face the line of travel from both sides.
function enamelPanel(k,p,a,side,w,d,type,title,i){
  const [dark,accent]=palette[type],u=side*(w/2+.064);
  k.sign('나루 벽화 '+title,...p.point(u,2.03,-d*.422),d*.608,2.777,a+side*PI/2,null,null,true,(g,W,H)=>{
    g.save();g.scale(W/320,H/360);
    const fill=c=>g.fillStyle=c,circle=(x,y,r,c)=>{fill(c);g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};
    fill('#ffe7b7');g.fillRect(0,0,320,360);
    fill(css(dark));g.fillRect(10,10,300,340);fill(css(accent));g.fillRect(22,22,276,254);
    const paper='#fff2bd',night=css(dark),rose='#ed615f';
    circle(160,131,88,paper);
    for(let j=1;j<7;j++)circle((42+i*17+j*113)%237+40,34+j*25,4,'#fff8cc');
    g.save();g.translate(160,124);g.rotate(.049*(i%7-3));
    const oval=(x,y,w,h,c,a=0)=>{fill(c);g.beginPath();g.ellipse(x,y,w,h,a,0,2*PI);g.fill()};
    if(type===0){
      for(let j=-2;j<=2;j++){
        const h=cos(i+j)*15-40;
        fill(css(wax[j+2]));g.fillRect(j*25-11,h,22,111);
        g.beginPath();g.moveTo(j*25-11,h);g.lineTo(j*25,h-21);g.lineTo(j*25+11,h);g.fill();
        fill(paper);g.fillRect(j*25-11,22,22,6)
      }
    }else if(type===1){
      oval(-9,1,58,31,night);
      for(const side of [-1,1])oval(55,side*11,27,12,night,side*.53);
      circle(-41,-4,6,paper);circle(-63,-37,8,'#41b8b5');circle(-40,-55,5,'#41b8b5');
      for(let j=0;j<3;j++)oval(14*j-8,2,3,17,paper,.17)
    }else if(type===2){
      for(const side of [-1,1])oval(side*23,-28,17,51,night,.18*side);
      oval(0,18,61,47,night);
      for(const side of [-1,1]){circle(side*22,11,5,paper);oval(side*34,23,9,5,rose)}
      circle(0,22,5,rose)
    }else if(type===3){
      fill(night);g.fillRect(-4,0,8,88);
      for(let j=0;j<7;j++)oval(29*cos(j*.898),29*sin(j*.898)-12,26,16,rose,j*.898);
      circle(0,-12,19,night)
    }else if(type===4){
      circle(50,14,28,night);circle(50,14,17,paper);
      oval(-9,8,51,50,night);fill(paper);g.fillRect(-66,-54,115,61);
      oval(-9,6,51,10,night);oval(-9,5,43,6,'#c66037');
      for(const side of [-1,1])oval(-9+side*13,-33,6,21,css(accent),.38)
    }else if(type===5){
      for(const s of [-1,1]){
        fill(s>0?'#93402e':'#502d46');g.beginPath();g.moveTo(0,22);g.lineTo(s*106,-28);g.lineTo(s*19,51);g.closePath();g.fill()
      }
    }else if(type===6){
      fill(night);g.fillRect(-34,-25,68,94);g.fillRect(-19,-57,38,48);
      fill(rose);g.fillRect(-23,-63,46,13);circle(0,16,24,paper);
      oval(0,17,11,16,'#71c2bb')
    }else{
      fill(night);g.fillRect(-4,-80,8,121);
      for(const side of [-1,1]){
        circle(side*30,-5,27,night);circle(side*30,-4,21,'#ffb03e');
        fill(night);g.fillRect(side*30-3,23,6,31)
      }
    }
    g.restore();
    for(let j=0;j<5;j++){
      fill(['#387788','#5bad99','#264c6a','#248585',css(dark)][j]);
      g.beginPath();g.moveTo(20,281);
      for(let x=20;x<=300;x+=4)g.lineTo(x,189+j*21+10*sin(x*.036+j+type));
      g.lineTo(300,282);g.closePath();g.fill()
    }
    fill('#ffe7b7');g.font='bold 30px sans-serif';g.textAlign='center';g.fillText(title,160,322,263);g.restore()
  })
}
export function inletFront(k,f){
  const {x,z,width:w,depth:d,angle:a,inletIndex:i}=f.booth;
  const {title,type,vendor}=inletName(i),[dark,accent,light,short]=palette[type];
  const p=face(k,x,z,a),wide=w*.296;
  // In the display cases the smallest petals and highlights are a few
  // pixels across. Batch those separately from the round rooftop figures.
  const window={...p,ball:(u,h,v,r,b,d,c,lit)=>k.bud(...p.point(u,h,v),r,b,d,c,lit)};
  p.box(0,1.843,.046,w-.09,3.686,.09,dark);
  storefront(p,dark,light);
  for(const s of [-1,1]){
    const u=s*w*.286;
    display(p,u,wide,wood,i%4?0xffbe84:0x734752,i%4!==0);
    for(let j=0;j<2;j++){
      const y=.591+j*.733;
      p.box(u,y-.048,.308,wide+.088,.096,.491,j?brass:wood);
      for(let r=-1;r<=1;r++)goods(window,u+r*.566,y,i+j*2+r,type)
    }
    const post=s*(w*.5-.211);
    p.box(post,1.41,.112,.179,2.8,.244,accent);
    p.cyl(post,2.34,.324,.122,.346,light,.122,true);
    p.glow(post,2.355,.368,1.188,light)
  }
  p.box(0,3.278,.184,w-.26,.865,.31,wood);
  p.sign(title,0,3.278,.348,w-.35,.783,css(dark),'#fff3ce',true);
  const edge=(i%2?1:-1)*(w/2-.42);
  if(i%3||vendor)blade(p,vendor?['미술','유리','토끼빵'][type]:short,edge,3.813,.739,1.933,css(dark),css(light));
  if(i%3===0||vendor)canopy(p,0,2.832,.184,w-.32,accent,.936,15);
  else{
    p.box(0,2.619,.542,w-.128,.112,1.05,accent,0,.128);
    p.box(0,2.519,1.026,w-.126,.108,.119,light,0,0,0,true);
    if(i%2)strand(k,p.point(-w*.438,2.476,.973),p.point(w*.438,2.476,.973),.259,11,[light,cream,accent],.066)
  }
  p.shade(0,w,1.22);
  const next=inletRows[i+1];
  if(next&&next[5]===f.booth.metres&&next[6]===f.booth.zone)
    festivalLine(k,x,z,next[0]/10,next[1]/10,i);
  if(i%3!==1)planter(p,-edge,1.03,.329,accent);
  if(i%4!==2)enamelPanel(k,p,a,f.booth.index%2?-1:1,w,d,type,title,i);
  if(f.h>8){
    for(const s of [-1,1]){
      const y=f.h-1.4,u=w*.222*s;
      p.box(u,y,.048,w*.348,1.439,.141,dark);
      p.box(u,y,.135,w*.321,1.303,.057,i%4===0?0x365060:light,0,0,0,true);
      for(let j=-1;j<=1;j++)p.box(u+j*.51,y,.187,.051,1.318,.038,dark);
      p.box(u,y-.748,.191,w*.366,.112,.368,iron);
      if(i%2)planter(p,u,y*.028,.239,accent,y-.7)
    }
  }
  if(vendor){
    const y=f.h+1.582;
    if(type===0)for(let j=-2;j<=2;j++)crayon(p,j*.731,y+.322*cos(j),-.89,.335,wax[j+2]);
    else if(type===1)fish(p,0,y,-.87,1.753,0x7bedd4);
    else rabbit(p,0,y,-.92,1.316,false);
    for(const s of [-1,1])p.cyl(s*.775,f.h+.633,-.862,.071,1.247,iron);
    k.stalls.push({x:vendor.door[0],z:vendor.door[1],y:0,kind:vendor.kind,title,nightMarket:vendor})
  }
}

// Only the long footway segments cross the expressway. Do not close off
// either folded ramp or the cycle lanes at the two landings.
export function inletSpan(f,s){
  if(!f.bridge||s.l<60)return;
  return spans.find(t=>f.id===t.id&&s.x===t.x&&s.z===t.z)
}
export function spanArt(k,x,z,i,n,span){
  const {angle,tint,signs}=span,jay=span.id===62119;
  if(i%4!==2||i>n-2)return;
  // The positive face points back towards the start of the packed edge.
  const p=face(k,x,z,angle);
  const paint=jay?0x863f47:0x15535d;
  const end=i===2||i+5>=n;
  for(const side of [-1,1]){
    const u=side*1.235;
    p.cyl(u,1.982,0,.061,3.964,paint);
    p.cyl(u,.286,0,.129,.572,iron);
    p.cyl(u,2.662,0,.097,.522,tint,.097,true);
    p.glow(u,2.662,0,1.68,tint);
    p.rod([u,3.482,0],[u*.604,4.129,0],.053,brass);
    p.cyl(u,4.112,0,.133,.193,brass,.046)
  }
  p.box(0,3.986,0,2.886,.155,.176,paint);
  p.box(0,4.077,0,2.969,.047,.256,brass);
  if(!end){
    // A second enamel face is visible from the return path.
    if(jay){
      for(const s of [-1,1])p.ball(.118*s,3.283,-.226,.029,.032,.028,ink);
      p.ball(0,3.23,-.244,.026,.02,.021,0xb54f55)
    }else{
      p.ball(-.217,3.377,-.108,.034,.034,.022,ink);
      for(let q=0;q<3;q++)p.ball(.022+.089*q,3.357,-.116,.025,.087,.014,cream,true)
    }
  }
  if(end){
    p.box(0,3.642,0,2.233,.529,.111,wood);
    for(const side of [-1,1]){
      const label=signs[side===1?0:1]+'  ↑';
      p.sign(label,0,3.642,.064*side,2.134,.473,css(paint),'#fff0c3',true,side===1?0:PI)
    }
  }else{
    strand(k,p.point(-1.19,3.959,0),p.point(1.19,3.959,0),.251,9,[cream,tint],.056);
    if(jay)rabbit(p,0,3.252,0,.317,i%8===2);
    else fish(p,0,3.333,0,.401,i%8===2?tint:0xffaa75);
    for(const s of [-1,1]){
      p.rod([s*.738,3.87,0],[s*.738,3.393,0],.009,brass);
      p.ball(s*.738,3.334,0,.089,.139,.089,tint,true);
      p.glow(s*.738,3.334,0,.968,tint)
    }
  }
  k.pool(x,z,angle,4.163,6.364,tint)
}

// A pair of facing shop eaves shares a single string. Its parent is the
// first shop only, including when the opposite eave is in another block.
function festivalLine(k,x,z,u,v,i){
  const a=Math.atan2(z-v,u-x),l=Math.hypot(x-u,z-v);
  const p=face(k,x,z,a),tone=[0xff8c6e,0xffdc83,0x78eee6,0xffaca1,0xffbc58];
  const y=t=>5.89-4.37*t*(1-t);
  for(const d of [.176,l-.176]){
    p.cyl(d,4.914,0,.051,2.125,iron);
    p.ball(d,5.991,0,.091,.09,.091,brass)
  }
  for(let j=0;j<16;j++){
    const t=(j+.5)/16,b=l*t,h=y(t),c=tone[(i+j)%5];
    p.rod([l*j/16,y(j/16),0],[l*(j+1)/16,y((j+1)/16),0],.014,ink);
    if(j%2){
      p.cyl(b,h-.133,0,.012,.266,brass);
      p.ball(b,h-.408,0,.184,.247,.184,c,true);
      for(const side of [-1,1])p.cyl(b,h-.408+side*.207,0,.125,.058,wood);
      p.cyl(b,h-.758,0,.019,.215,brass);
      p.glow(b,h-.429,0,1.731,c)
    }else{
      p.box(b,h-.209,0,.293,.293,.047,c,0,0,PI/4,true);
      p.box(b,h-.209,0,.153,.153,.067,cream,0,0,PI/4,true)
    }
  }
  k.pool((x+u)/2,(z+v)/2,a,11,7.5,0xffac79)
}
