import {glassShops} from './glasswalk.js';
import {face,brass,iron,cream,strand} from './streets.js';
import {shop} from './streetlife.js';
import {glassModel} from './glassmodel.js';

// Match whole building edges. The platform rows use their original bay list.
const extras=[
  [9836000,10952.8,2734.1,'가을날 양장점|신당 문고|신당 사진관|다정 양장점|약수 커피|동네 전파사',[7,4,1,7,5,9]],
  [9836000,11042.5,2746,'유월 양장점|초승달 제과|왕십리 로스터리|청계 기차표|느린 방앗간|금호 수선|마음 문고',[7,8,5,1,8,7,4]],
  [6282200,11138.6,2748.2,'한양 구두|새벽빛 꽃집|고개 서점|도선 인쇄|작은 조명|도선 수선|언덕 전파사',[0,3,4,6,2,7,9]],
  [6282800,11208,2756.8,'철길 화랑|작은 불빛|역 앞 가죽 소품|동네 전기|밤색 신발|왕십리 필름|동화 한 권',[10,2,11,9,0,1,4]],
  [11161600,11715.1,2976.7,'왕십리 꽃집|도선 원단|왕십리 양장|옛역 커피|설탕눈 제과',[3,7,7,5,8]]
];
const stock=['shoe','camera','light','flower','book','coffee','paper','dress','bread','radio','print','bag'];
const rows=new Map(extras.map(([id,x,z,names,n])=>[[id,x,z].join(':'),names.split('|').map((name,i)=>({
  name,item:name==='도선 원단'?'roll':stock[n[i]],blade:['구두','필름','조명','꽃집','서점','커피','인쇄','양장','제과','수리','화랑','가방'][n[i]],
  seed:Math.floor(x)+i,trade:n[i],n:name==='도선 원단'?undefined:({3:8,4:4,7:7,8:3,10:10})[n[i]],caption:name.split(' ').at(-1)
}))]));
const hosts=new Map(glassShops.map(b=>[[b.building,b.x0,b.z0,b.bay].join(':'),b]));
const hues=[0x8e4256,0x3b3c71,0x245964,0x9c4836,0x254860,0x61466c];
const highlights=[0xffaba4,0xfba561,0x72e5d7,0xffc564,0x8ee0ff,0xcfacff];

