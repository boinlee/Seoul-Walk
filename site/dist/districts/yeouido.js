import {picnicVendors} from './sogang.js';
import {parkPlots} from './parkplots.js';
import {floatingStage,picnics} from './mapo-data.js';
import {face,cream,iron,brass,wood,ink,canopy,strand} from './streets.js';
import {lantern} from './streetlife.js';
const angle=-.5064,s=Math.sin(angle),c=Math.cos(angle),[mx,mz]=floatingStage;
export function stageView(x,z){
  if(x<2375||x>2530||z<6395||z>6516)return false;
  const u=(x-mx)*c-(z-mz)*s,v=(x-mx)*s+(z-mz)*c;
  return v>8&&v<74&&Math.abs(u)<(v<41?23:12)
}
export function lawnSpace(x,z){
  return stageView(x,z)||x>1980&&x<2980&&z>6280&&z<6800&&picnics.some(([u,v,,m])=>(x-u)**2+(z-v)**2<([3796,3989].includes(m)?335:27))
}
export function terraces(k,owns,X,Z){
  if(X<1900||X>3000||Z<6210||Z>6810)return;
  if(owns(mx+s*44,mz+c*44)){
    const p=face(k,mx,mz,angle);riverside(p,k);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const v=40+5*j,u=side*4.8;
        p.cyl(u,.415,v,.106,.83,iron);p.cyl(u,.92,v,.112,.258,0xffd78f,.13,true);
        p.ball(u,1.094,v,.153,.109,.153,brass);p.glow(u,.949,v,1.55,0xffa347)
      }
      for(let j=0;j<3;j++)for(let n=0;n<4;n++){
        const v=39+4*j,u=side*(8+n*4.67);
        for(let l=0;l<4;l++)p.box(u,.456,v+.128*l,4.09,.104,.113,wood);
        for(const d of [-1,1])p.box(u+1.69*d,.218,v+.19,.096,.435,.451,iron)
      }
    }
    for(const side of [-1,1]){
      const u=side*4.54;
      p.cyl(u,1.71,61.4,.081,3.42,iron);
      p.box(u,2.27,61.4,1.39,1.95,.16,iron);
      p.sign('여의도\n물빛무대\n↑  26 m',u,2.27,61.502,1.326,1.886,'#144256','#ffe6ad',true);
      p.box(u,3.31,61.4,1.51,.126,.43,brass);
      p.glow(u,3.24,61.642,1.38,0xffaa77)
    }
  }
}

// The promenade crosses the central aisle at the photo point. Keep it
// continuous across tile boundaries by drawing the pattern in world metres.
export function stageFloor(g,x,z,size){
  if(x>2512||x+size<2404||z>6498||z+size<6394)return;
  g.save();g.translate(mx,mz);g.rotate(-angle);g.setLineDash([]);
  g.fillStyle='#b99d8a';g.fillRect(-5.08,18,10.16,46.4);
  for(let i=0;i<76;i++){
    g.fillStyle=['#c69b76','#cbab87','#dbb28f','#c28f73'][i%4];
    g.fillRect(-4.47,18+i*.6,8.94,.536)
  }
  for(const side of [-1,1]){
    g.fillStyle='#875952';g.fillRect(side*4.69-.14,18,.28,46.4);
    g.fillStyle='#ffdc85';g.fillRect(side*4.27-.11,18,.22,46.4)
  }
  for(const [r,col] of [[7.61,'#9b685a'],[7.3,'#f2d697'],[7.04,'#44747c'],[5.63,'#ffcc7c'],[5.43,'#356373']]){
    g.fillStyle=col;g.beginPath();g.arc(0,35.4,r,0,Math.PI*2);g.fill()
  }
  g.translate(0,35.4);g.strokeStyle='#f7dca1';g.lineWidth=.164;
  for(let i=0;i<12;i++){
    g.rotate(Math.PI/6);g.beginPath();g.moveTo(0,.49);g.quadraticCurveTo(2.2,3.17,0,5.14);g.quadraticCurveTo(-2.2,3.17,0,.49);g.stroke();
    g.fillStyle='#ffca78';g.beginPath();g.arc(0,6.32,.29,0,Math.PI*2);g.fill()
  }
  g.restore()
}
function riverside(p,k){
  for(const side of [-1,1]){
    const col=side>0?0xff9bae:0x78d9ef;
    for(let i=0;i<4;i++){
      const u=side*(6.52+3.17*i),v=27-i*.75;
      const h=3.65+i*.53;
      p.cyl(u,h/2,v,.069,h,iron);
      p.cyl(u,.42,v,.168,.83,brass);
      p.ball(u,h,v,.166,.161,.167,cream,true);
      p.glow(u,h,v,2.09,col);
      if(i>0)strand(k,p.point(u,h,v),p.point(u-side*3.17,h-.53,v+.75),.54,9,[col,cream,0xffab58],.075);
      for(let j=-2;j<=2;j++){
        const l=u+j*.41;
        p.cyl(l,.236,v+.4,.097,.45,brass);
        p.ball(l,.541,v+.4,.116,.215,.114,j%2?col:cream,true)
      }
      const [a,,b]=p.point(u,0,v);
      k.pool(a,b,angle,6.91,9.21,col)
    }
    for(let j=0;j<4;j++){
      const v=20+j*2.1,u=side*4.39;
      p.cyl(u,.36,v,.117,.721,iron);p.ball(u,.779,v,.147,.159,.147,0xffd380,true);
      p.glow(u,.77,v,1.96,0xff993e)
    }
  }
}

