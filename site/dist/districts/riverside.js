import {northBounds,northLane,northDocks,northSegments,northLength,northBridges} from './northbank.js';
import {northGarden} from './northgreen.js';
// Park furnishings follow the same metre chainage in every 48 m prop block.
// The kiosks, lamps and bridge soffits are game scenery.
import {cycleway,stationAccess} from './yeouido-data.js';
import {segments,docks,paints,underpass} from './cyclepath.js';
import {face,canopy,iron,wood,cream,brass} from './streets.js';

const jade=0x12635f,mint=0x78e1c3,amber=0xffce76;
function placements(lines){
  const marks=[];
  for(const s of lines){
    const a=Math.atan2(-s.dx,-s.dz); // local -v follows the path
    for(let d=Math.ceil(s.offset/9)*9;d<s.offset+s.l;d+=9){
      const t=(d-s.offset)/s.l;
      marks.push({x:s.x+s.dx*t,z:s.z+s.dz*t,d,a,approach:s.approach})
    }
  }
  return marks
}
const marks=placements(segments),northMarks=placements(northSegments);
export function bikePaint(g,x,z,size){
  const north=northBounds(x,z,size);
  if(!north&&(x+size<2018||x>3055||z+size<6280||z>6970))return;
  g.save();g.lineCap='round';g.lineJoin='round';
  function path(pts,...layers){
    g.beginPath();for(const [u,v] of pts)g.lineTo(u,v);
    for(const [width,color,dash=[]] of layers){
      g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);g.stroke()
    }
  }
  if(north){
    // The crossing roads run overhead. Cover their flat ground markings
    // within the underpass before drawing the protected bike lane.
    for(const b of northBridges){
      if(b.x<x-52||b.x>x+size+52||b.z<z-52||b.z>z+size+52)continue;
      g.save();g.translate(b.x,b.z);g.rotate(-b.a);
      const grad=g.createLinearGradient(-b.w,0,b.w,0);
      for(const [t,c] of [[0,'#806d64'],[.1,'#635968'],[.5,'#484151'],[.9,'#635968'],[1,'#806d64']])grad.addColorStop(t,c);
      g.fillStyle=grad;g.fillRect(-b.w,-6.25,2*b.w,12.5);
      for(let j=-b.w+1;j<b.w;j+=2){
        g.fillStyle=j%3?'#ffffff28':'#ffd68577';g.fillRect(j,-6.25,.074,12.5)
      }
      g.restore()
    }
    path(northLane,[4.61,'#655646'],[4.38,'#fff1ce'],[4.03,'#b45248'],[.14,'#ffe7a1',[1.2,1.47]]);
    for(const d of northDocks){
      const [u,v]=northLane[d.index];
      path([[u,v],d.door],[1.74,'#d6a77a'],[.24,'#fff2bd',[.4,.39]])
    }
  }else{
    path(cycleway,[3.81,'#965650'],[3.58,'#ffe2ae'],[3.24,'#b8534c'],[.15,'#ffdc88',[1.38,2.08]]);
    path(stationAccess,[2.18,'#e4be8e'],[.22,'#27736a',[.8,1.57]]);
  }
  for(const p of north?northMarks:marks){
    if(p.approach||p.d%36||p.x<x-3||p.z<z-3||p.x>x+size+3||p.z>z+size+3)continue;
    g.save();g.translate(p.x,p.z);g.rotate(-p.a);
    for(let i=0;i<2;i++){
      g.rotate(Math.PI);
      path([[.49,-1.05],[.88,-1.54],[1.27,-1.05]],[.17,'#ffe9bd']);
      path([[.88,-1.44],[.88,-.55]],[.16,'#ffe9bd']);
      for(const v of [.22,1.16]){
        g.beginPath();g.arc(.88,v,.287,0,Math.PI*2);g.stroke()
      }
      path([[.88,.23],[.59,1.02],[1.18,1.02],[.88,.23]],[.131,'#fff0ce'])
    }
    g.restore()
  }
  g.restore()
}

