/**
 * Walkable interiors. All distances are in metres, with the door at +Z.
 * Furniture is instanced by kit.js. Paintings and printed surfaces below
 * are drawn locally and never rely on a font, image or API on the network.
 */
import * as T from 'three';

const { sin, cos, PI } = Math;
const TAU = 2*PI;
const walnut=0x57352f, oak=0x9d563b, honey=0xcb8855, pale=0xe6bb87,
  ink=0x33293a, jade=0x245750, gold=0xdba353, ivory=0xffe7ba,
  red=0xa82e32, plum=0x703249, pine=0x405b42;
const books=[0xc0613d,0x306760,0xf2c06e,0x84546c,0x386184,0x953e3c,0xd6ad82,0x749663,0xf6d9b0];
const pick=(a,i)=>a[Math.abs(Math.floor(i))%a.length];

function canvasArt(w,h,paint){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');c.scale(w/1000,h/600);
  c.lineJoin='round';c.lineCap='round';
  const shape=(fill,...pts)=>{
    c.fillStyle=fill;c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fill();
  };
  const dot=(x,y,r,fill,ry=r)=>{
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fill();
  };
  const gradient=(...colors)=>{
    const g=c.createLinearGradient(0,0,0,600);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  };
  const rect=(a,b,x,y,color)=>{c.fillStyle=color;c.fillRect(a,b,x,y)};
  const stroke=(color,l,...pts)=>{
    c.strokeStyle=color;c.lineWidth=l;c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
  };
  paint({c,shape,dot,gradient,rect,stroke});
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

// A rising sun and a white moon over five peaks, twin falls and pine trees.
function royalScreen({c,shape,dot,gradient,rect,stroke}){
  rect(0,0,1000,600,gradient('#123b5b','#17647a','#337775'));
  dot(243,92,48,'#e74b37');dot(757,92,48,'#fff6cf');
  for(let band=0;band<3;band++)for(let i=0;i<4;i++){
    const x=40+band*305,y=165+11*i;
    stroke('#488d92',2,x,y,x+25,y,x+38,y-8,x+75,y-8,x+93,y,x+129,y)
  }
  for(const [x,y,w] of [[72,172,155],[928,172,155],[292,157,202],[708,157,202],[500,46,226]]){
    const points=[x-w,471,x-w*.7,y+140,x-w*.51,y+128,x-w*.28,y+44,x-4,y,x+w*.15,y+13,x+w*.37,y+81,x+w*.59,y+107,x+w,471];
    shape('#d1b471',...points);
    c.save();c.translate(x,y+6);c.scale(.965,.988);c.translate(-x,-y);
    shape(gradient('#138476','#227b61','#155353'),...points);
    shape('#174d53',x-4,y,x+w*.15,y+13,x+w*.37,y+81,x+w*.59,y+107,x+w,471,x+21,461,x+w*.18,y+187,x-9,y+114);
    for(let j=0;j<9;j++){
      const a=(j-4)*w/21;
      stroke('#87aa85',2.3,x+a*.54,y+49+Math.abs(a),x+a,y+124+Math.abs(a),x+a*.74,y+175+Math.abs(a),x+a*2.04,y+267+Math.abs(a));
    }
    c.restore()
  }
  for(let side of [1,-1]){
    c.save();if(side<0){c.translate(1000,0);c.scale(-1,1)}
    for(let j=0;j<6;j++){
      const x=196+5*j;
      stroke(j%2?'#8ed0c3':'#ffffdc',6,x,284,x-5,331,x+14,390,x-2,468)
    }
    for(let b=0;b<2;b++){
      const x=b*86+54,y=b*61+241;
      stroke('#482c35',26,x,505,x+26,y+163,x-11,y+91,x+9,y+33);
      stroke('#be5c37',16,x,505,x+26,y+163,x-11,y+91,x+9,y+33);
      for(let j=0;j<5;j++){
        let dx=62*(j%2===0?1:-1),cy=y+j*30;
        stroke('#a85232',10,x,cy+59,x+dx*.52,cy+24,x+dx,cy);
        for(let r=0;r<7;r++)dot(x+dx+cos(r)*31,cy+sin(r)*12,26,r%2?'#23513e':'#92a251',12);
        dot(x+dx,cy+8,57,'#173f31',14);
      }
    }
    c.restore()
  }
  rect(0,473,1000,127,'#1c5166');
  for(let j=0;j<6;j++)for(let i=-1;i<=13;i++){
    const x=82*i+(j%2)*41,y=486+j*27;
    for(let n=0;n<3;n++){
      c.beginPath();c.arc(x,y,37-n*8,PI,TAU);c.strokeStyle=n===0?'#fce3a7':'#4cb4ae';c.lineWidth=3;c.stroke()
    }
  }
  for(let i=1;i<8;i++)rect(i*125-2,0,4,600,'#33182542');
}

function dusk({c,shape,dot,gradient,rect,stroke},theme=0,disc=1){
  const colors=[['#73699d','#f39d84','#ffe9ad'],['#142f58','#4c5686','#f09176'],['#5899a0','#ffcf8a','#ffd6c6']][theme];
  rect(0,0,1000,600,gradient(...colors));
  if(disc)dot(665,198,90*disc,'#fff2bd',90);
  for(let i=0;i<7;i++){
    const x=(i*137)%813,y=(i*91)%214;
    for(let j=0;j<4;j++)dot(x+37*j,y+sin(j*1.8)*8,59,'#ffe4d956',6+j*2)
  }
  for(let j=0;j<3;j++){
    const pts=[0,600];
    for(let x=0;x<=1010;x+=17)pts.push(x,300+57*j+sin(x*.009+j)*55+sin(x*.027-j)*16+sin(x*.08)*4);
    shape(['#aa7185','#815674','#4b435e'][j],...pts,1010,600)
  }
  const x=344;
  shape('#513d58',x-10,333,x-4,151,x+4,151,x+11,333);
  rect(x-22,125,44,27,'#413452');rect(x-26,128,52,9,'#ffdf90');
  stroke('#4e3650',5,x,82,x,126);stroke('#6a3e4d',3,x,51,x,86);dot(x,51,5,'#ffc7aa');
  for(let i=0;i<50;i++){
    const q=23*i,h=135+sin(i*14.32)*32+cos(i*6.6)*61;
    rect(q,604-h,28,h,i%3?'#443853':'#554261');
    for(let n=0;n<5;n++)for(let k=0;k<2;k++)if(cos(i*k+i+n*1.2)>.07)
      rect(q+5+k*10,615-h+n*19,6,9,'#ffe694');
  }
  for(let i=0;i<4;i++){
    const x=122+i*49,y=125+sin(i*2)*19;
    stroke('#60425b',4,x-13,y,x,y+6,x+9,y-3)
  }
}

// Paper-pane windows with branches just visible through the hanji.
function shadeWindow({c,rect,gradient,stroke,dot},seed){
  rect(0,0,1000,600,gradient('#d67d71','#ffbe7f','#ffdda3','#ffce91'));
  let seq=seed;
  const rand=()=>{seq=(Math.imul(seq,1664525)+1013904223)>>>0;return seq/4294967296};
  function branch(x,y,d,angle,level){
    const xx=x+d*cos(angle),yy=y+d*.65*sin(angle);
    stroke('#64354445',d*.043,x,y,xx,yy);
    if(!level){
      for(let i=0;i<24;i++){
        const x=xx+rand()*184-92,y=yy+rand()*82-41;
        dot(x,y,9+rand()*13,rand()>.47?'#ad562838':'#bf641c42',5+rand()*9)
      }
    }else{
      branch(xx,yy,d*.69,angle-rand()*.92,level-1);
      branch(xx,yy,d*.69,angle+rand()*.96,level-1)
    }
  }
  if(seed%2){c.translate(1000,0);c.scale(-1,1)}
  branch(-11,606,315,-.91+rand()*.37,4);
  branch(946,-14,228,2.04+rand()*.91,3);
  for(let j=0;j<12;j++)rect(j*86,0,3,600,'#492b3429');
  for(let j=0;j<9;j++)rect(0,j*75,1000,2.5,'#492b3429');
}

function poster(index){
  return api=>{
    const {c,rect,dot,shape,stroke,gradient}=api;
    if(index===0){dusk(api,2);return}
    if(index===1){
      rect(0,0,1000,600,'#ffddae');
      dot(316,265,226,'#dd563d');dot(743,319,173,'#ef9f35');
      for(let i=0;i<25;i++){
        c.beginPath();c.arc(502,574,66+i*14,PI,TAU-.31);c.strokeStyle=i%2?'#15394a':'#297371';c.lineWidth=7;c.stroke();
      }
      rect(694,19,20,556,'#edbec6');rect(762,19,8,556,'#442739');return
    }
    if(index===2){
      rect(0,0,1000,600,gradient('#27355c','#76557e','#ed806a'));dot(285,130,66,'#fcebce');
      for(let k=0;k<4;k++)for(let j=-1;j<=11;j++){
        const x=j*95+k*32,y=316+k*74+cos(j*1.73)*27;
        shape(['#645880','#3d456a','#342e54','#262641'][k],x-50,600,x-15,y+21,x+38,y-61,x+82,y,x+140,600);
        stroke('#ffd0ac',4,x-24,y+31,x+40,y-54,x+98,y+16)
      }
      return
    }
    rect(0,0,1000,600,'#2c655d');
    for(let j=0;j<19;j++){
      const x=(j*173)%1000,y=(j*77)%600,r=44+sin(j)*19;
      for(let p=0;p<5;p++)dot(x+r*cos(p*TAU/5),y+r*sin(p*TAU/5),r*.98,j%3?'#f4b48b':'#fce7ca');
      dot(x,y,15,'#ce542e')
    }
  }
}

export function buildRoom(k,id,decor={}){
  const {box:B,cyl:C,ball:O,rod:R,sign:S,wall:W,glow:G}=k;
  const palace=id==='palace',rail=id==='station',industrial=id==='print'||id==='gallery'||rail;
  const H=palace?6.18:industrial?5:4.7;
  const wallColor=palace?0x963931:id==='home'?pick([0xf2d5ac,0xa1cdbb,0xe4acb0],decor.wall||0):
    id==='gallery'?0xf1e4d0:rail?0x9ebac2:id==='print'?0x9c5941:id==='gift'?0x83a89a:0xe9c59b;
  const trim=palace?jade:industrial?0x414755:walnut;
  const fill=new T.HemisphereLight(rail?0xedf9ff:0xffe3b6,0xffcdaf,.44);
  k.group.add(fill);
  const panes=[];
  k.tick((t,night=0)=>{
    fill.intensity=.59+1.18*night;
    for(const m of panes)m.color.setRGB(1-.43*night,1-.46*night,1-.19*night);
  });
  let serial=0;
  const random=()=>{serial++;return (sin(serial*7183.21)+1)*.5};
  const texCache=new Map();
  function picture(tag,draw,x,y,z,w,h,ry=0,lit=true){
    if(!texCache.has(tag))texCache.set(tag,tag.startsWith('shade')?canvasArt(384,384,draw):canvasArt(1024,614,draw));
    const mat=lit?new T.MeshBasicMaterial({map:texCache.get(tag)}):new T.MeshLambertMaterial({map:texCache.get(tag)});
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    panel.position.set(x,y,z);panel.rotation.y=ry;k.group.add(panel);
    return panel
  }
  function frame(index,x,y,z,w,h,ry=0){
    B(x,y,z,w+.19,h+.19,.11,trim,ry);
    B(x+.062*sin(ry),y,z+.062*cos(ry),w+.073,h+.073,.035,gold,ry);
    picture('print'+index,poster(index),x+.083*sin(ry),y,z+.083*cos(ry),w,h,ry);
  }
  function windowPanel(x,y,z,w,h,ry=0,night=false){
    const b=(a,b,d,X,Y,Z,col)=>B(x+a*cos(ry)+d*sin(ry),y+b,z-a*sin(ry)+d*cos(ry),X,Y,Z,col,ry);
    if(ry){
      const n=Math.round((x>0?1:3)+z*10+108);
      const panel=picture('shade'+n,api=>shadeWindow(api,n),x,y,z,w,h,ry);
      panes.push(panel.material);
    }else{
      const disc=x < -1?0:Math.min(2.22,1.667*h/w);
      const panel=picture((night?'night':'dusk')+disc,api=>dusk(api,night?1:0,disc),x,y,z,w,h,ry);
      panes.push(panel.material);
    }
    for(const s of [-1,1]){
      b(s*w/2,0,.046,.11,h+.19,.13,trim);b(0,s*h/2,.046,w+.12,.11,.14,trim)
    }
    b(0,-h/2-.05,.16,w+.32,.12,.36,honey);
    for(let j=-1;j<=1;j++)b(j*w/4,0,.039,.051,h,.11,trim);
    b(0,h*.254,.049,w,.053,.12,trim);
    b(0,-h*.255,.049,w,.041,.11,trim)
  }
  function hanging(x,z,h=2.88,col=jade){
    C(x,(H+h+.4)/2,z,.016,H-h-.36,ink);
    C(x,h+.4,z,.096,.21,gold);
    C(x,h+.225,z,.41,.29,col,.093);
    C(x,h+.065,z,.423,.044,honey);
    O(x,h,z,.179,.147,.179,0xffefbe,true);G(x,h-.1,z,1.94)
  }
  function vase(x,y,z,r=.21,col=jade){
    O(x,y+r,z,r,r*1.03,r,col);C(x,y+r*1.98,z,r*.52,r*.69,col,r*.42);C(x,y+r*2.34,z,r*.5,r*.085,gold)
  }
  function plant(x,z,h=.95,style=0,y=.01){
    const q=h*.29;
    C(x,y+q*.69,z,q*.72,q*1.33,style===1?0x835031:0xab6043,q);
    C(x,y+q*1.31,z,q*1.06,q*.22,ivory);C(x,y+q*1.43,z,q*.94,.029,walnut);
    if(y<.3)W(x,z,q*1.55,q*1.55,.78);
    for(let j=0;j<7;j++){
      const t=j*2.4,r=h*(j===0?.035:.17+.22*random()),v=h*(.77+random()*.52);
      const a=x+cos(t)*r,b=z+sin(t)*r;
      R([x,y+q*1.2,z],[a,y+v,b],h*.018,style===1?walnut:pine);
      if(style===2){
        for(let p=0;p<9;p++)O(a+cos(p*TAU/9)*.108*h,y+v+sin(p*TAU/9)*.103*h,b,.061*h,.073*h,.063*h,0xffb829);
        O(a,y+v,b+.039*h,.084*h,.084*h,.068*h,walnut);
        O(a,y+v*.82,b,.103*h,.047*h,.089*h,0x548047)
      }else if(style===1){
        for(let p=0;p<4;p++)O(a+.084*h*sin(p*2),y+v+.123*h*cos(p*2),b+.141*h*cos(p*3),.16*h,.147*h,.153*h,pick([0xff98af,0xf8b2b5,0xffcdca,0xffdfcd],p))
      }else{
        O(a,y+v,b,.116*h,.193*h,.125*h,pick([0x335d44,0x537d43,0x748d42],j));
        O(a+.073*h,y+v-.113*h,b,.146*h,.057*h,.088*h,pine)
      }
    }
  }
  function rug(x,z,w,d,c){
    B(x,.014,z,w,.023,d,c);
    for(let s of [-1,1]){
      B(x+s*(w/2-.14),.029,z,.038,.008,d-.27,ivory);
      B(x,.029,z+s*(d/2-.14),w-.27,.008,.038,ivory);
      for(let j=1;j<12;j++)B(x+(j/12-.5)*w,.03,z+s*(d/2-.37),.109,.009,.109,ivory,.785);
      for(let j=1;j<26;j++)B(x+(j/26-.5)*w,.016,z+s*(d/2+.038),.043,.022,.092,ivory)
    }
  }
  function desk(x,z,w,d,h,col=oak){
    B(x,h-.067,z,w,.134,d,col);B(x,h-.147,z,w-.125,.042,d-.12,gold);
    for(let s of [-1,1])for(let i of [-1,1])B(x+s*(w/2-.14),h/2-.04,z+i*(d/2-.138),.116,h-.08,.116,trim);
    W(x,z,w,d,h)
  }
  function stool(x,z,col=jade){
    C(x,.495,z,.37,.142,col);C(x,.413,z,.363,.053,gold);
    for(let j=0;j<4;j++)R([x+.211*sin(j*PI/2),.43,z+.211*cos(j*PI/2)],[x+.265*sin(j*PI/2),0,z+.265*cos(j*PI/2)],.042,walnut);
    W(x,z,.604,.6,.61)
  }
  function book(x,y,z,i=0,r=0){
    const col=pick(books,i);
    B(x,y+.048,z,.55,.096,.38,col,r);B(x,y+.047,z+.009,.52,.065,.387,0xf9e3bb,r)
  }
  function openBook(x,y,z){
    for(let s of [-1,1]){
      B(x+s*.232,y+.074,z,.48,.064,.593,red,0,0,s*.193);
      B(x+s*.232,y+.122,z,.463,.063,.563,0xfff0d1,0,0,s*.193);
      for(let j=-3;j<=3;j++)B(x+s*.23,y+.155,z+j*.053,.342,.005,.012,0x885948,0,0,s*.193);
    }
  }
  function mug(x,y,z,r=.135,col=ivory){
    C(x,y+.028,z,r*1.47,.041,ivory);C(x,y+.046+r*.862,z,r*.77,r*1.72,col,r);
    C(x,y+.052+r*1.72,z,r*.9,.016,0x502d20);
    O(x+r*1.01,y+r+.029,z,r*.482,r*.447,r*.207,col)
  }
  // Inward-facing paper screens let the follow camera pass through the door.
  const front=picture('entry',({c,rect,gradient})=>{
    rect(0,0,1000,600,industrial?'#74878b':palace?'#663d37':'#845436');
    rect(0,58,1000,415,gradient('#91628c','#fc985e','#ffdf97'));
    for(let j=0;j<28;j++){
      const h=65+85*Math.sin(j*8)**2;
      rect(j*39,473-h,41,h,'#926167');
      for(let k=0;k<3;k++)rect(j*39+9+k*9,491-h,4,10,'#ffcd88')
    }
    const edge=industrial?'#30434f':palace?'#234c42':'#573324';
    for(let j=0;j<=8;j++){
      rect(j*125-5,45,10,446,edge);
      for(let k=1;k<4;k++)rect(j*125+k*31,58,2,411,edge)
    }
    for(let y of [49,112,313,467,552])rect(0,y,1000,11,edge);
    for(let j=0;j<8;j++)rect(j*125+7,490,111,45,industrial?'#56727c':'#ac7046');
    rect(421,121,158,61,edge);c.font='bold 29px sans-serif';c.fillStyle='#fff1d1';c.textAlign='center';c.fillText('나가는 곳',500,162)
  },0,H/2,5.99,12.08,H,PI);
  panes.push(front.material);
  B(0,-.145,0,12.4,.25,12.4,trim);
  const floorTones=rail?[0xa4afb1,0xb3bcbb,0xbec3bc]:industrial?[0xd8c5ae,0xccbeac,0xd5c7b7]:
    palace?[0xa5653d,0xad6f46,0x935239]:[0xb47751,0xb87d54,0xc0885e,0xc7946b];
  const count=industrial?12:24,tiles=industrial?12:4;
  for(let j=0;j<count;j++)for(let i=0;i<tiles;i++)
    B((i+.5)*12/tiles-6,-.011,12*(j+.5)/count-6,12/tiles-.012,.022,12/count-.014,pick(floorTones,i*3+j*7+Math.floor(random()*5)));
  B(0,H/2,-6,12.28,H,.22,wallColor);W(0,-6,12.3,.22,H);
  B(0,H+.095,0,12.3,.19,12.21,industrial?0xa69c97:palace?0x16483f:0xcd9b71);
  for(let side of [-1,1]){
    B(side*6,H/2,0,.22,H,12.1,wallColor);W(side*6,0,.22,12.1,H);
    for(let y of [.2,H-.21])B(side*5.858,y,0,.126,.37,12.02,trim);
    for(let j=0;j<4;j++)B(side*5.822,H*.5,-5.8+j*3.88,.172,H,.158,trim);
    if(!industrial&&!palace)for(let z of [-3.9,0,3.9])windowPanel(5.848*side,2.25,z,3.03,2.49,-side*PI/2);
  }
  for(let y of [.19,H-.19])B(0,y,-5.826,12,.38,.165,trim);
  for(let j=0;j<6;j++)B(0,H-.104,-5+j*2,11.95,.214,.18,trim);
  if(id==='cafe'){
    windowPanel(-4.256,2.5,-5.813,2.524,2.5);
    windowPanel(4.256,2.5,-5.813,2.524,2.5);
    B(0,2.928,-5.764,5.59,2.376,.225,walnut);
    S('달빛다방',0,3.55,-5.636,5.32,.887,0,'#20473f','#ffda96');
    S('밤 라테    5.0      ·      유자차    4.5\n핸드 드립    4.5      ·      소금빵    3.0',0,2.443,-5.636,5.32,1.191,0,'#20473f','#fff1cf');
    B(0,.697,-5.308,11.42,1.39,.95,oak);W(0,-5.308,11.42,.95,1.43);
    B(0,1.4,-5.302,11.62,.1,1.051,pale);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*1.12;
      B(x,.72,-4.816,1.044,1.212,.063,honey);O(x,.889,-4.757,.054,.054,.054,ink);
      if(i>2&&i<7)mug(x,1.468,-5.111,.13,pick(books,i));
      else vase(x,1.45,-5.196,.204,pick(books,i))
    }
    B(0,.555,-2.61,7.59,1.1,1.157,oak);W(0,-2.61,7.625,1.23,1.17);
    for(let j=-23;j<=23;j++)B(j*.16,.56,-2.006,.103,.922,.058,honey);
    B(0,.115,-2.025,7.64,.122,.131,walnut);
    B(0,1.144,-2.607,7.83,.146,1.32,pale);
    B(0,1.055,-1.978,7.81,.054,.115,gold);
    S('DALBIT    •    COFFEE',0,.623,-1.958,3.01,.481,0,'#6c3c2b','#ffe2af');
    for(let s of [-1,1]){
      hanging(s*2.71,-2.59,3.1,0x357167);plant(s*4.85,-3.36,1.51);
      for(let z of [.024,3.42]){
        const x=s*3.964;
        C(x,.78,z,.878,.112,honey);C(x,.35,z,.11,.75,ink);C(x,.057,z,.42,.104,ink);W(x,z,1.65,1.65,.855);
        mug(x-.37,.843,z+.105);mug(x+.27,.843,z-.308,.127,0x90ac9b);vase(x+.313,.848,z+.3,.101,0xe6ac4b);
        stool(x,z-1.1);stool(x,z+1.11,plum)
      }
    }
    // Laquered two-head espresso machine with steam wands.
    B(-2.53,1.646,-2.63,1.684,.865,.844,jade);B(-2.53,1.67,-2.19,1.529,.56,.061,ink);
    B(-2.53,1.298,-2.176,1.655,.102,.546,0xbfa098);B(-2.53,2.089,-2.633,1.781,.087,.927,gold);
    for(let i of [-1,1]){
      C(-2.53+i*.375,1.844,-2.105,.14,.188,gold);mug(-2.53+i*.375,1.35,-2.085,.115);
      R([-2.53+i*.37,1.775,-2.1],[-2.53+i*.56,1.775,-1.956],.032,walnut);
      O(-2.53+i*.419,2.004,-2.188,.053,.053,.025,0xffde8f,true)
    }
    for(let i=0;i<3;i++)mug(-3.02+.491*i,2.132,-2.62,.132,ivory);
    B(2.46,1.279,-2.502,2.113,.106,.922,walnut);
    for(let y of [1.342,1.716,2.086]){
      B(2.46,y,-2.502,2.03,.038,.883,0xe7ba7b);
      if(y<2)for(let j=0;j<4;j++)for(let k=0;k<2;k++){
        const x=1.715+j*.475,z=-2.737+.424*k;
        O(x,y+.1,z,.19,.12,.134,j%2?0xe7a14d:0xba692d);
        for(let a of [-1,1])O(x+.065*a,y+.188,z,.017,.039,.077,ivory)
      }
    }
    for(let x of [1.464,3.461])for(let z of [-2.92,-2.08])B(x,1.711,z,.058,.78,.05,gold);
    mug(-.59,1.22,-2.35,.152,jade);mug(.228,1.22,-2.315);S('주문',.965,1.414,-2.222,.65,.38,0,'#2b504b','#ffd685');
    rug(0,-.648,3.788,1.658,0x8b4236);
    // Slow, faint plumes above freshly poured cups.
    const steamTex=canvasArt(64,64,({c,rect})=>{
      const g=c.createRadialGradient(500,300,1,500,300,295);
      g.addColorStop(0,'rgba(255,247,222,.92)');g.addColorStop(1,'rgba(255,248,232,0)');
      rect(0,0,1000,600,g);
    });
    for(let j=0;j<8;j++){
      const puff=new T.Sprite(new T.SpriteMaterial({map:steamTex,transparent:true,depthWrite:false}));
      k.group.add(puff);
      k.tick(t=>{
        const v=(j*.25+t*.55)%1;
        puff.position.set((j<4?-.59:.228)+.05*sin(v*6+t),1.495+v*.461,-2.331);
        puff.scale.set(.15+v*.24,.177+v*.18,1);
        puff.material.opacity=.57*sin(PI*v);
      })
    }
  }
  if(id==='books'){
    function library(x,z,w,ry=0,rows=5){
      const wood=(a,y,d,width,h,deep,col)=>B(x+cos(ry)*a+sin(ry)*d,y,z-sin(ry)*a+cos(ry)*d,width,h,deep,col,ry);
      const high=rows*.604+.2;
      wood(0,high*.5,0,w,high,.58,walnut);
      W(x,z,Math.abs(cos(ry))*w+.57*Math.abs(sin(ry)),Math.abs(sin(ry))*w+.57*Math.abs(cos(ry)),high);
      for(let r=0;r<rows;r++){
        const y=.16+r*.604;
        wood(0,y,.18,w,.1,.57,honey);
        for(let a=-w*.5+.133;a<w*.5-.223;){
          const bw=.073+random()*.123,bh=.271+random()*.231;
          wood(a+bw/2,y+.056+bh/2,.348,bw,bh,.239,pick(books,Math.floor(201*random())));
          if(random()>.17)wood(a+bw/2,y+.11,.47,bw*.9,.018,.014,ivory);
          if(random()>.5)wood(a+bw/2,y+bh,.47,bw*.89,.012,.014,gold);
          a+=bw+.012
        }
      }
      wood(0,high,.099,w+.113,.111,.834,honey);
      for(let i=0;i<=2;i++)wood((i-1)*(w/2-.042),high/2,.355,.074,high,.267,oak)
    }
    for(let s of [-1,1]){
      library(s*3.742,-5.436,4.02);library(s*5.418,-1.756,4.67,-s*PI/2,4);
      library(s*5.418,3.432,4.14,-s*PI/2,3);
      plant(s*4.26,-3.765,.968);plant(s*3.74,4.25,1.22);
      hanging(s*2.774,-2.823,3.264,plum);
      for(let j=-1;j<=1;j++)book(s*3.76+j*.57,3.281,-5.246,j+2,.22*j);
      S(s<0?'소설과 산문':'시와 여행',3.875*s,3.779,-5.233,2.748,.683,0,'#8b452e','#ffdda7');
      desk(s*3.445,.475,1.655,2.961,.774);
      for(let i=0;i<3;i++)for(let q of [-1,1]){
        let n=2+Math.floor(random()*4);
        for(let j=0;j<n;j++)book(s*3.445+q*.357,.784+j*.097,.48+(i-1)*.791,4*i+q+j,.092*sin(j))
      }
    }
    windowPanel(0,2.634,-5.813,3.141,2.885);
    desk(0,-2.669,5.323,1.376,1.065,oak);
    S('소담책방',0,.817,-1.967,2.392,.622,0,'#31534a','#ffe9ac');
    openBook(0,1.09,-2.579);
    for(let i=0;i<4;i++)book(-1.57,1.075+i*.096,-2.628,i,.127*i);
    C(1.684,1.125,-2.672,.239,.082,gold);C(1.684,1.461,-2.672,.043,.669,gold);
    O(1.684,1.874,-2.672,.419,.177,.218,0x327955);G(1.684,1.738,-2.569,1.726);
    rug(0,1.1,3.77,5.496,0x984c38);stool(-1.691,-.713);
  }
  if(id==='palace'){
    const teal=0x286959;
    B(0,3.498,-5.63,8.33,4.917,.234,trim);B(0,3.498,-5.487,8.062,4.708,.104,gold);
    picture('palace',royalScreen,0,3.498,-5.413,7.896,4.573);
    for(let i=0;i<3;i++){
      const dep=3.434-i*.531;
      B(0,.132+i*.244,-5.43+dep/2,5.828-i*.608,.248,dep,red);
      B(0,.242+i*.244,-5.43+dep,5.928-i*.608,.046,.08,gold)
    }
    W(0,-3.76,5.86,3.46,.761);
    B(0,1.412,-4.16,2.136,1.55,.211,red);
    B(0,1.613,-4.013,1.894,1.01,.14,0x663238);
    B(0,1.591,-3.907,1.472,.69,.089,0xb93a24);
    B(0,1.132,-3.641,2.219,.269,1.034,gold);
    B(0,1.318,-3.629,1.665,.137,.925,red);
    for(let s of [-1,1]){
      for(let z of [-4,-3.282]){
        C(s*.991,1.226,z,.069,1.083,red);
        O(s*.991,1.833,z,.119,.158,.119,gold);
      }
      B(s*.991,1.667,-3.644,.125,.132,.863,gold);
      for(let i=0;i<5;i++)O(s*(.146+i*.145),1.806,-3.841,.069,.104,.046,gold);
      for(let z of [-4.73,.262,4.54]){
        const x=s*4.899;
        C(x,.216,z,.458,.432,0xa49e94,.417);C(x,2.856,z,.288,5.02,red,.237);
        for(let j=0;j<5;j++)C(x,4.861+j*.187,z,.32+j*.106,.172,[gold,teal,0xdb7043,0x48967d,red][j]);
        B(x,5.936,z,1.62,.292,.708,teal)
      }
      for(let z of [-2.33,2.188]){
        windowPanel(s*5.826,2.707,z,3.493,4.05,-s*PI/2);
        for(let j=-5;j<=5;j++)B(s*5.732,2.732,z+j*.274,.085,4.192,.056,red)
      }
      const x=s*3.47,z=-1.98;
      C(x,.135,z,.687,.239,walnut);C(x,1.177,z,.059,2.067,gold);
      C(x,.906,z,.69,1.265,s<0?0xdb5c57:0x397f82,.325);
      C(x,.315,z,.694,.075,gold,.674);
      C(x,1.563,z,.383,.14,plum,.326);
      C(x,1.86,z,.319,.532,s<0?0xffdd9e:0xf2d8c6,.39);
      for(let d of [-1,1]){
        R([x+d*.278,1.989,z],[x+d*.815,1.634,z],.17,ivory);
        R([x+d*.715,1.696,z],[x+d*.825,1.623,z],.179,s<0?red:teal);
        R([x+d*.245,2.113,z+.253],[x,1.776,z+.343],.038,s<0?red:jade);
      }
      B(x+.109,1.409,z+.414,.099,.784,.034,plum,0,0,.19);O(x,1.689,z+.367,.105,.083,.068,gold);
      S('한복',x,.175,z+.687,.834,.279,0,'#50342c','#f7d59c');W(x,z,1.707,1.354,2.2);
      for(let zz of [-3.126,1.521]){
        C(s*3.56,4.972,zz,.028,1.809,gold);O(s*3.56,3.913,zz,.423,.646,.423,0xffbe63,true);
        for(let a of [-1,1])C(s*3.56,3.913+a*.558,zz,.274,.109,red);
        G(s*3.56,3.893,zz+.372,2.671)
      }
    }
    for(let z of [-4.73,.262,4.54]){
      B(0,5.72,z,10.98,.39,.49,teal);
      for(let i=-15;i<=15;i++){
        B(i*.325,5.735,z+.252,.168,.167,.036,i%2?gold:0x81b497,0,0,PI/4);
        B(i*.325,5.735,z+.273,.075,.075,.03,i%2?red:ivory)
      }
    }
    rug(0,1.74,2.388,7.165,0xa52a2d)
  }
  if(id==='home'){
    windowPanel(2.367,2.668,-5.805,5.451,2.751,0,true);
    frame(3,-3.08,2.886,-5.769,3.316,1.918);
    hanging(-3.828,-1.416,3.176,0xca7849);hanging(1.988,1.699,3.239,0xc29e51);
    B(-3.861,.353,-3.488,3.225,.56,4.08,walnut);W(-3.861,-3.488,3.318,4.12,1.064);
    B(-3.861,.694,-3.488,3.164,.317,4.031,ivory);B(-3.861,.751,-5.459,3.308,1.51,.186,oak);
    B(-3.861,.954,-2.879,3.167,.236,2.912,0x6b928a);
    B(-3.861,1.115,-4.181,3.174,.126,.521,0xc4ddbe);
    for(let i=-3;i<=3;i++)B(-3.861+i*.411,1.081,-2.661,.035,.021,2.364,0xacc5b2);
    for(let s of [-1,1])O(-3.861+s*.712,1.059,-4.862,.68,.211,.398,ivory);
    desk(2.279,-4.896,4.765,1.324,.876);stool(2.61,-3.524);
    B(2.25,.932,-4.836,1.246,.066,.757,0x96999f);
    B(2.25,1.318,-5.16,1.246,.781,.064,ink,-.04);
    picture('laptop',poster(1),2.25,1.318,-5.119,1.132,.675,-.04);
    mug(3.385,.885,-4.59,.131,red);book(.818,.877,-4.813,2,.39);
    B(3.84,.436,.231,2.371,.662,1.715,0xb46646);
    B(3.895,.722,-.443,2.396,1.398,.354,0xbb7151);
    B(3.84,.804,.385,2.061,.136,1.178,0xd99166);
    for(let q of [-1,1]){
      B(3.84+q*1.084,.712,.186,.294,.721,1.656,0xb7684e);
      B(3.84+q*.529,1.036,-.021,.677,.691,.263,q===1?ivory:jade,0,-.17,.192*q)
    }
    W(3.84,.231,2.487,1.863,1.54);
    plant(-3.836,1.518,1.781,decor.plant||0);
    rug(0,1.121,4.755,4.93,pick([0xa45140,0x396c81,0xcb9139],decor.rug||0));
    desk(0,-2.271,2.935,1.065,.635,honey);openBook(-.387,.642,-2.216);mug(.713,.65,-2.221);
    plant(4.109,3.136,1.265);plant(4.188,-4.937,.53,0,.896);
  }
  if(id==='station'){
    // Seoul-inspired platform with lit route strip, platform screens and tactile paving.
    B(0,1.875,-4.405,12.033,3.752,2.429,0xbcc9c9);W(0,-4.276,12.04,3.807,4);
    B(0,.276,-3.162,12,.571,.153,0x3b495c);B(0,2.937,-3.152,12,.188,.104,0x36a881);
    B(0,3.466,-3.151,12,.214,.104,0x375563);
    for(let x of [-5.22,-3.073,0,3.073,5.22]){
      if(x===0||Math.abs(x)>5){
        for(let s of [-1,1]){
          const xx=x+s*.577;
          B(xx,1.728,-3.069,1.126,2.814,.132,0x9baeb3);B(xx,1.869,-2.981,.923,1.337,.076,ink);
          B(xx,1.869,-2.933,.818,1.251,.036,0x486376);
          B(xx,1.168,-2.903,1.065,.111,.049,0x30a27d)
        }
      }else{
        B(x,1.95,-3.067,3.275,1.662,.091,ink);B(x,1.95,-2.999,3.157,1.512,.057,0x47667a);
        for(let s of [-1,1]){
          R([x+s*1.139,1.199,-2.933],[x+s*1.139,2.692,-2.933],.036,0x9fa8a3);
          B(x+s*.76,1.856,-2.935,.077,1.528,.028,0x5b7888,0,0,-.53)
        }
      }
    }
    for(let j=-3;j<=3;j++)B(j*1.957,1.848,-2.289,.115,3.71,.121,0x334457);
    for(let y of [.192,1.212,3.442]){
      B(0,y,-2.284,12,.134,.142,0x375467);B(0,y+.061,-2.194,12,.027,.023,0x75bea9)
    }
    B(0,3.911,-2.316,12,.782,.298,0x263a4a);
    S('서울 산책선     •     SEOUL LOOP',0,3.899,-2.135,5.482,.688,0,'#193848','#e9fcfc',true);
    S('내리는 곳',-4.255,3.904,-2.162,2.023,.533,0,'#266855','#f5ffda');
    S('환승 통로',4.255,3.904,-2.162,2.023,.533,0,'#2c6b9f','#e9fcff');
    S('출입문',0,1.132,-2.127,1.525,.31,0,'#c0a225','#302117');
    for(let i=-11;i<=11;i++){
      B(i*.515,.017,-1.772,.504,.033,.542,0xf3b533);
      for(let j=-1;j<=1;j++)B(i*.515,.036,-1.772+j*.137,.416,.024,.055,0xefc059)
    }
    for(let s of [-1,1]){
      for(let z of [-.15,3.94]){
        const x=s*4.756;
        B(x,2.51,z,.735,5.015,.798,0xcbd8d6);W(x,z,.733,.8,5);
        for(let h of [.18,2.117,2.359,4.621])B(x,h,z,.762,.207,.831,h===2.117?0x158165:0x486476);
        S('서울\nSEOUL',x,1.595,z+.413,.576,.658,0,'#266652','#f3edd8')
      }
      for(let z of [-2.13,.86,3.976]){
        B(s*2.54,4.714,z,3.625,.1,.38,0x667d84);
        B(s*2.54,4.653,z,3.468,.046,.272,0xe9fffe,0,0,0,true)
      }
      for(let j=-1;j<=1;j++){
        const x=s*3.17+j*.698;
        B(x,.528,2.398,.678,.104,.627,0x357991);B(x,.812,2.105,.673,.651,.092,0x3d8999,0,-.132);
        C(x,.244,2.384,.077,.482,ink)
      }
      W(s*3.17,2.33,2.086,.733,1.177)
    }
  }
  if(id==='print'){
    for(let row=0;row<17;row++)for(let i=0;i<13;i++)
      B((i-6)*.914+(row%2)*.397,.223+row*.287,-5.871,.886,.267,.065,pick([0x9d5139,0x894636,0xb0704f,0xb86443],row*9+i*7));
    for(let s of [-1,1]){
      windowPanel(3.967*s,2.863,-5.796,2.875,3.131,0,true);
      for(let h of [4.11,4.381])R([s*5.704,h,-5.539],[s*5.704,h,5.85],.087,ink);
      for(let j=0;j<3;j++){
        const z=-3.662+j*3.717;
        frame(j+(s===1?1:0),s*5.774,2.675,z,2.315,2.584,-s*PI/2);
        B(s*4.94,.684,z,1.497,1.368,2.779,jade);W(s*4.94,z,1.56,2.779,1.49);
        B(s*4.94,1.41,z,1.664,.109,2.933,honey);
        for(let u=0;u<5;u++){
          const x=s*4.94,zs=z+(u-2)*.344;
          R([x-.54,1.588,zs],[x+.54,1.588,zs],.116,pick(books,u+j));
        }
      }
    }
    S('세운인쇄',0,3.811,-5.584,4.069,1.066,0,'#18383a','#fada9d');
    S('활판 인쇄   ·   엽서 제작',0,3.019,-5.563,3.797,.507,0,'#a23124','#fff0be');
    hanging(-2.801,-2.648,3.324,0x9d452e);hanging(2.801,-2.648,3.324,0x9d452e);
    B(0,.567,-3.082,5.563,1.086,1.877,0x245958);W(0,-3.082,5.666,1.99,2.492);
    B(0,1.164,-3.082,5.686,.116,1.991,0xbc9076);
    for(let s of [-1,1]){
      B(s*1.107,1.784,-3.097,.256,1.278,1.45,jade);
      B(s*1.107,2.41,-3.09,.381,.176,1.557,ink);
      for(let j=0;j<4;j++)B(s*1.416,.311+j*.205,-2.093,1.995,.173,.102,0x2d7066);
      for(let j=0;j<4;j++)B(s*1.416,.311+j*.205,-2.018,.415,.042,.117,gold)
    }
    for(let j=0;j<3;j++)R([-1.124,1.393+j*.34,-2.827],[1.124,1.393+j*.34,-2.827],.193,[0x4f4a56,0x1e3034,red][j]);
    for(let j=0;j<12;j++){
      const a=j*PI/6,d=PI/6;
      const pt=t=>[1.886+.69*cos(t),1.968+.69*sin(t),-2.704];
      R(pt(a),pt(a+d),.061,ink);
      if(j%2===0)R(pt(a),[1.886,1.968,-2.704],.032,gold)
    }
    O(1.886,1.968,-2.704,.161,.161,.171,red);
    B(-1.872,1.325,-2.903,.767,.204,1.096,ivory);
    for(let i=-1;i<=1;i++){
      B(.103*i,1.251,-2.223,1.45,.025,.618,ivory,.056*i);
      B(.103*i,1.271,-2.223,1.277,.012,.479,0xb14638,.056*i)
    }
    S('인쇄 중',0,.751,-2.023,1.156,.435,0,'#e3b56b','#692826');
  }
  if(id==='gallery'){
    B(0,H/2,-5.756,11.657,H,.14,0xe2dcd3);
    S('빛의 조각',0,4.171,-5.627,3.105,.72,0,'#efe7d8','#2d3541');
    for(let j=-1;j<=1;j++){
      const x=j*3.561;
      frame(j+1,x,2.452,-5.552,2.899,2.067);
      S(['노을','사이','밤의 능선'][j+1],x,1.094,-5.562,1.173,.341,0,'#faf5ee','#463d34');
    }
    for(let s of [-1,1]){
      for(let i=0;i<3;i++){
        const z=-3.202+i*3.682;
        frame(s===1?i:i+1,s*5.782,2.43,z,2.477,2.351,-s*PI/2);
        R([s*3.32,4.673,z-.472],[s*3.32,4.673,z+.482],.045,ink);
        C(s*3.32,4.425,z,.13,.428,ink,.11);C(s*3.32,4.211,z,.122,.032,0xfff1cf,.126,true);G(s*3.32,4.149,z,.934);
      }
      desk(3.728*s,1.631,1.151,3.292,.518,0xaf754c);plant(4.372*s,-3.531,1.292);
    }
    B(0,.593,-2.715,2.159,1.185,1.628,0xede2d2);W(0,-2.715,2.212,1.651,2.773);
    S('궤도     01',0,.813,-1.89,1.052,.302,0,'#f9f3ed','#38434e');
    for(let i=0;i<35;i++){
      const a=i*.279,r=.55+.21*sin(a*3);
      O(cos(a)*r,1.296+.047*i,sin(a)*r-2.718,.165,.157,.169,pick([0xb74133,0xcd6636,0xdd9c45,0x22666d],Math.floor(i/8)))
    }
    O(0,2.027,-2.718,.376,.376,.376,0xffd391,true);G(0,2.027,-2.378,2.173)
  }
  if(id==='gift'){
    for(let s of [-1,1]){
      for(let j=0;j<3;j++){
        const z=-3.743+j*3.786;
        const x=s*4.82;
        B(x,.473,z,1.398,.947,3.048,oak);B(x,.997,z,1.556,.164,3.124,pale);
        W(x,z,1.525,3.129,1.175);
        for(let i=0;i<6;i++){
          const a=z-.977+(i%3)*.969,q=x+s*(Math.floor(i/3)-.5)*.551;
          if(j===1){
            O(q,1.301,a,.196,.213,.193,pick(books,i));
            O(q,1.582,a,.237,.185,.178,ivory);
            for(let e of [-1,1]){
              O(q+.131*e,1.737,a,.092,.098,.071,ivory);
              O(q+.084*e,1.603,a+.164,.019,.034,.026,ink)
            }
          }else vase(q,1.081,a,.195+.042*cos(i*22),pick(books,i+2*j))
        }
      }
      hanging(s*2.738,-2.356,3.121,0xa74734);plant(s*3.023,3.53,1.279,1);
      windowPanel(4.531*s,2.661,-5.791,2.262,2.78);
      for(let n=0;n<3;n++){
        const x=s*(.595+.958*n);
        O(x,2.348,-5.59,.442,.442,.034,ink);O(x,2.348,-5.543,.182,.182,.04,pick(books,n+1));
        O(x,2.348,-5.485,.033,.033,.021,ivory)
      }
    }
    S('온점 소품실',0,3.654,-5.686,5.912,.989,0,'#7e382e','#ffdfa1');
    S('ONJEOM     •     VINTAGE',0,2.97,-5.679,5.912,.419,0,'#efba72','#622b2c');
    desk(0,-2.648,5.733,1.416,1.063);
    B(0,.579,-1.99,5.495,.733,.056,0x80513c);
    S('기억을 담은 작은 물건',0,.611,-1.933,3.462,.403,0,'#794b35','#ffe5b2');
    for(let i=0;i<5;i++){
      const x=-2.171+1.067*i;
      B(x,1.181,-2.474,.844,.207,.692,gold);B(x,1.232,-2.474,.777,.221,.652,walnut);
      if(i===0||i===4){
        O(x,1.626,-2.473,.325,.325,.325,0x9dd5c8);O(x-.096,1.789,-2.218,.099,.078,.054,0xdff9e4)
      }else if(i===2){
        B(x,1.619,-2.5,.736,.417,.431,ink);B(x,1.818,-2.5,.789,.121,.479,0xabaa96);
        R([x,1.605,-2.244],[x,1.605,-2.022],.179,walnut);O(x,1.605,-2.011,.144,.144,.036,0x516873)
      }else {
        vase(x,1.343,-2.502,.236,i===1?jade:0xbe5835)
      }
    }
    rug(0,.226,4.288,3.6,0x816085)
  }

  // One inexpensive, room-local contact shadow pass for all furniture. The
  // collision footprint is also the footprint of each ambient shadow.
  const shading=document.createElement('canvas');shading.width=shading.height=512;
  const g=shading.getContext('2d');

  for(const [a,b,x,z] of k.walls){
    const x0=(a+6)*512/12,y0=(b+6)*512/12,w=(x-a)*512/12,d=(z-b)*512/12;
    g.save();g.translate(x0+w/2,y0+d/2);g.scale(.64*w+9,.72*d+8);
    const spot=g.createRadialGradient(0,0,0,0,0,1);
    spot.addColorStop(0,'#170d22ec');spot.addColorStop(.46,'#281937aa');
    spot.addColorStop(.82,'#26132827');spot.addColorStop(1,'#26132900');
    g.fillStyle=spot;g.fillRect(-1,-1,2,2);g.restore()
  }
  const v=g.createRadialGradient(256,256,82,256,256,342);
  v.addColorStop(0,'#301c3400');v.addColorStop(1,'#301b348a');
  g.fillStyle=v;g.globalAlpha=.62;g.fillRect(0,0,512,512);
  const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shading),color:0x432b39,transparent:true,opacity:.66,depthWrite:false});
  const floor=new T.Mesh(new T.PlaneGeometry(12,12),shadeMat);
  floor.rotation.x=-PI/2;floor.position.y=.045;k.group.add(floor)
}
