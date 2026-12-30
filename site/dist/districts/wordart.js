import * as T from 'three';
import {diary} from '../journey.js';
import {face,brass,cream,wood,ink,planter,strand} from './streets.js';
import {haechi,sail,wordViews,neatWord} from './wordwalk.js';

const {PI,sin,cos}=Math;
const plum=0x5f2d44,red=0xc64640,jade=0x14757c,gold=0xffbc49,blue=0x29426b,flax=0xffe8ac;
const bright=[0xffe29d,0x98ffed,0xff947b,0xffcc60];
// A continuous five-peak landscape, printed one folding panel at a time.
function screen(g,w,h,panel){
  g.save();g.scale(w/200,h/500);g.translate(-panel*200,0);
  const sky=g.createLinearGradient(0,0,0,500);
  sky.addColorStop(0,'#193452');sky.addColorStop(.7,'#459d9d');sky.addColorStop(1,'#ffcf76');
  g.fillStyle=sky;g.fillRect(0,0,1000,500);
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()};
  circle(104,97,47,'#ffd994');circle(104,97,43,'#ff7256');circle(895,97,43,'#ffecb7');
  for(let i=0;i<48;i++)circle((i*173)%1000,24+117*(.5+.5*sin(i*7.8)),1+i%3,'#ffeec7');
  for(let i=-1;i<=5;i++){
    const x=i*200+100,y=110+60*Math.abs(i-2);
    for(let j=0;j<7;j++){
      g.beginPath();g.moveTo(x-216,480);g.bezierCurveTo(x-170,y+130,x-56,y+81,x,y+j*17);
      g.bezierCurveTo(x+26,y+62,x+126,y+110,x+209,480);
      g.fillStyle=['#144855','#269383','#186765'][j%3];g.fill();
      g.strokeStyle='#f4ce79';g.lineWidth=2;g.stroke()
    }
  }
  for(let j=0;j<4;j++)for(let x=(j%2)*42-84;x<1100;x+=84){
    circle(x,404+35*j,56,'#d2f7cb');circle(x,408+35*j,54,'#2f6d8b');
    circle(x,408+35*j,38,'#e1edbb');circle(x,412+35*j,36,'#155577')
  }
  g.restore()
}
function textPlate(k,p,v,u,y,z,w,h,defaultTitle,light,dark){
  // One canvas per streamed installation, redrawn only when its inscription
  // changes. Street kit disposal owns the mesh, texture and material.
  const image=document.createElement('canvas');image.width=768;image.height=256;
  const g=image.getContext('2d'),map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  mesh.position.set(...p.point(u,y,z));mesh.rotation.y=v.angle;k.group.add(mesh);
  let last;
  function draw(){
    const word=neatWord(diary.plazaWord)||defaultTitle;
    if(last===word)return;
    last=word;g.fillStyle=light;g.fillRect(0,0,768,256);
    g.strokeStyle=dark;g.lineWidth=5;g.strokeRect(12,12,744,232);
    g.lineWidth=2;g.strokeRect(20,20,728,216);
    for(const x of [38,730])for(const y of [38,218]){
      g.fillStyle='#ec8756';g.beginPath();g.arc(x,y,9,0,2*PI);g.fill()
    }
    g.textAlign='center';g.textBaseline='middle';
    g.font='900 132px "Noto Sans CJK KR", "Apple SD Gothic Neo", sans-serif';
    g.fillStyle=dark;g.fillText(word,384,122,663);map.needsUpdate=true
  }
  draw();k.tick(draw)
}
function light(p,u,y,v,color){
  p.cyl(u,y,v,.21,.51,color,.21,true);
  for(const d of [-1,1])p.cyl(u,y+.264*d,v,.188,.059,plum);
  p.cyl(u,y-.396,v,.047,.218,gold);
  p.glow(u,y,v,2.62,color)
}
function reading(k,p){
  for(let i=0;i<5;i++){
    const u=(i-2)*1.645,h=5.83-.3*Math.abs(i-2),v=-1.6-.233*(i%2);
    p.box(u,h/2,v,1.669,h,.252,plum);
    k.sign('오봉 병풍 '+i,...p.point(u,h/2,v+.14),1.563,h-.32,haechi.angle,null,null,true,
      (g,w,h)=>screen(g,w,h,i));
    p.box(u,h+.045,v,1.7,.082,.363,brass);
    for(const s of [-1,1])p.box(u+s*.803,h/2,v+.147,.039,h,.079,gold)
  }
  const sphere=new T.SphereGeometry(1,24,16);
  const fur=new T.MeshLambertMaterial({emissive:0xffda91}),mane=new T.MeshLambertMaterial({emissive:0x23bcbf});
  const oval=(u,y,v,w,h,d,c,m=false)=>k.shape(sphere,...p.point(u,y,v),w,h,d,c,haechi.angle,0,0,m);
  const brow=0x573448,peach=0xffb968,ivory=0xffecbf;
  // Curl each turquoise lock outwards around the face.
  for(let i=0;i<13;i++){
    const a=i*2*PI/13,u=1.809*cos(a),y=3.329+1.461*sin(a);
    oval(u,y,-.014,.489,.499,.545,i%2?jade:0x309d9d,mane);
    for(let j=0;j<11;j++){
      const point=t=>[u+cos(t*.524)*(.04+.019*t),y+sin(t*.524)*(.04+.019*t),.529-.001*t*t];
      p.rod(point(j),point(j+1),.028,0x72ffd7,true)
    }
  }
  oval(0,2.047,.03,1.43,1.25,1.098,peach,fur);
  oval(0,3.45,.5,1.68,1.37,1.134,0xffc975,fur);
  for(const s of [-1,1]){
    oval(s*1.479,4.55,.251,.423,.497,.395,peach,fur);
    oval(s*1.492,4.55,.512,.244,.303,.166,0xfc8c72);
    oval(s*.34,3.058,1.564,.45,.313,.218,ivory,fur);
    oval(s*1.038,3.134,1.381,.266,.145,.092,0xff8675);
    oval(s*.672,3.593,1.546,.162,.208,.082,brow,true);
    oval(s*.672-.047,3.651,1.625,.047,.057,.021,0xfffbda,true);
    for(let i=0;i<=5;i++)oval(s*(.388+.107*i),4.002+.108*sin(i*.67),1.43-i*.042,.114,.095,.099,ivory,fur);
    for(let i=0;i<8;i++){
      const pt=j=>[s*(1-cos(.354*j))*.188,3.093-sin(.354*j)*.156,1.79];
      p.rod(pt(i),pt(i+1),.021,brow)
    }
  }
  oval(0,3.215,1.789,.215,.133,.095,brow);
  for(let j=0;j<5;j++){
    const y=4.664+.172*j,r=.31-.05*j;
    p.cyl(0,y,.972-.075*j,r,.232,j%2?0xf0962a:gold,r-.043,true)
  }
  oval(0,4.452,1.313,.244,.197,.111,jade,mane);
  oval(0,4.466,1.406,.115,.1,.039,gold,true);
  // A bound book with stitched covers, page edges and gilded corners.
  for(const s of [-1,1]){
    const u=1.165*s;
    p.box(u,1.675,1.446,2.343,1.922,.318,red,0,0,.084*s);
    p.box(u,1.691,1.621,2.178,1.775,.048,gold,0,0,.084*s);
    p.box(u,1.69,1.652,2.101,1.676,.036,cream,0,0,.084*s);
    for(let j=0;j<4;j++)p.box(s*1.991,1.258+j*.292,1.704,.136,.052,.026,brass);
    oval(s*2.178,1.493,1.669,.391,.357,.27,peach,fur);
    for(let j=-1;j<=1;j++)oval(s*2.178+j*.161,1.447,1.899,.091,.105,.062,ivory,fur);
    p.cyl(s*3.276,1.764,0,.069,3.528,wood);p.box(s*3.276,3.587,0,.839,.095,.61,plum);
    light(p,s*3.276,3.185,.147,s<0?0xff9474:0xffc951);
    planter(p,3.84*s,1.343,.443,0xf39e7d,.228)
  }
  textPlate(k,p,haechi,0,1.744,1.735,3.547,1.187,'안녕 서울','#ffedae','#613347');
  k.tick((t,night)=>{fur.emissiveIntensity=.053+.34*night;mane.emissiveIntensity=.03+.23*night})
}
function boat(k,p){
  // A moon and a small junk above a scalloped sea of tiled waves. All
  // scenery is on the dry plaza, upstream of the recessed creek.
  const moon=new T.Shape();
  const a=1.246,r=2.533;
  moon.absarc(0,0,r,a,2*PI-a,false);
  const offset=.943,b=Math.atan2(r*sin(a),r*cos(a)-offset);
  moon.absarc(offset,0,Math.hypot(r*cos(a)-offset,r*sin(a)),-b,b-2*PI,true);
  moon.closePath();
  k.shape(new T.ExtrudeGeometry(moon,{depth:.142,bevelThickness:.035,bevelSize:.035,bevelSegments:2,curveSegments:44}),
    ...p.point(-1.272,3.692,-1.132),1,1,1,0xffdb83,sail.angle,0,.18,true);
  p.glow(-3.33,4.458,-1,7.77,0xffb450);
  for(let j=0;j<13;j++){
    const u=3.84*cos(j*2.4),y=4.418+1.57*sin(j*4.33),s=.051+.039*(j%3);
    p.box(u,y,-1.33,s,s*3.71,s,flax,0,0,0,true);
    p.box(u,y,-1.33,s*2.92,s,s,flax,0,0,0,true);
    if(j%2)p.glow(u,y,-1.29,1.25,0xffc460)
  }
  for(const side of [-1,1]){
    p.cyl(side*4.038,2.377,-1.532,.082,4.754,jade);
    p.ball(side*4.038,4.811,-1.532,.126,.188,.126,gold,true);
    strand(k,p.point(side*4.04,4.78,-1.532),p.point(.452,5.901,-.53),.679,8,bright,.109);
    for(let j=0;j<3;j++){
      const u=side*(3.694-.467*j),y=4.446-.363*j;
      p.rod([u,y,-1.53],[u,y-.78,-1.53],.013,ink);
      light(p,u,y-.794,-1.53,bright[(j+1+side)%4])
    }
    p.box(side*1.667,1.389,0,3.518,.873,1.864,plum,0,0,side*.179);
    for(let j=0;j<3;j++)p.box(side*1.676,1.248+.214*j,.939,3.46,.061,.072,j===1?red:gold,0,0,side*.179,true);
    p.box(side*1.68,1.875,-.003,3.558,.162,2.044,wood,0,0,side*.179);
    for(let j=0;j<5;j++){
      const u=side*(.48+.655*j);
      p.cyl(u,1.96+.125*j,.77,.047,.524,red);
      p.ball(u,2.244+.125*j,.77,.072,.072,.072,gold,true)
    }
    p.box(side*1.728,2.415,.76,2.898,.054,.073,gold,0,0,side*.179)
  }
  p.cyl(.452,3.712,-.521,.102,5.163,wood);
  p.ball(.452,6.34,-.528,.156,.156,.156,flax,true);
  p.box(1.169,5.944,-.512,1.357,.41,.077,red);
  p.ball(.914,5.95,-.455,.126,.127,.043,cream,true);
  const silk=new T.MeshLambertMaterial({emissive:0xdc6126,emissiveIntensity:.21});
  k.tick((t,night)=>{silk.emissiveIntensity=.104+night*.31});
  for(let j=0;j<7;j++){
    const w=4.381-.085*j-.016*j*j,y=2.578+.43*j;
    p.box(.452,y,-.019,w,.454,.101,j%2?0xe6894a:0xf09754,0,0,0,silk);
    p.box(.452,y-.207,.046,w+.254,.059,.089,plum);
    for(const s of [-1,1])p.box(.452+s*w*.471,y,.055,.084,.457,.074,gold,0,0,0,true)
  }
  p.box(.452,5.431,.046,3.345,.089,.092,plum);
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const u=.452+side*(.355+j*.344);
    p.box(u,2.779,.112,.18,.18,.019,flax,0,0,PI/4,true);
    p.box(u,2.779,.132,.103,.103,.018,j%2?jade:red,0,0,PI/4)
  }
  textPlate(k,p,sail,.452,3.889,.137,3.199,1.071,'달빛배','#fff1c0','#234967');
  for(let j=0;j<3;j++)for(let i=-5;i<=5;i++){
    const u=i*.731+(j%2)*.293,y=.88-.231*j+.148*sin(i*1.71+j),v=1.07+.316*j;
    p.ball(u,y,v,.576,.446,.334,[0x218b98,0x60bdba,0x17627b][j]);
    for(let n=0;n<6;n++){
      const pt=t=>[u+.414*cos(t*PI/6),y+.34*sin(t*PI/6),v+.267];
      p.rod(pt(n),pt(n+1),.034,j%2?cream:0x8fe2e2,true)
    }
  }
  const lamps=new T.Group(),mat=new T.MeshBasicMaterial({color:0xffec8a}),g=new T.OctahedronGeometry(.068);
  for(let i=0;i<27;i++)lamps.add(new T.Mesh(g,mat));
  lamps.position.set(...p.point(0,1,1.96));lamps.rotation.y=sail.angle;k.group.add(lamps);
  k.tick(t=>lamps.children.forEach((m,i)=>{
    m.position.set(3.97*sin(i*4.529+t*.082),.119+.11*cos(i)+.38*sin(i*3.3+1.14*t),.12*cos(i*2.224));
    m.scale.setScalar(.64+.46*sin(i+t*2.47))
  }))
}
export function wordArt(k,owns){
  for(const v of wordViews){
    const [x,z]=v.target;
    if(!owns(x,z))continue;
    const p=face(k,x,z,v.angle);
    p.box(0,.113,0,8.932,.224,4.543,v===sail?blue:jade);
    for(const d of [-1,1]){
      p.box(0,.156,2.274*d,8.93,.063,.047,gold,0,0,0,true);
      p.box(d*4.476,.156,0,.044,.063,4.564,gold,0,0,0,true);
      p.box(d*4.112,.924,-1.356,.157,1.81,1.51,wood);
      p.sign(v===sail?'달빛배':'책마당',d*4.201,.979,-1.356,1.471,.611,'#22565c','#fff2be',true,d*PI/2)
    }
    if(v===haechi)reading(k,p);else boat(k,p);
    k.pool(x,z,v.angle,15.83,12.32,0xffb470)
  }
}

