// Low relief on the surveyed 37.55 m wall. The footway is only a few
// decimetres away at the east end, so signs project only above head height.
import {cream,brass,wood,ink,half} from './streets.js';
import {prints,streetPrint} from './tramprint.js';

const pine=0x185558,red=0x9c3d32,gold=0xffc777;
function caseLight(p,w){
  for(let j=-3;j<=3;j++){
    const u=j*w/7;
    p.ball(u,3.217,.176,.046,.046,.044,cream,true);
    if(!j)p.glow(u,3.203,.213,1.167,0xff9747)
  }
}
export function tramFront(k,p,a,w,i){
  const counter=i===4;
  p.box(0,1.706,.016,w,3.412,.063,counter?red:pine);
  for(const y of [.232,.806,2.626,3.328])p.box(0,y,.068,w,.048,.039,brass);
  p.box(0,3.375,.143,w,.138,.297,ink);
  p.box(0,3.29,.216,w,.026,.045,gold,0,0,0,true);
  for(const s of [-1,1]){
    const u=s*(w/2-.114);
    p.box(u,1.73,.079,.092,3.426,.046,wood);
    for(const y of [.43,.64,2.905,3.166])p.ball(u,y,.118,.024,.026,.024,brass)
  }
  if(i%2){
    // Three oak sashes with a hanging strap and sunset silhouettes in each.
    const j=(i-1)/2;
    p.box(0,1.718,.055,w-.474,1.686,.057,wood);
    p.box(0,.535,.058,w-.474,.469,.049,0xd48a40);
    p.sign(['서대문','흥화문','돈의문','새문안로'][j],0,2.934,.085,2.314,.477,'#12373c','#ffe8bc',true);
    for(let n=-1;n<=1;n++){
      const x=n*1.317;
      p.box(x,1.706,.091,1.198,1.532,.034,0xffc781,0,0,0,true);
      p.box(x,2.215,.113,1.244,.067,.034,wood);
      p.box(x,2.329,.119,.049,.25,.047,wood);
      for(const s of [-1,1])p.rod([x,2.189,.12],[x+s*.089,1.971,.123],.013,0x875537);
      p.rod([x-.089,1.971,.121],[x+.089,1.971,.122],.015,0x875537);
      k.sign('돈의문 차창 '+j+' '+n,...p.point(x,1.543,.115),1.193,1.197,a,null,null,true,(g,W,H)=>{
        g.save();g.scale(W/240,H/240);
        const sky=g.createLinearGradient(0,0,0,240);
        sky.addColorStop(0,['#ec8072','#76629f','#65b8b3','#e69b75'][j]);sky.addColorStop(1,'#ffe19d');
        g.fillStyle=sky;g.fillRect(0,0,240,240);
        g.fillStyle='#ffeaaf';g.beginPath();g.arc(115+57*n,76-j*5,34,0,Math.PI*2);g.fill();
        for(let b=0;b<11;b++){
          const y=113+25*Math.sin((b+j+n)*7.7);
          g.fillStyle='#594556';g.fillRect(b*23,y,25,239-y);g.fillStyle='#ffe3a8';
          for(let q=0;q<3;q++)g.fillRect(b*23+5,y+8+q*16,10,8)
        }
        if((j+n)%3){
          const cx=n===1?164:82;
          g.fillStyle='#2e2d40';g.beginPath();g.ellipse(cx,143,36,41,0,0,Math.PI*2);g.fill();
          if(j%2){g.beginPath();g.ellipse(cx-23,112,22,22,0,0,Math.PI*2);g.fill()}
          else{g.fillRect(cx-49,124,98,8);g.fillRect(cx-30,90,60,38)}
          g.fillRect(cx-13,167,26,21);
          g.beginPath();g.ellipse(cx,244,64,63,0,0,Math.PI*2);g.fill();
          g.fillStyle='#d97353';g.fillRect(cx-28,176,56,14)
        }
        g.restore()
      })
    }
    return
  }
  caseLight(p,w);
  if(!counter){
    const id=i===6?0:i===2?1:2;
    p.box(0,1.672,.078,3.642,1.838,.063,brass);
    k.sign(prints[id][0],...p.point(0,1.673,.117),3.504,1.724,a,null,null,true,(g,W,H)=>streetPrint(g,W,H,id));
    p.sign(prints[id][0],0,2.925,.112,2.553,.456,'#6c2e2a','#ffe5a3',true);
    p.sign(['첫차를 기다리며','노을이 지는 골목','마지막 전차'][id],0,.503,.096,2.688,.35,'#124448','#fff1ce',true);
    return
  }
  p.sign('돈의문 전차 매표소',0,2.924,.122,w-.66,.522,'#6f2325','#fff2c2',true);
  p.box(0,1.656,.073,2.1,1.82,.073,brass);
  p.box(0,1.655,.12,1.927,1.664,.038,0xffc885,0,0,0,true);
  for(let j=-4;j<=4;j++)p.box(.201*j,1.942,.162,.035,1.032,.031,pine);
  for(const y of [2.136,1.436])p.box(0,y,.17,1.959,.056,.04,pine);
  p.box(0,1.137,.166,1.62,.49,.055,wood);
  p.sign('기 념 승 차 권',0,1.163,.203,1.448,.372,'#184c53','#fff2ce',true);
  p.box(0,.873,.146,2.28,.096,.266,wood);
  for(const s of [-1,1]){
    const u=1.632*s;
    p.box(u,1.675,.105,.834,1.61,.093,ink);
    if(s>0){
      for(let j=0;j<3;j++)k.sign('매표소 견본 '+j,...p.point(u,1.174+j*.5,.163),.718,.388,a,null,null,true,(g,W,H)=>streetPrint(g,W,H,j))
    }else{
      p.sign('전 차 길\n\n돈 의 문\n↓\n흥 화 문\n↓\n박 물 관',u,1.686,.161,.751,1.523,'#2a4b52','#ffe7a3',true)
    }
    p.glow(u,2.526,.214,1.21,0xffb662)
  }
  // Double-faced enamel stop marker over the ticket grille.
  const u=w*.422;
  p.box(u,4.504,.82,.072,.081,1.698,pine);
  p.rod([u,3.99,.07],[u,4.51,.681],.029,brass);
  p.rod([u-.072,3.658,1.08],[u+.072,3.658,1.08],.662,red);
  for(const s of [-1,1]){
    p.rod([u+.075*s,3.658,1.08],[u+.094*s,3.658,1.08],.577,cream,true);
    p.sign('381',u+s*.101,3.662,1.08,.87,.442,'#ffefc8','#8e3124',true,s*half);
    p.rod([u,4.492,1.08+s*.241],[u,4.197,1.08+s*.241],.026,brass)
  }
  p.glow(u,3.658,1.081,1.95,gold)
}