const menus=['한강 라면','나루 김밥','우유 빙수','섬꽃 과일청','노을 타코','모닥불 꼬치','달밤 토스트','봄날 핫도그','유자 소다','밤섬 와플'];
const palette=[0xd76949,0x347770,0x416882,0xd78c31,0x99536b,0x678050];
function cart(p,k,i,name){
  const tone=palette[i%6];
  // Two-tone food van. The service hatch is raised on brass struts.
  p.box(0,.991,-.848,4.46,1.16,1.997,tone);
  p.box(.572,1.979,-1.259,3.28,1.382,1.147,cream);
  p.box(-1.73,1.856,-.834,1.14,1.216,1.961,cream);
  p.box(-1.73,1.896,.161,.923,.824,.043,0x40616e);
  p.box(-2.32,1.89,-.837,.05,.786,1.56,0x3e5a6d);
  p.box(-1.739,1.484,.207,.967,.047,.033,brass);
  for(const s of [-1,1]){
    const x=1.487*s;
    p.rod([x,.474,-1.788],[x,.474,.228],.425,ink);
    p.rod([x,.474,.23],[x,.474,.258],.257,cream);
    p.rod([x,.474,.258],[x,.474,.305],.129,iron);
    p.box(s*2.091,.911,.196,.22,.117,.109,0xffc36a,0,0,0,true)
  }
  p.box(.583,1.801,-.654,3.179,1.42,.173,0xfcc181,0,0,0,true);
  p.box(.59,1.23,.071,3.36,.088,1.07,wood);
  for(let j=0;j<8;j++){
    const u=-.683+j*.356;
    if(i%2){
      p.cyl(u,1.461,.136,.092,.354,palette[(j+1)%6],.101);
      p.cyl(u,1.669,.136,.059,.076,cream);p.cyl(u,1.493,.136,.102,.102,cream)
    }else{
      p.cyl(u,1.37,.174,.084,.2,cream,.145);
      p.cyl(u,1.489,.174,.133,.022,0xc9502e);
      p.ball(u-.04,1.51,.186,.047,.027,.046,0xffde6a);
      for(let j=0;j<2;j++)p.rod([u+.043,1.498,.139],[u+.117+j*.052,1.777,.159],.012,wood)
    }
  }
  p.box(0,2.561,-.818,4.691,.213,2.18,tone);
  canopy(p,.581,2.509,.044,3.441,tone,.84,13);
  p.box(0,2.925,-.043,3.414,.799,.194,iron);
  p.sign(name,0,2.928,.072,3.29,.687,'#47263f','#ffd996',true);
  for(const d of [-1,1])p.sign(name,d*2.36,1.969,-.832,1.707,.58,'#2d4c59','#fff3c9',true,d*Math.PI/2);
  p.sign('오늘의 메뉴',.491,.836,.176,1.71,.47,'#664139','#fff4c7');
  lantern(p,2.031,1.898,.808);p.shade(.59,3.47,.94);
  // The oriented footprints are checked by parkObstacle, including across cells.
  strand(k,p.point(-2.27,3.315,-.227),p.point(2.27,3.315,-.227),.145,15,[cream,0xff9d65],.046)
}
function basket(p,u,v){
  p.box(u,.258,v,.672,.422,.49,0xad6743);
  for(let i=0;i<3;i++)p.box(u,.138+i*.146,v,.696,.053,.519,0xe6ac6b);
  p.box(u,.486,v,.716,.067,.534,wood);
  for(let i=0;i<8;i++){
    const at=j=>[u+.25*Math.cos(j*Math.PI/8),.49+.24*Math.sin(j*Math.PI/8),v];
    p.rod(at(i),at(i+1),.022,brass)
  }
}
function blanket(p,i){
  const fabric=palette[i%6];
  p.box(0,.021,.069,3.524,.051,2.78,cream);
  for(let j=-5;j<=5;j++)p.box(j*.318,.054,.07,.151,.013,2.79,fabric);
  for(let j=-4;j<=4;j++)p.box(0,.063,.07+j*.314,3.53,.009,.126,fabric);
  basket(p,1.042,.582);
  for(const s of [-1,1]){
    p.ball(s*1.1,.223,-.682,.446,.165,.335,s===1?cream:fabric);
    p.cyl(s*.348,.124,.338,.277,.089,cream);
    for(const d of [-1,0,1])p.ball(s*.348+.11*d,.207,.344,.088,.095,.087,d?0xffac58:0xb62938)
  }
  p.cyl(-.674,.391,.374,.078,.584,iron);p.cyl(-.674,.701,.374,.086,.089,cream);
  if(i%2){
    for(const s of [-1,1]){
      p.rod([0,2.069,-.719],[s*1.472,.069,-.719],.049,wood);
      p.box(s*.762,1.011,-1.131,2.54,.084,2.11,fabric,0,0,-s*.935);
      p.rod([0,2.069,-.077],[s*1.473,.063,-.077],.049,cream);
      for(let j=1;j<=5;j++)p.ball(s*j*.24,2.09-j*.322,-.017,.069,.074,.073,0xffc365,true)
    }
    p.rod([0,2.075,-2.26],[0,2.075,.184],.067,wood);lantern(p,0,1.483,.161,0xffb348)
  }else{
    p.cyl(-1.453,1.13,-.154,.037,2.24,wood);
    p.cyl(-1.453,2.39,-.154,1.409,.48,fabric,.096);
    p.cyl(-1.453,2.144,-.154,1.409,.103,cream);
    p.cyl(-1.453,2.598,-.154,.275,.14,cream,.035)
  }
}
export function picnicWalk(k,owns,X,Z){
  if(X<1900||X>3000||Z<6210||Z>6810)return;
  let cartIndex=0;
  parkPlots.forEach(({x,z,a,m,i,gap,food,s,c})=>{
    const u=x+s*gap,v=z+c*gap;
    if(owns(u,v)&&m>3475&&gap<10&&m!==3738&&m!==4317)festoon(k,u,v,a,i,m,gap);
    if(food)cartIndex++;
    if(!owns(x,z))return;
    const p=face(k,x,z,a);
    if(food)cart(p,k,i,m===3989?menus[0]:menus[1+cartIndex%9]);
    else blanket(p,i);
    if(m===3796||m===3989){
      vendorLights(k,p,m===3989);
      const vendor=picnicVendors.find(t=>t.m===m),[u,v]=vendor.door;
      k.stalls.push({x:u,z:v,y:0,kind:vendor.kind,title:vendor.title,nightMarket:vendor})
    }
    // A pair of flags perpendicular to the food stalls is legible from
    // both ends of the bike path. Keep their feet behind the kerb.
    if(food||i%4===0){
      p.cyl(2.79,1.69,.29,.039,3.37,iron);
      for(const s of [-1,1])p.sign(food?'한강\n야시장':'소풍\n마당',2.79+s*.026,2.398,-.187,.879,1.602,
        food?'#ad423e':'#196466','#fff4bb',true,s*Math.PI/2);
      p.ball(2.79,3.399,.29,.097,.101,.099,cream,true);
      p.glow(2.79,3.379,.299,1.45,0xffbd71)
    }
    k.pool(x,z,a,8.74,7.52,food?0xff9148:0xffc783)
  })
}

