// Individual shopfronts fitted to the west lane booths and the three
// storefronts opposite the whale. The original building footprints stay put.
import {ink,wood,brass,cream} from './streets.js';

const shops=[
 [5008.5,0,'보름달 떡방',3],[5027.9,0,'귀쫑긋 서점',4],[5040.5,0,'분홍실 수선',7],
 [5051.7,0,'달조각 필름',10],[5072.3,0,'구름 화원',8],[5083.5,0,'산토끼 과자점',3],
 [5092.4,0,'풀잎 음반',2],[5107,0,'별사탕 문구',5],[5104.1,0,'달맞이 화실',9],
 [5121.5,1,'다람쥐 문방구',5],[5128.6,1,'단풍 우체국',9],[5142.5,1,'여우빵',3],
 [5143.9,1,'소풍 옷장',6],[5160,1,'꼬리별 다과',3],[5167.3,1,'여우비 사진관',10],
 [5180.5,1,'숲속 기타',1],[5197.2,1,'가을밤 극장',11],[5217.3,1,'솔방울 책방',4],
 [5221.2,2,'푸른달 음반',0],[5239.2,2,'물결 서점',4],[5250.9,2,'파도 제과',3],
 [5263.2,2,'돛단배 의상실',7],[5274.4,2,'수평선 극장',11],[5287.6,2,'소라껍질 화실',9]
];
export const lanternShops=new Map(shops.map(([x,i,name,n],j)=>[x,{i,name,n,j,seed:j,customSign:true}]));
const dyes=[['#86355e','#ffabbd','#ffedc2'],['#893b2b','#ffa453','#ffebac'],['#21476a','#75dcec','#daf9f3']];
const toColor=c=>parseInt(c.slice(1),16);

// Print the same mark on a brass-edged shop blade and its illustrated poster.
export function lampMark(g,w,h,i,poster){
  const [bg,paper,light]=dyes[i];
  g.save();g.scale(w/240,h/(poster?328:240));
  const oval=(x,y,rx,ry,c,r=0)=>{
    g.beginPath();g.ellipse(x,y,rx,ry,r,0,Math.PI*2);g.fillStyle=c;g.fill()
  };
  const triangle=(x,y,b,h,c)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(x-b,y+h);g.lineTo(x+b,y+h);g.fillStyle=c;g.fill()
  };
  if(poster){
    g.fillStyle=bg;g.fillRect(0,0,240,328);g.strokeStyle=paper;g.lineWidth=4;g.strokeRect(8,8,224,312);
    g.fillStyle=paper;
    for(let j=0;j<8;j++)oval(26+j*27,294+Math.sin(j)*8,5,5,light)
  }
  oval(120,120,112,112,light);oval(120,120,105,105,bg);
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5;oval(120+95*Math.cos(a),120+95*Math.sin(a),3.4,3.4,paper)
  }
  const dark='#472434';
  for(const d of [-1,1]){
    if(i===0){
      oval(120+30*d,94,18,53,light,.17*d);oval(120+30*d,89,10,38,paper,.17*d)
    }else if(i===1){
      triangle(120+49*d,54,31,68,paper);triangle(120+49*d,68,18,43,'#c45546')
    }else{
      oval(120+13*d,65,8,18,paper,d*.84);oval(120+d*64,143,15,26,paper,d*.64)
    }
  }
  oval(120,131,67,54,i?paper:light);
  if(i===2)oval(120,160,54,25,light);
  for(const d of [-1,1]){
    if(i===1)oval(120+d*32,158,36,24,light,-.24*d);
    oval(120+d*29,130,7,9,dark);oval(118+d*29,127,2.5,3,'#fff');
    oval(120+d*43,144,10,6,'#ed7f72')
  }
  oval(120,143,6,4,dark);
  if(poster){
    g.textAlign='center';g.font='bold 25px "Noto Sans CJK KR",sans-serif';g.fillStyle=light;
    g.fillText(['달토끼의 밤','단풍여우 길','고래의 바다'][i],120,267,196)
  }
  g.restore()
}

export function lanternFront(k,p,angle,w,goods,depth){
  const {i,j,name,n}=goods,[bg,paper,light]=dyes[i],tone=toColor(paper);
  const edge=w*.409,side=j%2?1:-1;
  p.sign(name,0,2.94,.273,w-.31,.791,j%4?bg:light,j%4?light:bg,true);
  const u=side*edge;
  p.box(u,4.26,.762,.085,.077,1.61,ink);
  p.rod([u,4.241,.98],[u,3.816,.98],.031,brass);
  for(const d of [-1,1])k.sign('등불 가게 '+i,...p.point(u+d*.033,3.572,.98),1.224,1.224,angle+d*Math.PI/2,null,cream,true,(g,w,h)=>lampMark(g,w,h,i,false));
  p.glow(u,3.56,1,2.26,tone);
  if(depth&&j%3!==1){
    // Side posters face into the tiny passages separating the booths.
    for(const s of [-1,1]){
      const x=s*(w/2+.089);
      p.box(x,1.966,-depth*.5,.113,2.97,2.23,wood);
      k.sign('등불 포스터 '+i,...p.point(x+s*.063,1.966,-depth*.5),2.085,2.85,angle+s*Math.PI/2,null,cream,false,(g,w,h)=>lampMark(g,w,h,i,true));
      p.box(x+s*.114,3.47,-depth*.5,.412,.127,2.34,ink);
      p.box(x+s*.169,3.391,-depth*.5,.141,.048,2.146,tone,0,0,0,true)
    }
  }
  if(j%3===1){
    // Short patterned curtains frame the entrance without crossing the door.
    for(const s of [-1,1])for(let t=0;t<4;t++){
      const a=s*(.842+(t+.5)*(w-1.84)/8);
      p.box(a,2.121,1.043,(w-1.96)/8,.471,.032,toColor(bg));
      p.box(a,1.973,1.067,.14,.14,.025,tone,0,0,.785,true)
    }
  }
  for(const s of [-1,1]){
    const a=s*(w+1.81)/4;
    p.box(a,2.217,.328,(w-1.98)*.5,.049,.31,brass);
    for(const d of [-1,0,1]){
      const x=a+d*.412;
      if(n===3){
        p.ball(x,2.34,.37,.146,.111,.126,0xf9cf80);
        for(const q of [-1,1])p.ball(x+.061*q,2.431,.36,.034,.079,.028,0xf0ad75)
      }else{
        p.cyl(x,2.331,.366,.078,.18,d?tone:cream,.094,true);p.cyl(x,2.443,.366,.061,.05,wood)
      }
    }
  }
}