// The canvas for each bay is clipped by the street atlas. Draw in the
// coordinates of the whole wall so that adjacent cells meet cleanly.
function mural(g,w,h,bay,n,wall){
  g.scale(w/320,h/150);g.translate(-320*bay,0);
  const W=320*n,a=320*bay;
  const hill=wall===11042.5,steam=wall===11138.6,river=wall===11208,clock=wall===11715.1;
  const sky=g.createLinearGradient(0,0,0,150);
  sky.addColorStop(0,steam?'#12445e':river?'#192e66':clock?'#242040':'#5a447d');
  sky.addColorStop(.6,steam?'#41918c':river?'#735481':clock?'#994462':'#e77b79');
  sky.addColorStop(1,'#ffce83');
  const rect=(x,y,u,v,c)=>{g.fillStyle=c;g.fillRect(x,y,u,v)};
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  function line(c,d,...p){
    g.strokeStyle=c;g.lineWidth=d;g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.stroke()
  }
  const pale='#ffe7af',ink='#272340',gold='#ffc563';
  rect(a,0,320,150,sky);
  disc(W*(hill ? .415 : river ? .47 : clock ? .53 : .76),51,30,'#ffdea0');
  for(let j=0;j<140;j++){
    const x=j*91.413%W,y=5+j*41.1%59;
    if(x>a-4&&x<a+324)disc(x,y,j%5 ? .97 : 1.87,pale)
  }
  for(let i=0;i<2;i++){
    const col=i?'#393459':steam?'#425e79':'#715683';
    for(let x=Math.floor((a-20)/21)*21;x<a+320;x+=21){
      const y=69+13*Math.sin(x*.038+i)+16*Math.cos(x*.007+i)+i*14;
      rect(x,y,22,150-y,col);
      for(let j=0;j<3;j++)rect(x+4+5*j,y+6,2.2,3.4,'#fcd6a3')
    }
  }
  if(river){
    rect(a,102,320,48,'#315784');
    for(let i=0;i<63;i++)rect(a+i*71%305,104+i*19%44,5+i%10,2,['#7ab1cc','#9a80a8','#fca68a',gold][i%4]);
    for(let i=0;i<2;i++){
      const x=a+160*i;
      g.beginPath();g.moveTo(x,90);g.quadraticCurveTo(x+80,-13,x+160,90);
      g.lineWidth=8;g.strokeStyle='#d55650';g.stroke();
      for(let j=0;j<=10;j++){
        const y=90-2.06*j*(10-j);
        rect(x+16*j-1,y,3,92-y,'#ed7962');disc(x+16*j,y-4,2.6,pale)
      }
      rect(x,89,161,10,ink);rect(x,89,161,3,'#ffa354');rect(x,97,11,17,ink)
    }
    const u=a+64+bay%3*63;
    rect(u,112,37,10,pale);rect(u+8,107,14,6,ink);rect(u-7,120,55,6,'#fc7955');
    for(let j=0;j<4;j++)rect(u+3+8*j,114,5,4,'#4f3f67');
    disc(u+15,105,2,pale);return
  }
  if(hill||clock){
    const x=a+159+43*(bay%2);
    if(hill){
      for(let u=a;u<a+320;u+=3){
        const h=103+23*Math.cos(u*Math.PI/160);rect(u,h,4,150-h,'#32425d')
      }
      // One summit across the entire hill, with two cable car lines.
      const summit=3*320+202;
      for(const d of [-1,1]){
        const end=summit+d*1090;
        line(ink,2,summit,54,end,109);
        for(let j=1;j<=4;j++){
          const u=summit+d*(j*275-91),y=54+55*Math.abs(u-summit)/1090;
          rect(u-2,y,4,15,ink);rect(u-19,y+10,38,23,'#c83e50');rect(u-21,y+9,42,4,ink);
          for(let w=-1;w<=1;w++)rect(u+11*w-4,y+15,8,10,pale)
        }
      }
      if(bay===3){
        rect(x-4,36,8,74,ink);rect(x-13,26,26,17,ink);rect(x-16,25,32,5,gold);
        rect(x-11,32,22,6,pale);rect(x-1.5,4,3,24,ink);disc(x,7,4,'#ff836f')
      }else if(bay%2===0){
        const u=x-4,y=bay===2?46:33;
        rect(u-14,y+1,28,21,'#a03558');rect(u-12,y+4,24,14,pale);
        for(let j=-1;j<=1;j++)rect(u+6*j-1,y+3,2,16,'#ce6648');
        line(ink,4,u-16,y,u+16,y);line(ink,4,u-14,y+21,u+14,y+21);
        line(gold,2,u,y+22,u,y+31)
      }
      for(const d of [-1,1]){
        const u=a+160+109*d;
        line(ink,7,u,150,u-9,95,u+9,73);line(ink,5,u-9,107,u-38,83);
        for(let j=0;j<29;j++)disc(u-6+Math.sin(j*3.672)*45,74+Math.cos(j*1.83)*23,9+j%7,['#ed7795','#ff9fa8','#ffd2b5'][j%3]);
        for(let j=0;j<8;j++)disc(u+Math.sin(j*2.68)*68,102+j*5,2.6,'#ffc6bf')
      }
      for(let j=0;j<4;j++){
        const u=a+80*j;
        rect(u,124,80,26,'#944254');rect(u+6,128,68,18,'#ffd583');
        line(ink,12,u,112,u+15,118,u+65,118,u+80,112);
        for(let q=0;q<7;q++)rect(u+10+10*q,125,3,25,ink)
      }
    }else{
      for(const d of [-1,1]){
        const u=x+96*d,y=d<0?47:33;
        for(let j=0;j<15;j++){
          const t=j*2*Math.PI/15,dx=Math.cos(t),dy=Math.sin(t);
          line(d<0?gold:'#ffa185',2,u+dx*9,y+dy*9,u+dx*27,y+dy*27);disc(u+dx*32,y+dy*32,2,pale)
        }
      }
      if(bay===2){
        rect(x-28,51,56,72,'#ac5446');line(ink,9,x-35,53,x,15,x+35,53);
        rect(x-32,48,64,8,ink);disc(x,18,5,gold);disc(x,74,21,ink);disc(x,74,17,pale);line(ink,3,x-8,68,x,74,x+6,63)
      }else{
        const u=a+160;
        for(let j=-3;j<=3;j++){
          const t=u+j*39,y=62+j*j*2.2;
          disc(t,y,20,ink);rect(t-20,y,40,104-y,ink);
          disc(t,y+1,15,pale);rect(t-15,y,30,102-y,'#ffd797');rect(t-2,y-14,4,116-y,'#a7544d');
          rect(t-17,y+4,34,4,'#a7544d')
        }
        for(let j=-1;j<=1;j++)disc(u+j*51,28+8*Math.abs(j),4,gold)
      }
    }
    if(hill)return
  }
  const y=clock?100:69;
  rect(a,y+47,320,45,'#1f2945');rect(a,y+47,320,3,gold);
  for(let j=0;j<3;j++){
    const x=a+j*320/3+7,c=clock?'#247995':steam?'#b94548':['#e07946','#217a83','#be4e54'][j];
    if(steam&&j===2){
      rect(x,56,42,54,c);rect(x-3,53,48,6,ink);rect(x+7,63,26,20,pale);
      rect(x+42,78,51,28,c);rect(x+66,57,16,22,ink);rect(x+61,53,26,8,gold);
      rect(x+89,80,6,21,gold);disc(x+95,87,4,pale);
      for(let i=0;i<5;i++)disc(x+74-i*15,43-5*i,5+i*2,'#fce3c2')
    }else{
      rect(x,y,95,40,c);rect(x-2,y-4,99,6,ink);
      for(let i=0;i<5;i++){
        rect(x+6+i*17,y+5,14,17,ink);rect(x+7+i*17,y+6,12,15,i===1?'#ffb468':pale);
        if((i+j)%3)disc(x+13+i*17,y+20,4,'#874459')
      }
    }
    rect(x,y+27,95,4,'#ffcb84');
    for(const d of [17,76]){disc(x+d,y+40,8,ink);disc(x+d,y+40,4,gold)}
  }
  if(!clock)for(let j=0;j<17;j++){
    const x=a+j*43.898%320,y=117+j*43%34;
    disc(x,y,5+j%9,j%2?'#406a73':'#26445b');disc(x,y-5,2+j%4,j%3?'#ffe88f':'#ff9c92')
  }
}

