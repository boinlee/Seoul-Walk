// A folk painting on the lawn at the far end of the crossing. The stage,
// pine and tiger are one local model, and the perched bird can turn its head.
import * as T from 'three';
import {showPrint} from './silverprint.js';
import {paintedModel} from './waterfront.js';
import {creek,tiger} from './marketwalk.js';
import {crossingLights} from './plazalights.js';
import {face,wood,brass,cream,planter,blade} from './streets.js';

const ink=0x292039,fur=0xf38b28,red=0xbe3930,jade=0x13605e,gold=0xffc560,ivory=0xffefd2;
function painting(){
  return paintedModel(({add,tube,ring,oval,box})=>{
    const disc=(x,y,z,r,d,color,lit=false)=>tube([x,y,z],[x,y,z+d],r,color,lit,r,48);
    const leaf=(x,y,z,w,h,d,a,color,lit=false)=>
      add(new T.SphereGeometry(1,12,8).scale(w,h,d).rotateZ(a),color,x,y,z,lit);
    disc(.27,2.61,-.85,2.19,.24,red);
    disc(.27,2.61,-.6,2.09,.045,0xffda80,true);
    ring(.27,2.61,-.52,2.153,.071,brass,true);
    // Thin curls of cloud in front of the paper moon.
    for(const [x,y,r] of [[1.54,3.8,.51],[-.72,3.26,.47],[1.99,2.212,.32]]){
      for(let j=-1;j<2;j++)oval(x+j*r*.67,y,-.47,r*.786,r*(j?.217:.417),.043,ivory,true);
      box(x+r*.19,y-.114,-.447,r*3.55,.046,.059,ivory,true)
    }
    const bough=[[-3.11,.459,-.15],[-3.269,1.27,-.24],[-2.66,2.21,-.207],
      [-2.895,3.218,-.096],[-2.537,4.083,-.147],[-1.768,4.39,-.15]];
    for(let i=1;i<bough.length;i++)tube(bough[i-1],bough[i],.268-i*.033,0x66312c,false,.235-i*.033);
    for(const [i,x,y,w] of [[2,-1.443,2.725,.776],[3,-3.726,3.547,.787],[5,-1.644,4.469,1.056],[4,-2.882,4.171,.858]]){
      tube(bough[i],[x,y-.146,.09],.079,wood,false,.04);
      for(let j=-1;j<2;j++){
        oval(x+w*j*.558,y+(j?0:.145),.039,w*.68,.242,.352,0x124647);
        oval(x+w*j*.558,y+(j?.119:.255),.115,w*.62,.19,.33,j?0x197660:0x3a9171);
        oval(x+w*j*.558,y+(j?.202:.338),.247,w*.368,.06,.131,0x87b44e)
      }
    }
    // Tiger tail curves up from behind its hind legs.
    let a=[1.73,.891,.026];
    for(let i=1;i<=21;i++){
      const t=i/21,x=1.73+1.58*Math.sin(t*2.86),y=.89+2.28*t-.409*Math.sin(t*6.07);
      const b=[x,y,.04];tube(a,b,.143,i%4<2?ink:fur,false,.144,9);a=b
    }
    oval(...a,.151,.151,.151,ink);
    oval(1.069,1.366,.239,1.075,.998,.657,fur);
    oval(.43,1.422,.58,.595,.868,.421,ivory);
    for(const d of [-1,1]){
      const x=.43+d*.575;
      oval(x,1.147,.729,.261,.619,.308,fur);
      oval(x,.684,.908,.396,.212,.332,ivory);
      for(let j=-1;j<=1;j++)oval(x+j*.184,.656,1.135,.096,.107,.079,cream);
      for(let j=0;j<2;j++)leaf(x+.074*d,1.196+j*.239,1.013,.18,.04,.036,d*.22,ink)
    }
    oval(1.814,.711,.704,.46,.253,.373,ivory);
    for(let j=0;j<3;j++)leaf(1.838,1.03+j*.229,.725,.214,.059,.103,.19+j*.129,ink);
    // White brows and a pair of far-apart golden eyes, as in minhwa.
    for(const d of [-1,1]){
      const x=.385+d*.727;
      oval(x,2.961,.364,.339,.388,.226,ink);
      oval(x,2.965,.526,.222,.262,.106,0xf78664,true)
    }
    oval(.385,2.425,.511,1.112,.871,.631,fur);
    for(const d of [-1,1]){
      const x=.385+d*.452;
      leaf(x,2.863,1.017,.322,.097,.064,d*.274,ivory,true);
      oval(x,2.572,1.072,.272,.289,.118,ink);
      oval(x,2.563,1.136,.212,.223,.107,0xffd871,true);
      oval(x-.044,2.593,1.206,.111,.145,.072,ink);
      oval(x-.069,2.651,1.277,.039,.041,.022,ivory,true);
      for(let j=0;j<3;j++)leaf(.385+d*(.834+j*.046),2.229+j*.202,.894,.224,.055,.056,d*(j-1)*.306,ink);
      oval(.385+d*.219,2.084,1.092,.338,.239,.21,ivory);
      for(let j=-1;j<2;j++)tube([.385+d*.403,2.064+j*.047,1.242],[.385+d*1.122,2.032+j*.188,1.024],.018,ink,false,.007);
      leaf(.385+d*.171,1.874,1.208,.056,.119,.049,d*.116,ivory,true)
    }
    oval(.385,2.281,1.284,.176,.094,.103,ink);
    oval(.385,2.301,1.355,.107,.041,.041,0xea6a62,true);
    for(let j=0;j<3;j++)oval(.385,2.816+j*.153,1.104-j*.119,.121+j*.057,.042,.039,ink);
    // Waves around the plinth and the suspended silk tassels.
    for(let i=-6;i<=6;i++){
      const x=i*.584;
      oval(x,.394,.67,.487,.222,.547,jade);
      oval(x,.393,1.199,.334,.133,.038,0x53c7b4,true)
    }
    // A branch and a small sloping canopy carry the lantern on the right.
    tube([3.269,.453,-.174],[3.65,2.816,-.243],.124,wood,false,.084);
    tube([3.65,2.816,-.243],[3.361,3.343,.213],.089,wood,false,.045);
    for(const j of [-1,0,1]){
      oval(3.445+j*.389,3.22+.158*(1-j*j),.232,.523,.193,.351,j?0x176054:0x33936d);
      oval(3.445+j*.389,3.315+.158*(1-j*j),.339,.352,.121,.199,0x7eb759)
    }
    for(const x of [-3.719,-2.784,3.517]){
      const y=x>0?2.163:x<-3?2.54:1.897;
      tube([x,y+.316,.31],[x,y+1.079,.31],.018,brass);
      oval(x,y,.31,.289,.381,.29,0xff6241,true);
      for(const d of [-1,1])tube([x,y+d*.355,.31],[x,y+d*.407,.31],.151,brass);
      tube([x,y-.397,.31],[x,y-.738,.31],.046,red,false,.088)
    }
  })
}
function magpie(){
  return paintedModel(({tube,oval})=>{
    for(const x of [-.104,.085])tube([x,0,0],[x,.29,.04],.029,ink);
    oval(0,.448,0,.388,.329,.253,ivory);
    oval(-.124,.49,.131,.332,.186,.157,0x163762);
    oval(-.157,.427,.227,.222,.061,.066,0x47a9c0,true);
    for(const d of [-1,1])tube([-.202,.49,.043*d],[-1.04,.753+.117*d,.084*d],.091,ink,false,.023);
    oval(.244,.753,.044,.252,.235,.236,ink);
    tube([.424,.733,.034],[.72,.689,.034],.094,ink,false,.007);
    oval(.318,.802,.258,.052,.055,.021,ivory,true)
  })
}

