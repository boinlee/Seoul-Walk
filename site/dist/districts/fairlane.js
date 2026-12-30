// OSM 12-3. Coordinates identify the first vertex of each real facade.
// The names and illustrations belong to the game's student festival.
import {face,cream,wood,ink,brass,planter,strand} from './streets.js';
import {shop} from './streetlife.js';
const colors=[0xffb642,0xff7589,0x43d4ca,0xffefad];
export const fairWindows=[
  [537400,12715.2,3778.9,[['꽥꽥 레코드','음반',0],['기타와 오후','기타',1]]],
  [537400,12705.2,3779.8,[['행당 오리빵','오리빵',3],['초록 모종','꽃씨',8]]],
  [529500,12761.2,3842.8,[['다리 앞 화실','그림',9],['여울 의상실','옷감',7],['펭귄 악보점','악보',4]]],
  [531100,12798.9,3851.5,[['행당 꽃시장','생화',8],['별빛 과자집','제과',3],['별고리 소품점','소품',2]]]
];
// Fore and aft text is read along the tangent of campuswalk. Pillars
// stay off both sides of the bend and beyond the crossing stripes.
export const beacons=[
  [12699.74,3741.31,-2.909,-3,3,'↖ 별고리 마당','행당동 ↑'],
  [12729.47,3779.48,-3.021,-3,3,'↖ 고리 던지기','색연필길 ↑'],
  [12757.32,3807.18,-2.401,-3,6.2,'성동교 ↗','별고리 마당 ↗'],
  [12765.94,3831.68,-3.016,-3,3,'성동교 ↑','↖ 별고리 마당'],
  [12750.59,3913.11,2.972,-6,0,'다리 입구 ↑','대학가 ↑'],
  [12735.28,3985.09,2.595,-8.4,3,'성동교 ↗','행당동 ↑']
];
export const columns=beacons.flatMap(([x,z,a,l,r])=>[l,r].filter(Boolean).map(u=>[x+u*Math.cos(a),z-u*Math.sin(a)]));
export function byBeacon(x,z){
  return x>12690&&x<12776&&z>3735&&z<3995&&columns.some(([a,b])=>(a-x)**2+(b-z)**2<7.4)
}
function printing(g,w,h,index){
  g.save();g.scale(w/600,h/200);
  const [title,bg,tone,letter]=[
    ['오늘의 작은 공연','#273a63','#eb8b46','#fff3c2'],
    ['갓 구운 행당 오리빵','#963252','#fbc449','#fff1d2'],
    ['여울 음악 소풍','#006565','#309ba4','#ffecb1'],
    ['행당동 별사탕','#613378','#aa78cd','#fff2cd']
  ][index];
  const disc=(x,y,r,c,sy=1)=>{
    g.beginPath();g.ellipse(x,y,r,r*sy,0,0,Math.PI*2);g.fillStyle=c;g.fill()
  };
  g.fillStyle=bg;g.fillRect(0,0,600,200);
  for(let i=0;i<24;i++)disc(i*26,10+180*(i%2),4,letter);
  for(let i=0;i<3;i++)disc(94,100,[82,76,69][i],[letter,bg,tone][i]);
  if(index===3){
    g.fillStyle=letter;g.beginPath();
    for(let i=0;i<10;i++){
      const a=Math.PI*i/5,r=i%2?28:61;
      g.lineTo(94+r*Math.sin(a),100-r*Math.cos(a))
    }
    g.fill()
  }else if(index===0){
    for(let j=0;j<12;j++)disc(94,100,63-4*j,j%2?'#3c3050':'#53335f');
    disc(94,100,25,'#f95754');disc(94,100,8,letter)
  }else{
    if(index===2)for(const s of [-1,1])disc(94+s*21,108,35,letter,1.25);
    for(const s of [-1,1]){
      disc(94+s*24,96,6,'#402337',1.35);disc(94+s*43,112,8,'#f37466',.61)
    }
    disc(94,112,16,'#eb5a33',.56)
  }
  g.fillStyle=letter;g.textAlign='center';g.textBaseline='middle';
  g.font='900 54px "Noto Sans CJK KR",sans-serif';g.fillText(title,377,83,358);
  g.font='bold 27px "Noto Sans CJK KR",sans-serif';g.fillText(['행당동   •   저녁 여섯 시','별고리 마당 옆   •   매일 열어요','성동교 가는 길   •   2층','선물 포장   •   알록달록 여섯 빛깔'][index],377,146,350);
  g.restore()
}
export function fairFront(k,f,s,angle,owns,occupied){
  if(f.id!==537400&&f.id!==529500&&f.id!==531100)return false;
  const j=fairWindows.findIndex(([id,x,z])=>id===f.id&&s.x===x&&s.z===z);
  if(j<0)return false;
  const row=fairWindows[j][3],w=s.l/row.length,sn=Math.sin(angle),cs=Math.cos(angle);
  const anchor=t=>[s.x+t*s.dx+sn*.106,s.z+t*s.dz+cs*.106];
  row.forEach(([name,blade,n],i)=>{
    const [x,z]=anchor((i+.5)/row.length);
    if(!owns(x,z))return;
    const p=face(k,x,z,angle);
    shop(k,x,z,angle,w-.123,(j*5+i*3+2)%12,8,true,{name,blade,n,seed:14+j+i,caption:blade+'\n구경하세요'});
    p.box(0,4.775,-.014,w,2.78,.151,[0x734154,0xaa5037,0x234c54,0x563454][j]);
    for(const d of [-1,1]){
      p.box(d*w*.283,4.78,.089,w*.372,1.933,.068,0xffb364,0,0,0,true);
      for(let h=0;h<3;h++)p.box(d*w*(.102+h*.182),4.78,.163,.061,2.014,.053,ink);
      p.box(d*w*.283,5.216,.129,w*.386,.082,.095,ink)
    }
    for(const y of [3.451,6.132])p.box(0,y,.23,w,.135,.584,wood);
    strand(k,p.point(-w*.48,6.05,.59),p.point(w*.48,6.05,.59),.749,9,colors,.069);
    occupied.push([x,z])
  });
  const [x,z]=anchor(.5);
  if(owns(x,z)){
    const p=face(k,x,z,angle),width=Math.min(s.l*.706,8.42);
    p.box(0,7.745,.216,width+.29,width/3+.252,.316,brass);
    k.sign('행당동 축제 '+j,...p.point(0,7.745,.383),width,width/3,angle,null,null,true,(g,a,b)=>printing(g,a,b,j));
    for(const d of [-1,1])for(let i=-3;i<=3;i++)
      p.ball(width*i/6,7.745+d*(width/6+.083),.413,.06,.06,.06,cream,true)
  }
  return true
}
export function drawBeacon(k,owns,occupied){
  beacons.forEach(([x,z,a,l,r,out,back],i)=>{
    if(!owns(x,z))return;
    const p=face(k,x,z,a),shade=i%2?0xb03949:0x186675,h=i===5?6.8:5.53;
    for(const u of [l,r].filter(Boolean)){
      p.cyl(u,h/2,0,.092,h,ink);p.cyl(u,.3,0,.191,.6,shade,.158);
      for(const y of [.635,h-.491,h])p.cyl(u,y,0,.137,.12,brass);
      p.ball(u,h+.218,0,.203,.253,.203,0xffd463,true);p.glow(u,h+.22,0,2.405,0xff9b38);
      planter(p,u,0,.523,colors[i%4]);p.wall(u,0,.54,.54,1.8);
      const [a,,b]=p.point(u,0,0);occupied.push([a,b])
    }
    const y=r?h-.89:3.118,mid=r?0:l+1.403;
    if(r){
      strand(k,p.point(l,h,0),p.point(r,h,0),.39,15,colors,.091);
      for(const u of [-1.26,1.26])p.rod([mid+u,h-.277,0],[mid+u,y,0],.029,ink);
      for(const d of [-1,1]){
        p.cyl(d*2.187,h-.826,0,.016,.845,ink);
        p.ball(d*2.187,h-1.3,0,.241,.361,.234,d<0?0xff6744:0xffbd48,true);
        p.glow(d*2.187,h-1.34,0,1.96,0xffaa51);
        for(const side of [-1,1])p.cyl(d*2.187,h-1.3+.354*side,0,.126,.083,brass)
      }
    }
    p.box(mid,y,0,3.167,.886,.134,brass);
    for(const d of [-1,1])p.sign(d===1?out:back,mid,y,d*.071,3.082,.804,i<3?'#922e44':'#145261','#fff0ba',true,d===1?0:Math.PI)
  })
}
