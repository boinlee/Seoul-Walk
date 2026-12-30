// Displays use the existing window recess. Keep the glass line under 36 cm
// in this narrow section of the mapped lane.
import {cream,wood,brass,iron,ink} from './streets.js';
import {streetPrint} from './tramprint.js';
const jade=0x22615c,ruby=0xa7333b,clay=0xb16135;
const paper='#ffe6ac',dark='#392b43',red='#b43e3e',mint='#237679';
function painted(k,p,a,id,u,y,v,w,h,draw){
  k.sign('새문안 진열 '+id,...p.point(u,y,v),w,h,a,null,null,true,(g,W,H)=>{
    g.save();g.scale(W/200,H/270);
    const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const oval=(x,y,r,h,c)=>{
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,Math.PI*2);g.fill()
    };
    const text=(name,y,size,c)=>{
      g.font='bold '+size+'px serif';g.fillStyle=c;g.textAlign='center';g.fillText(name,100,y,180)
    };
    draw(g,box,oval,text);g.restore()
  })
}
function comic(k,p,a,u,y,w,i){
  const sky=['#df6c57','#338e91','#544675','#ea9c41','#4a77a2','#b74e70'][i];
  p.box(u,y,.248,w+.017,w*1.38,.078,wood);
  painted(k,p,a,'만화 '+i,u,y,.291,w,w*1.35,(g,box,oval,text)=>{
    box(0,0,200,270,paper);box(6,6,188,258,sky);
    for(let j=0;j<15;j++)oval(15+j*12,40+((j*67)%159),3,4,paper);
    oval(i%2?117:84,142,70,70,'#ffce65');
    const c=i%3===1?paper:dark;
    if(i%3===1){
      for(const x of [75,125]){oval(x,123,17,49,c);oval(x,122,8,35,'#ef997a')}
    }else for(const x of [58,142]){
      g.beginPath();g.moveTo(x-17,162);g.lineTo(x,94);g.lineTo(x+26,157);g.fillStyle=c;g.fill()
    }
    oval(100,168,64,53,c);
    for(const x of [74,126])oval(x,166,6,10,i%3===1?dark:paper);
    oval(100,180,6,4,'#ff8663');box(53,206,94,13,red);
    text(['우주 탐정','달토끼','골목 대장','가을 소풍','구름 여행','낭만 극장'][i],48,33,paper);
    text('제 '+(i+1)+' 권',250,21,paper)
  })
}
function calendar(k,p,a,u,month){
  p.box(u,1.344,.223,1.042,1.436,.033,wood);
  painted(k,p,a,'달력 '+month,u,1.344,.253,1.004,1.395,(g,box,oval,text)=>{
    box(0,0,200,270,'#fff1cf');streetPrint(g,200,108,month-10);
    text(month+'월',146,35,red);
    for(let i=1;i<=31;i++){
      if(month===11&&i===31)break;
      const d=i+[3,6,1][month-10],x=21+(d%7)*26,y=163+Math.floor(d/7)*18;
      if(i===15)oval(x,y,9,9,'#ffb873');
      g.font='bold 15px sans-serif';g.fillStyle=d%7?dark:red;g.fillText(i,x,y+5)
    }
  });
  for(let i=-3;i<=3;i++)p.box(u+i*.127,2.035,.287,.025,.097,.022,brass)
}
function cups(p,u,y,color){
  p.cyl(u,y+.019,.275,.123,.027,cream);
  p.cyl(u,y+.101,.275,.077,.143,color,.095);
  p.cyl(u,y+.174,.275,.079,.008,wood);
  p.ball(u+.096,y+.112,.269,.045,.041,.027,color)
}
export function shopGlass(k,p,a,name,mid,span,side){
  if(name==='서울도시건축센터'||name==='한옥 모형실'){
    // Glazed architectural models at the west entrance to the exhibition.
    p.box(mid,.726,.242,span,.231,.183,wood);
    for(let i=-1;i<=1;i++){
      const x=mid+i*span*.303,y=.861+(i?.318:.51);
      p.box(x,y-.172,.231,.829,.357,.055,cream);
      for(let j=-2;j<=2;j++)p.box(x+j*.189,y-.176,.271,.039,.377,.037,ruby);
      for(let j=0;j<6;j++)p.box(x,y+.053*j,.272,1.068-.123*j,.059,.106,ink);
      for(const s of [-1,1])p.box(x+s*.474,y+.037,.299,.222,.067,.085,iron,0,0,.357*s)
    }
    p.sign(side<0?'한옥 모형전':'서울의 지붕',mid,1.88,.25,span*.676,.341,'#783432',paper,true)
  }else if(['골목 산책 안내','마을 지도','돈의문 마을안내소'].includes(name)){
    const i=name==='골목 산책 안내'?0:name==='마을 지도'?2:1;
    const width=Math.min(span-.12,2.639);
    k.sign('돈의문 안내창 '+i,...p.point(mid,1.395,.22),width,1.346,a,null,null,true,(g,w,h)=>streetPrint(g,w,h,(i+(side>0?1:0))%3));
    p.box(mid,.709,.251,span,.081,.129,brass);
    p.sign(side<0?'돈의문 전차길':'381  ·  승차권',mid,.851,.277,1.729,.261,'#225550',paper,true)
  }else if(name==='서울 시계점'){
    for(const s of [-1,1]){
      const x=mid+s*span*.227;
      p.box(x,1.355,.25,.894,1.442,.083,s===side?wood:jade);
      p.rod([x,1.473,.317],[x,.927,.317],.019,brass);
      p.rod([x,.953,.315],[x,.953,.353],.127,brass);
      for(const [r,v,c] of [[.407,.309,brass],[.359,.322,cream]])p.rod([x,1.587,v-.017],[x,1.587,v],r,c);
      for(let j=0;j<12;j++){
        const angle=j*Math.PI/6;
        p.ball(x+.294*Math.cos(angle),1.587+.294*Math.sin(angle),.334,.021,.021,.014,ink)
      }
      p.rod([x,1.587,.345],[x+.166*s,1.691,.345],.018,ink);
      p.rod([x,1.587,.345],[x-.11*s,1.587+.211*side,.345],.013,ruby)
    }
  }else if(name==='새문안 만화방'){
    for(let i=0;i<6;i++)comic(k,p,a,mid+(i-2.5)*span/6,1.189,.145*span,(i+(side>0?3:0))%6);
    p.box(mid,.802,.25,span,.083,.157,wood);
    p.sign(side<0?'이번 주 신간':'한 권씩 빌려가세요',mid,1.879,.229,2.055,.314,'#8a2c39',paper,true)
  }else if(name==='달력 가게'){
    for(let i=-1;i<=1;i++)calendar(k,p,a,mid+i*span*.311,side<0?11+i:11-i)
  }else if(name==='별빛 문방구'){
    for(let i=-3;i<=3;i++){
      const x=mid+i*span*.119,h=1.1+.233*Math.cos(i*1.37+side);
      const color=[ruby,jade,0xe4883b,0x42538a,0xc55352,0x60a085,0x634078][i+3];
      p.cyl(x,.641+h/2,.273,.073,h,color);
      p.cyl(x,.741,.273,.077,.116,brass);
      p.cyl(x,.723+h,.273,.071,.164,cream,.019);
      p.cyl(x,.825+h,.273,.022,.048,ink,.001)
    }
    p.box(mid,.742,.344,span,.127,.035,wood)
  }else if(name==='골목 다방'){
    painted(k,p,a,'다방 '+side,mid,1.652,.224,.899,.809,(g,box,oval,text)=>{
      oval(100,135,99,128,side<0?mint:red);oval(146,118,30,30,paper);oval(146,118,19,19,side<0?mint:red);
      oval(93,126,53,45,paper);box(40,87,106,42,paper);oval(93,88,53,16,paper);oval(93,89,46,12,dark);
      oval(99,171,70,7,paper);text(side<0?'모닝 커피':'쌍화차',218,30,paper)
    });
    p.box(mid,.871,.267,span,.075,.182,wood);
    for(let i=-2;i<=2;i++)cups(p,mid+i*span*.178,.909,[jade,cream,ruby,cream,jade][i+2])
  }else if(name==='돈의문구락부'){
    p.box(mid,1.355,.211,span,1.519,.022,0x593839);
    for(let i=-1;i<=1;i++){
      const x=mid+i*span*.313;
      for(const [radius,v,c] of [[.457,.264,brass],[.422,.277,ink],[.353,.29,iron],[.319,.301,ink],[.146,.32,i?ruby:jade],[.042,.335,cream]])
        p.rod([x,1.429,v-.023],[x,1.429,v],radius,c);
      p.box(x,.873,.28,.791,.047,.097,brass)
    }
    p.sign(side<0?'유성기 음반':'음악 감상실',mid,2.011,.252,1.62,.244,'#773331',paper,true)
  }else if(name==='삼대가옥'){
    for(let i=-4;i<=4;i++)p.box(mid+i*span/9,1.37,.23,.024,1.517,.034,wood);
    for(let i=-2;i<=2;i++)p.box(mid,1.389+.294*i,.241,span,.037,.041,wood);
    for(let i=-1;i<=1;i++){
      const x=mid+.59*i,h=i?.242:.327;
      p.ball(x,.79+h/2,.273,h*.65,h,.105,side<0?jade:clay);
      p.cyl(x,.794+h*1.45,.277,h*.36,.12,wood);
      p.cyl(x,.846+h*1.45,.277,h*.49,.04,brass)
    }
  }else return false;
  return true
}