function garden(k){
  const {target:[x,z],angle}=tiger,p=face(k,x,z,angle);
  const stage=painting(),bird=magpie();
  stage.position.set(x,0,z);stage.rotation.y=angle;k.group.add(stage);stage.add(bird);
  bird.position.set(-1.472,3.028,.252);
  k.tick(t=>{
    const beat=Math.max(0,Math.sin(t*1.62));
    bird.rotation.z=-.29*beat**8;
    bird.rotation.y=.349*Math.cos(t*.912);
    bird.position.y=3.028+.179*Math.max(0,Math.cos(t*1.62))**12
  });
  p.box(0,.201,0,8.194,.402,3.122,jade);
  for(const y of [.094,.389])p.box(0,y,0,8.237,.069,3.201,brass);
  p.sign('장 통 교   ·   호 작 도',0,.226,1.581,2.328,.256,0x163538,'#fff8ba',true);
  for(const d of [-1,1]){
    for(let j=0;j<4;j++){
      const u=d*(1.753+j*.629),h=3.24+.635*Math.sin(j*2.29+d);
      p.rod([u,h-.047,-.755],[u,h+.047,-.755],.018,gold,true);
      p.rod([u-.066,h,-.755],[u+.066,h,-.755],.018,gold,true)
    }
    planter(p,d*3.693,1.04,.429,0xe54156,.43);
    p.glow(d*3.58,2.31,.564,1.989,0xff973e)
  }
  p.glow(.27,2.61,-.54,7.18,0xffb64a);
  k.pool(x,z,angle,11.1,8.2,0xffba41)
}
export function marketArt(k,owns){
  crossingLights(k,owns,creek.slice(0,2),1.934);
  crossingLights(k,owns,[[8658.6,2512.4],[8669.8,2511.4]],1.934);
  if(owns(...tiger.target))garden(k)
}
export function marketPaving(g,x,z,size,paving){
  if(x>7577||x+size<7554||z>2436||z+size<2420)return;
  g.save();g.lineCap='round';g.lineJoin='round';g.setLineDash([]);
  g.translate(...tiger.target);g.rotate(-tiger.angle);
  g.beginPath();g.roundRect(-5.4,-2.772,10.8,7.18,1.62);g.fillStyle=paving;g.fill();
  g.strokeStyle='#b98756';g.lineWidth=.234;g.stroke();
  g.beginPath();g.moveTo(0,4.02);g.lineTo(0,8.915);g.lineWidth=4.28;g.stroke();
  g.strokeStyle=paving;g.lineWidth=3.9;g.stroke();
  g.restore()
}