function parked(p,u,v,color){
  for(const z of [-.52,.52]){
    let previous;
    for(let j=0;j<=16;j++){
      const a=j*Math.PI/8,pt=[u,.37+.336*Math.sin(a),v+z+.336*Math.cos(a)];
      if(previous)p.rod(previous,pt,.039,iron);
      if(j%2===0)p.rod([u,.37,v+z],pt,.009,cream);
      previous=pt
    }
  }
  const a=[u,.37,v-.52],b=[u,.844,v-.118],c=[u,.397,v],d=[u,.817,v+.41];
  for(const [q,r] of [[a,b],[b,c],[c,a],[c,d],[d,[u,.37,v+.52]],[d,[u,1.125,v+.31]]])p.rod(q,r,.035,color);
  p.rod([u-.245,1.125,v+.31],[u+.245,1.125,v+.31],.03,iron);
  p.box(u,.901,v-.141,.227,.082,.32,wood);
  p.box(u,.904,v+.658,.406,.207,.272,0xb77242);
  for(let j=0;j<3;j++)p.box(u,.829+j*.08,v+.658,.423,.023,.299,0xebae66);
  p.ball(u,.762,v+.69,.069,.064,.069,cream,true)
}
function kiosk(k,dock){
  const {x,z,a,id,name}=dock,p=face(k,x,z,a);
  const base=[jade,0x913e53,0x234c6b,0x2b5d4a,0x973e52,0x285180,0x174555][id];
  const accent=[0x319588,0xe56a51,0x458aae,0x71a060,0xe66a56,0x689dc0,0xe58842][id];
  p.box(0,.053,-.32,9.29,.108,3.26,wood);
  for(let i=0;i<31;i++)p.box((i-15)*.296,.115,-.32,.279,.033,3.24,0xb47a53);
  p.box(0,1.485,-1.84,9.12,2.88,.17,base);
  // The final turn from the footpath approaches the back wall.
  p.sign(name+'  ·  자전거 대여소',-1.64,1.911,-1.949,5.42,.99,base,'#fff4cb',true,Math.PI);
  p.sign('입구는 반대편에 있어요',-1.64,.797,-1.949,4.73,.637,'#fff1cd',base,false,Math.PI);
  for(const u of [1.18,4.23])p.box(u,1.49,-1.934,.101,2.78,.104,brass);
  for(const u of [2.03,3.39]){
    let prev;
    for(let i=0;i<=20;i++){
      const t=i*Math.PI/10,q=[u+.524*Math.cos(t),1.15+.524*Math.sin(t),-1.97];
      if(prev)p.rod(prev,q,.034,cream,true);
      prev=q
    }
  }
  const A=[2.03,1.15,-1.97],B=[2.74,1.15,-1.97],C=[2.39,1.99,-1.97],D=[3.18,1.99,-1.97];
  for(const [q,r] of [[A,B],[A,C],[B,C],[C,D],[D,[3.39,1.15,-1.97]],[B,D],[[2.21,2.06,-1.97],[2.55,2.06,-1.97]],[[3.12,2.21,-1.97],[3.49,2.21,-1.97]]])p.rod(q,r,.046,amber,true);
  p.glow(2.67,1.56,-2.05,3.21,amber);
  for(let j=0;j<25;j++)p.box(-4.32+.36*j,1.48,-1.73,.054,2.69,.07,accent);
  for(const u of [-4.51,-1.69,4.51]){
    for(const v of [-1.82,1.144]){
      p.box(u,1.54,v,.152,3.08,.157,base);
      p.box(u,.363,v,.211,.707,.203,brass)
    }
  }
  p.box(0,3.01,-.32,9.56,.236,3.6,base);
  for(let i=0;i<20;i++)p.box(-4.56+i*.48,3.15,-.32,.068,.09,3.56,accent);
  p.box(0,3.35,1.18,8.994,.854,.194,base);
  p.box(0,3.838,1.18,9.27,.123,.31,brass);
  for(const side of [-1,1]){
    p.sign(name+'   자전거 대여소',0,3.371,1.18+side*.102,8.74,.773,base,'#ffebae',true,side===1?0:Math.PI);
    p.ball(side*4.62,3.433,1.23,.189,.188,.189,amber,true);p.glow(side*4.62,3.43,1.24,1.48,amber)
  }
  canopy(p,0,2.961,.887,9.25,accent,.84,25);
  // Service window, payment terminal, route board and flowering sill.
  p.box(-3.08,.625,.41,2.71,1.09,1.26,accent);
  p.box(-3.08,1.185,.41,2.89,.109,1.43,0xd29a5f);
  p.box(-3.08,1.81,-.902,2.68,1.285,.12,0xffce84,0,0,0,true);
  for(let i=0;i<6;i++)p.box(-4.34+i*.505,1.84,-.813,.064,1.34,.101,wood);
  p.sign('대여  ·  반납',-3.08,.757,1.062,2.34,.529,base,'#fff1c4',true);
  p.box(-2.54,1.424,.53,.485,.351,.263,iron);
  p.box(-2.54,1.43,.669,.421,.276,.024,mint,0,0,0,true);
  p.cyl(-3.87,1.434,.78,.209,.369,0xbb6044,.277);
  for(let i=0;i<11;i++){
    const u=-3.87+.259*Math.cos(i*2.4),v=.78+.21*Math.sin(i*2.4);
    p.ball(u,1.659,v,.151,.16,.158,0x458951);
    p.ball(u,1.786+Math.sin(i*3)*.06,v,.093,.09,.09,i%2?0xffdbc5:0xff7a72)
  }
  p.sign(id<3?'한강남자전거길     1.2 km':'한강북자전거길   '+(northLength/1000).toFixed(2)+' km',1.359,1.91,-1.55,5.43,.74,'#fff0cd',base);
  for(let i=0;i<7;i++){
    const u=-1.007+i*.807;
    p.box(u,.224,.03,.135,.237,2.142,iron);
    parked(p,u,-.004,paints[(i+id)%3][1])
  }
  for(let i=0;i<13;i++){
    const u=-4.27+i*.71;
    p.cyl(u,2.571,1.27,.024,.527,iron);
    p.ball(u,2.293,1.27,.086,.108,.086,0xffdeb0,true);
    if(i%2===0)p.glow(u,2.29,1.33,1.13,amber)
  }
  // A warm apron and short beds frame the entrance without covering its
  // approach. The path can be reached from either end of the rack.
  for(const side of [-1,1]){
    const u=side*4.27;
    p.box(u,.238,1.25,.77,.476,.547,wood);
    for(let n=0;n<9;n++){
      const du=u+.319*Math.sin(n*4),v=1.25+.165*Math.cos(n*2.4);
      p.ball(du,.566,v,.184,.148,.16,0x488559);
      p.ball(du,.694+.045*Math.sin(n),v,.095,.097,.095,n%3?0xff9779:cream)
    }
    const [tx,,tz]=p.point(side*5.67,0,-2.92);
    if(id<3)k.tree(tx,tz,1.17+id*.064,(id+1)%4)
  }
  k.pool(...dock.door,a,12,12,0xffa25a)
}