// Painted on the low timber wall. Projection is limited to the brass edge.
export function ricePanel(k,p,a,w){
  for(const s of [-1,1]){
    const u=s*w*.333;
    painted(k,p,a,'술독 '+s,u,1.57,.084,2.24,2.117,(g,box,oval,text)=>{
      box(0,0,200,270,paper);box(5,6,190,258,s<0?mint:'#963b34');
      oval(106,117,77,94,'#ffe0a1');
      for(let j=0;j<5;j++)for(let i=0;i<8;i++)oval(22+j*7+i*2,167-12*i+j*5,4,9,'#da932b');
      for(let i=0;i<2;i++){
        const x=i?131:83,y=i?169:147,r=i?37:48;
        oval(x,y,r,r*1.23,dark);box(x-r*.77,y-r*1.21,r*1.54,19,dark);
        oval(x,y-r*1.21,r*.92,9,'#8a4331');oval(x-5,y-r*.31,17,6,'#945634');
        oval(x,y+7,r*.57,r*.38,red);oval(x,y+7,r*.48,r*.28,paper)
      }
      text(s<0?'한 톨의 쌀':'옹기의 시간',247,25,paper)
    })
  }
  p.sign('막걸리 홍보관',0,1.771,.084,w*.37,.682,'#244c53',paper,true);
  p.box(0,2.778,.096,w-.31,.073,.115,0xffcd82,0,0,0,true)
}