function festoon(k,x,z,a,i,m,gap){
  const p=face(k,x,z,a+Math.PI/2),w=gap>7?3.36:2.81;
  const colors=m<3860?[0xffc67e,cream,0xff9aac]:m<4200?[0x61f6d3,cream,0xffaa4e]:[0x9cdeff,0xff9976,cream];
  const h=4.82;
  // The lamp wires span the path high above the rider. Near the four
  // portrait angles the upright is replaced by a longer suspended span.
  const portrait=[3777,3796,3970,3989].includes(m);
  if(portrait)return;
  for(const side of [-1,1]){
    p.cyl(side*w,h/2,0,.054,h,iron);
    p.cyl(side*w,.317,0,.118,.634,wood);
    p.ball(side*w,h+.067,0,.167,.195,.167,cream,true);
    p.glow(side*w,h+.067,0,2.38,colors[0]);
    p.cyl(side*w,1.548,0,.083,.364,colors[0],.083,true);
    for(const j of [-1,1]){
      p.rod([side*w,h-.5,0],[side*w,h,.647*j],.026,iron);
      lantern(p,side*w,h-.49,.64*j,j===1?colors[0]:colors[2])
    }
  }
  strand(k,p.point(-w,h,.64),p.point(w,h,.64),.71,13,colors,.078);
  strand(k,p.point(-w,h,-.64),p.point(w,h,-.64),i%2?.41:.89,15,[cream,colors[2]],.063);
  for(let j=-2;j<=2;j++){
    const u=w*j*.3,top=h-.71*(1-(u/w)**2),y=top-.48;
    p.rod([u,top,.642],[u,y,.642],.012,brass);
    for(let n=0;n<5;n++){
      const t=n*1.2566;
      p.box(u+.059*Math.sin(t),y+.059*Math.cos(t),.648,.052,.174,.048,colors[(j+3)%3],0,0,-t,true)
    }
    p.glow(u,y,.685,1.11,colors[(j+3)%3])
  }
  k.pool(x,z,a,8.34,6.31,colors[i%3])
}

