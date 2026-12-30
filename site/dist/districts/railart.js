import {face,blade,brass,cream,iron,ink,strand,planter} from './streets.js';

const tints=[['#19514a','#baffdc',0x209377],['#7f3452','#ffdfb2',0xf38378],['#283760','#8efaff',0x597bca]];
const lemon=0xffdc64,ivory=0xfff3d8,blue=0x406ee8,coral=0xf86652;
function object(p,x,y,z,r){
  const pos=(u,h,v)=>[x+u*r,y+h*r,z+v*r];
  return {
    box:(u,h,v,w,a,d,c,lit=false)=>p.box(...pos(u,h,v),w*r,a*r,d*r,c,0,0,0,lit),
    disc:(u,h,v,d,c,lit=false)=>p.rod(pos(u,h,v),pos(u,h,v+.046),d*r,c,lit),
    line:(a,b,w,c,lit=false)=>p.rod(pos(...a),pos(...b),w*r,c,lit)
  }
}
function frog(p,x,y,z,r,second){
  const {box,disc,line}=object(p,x,y,z,r),main=second?0xf88432:0x25b59e;
  box(0,0,0,1.54,.88,.322,main);
  box(0,-.033,.17,1.384,.693,.046,ivory);
  box(.258,.133,.208,.674,.211,.034,ink);
  for(let i=0;i<11;i++)box(.258+.054*(i-5),.16,.235,.017,i%5?.065:.12,.017,ivory,true);
  box(second?.438:.119,.126,.246,.019,.23,.033,coral,true);
  disc(-.321,-.029,.204,.296,main);
  for(let i=-2;i<=2;i++)box(-.321,i*.087-.04,.255,Math.abs(i)===2?.298:.44,.03,.017,ink);
  for(const s of [-1,1]){
    disc(.295+s*.153,-.152,.221,.101,ink);
    disc(.295+s*.153,-.152,.277,.057,s<0?lemon:coral,true);
    disc(s*.472,.46,.046,.262,main);
    disc(s*.472,.474,.101,.188,ivory,true);
    disc(s*.44,.474,.15,.102,ink);
    disc(s*.438-.03,.51,.2,.033,cream,true)
  }
  line([-.195,.55,.05],[0,.491,.05],.021,ink);
  line([0,.491,.05],[.195,.55,.05],.021,ink);
  line([.628,.338,-.123],[.924,.979,-.123],.023,iron);
  disc(.924,.98,-.123,.048,lemon,true)
}
function blossom(p,x,y,z,r,c){
  const {disc}=object(p,x,y,z,r);
  for(let j=0;j<8;j++)disc(.467*Math.cos(j*Math.PI/4),.467*Math.sin(j*Math.PI/4),0,.278,c,true);
  disc(0,0,.062,.283,0xc95732);disc(0,0,.12,.217,lemon,true)
}
function bouquet(p,x,y,z,r,second){
  const {line,box}=object(p,x,y,z,r);
  for(let i=-1;i<=1;i++){
    const h=.615-.164*Math.abs(i);
    line([-.184*i,-.78,0],[i*.476,h,0],.048,0x226443);
    line([0,-.18,.01],[i*.65,.06,.01],.081,0x478650);
    blossom(p,x+r*i*.476,y+h*r,z+.07*r,r*.45,second?i?0xff8da1:0xffd0d5:i?0xffb749:0xffe78e)
  }
  box(0,-.229,0,.34,.142,.209,coral);
  for(const s of [-1,1])line([0,-.195,.1],[.302*s,-.118,.1],.089,ivory)
}
function tape(p,x,y,z,r,second){
  const {disc,box}=object(p,x,y,z,r),c=second?coral:blue;
  box(0,0,0,1.654,1.092,.18,ink);
  box(0,.045,.104,1.526,.83,.03,c);
  box(0,.331,.135,1.459,.19,.039,ivory,true);
  for(let i=-3;i<=3;i++)box(i*.183,.367,.163,.127,.018,.018,c);
  box(0,-.055,.133,1.268,.421,.043,ink);
  for(const s of [-1,1]){
    disc(s*.416,-.046,.169,.161,ivory,true);disc(s*.416,-.046,.224,.072,ink);
    for(const t of [-1,1])disc(s*.774,t*.479,.092,.026,cream)
  }
  box(0,-.049,.161,.355,.147,.035,lemon,true);
  box(0,-.463,.129,.948,.079,.058,iron)
}
const gifts=[frog,bouquet,tape];
export function railGift(k,i,second){
  gifts[i](face(k,0,0),.393,i===1?.511:.504,.246,i===1?.316:.292,second)
}
export function workWindow(k,p,w,q){
  const i=q.craft,[bg,fg,accent]=tints[i];
  p.sign(q.title,0,2.95,.277,Math.min(5.43,w-.263),.794,bg,fg,true);
  p.box(0,3.403,.116,w-.106,.111,.332,brass);
  p.box(0,4.739,.072,w-.085,2.559,.139,i===0?0x254847:i===1?0x833b45:0x272c53);
  for(let j=-8;j<=8;j++){
    const u=(w-.76)*j/17;
    p.box(u,4.695,.173,.031,2.36,.031,accent);
    if(Math.abs(j)>4){
      const v=i===2?.225+.147*((j*j)%11):.087;
      p.box(u,4.695,.224,.079,v,.05,j%2?lemon:accent,0,0,0,true)
    }
  }
  if(i===1){
    for(let j=-2;j<=2;j++)blossom(p,j*1.064,4.687+.143*(j%2),.435,1.07-.217*Math.abs(j),[cream,0xff7e93,lemon,0xfd7755,ivory][j+2])
  }else gifts[i](p,0,i===0?4.338:4.732,.51,i===0?1.422:1.754,false);
  for(const side of [-1,1]){
    const u=side*(.829+(w-1.81)/4),len=(w-1.81)/2-.18;
    p.box(u,1.25,.224,len,1.343,.086,i===0?0x285c52:i===1?0x632333:0x433955);
    for(let j=0;j<2;j++){
      p.box(u,.621+j*.659,.354,len,.075,.38,brass);
      const n=Math.max(2,Math.floor(len/.804));
      for(let a=0;a<n;a++){
        const b=u+((a+.5)/n-.5)*len;
        gifts[i](p,b,.907+j*.654,.427,Math.min(len/n*.48,i===1?.298:.373),(a+j+(side===1?1:0))%2);
      }
    }
    p.rod([side*(w/2-.186),5.903,.17],[side*(w/2-.186),3.46,.17],.045,brass);
    p.cyl(side*(w/2-.53),2.134,.772,.122,.261,ivory,.17,true);
    p.glow(side*(w/2-.53),2.094,.813,1.848,lemon);
    if(i===1)planter(p,side*(w/2-.36),.574,.401,side===1?0xff7772:0xffdc66);
    if(i===0)p.sign(side===1?'수리':'전파',side*3.46,4.788,.215,1.611,.896,bg,fg,true)
  }
  blade(p,['전\n파\n사','꽃\n가\n게','녹\n음\n실'][i],-.419*w,3.73,.903,2.209,bg,fg);
  strand(k,p.point(-w*.45,5.985,.376),p.point(w*.45,5.985,.376),.158,17,[ivory,lemon,accent],.056);
  k.pool(...q.door,q.angle,w*1.61,8.42,i===1?0xff7978:0xffc485);
  k.stalls.push({x:q.door[0],z:q.door[1],y:0,kind:q.kind,title:q.title,station:q,goods:q.goods})
}