// Cut-paper illustrations on the existing glass frontage. The lower ends
// stay above the arcade so no footprint or doorway changes.
function banner(g,w,h,i){
  const night=i%2,light='#ffe6a9',ink=night?'#303459':'#195064';
  g.save();g.scale(w/320,h/640);
  const sky=g.createLinearGradient(0,0,0,590);
  sky.addColorStop(0,night?'#403666':'#176c78');
  sky.addColorStop(.65,night?'#cb6777':'#6dc2b7');sky.addColorStop(1,'#fdb26f');
  g.fillStyle=sky;g.fillRect(0,0,320,640);
  const disc=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()};
  for(let j=0;j<36;j++)disc((j*113+i*57)%320,19+((j*87)%391),1+j%3,light);
  const moon=night?94:224;
  disc(moon,349,61,light);
  if(night)disc(moon+20,329,49,'#ae5f7a');
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,640);
    for(let x=0;x<326;x+=5)g.lineTo(x,429+50*j+31*cos(i+x*.021-j*3)+17*cos(x*.042+j));
    g.lineTo(320,640);g.fillStyle=[night?'#965071':'#3d8880',night?'#674769':'#276d71',ink][j];g.fill()
  }
  g.lineWidth=4;g.strokeStyle=light;g.strokeRect(11,11,298,618);
  g.fillStyle=light;g.font='bold 109px "Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText(['햇살','은행잎','윤슬','꽃잠','달빛','새벽','노을'][i],160,136,256);
  for(const d of [-1,1]){
    g.save();g.translate(160,560);g.scale(d,1);
    g.fillStyle=light;g.beginPath();g.moveTo(2,14);g.quadraticCurveTo(37,-10,97,-4);
    g.lineTo(97,-85);g.quadraticCurveTo(38,-98,2,-64);g.fill();
    g.strokeStyle=ink;g.lineWidth=3;
    for(let j=0;j<3;j++){g.beginPath();g.moveTo(18,-48+j*16);g.quadraticCurveTo(41,-67+j*16,81,-64+j*16);g.stroke()}
    g.restore()
  }
  g.restore()
}
export function bookWall(k,f,s,angle,owns){
  if(f.id!==233400||s.x!==6865.6||s.z!==2066.1||s.l<91)return false;
  for(let i=0;i<7;i++){
    const t=(i+.5)/7,x=s.x+t*s.dx,z=s.z+t*s.dz;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle),y=10.47+.79*(i%2);
    p.box(0,y,.242,6.087,12.102,.13,plum);
    k.sign('세종대로 걸개 '+i,...p.point(0,y,.332),6,12,angle,null,null,true,(g,w,h)=>banner(g,w,h,i));
    for(const d of [-1,1]){
      p.box(0,y+6.082*d,.282,6.468,.138,.24,brass);
      p.ball(d*3.233,y-6.082,.282,.124,.124,.124,flax,true);
      p.box(d*2.83,y-6.42,.32,.125,.587,.152,red)
    }
    p.box(0,y-6.183,.392,5.97,.071,.107,flax,0,0,0,true);
    p.glow(0,y-6.242,.526,3.267,0xffd27d)
  }
  return true
}