// The two staffed stands have a small lit perimeter. Leave the centre and
// the approach to the shared photograph unobstructed.
function vendorLights(k,p,nightMarket){
  const colors=nightMarket?[0xff8a49,cream,0xff5970]:[0x83f7dc,cream,0xffbd54];
  const h=nightMarket?4.51:3.44;
  for(const s of [-1,1]){
    const u=s*3.08;
    for(const v of [-2.1,1.48]){
      p.cyl(u,h/2,v,.049,h,iron);
      p.ball(u,h+.05,v,.12,.14,.116,cream,true);
      p.glow(u,h+.05,v,2.44,colors[0])
    }
    strand(k,p.point(u,h,-2.1),p.point(u,h,1.48),.476,8,colors,.096);
    for(const j of [-1,0,1]){
      lantern(p,u,h-.893+j*j*.111,-.36+j*.96,colors[j+1])
    }
    for(let j=0;j<3;j++){
      const a=u-s*(.62+.48*j),v=1.305;
      if(nightMarket){
        p.box(a,.25,v,.432,.475,.44,wood);
        p.box(a,.451,v,.46,.073,.47,brass);
        p.cyl(a,.64,v,.141,.301,j===1?0xffd777:cream,.19);
        p.cyl(a,.805,v,.183,.027,0xc95337);
        for(const d of [-1,1])p.rod([a,.78,v],[a+.132+.034*d,1.083,v],.017,brass)
      }else{
        p.cyl(a,.306,v,.172,.571,0xcc8059,.24);
        for(let l=-1;l<=1;l++){
          const b=a+l*.111,t=.988+.138*Math.sin((j+l)*1.84);
          p.rod([a,.506,v],[b,t,v],.024,0x526e43);
          p.ball(b,t,v,.119,.176,.125,l===0?0xff9271:0xffd36e)
        }
      }
    }
    const [x,,z]=p.point(u,0,1.47);k.pool(x,z,0,7,9,colors[0])
  }
  strand(k,p.point(-3.08,h,1.48),p.point(3.08,h,1.48),.508,15,colors,.081);
  strand(k,p.point(-3.08,h,-2.1),p.point(3.08,h,-2.1),.342,13,colors,.072);
  if(!nightMarket){
    p.box(0,2.227,1.237,3.89,.753,.086,iron);
    p.sign('강바람 소풍 바구니',0,2.235,1.289,3.74,.671,'#155851','#ffe3af',true);
    for(const d of [-1,1])p.rod([d*1.49,2.53,1.237],[d*1.49,3.21,1.48],.017,brass)
  }
}