// Four original Seoul contact prints, shared by the drying lines and the
// film strip. They live in the streamed block's sign atlas.
function exposure(g,w,h,i){
  g.save();g.scale(w/120,h/120);
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const dark='#252240',sky=g.createLinearGradient(0,0,0,93);
  sky.addColorStop(0,['#832657','#204583','#036174','#a34534'][i]);
  sky.addColorStop(1,['#ffb071','#ef728d','#8de4cf','#ffc548'][i]);
  rect(0,0,120,120,'#fff1cb');rect(6,6,108,96,sky);
  disc(i%2?40:83,38,17,'#fff292');
  g.fillStyle=dark;g.beginPath();g.moveTo(6,102);
  for(let x=6;x<=114;x+=3)g.lineTo(x,72+Math.sin(.076*x+i)*9);
  g.lineTo(114,102);g.fill();
  if(!(i%2)){
    rect(47,23,2,49,dark);rect(39,42,18,11,dark);rect(37,41,22,3,dark);
    rect(41,45,14,3,'#ffe7a6');rect(44,52,8,35,dark)
  }else{
    for(let j=0;j<8;j++)rect(8+j*13,45+(j*63)%26,12,30,dark);
    rect(6,84,108,18,'#333a75');
    for(let j=0;j<8;j++)rect(11+j*13,86+(j*67)%14,10,2,'#ffae69')
  }
  rect(12,108,32,3,dark);rect(85,107,19,4,'#df523c');g.restore()
}
function studio(k,x,z,angle,w){
  const p=face(k,x,z,angle),navy=0x173644,coral=0xb93c37;
  p.box(0,1.81,.071,w,3.62,.11,navy);
  p.box(0,1.506,.183,w-.105,2.721,.093,brass);
  p.box(0,1.481,.249,w-.232,2.552,.075,ink);
  for(let j=-1;j<=1;j++){
    p.box(j*.738,1.409,.351,.07,2.608,.084,wood);
    if(j)p.box(j*.369,1.414,.328,.636,2.521,.074,0xffbc79,0,0,0,true)
  }
  p.box(0,1.545,.397,1.434,.075,.071,wood);
  p.sign('현 상 중',0,1.92,.464,1.026,.383,coral,'#fffacb',true);
  p.box(0,3.154,.272,w,.798,.194,coral);
  p.sign('을 지    은 하 수    사 진 관',0,3.152,.388,6.079,.727,'#922932','#ffefbd',true);
  p.box(0,2.696,.621,w+.084,.123,1.127,navy);p.shade(0,w,1.17);
  p.box(0,2.659,1.158,w-.096,.073,.073,gold,0,0,0,true);
  for(const d of [-1,1]){
    // Rounded lens barrel and rangefinder in place of a flat shop logo.
    const a=d*4.406;
    p.box(a,3.229,.393,1.739,.939,.268,ink);
    p.box(a,3.738,.425,.649,.217,.281,cream);
    p.box(a-.593,3.463,.539,.295,.219,.042,gold,0,0,0,true);
    for(const [v,r,c] of [[.51,.502,brass],[.61,.428,ink],[.72,.343,0x409db7],[.81,.257,navy]])
      p.rod([a,3.247,v],[a,3.247,v+.123],r,c,true);
    p.ball(a-.084,3.351,.948,.087,.087,.041,cream,true);
    p.glow(a,3.198,1.031,2.434,0xff9c62);
    if(d>0){
      p.box(3.34,1.418,.347,4.904,2.12,.107,brass);
      k.sign('은하수 야간 전시',...p.point(3.34,1.418,.415),4.78,1.995,angle,null,null,true,(g,w,h)=>{
        g.fillStyle='#ffebbc';g.fillRect(0,0,w,h);const size=h*.87;
        for(let j=0;j<2;j++){
          g.save();g.translate(w*(.25+.5*j)-size*.5,h*.062);exposure(g,size,size,j+2);g.restore()
        }
      });
      showPrint(k,p,angle)
    }else for(const y of [1.335,2.421]){
      p.rod([d*.765,y,.419],[d*5.842,y,.419],.022,brass);
      for(let j=0;j<5;j++){
        const u=d*(1.326+j*.974),id=(j+(y>2?1:0)+(d>0?2:0))%4;
        k.sign('은하수 인화 '+id,...p.point(u,y-.435,.44),.794,.794,angle,null,null,true,(g,w,h)=>exposure(g,w,h,id));
        p.box(u,y-.027,.471,.068,.176,.076,brass)
      }
    }
    p.box(d*3.304,.346,.376,5.022,.114,.547,wood);
    planter(p,d*5.694,.749,.323,0xfca333)
  }
  blade(p,'필\n름',-4.723,4.863,.928,2.473,'#90272e','#ffe179');
  k.pool(x,z,angle,w*1.121,5.7,0xff9a53)
}
export function printFront(k,f,s,angle,owns,occupied){
  if(f.id!==10402700||s.x!==8676.2||s.z!==2498.2)return false;
  const n=2,mid=s.l*.661,first=s.l-mid;
  for(let i=0;i<n;i++){
    const t=(i===0?first/2:first+mid/2)/s.l,x=s.x+s.dx*t,z=s.z+s.dz*t;
    if(!owns(x,z))continue;
    if(i===0){
      const p=face(k,x,z,angle);
      p.box(0,1.77,.047,first-.053,3.54,.092,jade);
      p.sign('한 지   인 쇄',0,3.083,.135,first-.12,.83,'#156864','#ffeca6',true);
      for(let j=-2;j<=2;j++){
        p.box(j*1.127,1.419,.15,1.04,2.298,.086,0xffcb78,0,0,0,true);
        for(let r=0;r<7;r++)p.box(j*1.127,.395+r*.151,.325,.986,.126,.338,[jade,red,cream,brass][(j+4+r)%4])
      }
    }else studio(k,x,z,angle,mid-.062);
    occupied.push([x,z])
  }
  return true
}
