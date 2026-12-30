import * as T from 'three';
import {face,ink,iron,wood,cream,brass,strand,planter} from './streets.js';
import {shop} from './streetlife.js';
import {windowRow,goods} from './shopwindows.js';
import {sewingScene,bookScene} from './pagewalk.js';
import {printLine,design} from './folio.js';

const {sin,cos,PI}=Math;
const gold=0xffcb68,rose=0xf68179,leaf=0x6fd8be,blue=0x25485c,wine=0x762f47;
const silk=[rose,gold,leaf,cream,0xd09ad8];
function mounted(k,p,e,x,y,v,w,h){
  const c=document.createElement('canvas');c.width=1200;c.height=360;
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  mesh.position.set(...p.point(x,y,v));mesh.rotation.y=e.angle;k.group.add(mesh);
  let last;
  const sync=()=>{
    const token=design(e);
    if(last?.text===token.text&&last?.tone===token.tone)return;
    printLine(c,e,token);map.needsUpdate=true;last=token
  };
  sync();k.tick(sync)
}
function sparkle(k,p,u,y,v,r,col){
  for(const a of [0,PI/2,PI/4,-PI/4]){
    const l=a===0?r:a===PI/2?r*.78:r*.4;
    const dx=l*sin(a),dy=l*cos(a);
    p.rod([u-dx,y-dy,v],[u+dx,y+dy,v],r*.078,col,true)
  }
  p.glow(u,y,v+.08,r*4,col)
}
function spines(p,u,v,y,w,index,n=13){
  p.box(u,y-.06,v,w+.16,.116,.25,wood);
  for(let j=0;j<n;j++){
    const x=u+w*((j+.5)/n-.5),h=.41+.23*(.5+.5*sin(13*index+j*2.64));
    p.box(x,y+h/2,v,w/n-.015,h,.16,[wine,brass,blue,0x416959,0xbc6954,0x6b517a][(index+j)%6]);
    p.box(x,y+h*.75,v+.088,w/n*.83,.035,.016,cream,0,0,0,true)
  }
}
function openBook(k){
  const e=bookScene,p=face(k,...e.target,e.angle);k.feature=e.key;
  p.box(0,3.61,.082,16.32,7.22,.19,blue);
  p.box(0,1.17,.218,16.16,2.34,.207,ink);
  p.box(0,4.33,.212,15.98,4.669,.183,wine);
  for(const d of [-1,1]){
    // Stagger the white edges of the leaves and lift them at the binding.
    for(let i=0;i<4;i++){
      p.box(3.698*d,4.243+i*.065,.338+i*.066,7.48-i*.092,3.95-i*.062,.077,i===3?cream:i%2?0xeaac66:0xf4d89b,0,0,-d*.043);
    }
    p.box(d*3.65,4.412,.601,6.946,3.16,.063,d===1?0xfcedc3:0x242e52);
    for(let j=0;j<3;j++)spines(p,d*(2.48+j*2.142),.42,.28,2.104,j+(d<0?2:0));
    for(let j=0;j<3;j++)spines(p,d*(2.48+j*2.142),.406,1.11,2.104,2*j+(d<0?1:0));
    p.box(d*4.583,1.917,.405,6.498,.116,.457,brass);
    p.box(d*7.822,3.778,.379,.178,7.6,.359,brass);
    p.cyl(d*7.822,7.665,.379,.218,.245,wine);
    p.ball(d*7.822,7.947,.379,.214,.268,.214,gold,true);
    strand(k,p.point(d*7.822,7.773,.72),p.point(d*2.4,7.306,.72),.92,9,[gold,cream,leaf],.088);
    planter(p,d*7.234,.818,.446,rose)
  }
  p.box(0,1.071,.377,2.264,2.144,.198,wood);
  for(const d of [-1,1]){
    p.box(.541*d,1.093,.499,.938,1.778,.066,0xffb86c,0,0,0,true);
    for(const j of [-1,0,1])p.box(.541*d+.23*j,1.105,.545,.039,1.84,.05,wood)
  }
  p.cyl(0,4.348,.581,.136,4.521,brass);
  p.box(0,7.037,.275,6.028,1.073,.515,brass);
  p.sign('새문안 달빛서가',0,7.037,.546,5.86,.945,'#1b3749','#fff3bb',true);
  // A cut-paper city in three layers, from the moon to the river.
  p.rod([-5.48,5.122,.638],[-5.48,5.122,.704],.697,0xffdd91,true);
  p.glow(-5.48,5.122,.726,3.8,gold);
  for(let i=0;i<16;i++){
    const x=-6.84+i*.423,h=.42+.96*(.5+.5*sin(17*i));
    p.box(x,2.95+h*.5,.722,.429,h,.08,i%2?0x47657a:0x4c6a70);
    for(let j=0;j<Math.floor(h/.187);j++)for(const d of [-1,1]){
      if((i+j*3+d)%5)p.box(x+.088*d,3.041+j*.176,.792,.098,.072,.033,(i+j)%3?gold:rose,0,0,0,true)
    }
  }
  for(let i=0;i<31;i++){
    const c=[gold,leaf,rose,cream][i%4];
    p.box(-6.942+(i*19%31)*.208,2.783+(i%4)*.039,.813,.21,.022,.036,c,0,0,0,true)
  }
  p.cyl(-3.302,4.082,.85,.161,2.122,cream,.051,true);
  p.cyl(-3.302,5.073,.852,.313,.391,blue,.339);
  p.cyl(-3.302,5.162,.852,.344,.117,gold,.344,true);
  p.cyl(-3.302,5.577,.853,.034,.677,cream);
  p.ball(-3.302,5.94,.855,.068,.068,.068,rose,true);
  for(let i=0;i<10;i++)sparkle(k,p,-6.56+i*.619,5.37+.464*sin(i*3.8),.855,i%3?.078:.158,cream);
  for(let i=0;i<5;i++){
    const x=-6.291+i*1.238;
    for(let j=0;j<6;j++){
      const a=j*PI/6,b=(j+1)*PI/6;
      p.rod([x+.617*cos(a),2.89+.318*sin(a),.91],[x+.617*cos(b),2.89+.318*sin(b),.91],.038,rose,true)
    }
  }
  mounted(k,p,e,3.647,4.399,.671,6.378,2.09);
  for(const i of [-1,1]){
    // A raised ribbon bookmark folded over the top edge.
    const u=6.442*i;
    p.box(u,6.002,.788,.401,.831,.047,rose);
    for(const d of [-1,1])p.box(u+d*.097,5.553,.788,.209,.263,.053,rose,0,0,.425*d)
  }
  for(const u of [1.05,6.21])sparkle(k,p,u,5.742,.752,.208,brass);
  p.shade(0,16.12,1.11);
  k.pool(...e.at(0,1.29),e.angle,19,9,gold)
}
function wheel(k,p,x,y,v,r){
  // Real axle and spokes rotate around the local Z axis.
  const spin=new T.Group(),kit=new T.Group(),col=new T.MeshBasicMaterial({color:gold});
  const edge=new T.Mesh(new T.TorusGeometry(r,.076,7,44),col);
  spin.add(edge);
  for(let i=0;i<5;i++){
    const a=i*PI/5,spoke=new T.Mesh(new T.BoxGeometry(.07,r*1.98,.076),col);
    spoke.rotation.z=a;spin.add(spoke)
  }
  const handle=new T.Mesh(new T.CylinderGeometry(.133,.109,.336,10),new T.MeshLambertMaterial({color:wood}));
  handle.position.set(.82*r,0,.147);handle.rotation.x=PI/2;spin.add(handle);
  kit.position.set(...p.point(x,y,v));kit.rotation.y=sewingScene.angle;kit.add(spin);k.group.add(kit);
  p.rod([x,y,v-.52],[x,y,v+.11],.158,brass);
  return spin
}
function spool(p,u,y,v,r,h,t){
  p.cyl(u,y,v,r,h,t);
  for(const sign of [-1,1])p.cyl(u,y+h*.51*sign,v,r*1.24,.114,brass);
  for(let j=-3;j<=3;j++)p.cyl(u,y+h*j*.116,v,r*1.024,.036,cream,r*1.024,true)
}
function sewingTable(k){
  const e=sewingScene,p=face(k,...e.target,e.angle);k.feature=e.key;
  p.box(0,.283,0,12.251,.566,2.55,wood);
  p.box(0,1.047,0,11.962,1.428,2.322,blue);
  p.box(0,1.86,0,12.755,.239,2.537,wood);
  for(const y of [.285,1.709])p.box(0,y,1.219,11.984,.082,.11,gold,0,0,0,true);
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      const x=side*(2.948+j*.452);
      for(let m=0;m<3;m++)p.box(x,.576+m*.442,1.207,.423,.406,.061,silk[(j*3+m)%5],0,0,0,true)
    }
    spool(p,side*5.285,2.708,-.054,.491,1.405,side>0?leaf:rose);
    spool(p,side*4.342,2.446,.337,.305,.924,side>0?rose:gold);
    p.cyl(side*5.778,3.28,-.884,.077,5.712,brass);
    strand(k,p.point(side*5.778,6.112,-.88),p.point(0,6.267,-.88),.603,9,silk,.072);
    for(let j=0;j<5;j++){
      const u=side*(.673+j*1.132),h=6.147-.584*sin(Math.abs(u)*PI/5.81);
      p.box(u,h-.24,-.955,.559,.56,.042,silk[j],0,0,PI/4,true)
    }
    sparkle(k,p,side*5.78,6.177,-.855,.418,gold)
  }
  mounted(k,p,e,0,1.023,1.276,5.132,1.356);
  // Enamel body and gold pinstripes. The presser foot sits on a piece
  // of fabric. A cam converts the wheel rotation to a vertical stroke.
  p.box(0,2.067,0,7.354,.202,1.875,ink);
  p.box(0,2.207,0,6.936,.108,1.654,brass);
  p.box(1.856,3.422,0,1.478,2.44,1.176,blue);
  p.cyl(1.85,2.441,0,.873,.478,blue,.726);
  p.box(-.245,4.152,0,5.562,1.067,1.223,blue);
  p.box(-2.56,3.915,0,1.177,1.421,1.334,blue);
  for(const v of [-.638,.638]){
    p.box(-.184,4.513,v,5.335,.056,.066,gold,0,0,0,true);
    p.box(-.422,3.773,v,4.934,.064,.066,gold,0,0,0,true);
    for(const x of [-3.008,-2.145,1.294,2.452])p.box(x,3.95,v*1.08,.041,.992,.058,brass)
  }
  // Gold-edged, rounded throat between the arm and bed.
  for(let j=0;j<11;j++){
    const a=.5*PI*j/10,u=.223+.935*cos(a),y=2.72+.931*sin(a);
    const w=1.38-u;
    p.box(u+w*.5,y+.063,0,w,.179,1.165,blue);
    if(j>0){
      const prev=a-PI/20;
      p.rod([u,y,.647],[.223+.935*cos(prev),2.72+.931*sin(prev),.647],.028,brass,true)
    }
  }
  p.sign('행당 별빛 재봉소',-.626,4.168,.668,2.867,.591,'#244559','#ffe0a1',true);
  const fly=wheel(k,p,2.784,3.553,.833,1.042);
  spool(p,1.388,5.001,0,.303,.597,rose);
  p.rod([1.393,5.34,.049],[-2.626,4.766,.054],.026,rose,true);
  p.box(-2.56,3.162,0,.628,.183,.717,brass);
  p.box(-2.532,2.323,.24,1.473,.058,1.896,rose);
  for(let j=0;j<7;j++){
    const x=-3.154+j*.206,h=.54+.182*cos(j*.806);
    p.box(x,2.321-h*.5,1.283,.211,h,.115,j%2?0xe06b68:rose);
    p.box(x,2.41-h,1.351,.209,.041,.033,cream,0,0,0,true);
    p.cyl(x,2.248-h,1.289,.027,.183,gold)
  }
  for(let j=0;j<9;j++)p.box(-2.96+j*.129,2.379,.703,.066,.028,.159,gold,0,0,0,true);
  for(const d of [-1,1]){
    planter(p,d*6.06,1.02,.419,rose);
    planter(p,d*5.427,1.19,.318,leaf);
    for(const j of [-1,0,1]){
      const u=d*(3.879+.451*j),y=2.298+.095*sin(j);
      p.ball(u,y,-.24,.274,.292,.265,silk[j+1],true)
    }
    for(const x of [1.483,4.212])sparkle(k,p,d*x,5.063,-.769,.197,gold)
  }
  const needle=new T.Mesh(new T.CylinderGeometry(.094,.02,.946,10),new T.MeshBasicMaterial({color:cream}));
  needle.position.set(...p.point(-2.547,2.842,.28));k.group.add(needle);
  let previous=0,phase=0;
  k.tick(t=>{
    const elapsed=t-(k.showtime??-100);
    phase+=Math.min(.09,t-previous)*(elapsed<8?4.6:1.34);previous=t;
    fly.rotation.z=-phase;needle.position.y=2.836+.179*(1+cos(phase*2))
  });
  k.pool(...e.at(0,1.51),e.angle,18,8,rose)
}
export function pageDisplays(k,owns){
  if(owns(...bookScene.target))openBook(k);
  if(owns(...sewingScene.target))sewingTable(k)
}
function upper(k,p,w,seed,sewing){
  const frame=sewing?wine:blue,tint=silk[seed%5];
  p.box(0,4.81,.071,w+.014,2.643,.158,frame);
  p.box(0,6.168,.224,w,.142,.56,iron);
  p.box(0,6.111,.503,w-.099,.066,.102,tint,0,0,0,true);
  if(sewing){
    // Woven offcuts wrap each second-floor window. Each shop has a
    // different seam and a different set of textile colours.
    for(let j=-3;j<=3;j++){
      const x=j*w*.127;
      for(let n=0;n<3;n++){
        const y=4.067+.711*n,lit=(seed+j+n)%4!==0;
        p.box(x,y,.176,w*.118,.676,.055,lit?silk[(j+n+seed+3)%5]:wine,0,0,0,lit);
        if(lit)p.box(x-w*.026,y+.142,.224,w*.055,.322,.048,silk[(seed+j+n*2+4)%5])
      }
    }
  }else{
    for(const d of [-1,1]){
      p.box(d*w*.222,4.736,.193,w*.42,1.992,.071,0xffc87a,0,0,0,true);
      for(let j=-2;j<=2;j++)p.box(d*w*.222+w*.069*j,4.768,.239,.047,1.94,.04,wood);
      p.box(d*w*.222,5.129,.236,w*.415,.057,.077,wood);
      spines(p,d*w*.222,.362,3.805,w*.395,seed+(d+1),9)
    }
  }
}
export function streetWindow(k,f,s,angle,owns,occupied){
  if(f.id===5487400&&s.x===6683.4&&s.z===2053.1)return true;
  const row=windowRow(f.id,s.x,s.z);
  if(!row)return false;
  const {bays,index}=row,w=s.l/bays.length-.064,far=s.x<6100||s.x>11980&&s.z>3300;
  for(const [i,name] of bays.entries()){
    const t=(i+.5)/bays.length,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))continue;
    const seed=index*7+i*3,sewing=x>11000;
    const [item,blade,caption]=goods[name[0]],p=face(k,x,z,angle);
    shop(k,x,z,angle,w,seed%12,sewing?8:5,!far||i===0,{name:name.slice(1),seed,blade,caption,item});
    if(f.h>=6.36)upper(k,p,w,seed,sewing&&seed%3!==1);
    occupied.push([x,z])
  }
  return true
}
