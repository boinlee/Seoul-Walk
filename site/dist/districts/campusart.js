// Painted on the existing walls, with no new footprint. The sign atlas
// provides mipmaps, padding and disposal when the street block unloads.
import {face,iron,brass} from './streets.js';

export const murals=[
  {name:'동교동 별고래',key:'whalewall',spot:[2753.06,3667.02],target:[2760.2,3676.7],wall:[6146200,2762,3673.1],
    span:8.15,pitch:-.086,radius:7.2,grove:true,mural:true,button:'별고래 사진 찍기',view:'신촌로를 헤엄치는 밤'},
  {name:'이대 배꽃길',key:'pearwall',spot:[3794.3,3481.6],target:[3804.85,3480.75],wall:[18984500,3801.4,3477.7],
    span:9.34,pitch:-.104,radius:7.2,grove:true,mural:true,button:'배꽃 사진 찍기',view:'바람에 실린 봄 편지'}
];
export const muralStarts=murals.map(({key,name,spot:[x,z],target:[a,b],pitch})=>[key,name+' 벽화',x,z,Math.atan2(x-a,z-b),pitch]);
function paint(g,w,h,spring){
  g.save();g.scale(w/900,h/600);
  const dot=(x,y,r,c,ry=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,Math.PI*2);g.fill()};
  const line=(color,width,...points)=>{
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(points[0],points[1]);
    for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);g.stroke()
  };
  const sky=g.createLinearGradient(0,0,0,580);
  const palette=spring?['#30676d','#77abb0','#ffd785']:['#22244d','#5f589c','#f6817a'];
  palette.forEach((c,i)=>sky.addColorStop(i*.5,c));
  g.fillStyle=sky;g.fillRect(0,0,900,600);
  const pale='#fff0c8',navy=spring?'#245163':'#272541';
  for(let j=0;j<83;j++)dot(j*97%900,j*63%305,1+j%3,pale);
  dot(spring?278:663,174,109,'#ffda8d');
  for(let j=0;j<3;j++){
    g.fillStyle=['#d88988','#895278',navy][j];g.beginPath();g.moveTo(0,600);
    for(let x=0;x<=900;x+=10)g.lineTo(x,379+j*51+34*Math.sin(.011*x+j)+34*Math.sin(x*.018-j));
    g.lineTo(900,600);g.fill()
  }
  for(let i=0;i<47;i++){
    const x=20*i,top=438+(i*43)%83;
    g.fillStyle=navy;g.fillRect(x,top,23,600-top);g.fillStyle='#ffbf71';
    for(let j=0;j<4;j++)if((j+i)%3)g.fillRect(x+9,top+12+j*17,7,8)
  }
  if(!spring){
    // A whale and a constellation drawn in two blue inks.
    g.save();g.translate(415,287);g.rotate(-.207);
    const whale=new Path2D('M-278 1 Q-303 -132 -134 -141 C36 -156 91 -19 236 -11 Q242 -92 330 -90 Q316 -18 270 5 Q317 29 329 86 Q237 71 231 23 Q71 110 -157 99 Q-266 93 -278 1');
    g.fillStyle='#244565';g.fill(whale);g.strokeStyle=pale;g.lineWidth=6;g.stroke(whale);g.clip(whale);
    g.fillStyle='#83d8cd';g.beginPath();g.moveTo(-290,-17);g.bezierCurveTo(-220,56,5,93,243,18);g.lineTo(360,148);g.lineTo(-300,160);g.fill();
    dot(-180,-15,12,pale);dot(-178,-17,7,navy);
    for(let j=0;j<44;j++)dot(j*53%391-226,-124+j*23%81,j%5+1,'#8ecfcd');
    g.restore();
    line(pale,4,323,212,382,188,460,229,518,198,581,244);
    for(const [x,y] of [[323,212],[382,188],[460,229],[518,198],[581,244]])dot(x,y,8,'#ffda8d')
  }else{
    // Pear boughs and a folded letter above the rooftops.
    line('#422c44',26,933,55,789,192,624,225,501,333);
    line('#422c44',12,787,188,672,120,534,107,436,53);
    for(let j=0;j<24;j++){
      const x=j<11?477+34*j:526+31*(j-11),y=j<11?76+j*9+32*Math.sin(j*3.59):306-(j-11)*11+41*Math.sin(j*2.41);
      g.save();g.translate(x,y);g.rotate(j);
      dot(3,-31,19,'#395d48',32);
      for(let i=0;i<5;i++){g.rotate(Math.PI*.4);dot(0,-19,12+j%5,j%2?'#fff7df':'#ffd6cf',19)}
      dot(0,0,8,'#ed985e');g.restore()
    }
    g.save();g.translate(287,310);g.rotate(-.213);g.fillStyle=pale;g.fillRect(-105,-64,210,128);
    line('#b8534e',4,-105,-64,0,10,105,-64);dot(0,8,22,'#b8534e');g.restore();
    for(let j=0;j<25;j++)dot(53+j*41%784,90+j*71%329,3+j%4,pale,9)
  }
  g.fillStyle=pale;g.font='bold 35px serif';g.fillText(spring?'배꽃길  ·  봄 편지':'동교동  ·  별고래',42,566);
  g.restore()
}
const paintedWalls=new Set(murals.map(m=>m.wall[0]));
export function wallPicture(k,f,line,angle,owns,occupied){
  if(!paintedWalls.has(f.id))return false;
  const index=murals.findIndex(({wall:[id,x,z]})=>f.id===id&&line.x===x&&line.z===z);
  if(index<0)return false;
  const [x,z]=murals[index].target;
  if(!owns(x,z))return true;
  const p=face(k,x,z,angle),w=line.l-.34,h=w*.657;
  p.box(0,h/2+.36,.121,w+.21,h+.204,.218,iron);
  k.sign(murals[index].name,...p.point(0,h/2+.36,.239),w,h,angle,null,null,false,(g,W,H)=>paint(g,W,H,index===1));
  for(let j=-1;j<=1;j++){
    const u=w*.343*j;
    p.rod([u,h+.397,.12],[u,h+.611,.665],.043,iron);
    p.cyl(u,h+.571,.677,.175,.155,brass,.091);
    p.ball(u,h+.483,.677,.12,.052,.102,0xffebba,true);
    p.glow(u,h+.42,.691,1.972,0xffbc84)
  }
  k.pool(x,z,angle,w,5.3);
  occupied.push([x,z]);return true
}