function beam(p,u,y,r,color){
  p.cyl(u,y/2,0,r,y,iron);
  p.cyl(u,y,0,r*1.21,.39,color,r*1.21,true);
  p.cyl(u,y+.23,0,r*1.37,.088,brass);
  p.glow(u,y,0,1.6,color)
}
function arch(p,title,accent){
  for(const side of [-1,1]){
    beam(p,side*2.84,3.66,.117,accent);
    p.rod([side*2.84,2.54,0],[side*1.934,3.47,0],.075,jade);
    p.rod([side*2.84,3.69,0],[0,4.319,0],.079,jade);
    p.sign(title,0,3.721,side*.106,4.312,.636,'#154a51','#ffedb9',true,side===1?0:Math.PI)
  }
  p.box(0,3.705,0,5.73,.707,.186,jade);
  p.box(0,3.329,0,5.528,.056,.19,accent,0,0,0,true);
  for(let i=-6;i<=6;i++){
    const h=3.2+.042*Math.abs(i);
    p.ball(i*.404,h,0,.077,.091,.077,i%2?accent:cream,true);
    if(i%2===0)p.glow(i*.404,h,0,.855,accent)
  }
}
function bridge(k){
  // Raise the crossing at Mapo above the riverside trail. The support
  // ribs hang from the deck, leaving the parallel footpath fully open.
  const {x,z,a,piers}=underpass,p=face(k,x,z,a);
  p.box(0,6.23,0,54,1.07,66,0x706673);
  for(const {u,v} of piers){
    p.cyl(u,2.36,v,1.04,4.72,0x665c73,1.17);
    p.cyl(u,4.84,v,1.13,1.18,0x617788,2.38);
    for(const h of [.42,1.25,3.92])p.cyl(u,h,v,1.179,.12,h===1.25?amber:mint,1.179,true)
  }
  for(let i=-6;i<=6;i++){
    p.box(i*4.38,5.5,0,.78,.67,66,0x445068);
    p.box(i*4.38,5.16,0,.872,.065,65.94,0x94a1ac);
    p.box(i*4.38,5.106,0,.113,.056,65.94,i%2?0xfbc587:0x82e6dc,0,0,0,true)
  }
  for(const side of [-1,1]){
    p.box(0,4.97,side*4.6,54,.316,.392,iron);
    for(let j=-9;j<=9;j++){
      const x=j*2.85,c=[0xffbf75,0xff8a80,0xffe3b0,0x63dcd3][(j+9)%4],y=4.39+Math.sin(j*.8)*.29;
      p.rod([x,5,side*4.6],[x,y,side*4.6],.028,iron);
      p.ball(x,y,side*4.6,.204,.271,.203,c,true);p.glow(x,y,side*4.6,2.43,c);
      if(j%2===0){
        const [u,,v]=p.point(x,0,side*2.38);k.pool(u,v,a,8,8,c)
      }
    }
    p.sign('마포대교   ·   물빛길',side*27.095,6.22,0,8.11,.952,'#254457','#ffdf96',true,side*Math.PI/2);
    for(let j=-5;j<=5;j++){
      p.box(side*26.92,6.85,j*6,.238,.124,5.93,j%2?mint:amber,0,0,0,true)
    }
  }
}
export function bicycleStops(k,owns,x,z,features,width){
  if(northBounds(x,z,width)){
    for(const d of northDocks)if(owns(d.x,d.z))kiosk(k,d);
    northGarden(k,owns,features,northMarks,x,z,width);
    return
  }
  if(x>3060||x<1960||z<6230||z>6975)return;
  for(const d of docks)if(owns(d.x,d.z))kiosk(k,d);
  if(owns(underpass.x,underpass.z))bridge(k);
  for(const {x,z,d,a,approach} of marks){
    if(!owns(x,z)||d>=783&&d<=846)continue;
    const i=d/9,side=i%2?1:-1,p=face(k,x,z,a);
    const color=d<360?amber:d<785?0xff9d7d:mint;
    if([18,315,594,765,873,1161].includes(d)){
      arch(p,({18:'서강 나루',315:'노을 꽃길',594:'물빛광장',765:'마포대교',873:'한강 바람길',1161:'여의나루 방면'})[d],color);
      continue
    }
    const u=(approach?1.98:2.38)*side;
    beam(p,u,.781,.107,color);
    const [cx,,cz]=p.point(u,0,0);k.pool(cx,cz,a,5.6,5.6,color);
    if(approach||i%4===1){
      const label=approach?'여의나루':d<600?'물빛광장':'여의나루';
      const reverse=d<=603?'서강 나루':'물빛광장';
      if(!approach||i%4===0){
        p.cyl(u,1.36,0,.055,2.71,iron);
        p.sign('↑  '+label,u,2.44,.069,1.93,.62,'#145258','#fff3ca',true);
        p.sign('↑  '+reverse,u,2.44,-.069,1.93,.62,'#145258','#fff3ca',true,Math.PI)
      }
    }else if(!approach){
      // Alternating banks of cosmos and plume grass. Petals are instanced.
      for(let j=0;j<19;j++){
        const v=.261*j-2.35,t=u+side*(.46+.298*Math.cos(j*2.43)),h=.44+.28*Math.sin(j*4+i);
        const [a,,b]=p.point(t,0,v);
        k.bud(a,.211,b,.291,.285,.226,j%3?0x788947:0x9fa446);
        p.rod([t,.164,v],[t,h+.2,v+.13],.016,0x6f813e);
        const [m,,n]=p.point(t,0,v+.13);
        k.bud(m,h+.2,n,.105,i%3?.072:.22,.107,i%3?[0xff7e78,0xffdab8,0xffb34e][j%3]:0xe8d4a0)
      }
    }
  }
}
