import * as T from 'three';
import {face,brass,iron,ink,cream,strand} from './streets.js';
import {typewriter,keyAngle} from './bangsan.js';
import {diary,el,btn,save,textInput,collect} from '../journey.js';

const sample=['서울의 저녁을 보내요','내일 또 여기서 만나','바람 좋은 날의 우리'];
export function composeLine(ctx,open){
  const panel=ctx.modal('하늘에 편지 쓰기','skyLetter','열두 글자까지 적을 수 있어요. 타자기에 걸린 편지는 이 브라우저에만 남아요.');
  const note=textInput(panel,'나에게 남기는 한 줄',diary.skyLine||sample[0],12);
  const list=el('div','','row');panel.append(list);
  for(const s of sample)btn(s,()=>{note.value=s},list,'mini');
  btn('타자기에 걸고 사진 찍기',()=>{
    const prev=diary.skyLine;
    diary.skyLine=note.value.trim().replace(/\s+/g,' ')||sample[0];
    if(!save()){diary.skyLine=prev;ctx.toast('편지를 저장할 공간이 부족해요.');return}
    collect('을지로 하늘 타자기 · '+diary.skyLine);
    ctx.close();open()
  },panel,'main')
}

function paper(k,p){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;
  const g=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const page=new T.Mesh(new T.PlaneGeometry(7.94,4.948),new T.MeshBasicMaterial({map}));
  page.position.set(...p.point(0,6.11,-.793));page.rotation.y=keyAngle;k.group.add(page);
  let prev;
  function redraw(){
    const note=diary.skyLine||sample[0];
    if(note===prev)return;
    prev=note;
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const text=(t,x,y,h,c,w)=>{
      g.textAlign='center';g.font='bold '+h+'px "Noto Serif CJK KR",serif';g.fillStyle=c;g.fillText(t,x,y,w)
    };
    rect(0,0,1024,640,'#fff2cd');
    for(let i=0;i<52;i++)rect(i*20,0,13,16,i%2?'#dc6b61':'#3e8188');
    for(let i=0;i<6;i++)rect(40,158+i*76,944,2,'#daae93');
    for(let i=0;i<12;i++)for(const x of [18,1006]){
      g.beginPath();g.arc(x,55+i*50,8,0,Math.PI*2);g.fillStyle='#ac8872';g.fill()
    }
    text('서울    ·    을지로16길',512,113,59,'#b23b47',790);
    text(note,512,307,94,'#293955',911);
    g.beginPath();g.arc(724,527,120,0,Math.PI*2);g.fillStyle='#f07c65';g.fill();
    for(let j=0;j<3;j++){
      g.beginPath();g.moveTo(0,640);
      for(let x=0;x<=1040;x+=8)g.lineTo(x,508+j*49+53*Math.sin(x/145+j*2.72)+12*Math.cos(x/36));
      g.lineTo(1040,640);g.fillStyle=['#84b3a9','#3d737e','#224254'][j];g.fill()
    }
    rect(323,376,6,152,'#224254');rect(313,410,27,47,'#224254');rect(298,404,57,18,'#224254');
    for(let i=0;i<28;i++)rect(i*37,592-(i*13%42),34,104,'#224254');
    for(let i=0;i<87;i++)rect(7+i*193%1000,601+i*27%34,9,6,'#ffc58f');
    map.needsUpdate=true
  }
  redraw();k.tick(redraw)
}

function airplane(k,p,i){
  const g=new T.BufferGeometry(),v=[],colors=[];
  for(const s of [-1,1]){
    const tip=[0,.06,1.63],fold=[s*.28,.169,-.93];
    v.push(...tip,...fold,s*1.335,.354,-1.167,...tip,0,-.374,-.947,...fold);
    for(let a=0;a<6;a++)colors.push(...new T.Color(a<3?(i%2?0xffcd9b:0xffefc8):0xff8976).toArray())
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const piece=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  k.group.add(piece);piece.scale.setScalar(.57+.15*(i%3));
  k.tick(t=>{
    const a=t*.268+i*Math.PI/3;
    piece.position.set(...p.point(8.78*Math.cos(a),8.45+1.881*Math.sin(a*2+i)+i*.34,5.17*Math.sin(a)));
    piece.rotation.set(.121*Math.sin(a),keyAngle+Math.atan2(-8.78*Math.sin(a),5.17*Math.cos(a)),.327*Math.cos(2*a),'YXZ')
  })
}

export function skyLetter(k,owns){
  const [x,z]=typewriter.target;
  if(!owns(x,z))return;
  const p=face(k,x,z,keyAngle),teal=0x26797b;
  p.box(0,.387,.562,10.112,.773,5.07,0x26334d);
  p.box(0,.847,.562,10.136,.182,5.088,brass);
  p.box(0,1.368,.562,10.152,.92,5.051,teal);
  p.box(0,1.832,.931,9.132,.393,4.122,ink);
  for(const s of [-1,1]){
    p.box(s*4.856,1.76,.813,.468,.865,4.568,teal);
    p.box(s*4.755,2.622,-.922,.63,1.753,1.528,teal);
    p.box(0,1.33+s*.313,3.102,9.686,.054,.093,0xffbe74,0,0,0,true);
    p.rod([s*4.818,3.452,-.938],[s*5.537,3.452,-.938],.116,brass);
    p.rod([s*5.422,3.452,-.938],[s*5.898,3.452,-.938],.413,ink)
  }
  p.rod([-4.647,3.488,-.932],[4.647,3.488,-.932],.519,ink);
  p.box(0,2.687,-.68,9.577,1.214,1.51,teal);
  p.sign('을 지 로    하 늘 타 자 기',0,2.71,.119,7.366,.903,'#155564','#ffe1a1',true);
  p.box(0,6.118,-.882,8.072,5.021,.125,cream);paper(k,p);
  for(let row=0;row<3;row++)for(let j=0;j<12;j++){
    const u=(j-5.5)*.695,v=.527+row*.694,y=2.302-.1*row;
    p.cyl(u,y-.179,v,.098,.321,brass);
    p.cyl(u,y,v,.291,.195,brass);
    p.cyl(u,y+.11,v,.249,.068,j%5===row?0xff7264:cream,.249,true);
    p.box(u,y+.151,v,.171,.014,.073,ink);
    if((row+j)%3!==0)p.box(u+.047,y+.151,v+.053,.061,.014,.158,ink)
  }
  p.box(0,2.095,2.635,5.161,.2,.37,cream);
  for(const s of [-1,1]){
    p.rod([4.322*s,2.733,.031],[4.322*s,2.733,.226],.434,brass);
    p.rod([4.322*s,2.733,.227],[4.322*s,2.733,.269],.31,ink);
    p.rod([4.322*s,2.733,.269],[4.322*s,2.733,.302],.112,cream,true);
    for(let j=-1;j<=1;j++)p.box(4.723*s,1.369+j*.122,3.119,.435,.042,.027,brass)
  }
  for(let i=0;i<6;i++)airplane(k,p,i);
  for(const side of [-1,1]){
    const u=side*4.967;
    p.cyl(u,3.325,-1.597,.062,6.65,brass);
    p.ball(u,6.859,-1.597,.294,.337,.294,0xffce6d,true);
    p.glow(u,6.871,-1.597,3.258,0xffb45c);
    strand(k,p.point(u,6.65,-1.597),p.point(4*side,8.586,-.79),.515,7,[cream,0xff8c61],.084)
  }
  k.pool(x,z,keyAngle,22,17,0xff9873)
}