function decorate(k,p,w,host){
  const {x,z,index:i,angle,title,goods,door:[a,b]}=host;
  k.stalls.push({x:a,z:b,y:0,kind:82+i,title,goods,glass:host,station:host});
  k.shadow(a,.029,b,1.61,.94,angle);k.pool(a,b,angle,7.31,6.11,highlights[i]);
  const base=hues[i],light=highlights[i];
  p.box(0,4.918,.076,w,3.18,.178,base);
  p.box(0,4.921,.197,w-.25,2.876,.118,0x222542);
  for(const side of [-1,1]){
    p.box(0,4.92+side*1.476,.251,w,.093,.184,brass);
    p.box(side*(w*.5-.13),4.92,.231,.104,3.15,.219,brass);
    for(let j=0;j<9;j++)p.ball(side*(w*.5-.29),3.779+j*.285,.313,.048,.048,.054,j%2?light:cream,true);
    const u=side*(w*.25+.411),hw=(w-1.96)*.5;
    p.box(u,.596,.299,hw,.278,.515,base);
    p.sign(host.options[+(side>0)],u,.588,.579,hw-.036,.306,'#262036','#fff2cd',true);
    const small=glassModel(i,+(side>0),true);
    small.position.set(...p.point(u,1.425,.554));small.rotation.y=angle;small.scale.setScalar(.339);k.group.add(small);
    const xx=side*(w*.25+.566);
    for(let j=0;j<4;j++){
      const u=xx+side*.18*Math.sin(j*3),y=4.12+j*.49;
      p.box(u,y,.387,.135,.135,.045,j%2?light:brass,0,0,.785,true)
    }
    p.box(xx,5.344,.329,.023,1.852,.032,brass);
    p.ball(xx,4.39,.374,.091,.092,.072,light,true);p.glow(xx,4.39,.401,.763,light)
  }
  p.sign(title,0,2.94,.312,w-.187,.819,base,'#fff0c8',true);
  p.sign('공방  0'+(i+1),0,2.047,.237,1.133,.349,'#352538','#ffda8b',true);
  const toy=glassModel(i,0,true);toy.position.set(...p.point(0,4.954,.644));toy.scale.setScalar(.683);
  toy.rotation.order='YXZ';k.group.add(toy);
  k.tick(t=>{toy.rotation.y=angle+.312*Math.sin(.87*t+i);toy.position.y=4.954+.052*Math.sin(1.62*t+i)});
  strand(k,p.point(-w*.48,6.55,.529),p.point(w*.48,6.55,.529),.258,13,[light,cream,brass],.058)
}
export function glassBay(k,f,s,j,angle,p,w,x,z,stock){
  const host=hosts.get([f.id,s.x,s.z,j].join(':'));
  if(!host)return false;
  // Keep the door and both figures in the clear, without a projecting blade.
  shop(k,x,z,angle,w,2,5,false,{...stock,name:host.title,illustrated:true,customSign:true});
  decorate(k,p,w,host);
  return true
}
export function glassRow(k,f,s,angle,owns,occupied){
  if(s.x<10950||s.x>11720||s.z<2730||s.z>2980)return false;
  const row=rows.get([f.id,s.x,s.z].join(':'));
  if(!row)return false;
  const w=s.l/row.length-.038;
  for(const [j,entry] of row.entries()){
    const q=(j+.5)/row.length,x=s.x+q*s.dx,z=s.z+q*s.dz;
    if(!owns(x,z))continue;
    const p=face(k,x,z,angle);occupied.push([x,z]);
    if(glassBay(k,f,s,j,angle,p,w,x,z,entry))continue;
    shop(k,x,z,angle,w,entry.trade,5,false,entry);
    const high=2.63;
    k.sign('왕십리 기차 창문 '+s.x+'/'+j,...p.point(0,4.79,.169),w+.018,high,angle,null,null,false,
      (g,W,H)=>mural(g,W,H,j,row.length,s.x));
    p.box(0,6.216,.197,w+.04,.188,.456,iron);
    p.box(0,3.433,.218,w+.04,.082,.392,brass);
    p.box(-w/2,4.79,.243,.118,2.86,.214,iron);
    if(j%2)strand(k,p.point(-w/2,6.163,.401),p.point(w/2,6.163,.401),.238,9,[0xffd691,0xffbc8e],.057)
  }
  return true
}
