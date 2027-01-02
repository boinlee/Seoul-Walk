import {recordFront,recordLights} from './recordwindow.js';
import {recordClear} from './moonrecord.js';
import {drawBeacon,byBeacon,fairFront} from './fairlane.js';
import {fairBooth} from './ringart.js';
import {ringFair,ringSight} from './ringfair.js';
import {lanternArt} from './lanternart.js';
import {workClear} from './railwork.js';
import {foxGarden,stationArch} from './foxgarden.js';
import {plushCounter} from './charmfront.js';
import {glassRow} from './glassfront.js';
import {glassClear} from './glasswalk.js';
import {charmClear} from './companionwalk.js';
import {storyClear} from './pildong.js';
import {storyFront,postalLights} from './boristreet.js';
import {seaFront} from './seasigns.js';
import {seaClear} from './seabays.js';
import {hillFront,standLights} from './bitfront.js';
import {shopClear} from './yongsanwalk.js';
import {fishLights} from './koi.js';
import {stationFront} from './stationfront.js';
import {trainSight,shopSight} from './littleline.js';
import {sewingFront} from './sewingfront.js';
import {wordArt,bookWall} from './wordart.js';
import {wordClear} from './wordwalk.js';
import {pencilLane,pencilSight} from './pencils.js';
import {cartSight,sewingClear} from './sindang.js';
import {paperLights} from './paperbirds.js';
import {riverShop} from './sogangshop.js';
import {inletFront,inletSpan,spanArt} from './inletfront.js';
import {glassGarden} from './glassgarden.js';
import {tideWall} from './tidewalls.js';
import {windFlowers} from './windflowers.js';
import {pondFront} from './pondlane.js';
import {railGarden} from './railgarden.js';
import {fairWall} from './fairwalls.js';
import {namCounter,namArt,namWindow} from './namfront.js';
import {namSpace} from './namwalk.js';
import {jongArt,jewelRow} from './jongfront.js';
import {jongSpace} from './jongno.js';
import {chungSpace} from './euljiwalk.js';
import {theatreCorner,cameraShop} from './alleytheatre.js';
import {paperCorner} from './paperstand.js';
import {marketClear} from './marketwalk.js';
import {marketArt,printFront} from './marketart.js';
import {samilSpace} from './samil.js';
import {arcadeLights,arcadeSpace,electronics} from './euljilights.js';
import {shelfWalk} from './ginkgoshelf.js';
import {shelfSpace} from './ginkgo.js';
import {stationLamps} from './songpastreet.js';
import {clothLights} from './clothfront.js';
import {crossingMarket,transom} from './kitefront.js';
import {plazaLights} from './plazalights.js';
import {railCorner} from './railcorner.js';
import {streetWindow,pageDisplays} from './bookloom.js';
import {eveningMarket,marketSpace} from './sunsetmarket.js';
import {forestScenes} from './wildart.js';
import {festivalArt} from './festivalart.js';
import {filmFront} from './filmfront.js';
import {letterLane} from './letterlane.js';
import {postSpace} from './poststops.js';
import {mailArt} from './mailart.js';
import {ttukseomFront} from './ttukseom.js';
import {ceramicFront,chimeWalk} from './ceramicstreet.js';
import {potteryClear} from './ceramics.js';
import {creekMarket,creekFront} from './creekfront.js';
import {lanternStudio} from './creekshops.js';
import {alleyPrint} from './alleyprints.js';
import {wausanShop} from './wausanshops.js';
import {wausanArt} from './wausanart.js';
import {hillShop} from './hillshops.js';
import {hillArt} from './hillart.js';
import {skyAquarium} from './skyaquarium.js';
import {platformShop} from './platformshops.js';
import {majoFront,stageGarden} from './majofront.js';
import {stageLane} from './majopath.js';
import {keepClear} from './transfer.js';
import {clockwork} from './clockwork.js';
import {skyLetter} from './skyletter.js';
import {awningWalk} from './awningwalk.js';
import {pressFront} from './pressfront.js';
import {underSign,showLane,nearKeys} from './bangsan.js';
import {spanLights} from './riverlights.js';
import {starWalk} from './starwalk.js';
import {inFrame} from './ilgam.js';
import {skyMarket} from './parasol.js';
import {craftFront} from './shoestreet.js';
import {atWorkshop} from './yeonmu.js';
import {wangsimniFront,filmCart} from './wangsimni.js';
import {reedPrint} from './reedprints.js';
import {reedGarden,reedSight} from './reedlights.js';
import {riverBanks} from './egrets.js';
import {riverDeck,parkBreeze,windLane} from './riverfestival.js';
import {isGate,forecourt} from './historyplots.js';
import {palaceLights} from './palacelights.js';
import {oldTram} from './history.js';
import {historyFront,stringLights} from './donuimun.js';
import {inVillage} from './saemunan.js';
import {catGallery,railway,railBed,dongjin,sewingStall} from './yeonnam.js';
import {lightCourt} from './lightcourt.js';
import {wallPicture} from './campusart.js';
import {campusFront} from './campus.js';
import {oldFront} from './marquees.js';
import {bookClear} from './sinchon.js';
import {clearVenue} from './downtown.js';
import {seoulForest,garden} from './seoulforest.js';
import {boards} from './bridgeboards.js';
import {marketFront,reserved} from './eastmarket.js';
import {clearStop} from './busway.js';
import {bicycleStops} from './riverside.js';
import {cycleClear} from './cyclepath.js';
import {mapoShop,mapoDoor} from './mapo.js';
import {lawnSpace,terraces,picnicWalk} from './yeouido.js';
// Furnish mapped street edges, keeping the centre line and bridge deck clear.
import {lakeGardens,lakeClear} from './lakewalk.js';
import {audience,artWalk,recordCorner} from './redroad.js';
import {underpass} from './namyeong.js';
import {westFrontage,studioDoor} from './ahyeon.js';
import {roofTrim} from './marketplots.js';
import {songpaShop,junction,vendorPoint} from './songpa.js';
import {face,wood,iron,brass,planter,cafeSet,blade} from './streets.js';
import {exhibition,pavingStones,creekBridge} from './cheonggye.js';
import {woodland} from './forest.js';
import {summit,summitClear,fortress} from './summit.js';
import {deck,handrail,ordinaryRail,bridgeLamp} from './riverart.js';
import {exhibit,stationBay} from './arcade.js';
import {roadsideTransit} from './stops.js';
import {gallery} from './gallery.js';
import {fairRows,fairLines,fairSpace,fairSight} from './wordmarket.js';
import {plazas,stall} from './plazas.js';
import {promenade} from './promenade.js';
import {shop,cart,lightWalk,lantern} from './streetlife.js';
import {segments,lineDistance,contains,nearest,obstructed} from './geography.js';
import {rng} from './waterfront.js';

const {hypot,atan2,floor,ceil}=Math;
function bench(p){
  for(let i=-2;i<=2;i++)p.box(0,.48,i*.108,1.88,.081,.09,wood);
  for(let i=0;i<3;i++)p.box(0,.689+.14*i,-.213,1.88,.119,.071,wood);
  for(const s of [-1,1]){
    p.box(s*.71,.53,-.276,.075,1.015,.073,iron);
    p.box(s*.71,.23,.212,.076,.46,.074,iron);
    p.box(s*.71,.401,0,.073,.073,.57,iron)
  }
}
// Move these fixtures along the same curb so the camera can turn
// towards the shopfronts from the opposite pavement. Keys are packed road
// ids. The centre, nearby crossings and the street tile remain unchanged.
const curbOffsets=new Map([
  [33594,[3228.166,3657.283,3.52]],  // Yeonse-ro 5-gil, stationery shop
  [172447,[2917.506,3701.978,2.92]], // Sinchon-ro, comic book shop
  [60743,[3003.694,3736.556,3.28]],  // Sinchon-ro, guitar shop
  [196788,[12761.678,4483.553,3.97]], // Hanji stand, opposite pavement
  [196812,[12869.753,4658.052,-3.15]], // Bakery under the elevated railway
  [143273,[11226.859,2769.386,3.24]] // Wangsimni-ro, direction board
]);
function board(p,name){
  p.cyl(0,1.578,0,.067,3.15,iron);
  const w=Math.max(1.62,Math.min(3.82,name.length*.29+.6));
  p.box(0,2.741,0,w,.607,.147,iron);p.ball(0,3.213,0,.086,.091,.086,brass);
  for(const s of [-1,1])p.sign(name,0,2.741,s*.087,w-.07,.545,'#245960','#fff3d5',false,s>0?0:Math.PI)
}
// Small tea windows and book counters fit where a full awning would span the lane.
function teaWindow(k,p,id,w,clearance){
  const names=['매듭','소반','한지','다과','필름','다실','꽃집','책방'];
  p.shade(0,2.58,.46);
  const index=id%names.length,trim=[0x394f4b,0x752e37,0x634338,0x35465a][index%4];
  const cloth=['#265c53','#8c3736','#684133','#2d4658'][index%4];
  p.box(0,1.39,.066,2.46,2.69,.145,trim);
  p.box(0,1.54,.151,2.2,1.56,.096,0xffc575,0,0,0,true);
  for(const x of [-1.09,-.57,0,.57,1.09])p.box(x,1.55,.21,.044,1.63,.034,wood);
  for(const y of [.81,1.88,2.09,2.33])p.box(0,y,.232,2.25,.045,.046,wood);
  p.box(0,.683,.207,2.54,.12,.38,wood);
  p.box(0,2.583,.197,2.51,.466,.212,trim);
  p.sign(['오후의','모퉁이','달빛','느린'][id%4]+' '+names[index],0,2.583,.311,2.321,.404,cloth,'#fff3c4');
  if(clearance>1.01)blade(p,names[index].split('').join('\n'),-1.08,2.385,.335,.777,cloth,'#ffe7a8');
  if(id%2===0){
    for(let i=-5;i<=5;i++){
      const h=.327+.21*Math.abs(Math.sin(id+i));
      p.box(.171*i,.744+h/2,.293,.143,h,.152,[0xb65a42,0x427672,0xf6c875,0xe8ac92][(i+5)%4]);
      p.box(.171*i,.788+h*.38,.38,.114,.039,.02,0xffebc7)
    }
  }else for(let j=-3;j<=3;j++){
    p.cyl(j*.292,.867,.267,.101,.237,j%2?0xfce5b0:0x55857f,.132);
    p.cyl(j*.292,.994,.267,.118,.048,wood,.077)
  }
  if(clearance>1.03){
    const u=Math.min(w/2-.33,1.47);
    const [a,,b]=p.point(u,0,.24);
    if(Math.hypot(a-7908.11,b-1806.34)>4.8)planter(p,u,.24,.253,0xff9684)
  }
  const [x,,z]=p.point(0,0,.72);
  k.pool(x,z,0,3.71,3.71)
}
function nearestRoad(x,z,roads){
  let d=Infinity,hit=null;
  for(const r of roads){
    const a=r.line;
    const t=Math.min(1,Math.max(0,((x-a.x)*a.dx+(z-a.z)*a.dz)/a.len));
    const dx=a.x+t*a.dx-x,dz=a.z+t*a.dz-z,l=hypot(dx,dz);
    if(l<d){d=l;hit={r,d,dx,dz}}
  }
  return hit
}

export function furnish(k,features,X,Z,width,points,transit=[]){
  const plaza=features.find(f=>f.name==='동대문디자인플라자');
  const eaves=plaza&&segments(plaza.p,true);
  function tree(x,z,size,kind){
    if(recordClear(x,z)||byBeacon(x,z)||ringSight(x,z)||railBed(x,z)||workClear(x,z)||postSpace(x,z)||reedSight(x,z))return;
    if(x>7544&&x<7551&&z>2399&&z<2410)return;
    const flowers=cartSight(x,z)||pencilSight(x,z)||fairSight(x,z);
    if(!flowers&&!windLane(x,z)&&(!eaves||!eaves.some(s=>lineDistance(x,z,s)<9.25))&&shade(x,z)){
      k.tree(x,z,size,kind);return
    }
    if(flowers){
      k.cyl(x,.074,z,1.42,.153,0xa05d42);
      k.cyl(x,.163,z,1.453,.047,0xffc486);
      k.cyl(x,.188,z,1.375,.037,0x727b41)
    }
    // Lower the planting beneath metal canopies and in front of signs so
    // the lettering and spinning paper vanes remain visible.
    for(let i=0;i<19;i++){
      const a=i*2.4,r=.304*Math.sqrt(i),u=x+r*Math.cos(a),v=z+r*Math.sin(a);
      const h=.523+.167*Math.cos(i*4.32),light=i%3?0xffebd1:0xffb8aa;
      k.cyl(u,h/2,v,.012,h,0x427562);
      k.ball(u,h,v,.112,.077,.112,light,true);
      if(i%6===0)k.glow(u,h+.063,v,.87,light)
    }
    k.pool(x,z,0,4.3,4.3,0xffb695)
  }
  const exhibits=[];
  const station=features.find(f=>f.metro);
  const shade=(x,z)=>!station||!segments(station.p,true).some(s=>lineDistance(x,z,s)<4.86);
  const roads=[],occupied=[],stores=[],markers=new Set(),rand=rng(X*183+Z*1973);
  const owns=(x,z)=>x>=X&&x<X+width&&z>=Z&&z<Z+width;
  if(X<3690&&X+width>3475&&Z<3470&&Z+width>3430)recordLights(k,owns);
  if(owns(...ringFair.target))fairBooth(k);
  if(X<12776&&X+width>12690&&Z<3995&&Z+width>3735)drawBeacon(k,owns,occupied);
  if(X<7980&&X+width>7460&&Z<1790&&Z+width>774)chimeWalk(k,owns);
  if(X<9210&&X+width>8340&&Z<2695&&Z+width>2330)awningWalk(k,owns);
  if(X<17300&&X+width>17200&&Z<7925&&Z+width>7795)windFlowers(k,owns,occupied);
  if(X<3315&&X+width>3052&&Z<7377&&Z+width>6926)standLights(k,owns,occupied);
  if(X<4505&&X+width>3500&&Z<7340&&Z+width>6650)fishLights(k,owns);
  if(X<17110&&X+width>16724&&Z<7600&&Z+width>6995)spanLights(k,owns);
  if(X<15742&&X+width>15370&&Z<5651&&Z+width>5255)starWalk(k,features,owns,occupied);
  if(X<2410&&X+width>2010&&Z<3480&&Z+width>3050){
    railway(k,features,owns);sewingStall(k,owns)
  }
  if(X<6180&&X+width>6030&&Z<2390&&Z+width>2290)stringLights(k,owns);
  if(X+width>12700&&X<13050&&Z+width>3970&&Z<4200)riverBanks(k,owns);
  if(X<13796&&X+width>13650&&Z<5320&&Z+width>5230)skyMarket(k,owns);
  if(X<15618&&X+width>15108&&Z<5770&&Z+width>5614)skyAquarium(k,owns);
  if(X<16300&&X+width>15860&&Z<6250&&Z+width>5840)eveningMarket(k,owns);
  if(X<8540&&X+width>8230&&Z<3480&&Z+width>2760)postalLights(k,owns);
  if(X<8820&&X+width>7890&&Z<5100&&Z+width>3450)forestScenes(k,owns);
  if(X<6050&&X+width>5608&&Z<2900&&Z+width>2260)festivalArt(k,owns);
  if(X<12942&&X+width>12742&&Z<4704&&Z+width>4398)letterLane(k,owns);
  if(X<13550&&X+width>12750&&Z<5000&&Z+width>4350)mailArt(k,owns);
  if(X<3120&&X+width>2060&&Z<3990&&Z+width>3530)wausanArt(k,owns);
  if(X<2482&&X+width>2457&&Z<3711&&Z+width>3679)railGarden(k,owns,occupied);
  if(X<5560&&X+width>4780)hillArt(k,owns);
  if(X<5460&&X+width>4930&&Z<3060&&Z+width>2790)lanternArt(k,owns);
  if(X<6290&&X+width>6180&&Z<2350&&Z+width>2250)palaceLights(k,owns,occupied);
  pageDisplays(k,owns);clockwork(k,owns);skyLetter(k,owns);filmCart(k,owns);oldTram(k,owns);lightCourt(k,owns);
  if(X<2435&&X+width>1950&&Z<6325&&Z+width>5440)paperLights(k,owns);
  if(X<2036&&X+width>2020&&Z<6320&&Z+width>6304)riverShop(k,owns,occupied);
  if(X<12901&&X+width>12873&&Z<4030&&Z+width>4004)reedGarden(k,owns);
  if(X<3033&&X+width>2971&&Z<6890&&Z+width>6816)parkBreeze(k,owns,occupied);
  bicycleStops(k,owns,X,Z,features,width);terraces(k,owns,X,Z);picnicWalk(k,owns,X,Z);
  junction(k,owns);boards(k,owns);
  if((X<7576&&X+width>7554||X<8679&&X+width>8655)&&Z<2528&&Z+width>2410)marketArt(k,owns);
  if(X<6852&&X+width>6788&&Z<2172&&Z+width>1910){
    for(const [i,f] of fairRows.entries())if(owns(f.x,f.z)){
      stall(k,f.x,f.z,f.angle,1,f.type,i,f);occupied.push([f.x,f.z])
    }
    fairLines(k,owns)
  }
  if(X<6850&&X+width>6779&&Z<2280&&Z+width>1770)wordArt(k,owns);
  if(X<12734&&X+width>12631&&Z<3774&&Z+width>3571)pencilLane(k,owns,occupied);
  // At the right-angle turn after the film gallery, the old fruit cart
  // straddled the following footway. Reserve the inside lot before sampling.
  if(owns(12620.32,3554.23)){
    cart(k,12620.32,3554.23,-Math.PI/2,2);
    occupied.push([12620.32,3554.23]);
    const w=k.walls.at(-1);
    k.restoreStart=(x,z)=>x>w[0]-.19&&x<w[2]+.19&&z>w[1]-.19&&z<w[3]+.19?[12617,3554.23]:[x,z]
  }
  // Keep the fish-shaped pastry stall on the stream side of the walking line.
  // The old procedural spot falls inside the new zebra crossing.
  if(owns(7558.55,2410.09)){
    cart(k,7558.55,2410.09,-.229,0);occupied.push([7558.55,2410.09])
  }
  if(X<6441&&X+width>6210&&Z<5377&&Z+width>5267)namArt(k,owns);
  if(X<8045&&X+width>7710&&Z<2446&&Z+width>2152)jongArt(k,owns);
  if(X<8218&&X+width>8120&&Z<2672&&Z+width>2590)theatreCorner(k,owns);
  if(X<7776&&X+width>7710&&Z<2674&&Z+width>2588)paperCorner(k,owns);
  if(X<8620&&X+width>8384&&Z<2620&&Z+width>2576)arcadeLights(k,owns);
  if(X<17444&&X+width>17403&&Z<8155&&Z+width>8115)shelfWalk(k,owns);
  if(X<17620&&X+width>17558&&Z<8502&&Z+width>8376)stationLamps(k,owns);
  if(X<2410&&X+width>2330&&Z<3732&&Z+width>3700)artWalk(k,owns);
  lakeGardens(k,features,owns,X,Z,width);
  summit(k,owns);
  promenade(k,features,owns,X,Z,width,rand);
  exhibition(k,features,X,Z,width,owns);
  for(const f of features)if(f.kind==='r'||f.kind==='w')for(const line of f.lines){
    const {x,z,dx,dz,l}=line;
    if(Math.min(x,x+dx)>X+width+18||Math.min(z,z+dz)>Z+width+18||Math.max(x,x+dx)<X-18||Math.max(z,z+dz)<Z-18)continue;
    if(f.kind==='r')roads.push({line,f});
    else{
      const n=ceil(l/3.95);
      for(let i=0;i<n;i++){
        const u=(i+.5)/n,a=x+dx*u,b=z+dz*u,r=atan2(-dz,dx);
        if(!owns(a,b))continue;
        if(a>7460&&a<8840&&b>3970&&b<4680){
          fortress(face(k,a,b,r),l/n,i);continue
        }
        k.box(a,1.35,b,l/n+.1,2.7,1.14,0xc8b6a1,r);
        k.box(a,2.815,b,l/n+.18,.371,1.61,0x534855,r)
      }
    }
  }
  for(const f of features){
    if(f.id===6127600&&f.p[0].join(',')==='6297.3,5365.4')continue;
    if(f.booth){
      const {x,z,angle,width,index}=f.booth;
      if(owns(x,z)){
        if(f.booth.sewing)sewingFront(k,f);
        else if(f.booth.inlet)inletFront(k,f);
        else if(f.booth.creek)creekMarket(k,f);
        else if(f.booth.east)marketFront(k,f);
        else if(f.booth.mapo)mapoShop(k,f);
        else if(f.booth.ahyeon)westFrontage(k,f);
        else if(!hillFront(k,f)&&!namCounter(k,f)){
          const n=(index*7+floor(index/13))%12;
          const local=f.booth.songpa?songpaShop(k,f):null;
          shop(k,x,z,angle,width,local?.n??n,local?9:5,index%3!==0,local?.stock)
        }
        if(!f.booth.sewing||f.booth.trade!=='수틀')roofTrim(k,f);
        occupied.push([x,z])
      }
      continue
    }
    if(f.kind!=='b'||isGate(f)||f.lakeTower||f.h<3.1||['광화문','남산서울타워','동대문디자인플라자'].includes(f.name))continue;
    const theme=nearest(points,f.cx,f.cz),districtDist=hypot(f.cx-points[theme][0],f.cz-points[theme][1]);
    if(theme===1&&f.cx>6470&&f.cx<7110&&f.cz<1612||theme===3&&districtDist<152)continue;
    const lines=segments(f.p,true),sign=Math.sign(lines.reduce((a,s)=>a+s.x*s.dz-s.dx*s.z,0));
    for(const s of lines){
      if(s.l<3.64)continue;
      const nx=sign*s.dz/s.l,nz=-sign*s.dx/s.l,angle=atan2(nx,nz);
      if(f.id===15657900&&nz<-.8&&s.l>8)continue;
      if(f.id===1480300&&s.x===7819&&s.z===2168.4)continue;
      if(recordFront(k,f,s,angle,owns,occupied))continue;
      if(fairFront(k,f,s,angle,owns,occupied))continue;
      if(majoFront(k,f,s,angle,owns,occupied))continue;
      if(storyFront(k,f,s,angle,owns,occupied))continue;
      if(bookWall(k,f,s,angle,owns))continue;
      if(stationFront(k,f,s,angle,owns,occupied))continue;
      if(printFront(k,f,s,angle,owns,occupied))continue;
      if(fairWall(k,f,s,angle,owns,occupied))continue;
      if(pondFront(k,f,s,angle,owns,occupied))continue;
      if(namWindow(k,f,s,angle,owns,occupied))continue;
      if(jewelRow(k,f,s,angle,owns,occupied))continue;
      if(alleyPrint(k,f,s,angle,owns,occupied))continue;
      if(s.l<4.12)continue;
      if(f.id===6894400&&s.x>=2351&&s.z>=3069&&s.l>8&&nx<-.5&&nz>.4){
        dongjin(k,s,angle,owns);continue
      }
      if(f.id===2235300&&s.x===2336.7&&s.z===3734.9){
        const x=s.x+s.dx/2+nx*.082,z=s.z+s.dz/2+nz*.082;
        if(owns(x,z)){recordCorner(k,x,z,angle);occupied.push([x,z])}
        continue
      }
      if(f.id===14817000&&s.x===8200.1&&s.z===2638.1){
        const x=s.x+s.dx/2,z=s.z+s.dz/2;
        if(owns(x,z)){cameraShop(k,x,z,angle,s.l);occupied.push([x,z])}
        continue
      }
      if(streetWindow(k,f,s,angle,owns,occupied))continue;
      if(wallPicture(k,f,s,angle,owns,occupied))continue;
      if(electronics(k,f,s,angle,owns,occupied)||pressFront(k,f,s,angle,owns,occupied))continue;
      if(ttukseomFront(k,f,s,angle,owns,occupied,transom))continue;
      if(craftFront(k,f,s,angle,owns,occupied,seaFront))continue;
      if(tideWall(k,f,s,angle,owns,occupied))continue;
      if(ceramicFront(k,f,s,angle,owns,occupied))continue;
      if(creekFront(k,f,s,angle,owns,occupied))continue;
      if(wausanShop(k,f,s,angle,owns,occupied,plushCounter))continue;
      if(hillShop(k,f,s,angle,owns,occupied))continue;
      if(filmFront(k,f,s,angle,owns,occupied))continue;
      if(glassRow(k,f,s,angle,owns,occupied))continue;
      if(platformShop(k,f,s,angle,owns,occupied,seaFront))continue;
      if(wangsimniFront(k,f,s,angle,owns,occupied))continue;
      if(campusFront(k,f,s,angle,owns,occupied,plushCounter))continue;
      if(historyFront(k,f,s,angle,owns))continue;
      if(oldFront(k,f,s,nx,nz,angle,owns,occupied))continue;
      // Broad north-facing wall at the elbow of Yulgok-ro 6-gil.
      if(f.id===14525000&&nz<-.95&&s.l>12){
        const x=s.x+s.dx/2,z=s.z+s.dz/2;
        if(owns(x,z))gallery(k,x,z,angle,s.l);
        continue
      }
      if(f.metro){
        const n=ceil(s.l/7.15),w=s.l/n;
        for(let i=0;i<n;i++){
          const u=(i+.5)/n,x=s.x+s.dx*u+nx*.093,z=s.z+s.dz*u+nz*.093;
          if(owns(x,z))stationBay(k,x,z,angle,w,i,f.metro)
        }
        continue
      }
      const count=Math.min(13,Math.max(1,floor(s.l/5.13))),w=Math.min(7.18,s.l/count-.095);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count,x=s.x+t*s.dx+nx*.096,z=s.z+t*s.dz+nz*.096;
        if(!owns(x,z))continue;
        if(f.id===529400&&s.x===12711&&s.z===3870.6&&j>=count-3){
          reedPrint(k,x,z,angle,w,count-j-1);occupied.push([x,z]);continue
        }
        if(f.id===14171500&&nz<-.95&&s.l>4.2){
          teaWindow(k,face(k,x,z,angle),x>7877?5:2,w,1.2);continue
        }
        const hit=nearestRoad(x,z,roads);
        if(x>2050&&x<2365&&z>2990&&z<3130&&hit&&hit.d>.53&&hit.d<5.67&&
          nx*hit.dx+nz*hit.dz>hit.d*.57&&!obstructed(features,x+nx*.28,z+nz*.28)){
          exhibits.push([x,z,angle,w,floor(f.id/100)+j+floor(z)])
        }
        if(hit&&hit.d<5.8&&nx*hit.dx+nz*hit.dz>hit.d*.35&&f.h<9&&
           ((theme===4&&districtDist<164)||(theme===0&&districtDist<460))){
          const p=face(k,x,z,angle),top=Math.min(3.59,f.h);
          if(hit.d<1.65){
            p.shade(0,w,.227);
            if(w>4.4)p.shade(w*.33,.452,.61);
            p.box(0,top-.32,.16,w,.17,.45,wood);
            p.box(0,top-.14,.175,w+.07,.179,.63,0x433a4b,0,.235);
            for(let m=-w/2;m<w/2;m+=.191)p.rod([m,top+.042,-.08],[m,top-.17,.52],.087,0x534953);
            for(const side of [-1,1])p.box(side*(w/2-.093),top*.48,.069,.139,top-.24,.148,wood);
            const seed=floor(f.id/100)+j+floor(s.x+s.z);
            if(w>4.4)lantern(p,w*.33,top-.75,.323,0xff9152);
            if(hit.d>.82&&hit.d<1.35&&seed%4!==1)teaWindow(k,p,seed,w,hit.d)
          }
        }
        if(x>7870&&x<18700&&z>2200&&hit&&hit.d>.39&&hit.d<1.35&&
          nx*hit.dx+nz*hit.dz>hit.d*.63&&!obstructed(features,x+nx*.17,z+nz*.17)){
          exhibit(k,x,z,angle,w,floor(f.id/100)+j)
        }
        if(!hit||hit.d<1.35||hit.d>hit.r.f.width/2+10.6||nx*hit.dx+nz*hit.dz<hit.d*.47)continue;
        if(obstructed(features,x+nx*1.19,z+nz*1.19))continue;
        const id=floor(f.id/100)+j*5+floor(s.x*.4);
        stores.push({x,z,angle,w,id,theme,d:hit.d})
      }
    }
  }
  stores.sort((a,b)=>a.d-b.d);
  const used=new Set();
  const limit=X>12240&&X<12780&&Z>4500&&Z<4910?19:14;
  for(const {x,z,angle,w,id,theme} of stores){
    if(occupied.length>=limit)break;
    if(occupied.some(([a,b])=>hypot(x-a,z-b)<4.35))continue;
    let n=id%12;
    for(let j=0;j<12&&used.has(n);j++)n=(n+1)%12;
    used.add(n);if(used.size===12)used.clear();
    shop(k,x,z,angle,w,n,theme,occupied.length<8);
    occupied.push([x,z])
  }
  for(const v of exhibits){
    const [x,z]=v;
    if(occupied.some(([a,b])=>hypot(x-a,z-b)<4.04))continue;
    catGallery(k,...v);occupied.push([x,z])
  }
  const square=X<12005&&X+width>11948&&Z<3219&&Z+width>3156;
  if(X<9562&&X+width>9500&&Z<2656&&Z+width>2628)clothLights(k,owns);
  if(square)plazaLights(k,owns,occupied);
  if(X<13169&&X+width>13143&&Z<4820&&Z+width>4784)railCorner(k,owns,occupied);
  stageGarden(k,owns,occupied,bench);
  foxGarden(k,owns,occupied);stationArch(k,owns,occupied);
  if(X<12768&&X+width>12731&&Z<4378&&Z+width>4240)crossingMarket(k,owns,occupied,bench);
  roadsideTransit(k,transit,owns,features,roads,occupied);
  seoulForest(k,features,roads,owns,occupied);
  if(X<12605&&X+width>12240&&Z<5797&&Z+width>5100)glassGarden(k,features,roads,owns,occupied);
  woodland(k,features,roads,owns,occupied);
  const crossings=transit.filter(s=>s.parts),stops=transit.filter(s=>!s.parts);
  const onStripes=(x,z)=>crossings.some(f=>f.parts.some(s=>lineDistance(x,z,s)<(square?4.17:f.length>16?2.89:f.length>9?2.41:2.08)));
  const vendors=X>2020&&X<2830&&Z>4400&&Z<5110?features.map(mapoDoor).filter(Boolean):
    X>17150&&X<17800&&Z>7850&&Z<8760?features.map(vendorPoint).filter(Boolean):
    X>3880&&X<5370&&Z>2720&&Z<3540?features.map(studioDoor).filter(Boolean):[];
  const doorGap=X>2020&&X<2830&&Z>4400&&Z<5110?10.87:X>17150&&X<17800&&Z>7850&&Z<8760?10.44:3.88;
  const atDoor=(x,z)=>byBeacon(x,z)||workClear(x,z)||postSpace(x,z)||reedSight(x,z)||stageLane(x,z)||glassClear(x,z)||charmClear(x,z)||storyClear(x,z)||seaClear(x,z)||shopClear(x,z)||trainSight(x,z)||shopSight(x,z)||fairSpace(x,z)||wordClear(x,z)||sewingClear(x,z)||marketClear(x,z)||namSpace(x,z)||jongSpace(x,z)||chungSpace(x,z)||samilSpace(x,z)||arcadeSpace(x,z)||shelfSpace(x,z)||marketSpace(x,z)||keepClear(x,z)||Math.abs(x-lanternStudio.door[0])<7&&Math.abs(z-lanternStudio.door[1])<9||nearKeys(x,z)||showLane(x,z)||underSign(x,z)||inFrame(x,z)||atWorkshop(x,z)||forecourt(x,z)||inVillage(x,z)||railBed(x,z)||bookClear(x,z)||potteryClear(x,z)||clearVenue(x,z)||clearStop(x,z)||reserved(x,z)||vendors.some(([a,b])=>hypot(a-x,b-z)<doorGap);
  const fits=(x,z,gap=2.9)=>{
    if(garden(x,z)||atDoor(x,z)||lawnSpace(x,z)||cycleClear(x,z))return false;
    // Keep the tree crowns out of the view from the Achasan-ro photo stop.
    if(x>14115&&x<14156&&z>5163&&z<5189)return false;
    // Keep the picture plane clear between the photo stop and the screen.
    if(z>1510&&z<1529&&x>7890&&x<7905)return false;
    if(x>17618&&x<17686&&z>8490&&z<8559&&Math.abs((x-17637.8)*.765-(z-8515.7)*.644)<5.8)return false;
    if(lakeClear(x,z)||audience(x,z)||underpass(x,z)||summitClear(x,z)||!owns(x,z)||onStripes(x,z)||obstructed(features,x,z)||occupied.some(([a,b])=>hypot(a-x,b-z)<gap))return false;
    // Keep the sightline to the narrow bus sign clear along the curb.
    if(stops.some(s=>hypot(x-s.x,z-s.z)<6.84&&
       Math.abs((x-s.x)*Math.sin(s.angle)+(z-s.z)*Math.cos(s.angle))<1.39))return false;
    for(const r of roads)if(lineDistance(x,z,r.line)<(r.f.type===0?r.f.width*.5+.48:Math.min(2.55,r.f.width*.42+.43)))return false;
    occupied.push([x,z]);return true
  };
  // Sample by arc length along each way, not once per vertex. This prevents
  // short segments at bends from filling up with lamps and repeated signs.
  for(const {line:s,f} of roads){
    if(f.riverWalk){riverDeck(k,f,s,owns);continue}
    if(f.stream){
      if(s===f.lines[0]){
        if(f.stones)pavingStones(k,f,owns);
        else creekBridge(k,f,owns,features)
      }
      continue
    }
    const dx=s.dx/s.l,dz=s.dz/s.l,a=atan2(-dz,dx),w=f.width/2;
    const step=f.crossing?16.4:f.bridge?10.4:f.type===0?12.7:8.37;
    const start=((f.id%7+.69-s.offset)%step+step)%step;
    let u=start;
    if(f.bridge&&s.l>1){
      const n=ceil(s.l/3.5),inlet=inletSpan(f,s);
      for(let i=0;i<n;i++){
        const x=s.x+dx*(i+.5)*s.l/n,z=s.z+dz*(i+.5)*s.l/n;
        if(!owns(x,z))continue;
        // Gangbyeonbuk-ro runs below this path. Only crossing streets
        // on the same level need openings in their pedestrian parapets.
        const forestBridge=f.id===51360&&x>12510&&x<12580;
        if(inlet)spanArt(k,x,z,i,n,inlet);
        if(forestBridge||inlet){
          const p=face(k,x,z,a),length=s.l/n;
          for(let j=0;j<12;j++)p.box(length*((j+.5)/12-.5),-.012,0,length/12-.014,.048,2*w+.01,
            [0xc08760,0xcd976b,0xb67b54,0xc48c68][(j+i)%4])
        }
        if(f.crossing)deck(k,x,z,a,s.l/n);
        for(const sign of [-1,1]){
          // The source includes separate footways on both sides of some
          // bridges. A rail from a crossing way must not span another deck.
          const edgeX=x-sign*dz*w,edgeZ=z+sign*dx*w;
          if(cycleClear(edgeX,edgeZ)||!forestBridge&&!inlet&&roads.some(r=>r.f.id!==f.id&&Math.abs(dx*r.line.dz-dz*r.line.dx)>.32*r.line.l&&
            lineDistance(edgeX,edgeZ,r.line)<r.f.width/2+1.67))continue;
          const p=face(k,edgeX,edgeZ,a);
          if(f.crossing){handrail(k,p,f.crossing,s.l/n,i);continue}
          if(forestBridge||inlet){
            handrail(k,p,{color:inlet?.tint||0x72dfdb},s.l/n,i);continue
          }
          ordinaryRail(k,p,s.l/n)
        }
      }
    }
    for(;u<s.l;u+=step){
      const x=s.x+u*dx,z=s.z+u*dz,n=(floor(x*.193)+floor(z*.379)+f.id)%43;
      const side=n%2===0?1:-1,offset=w+(f.bridge?.33:1.13);
      let r=x-side*dz*offset,t=z+side*dx*offset;
      if(!owns(r,t)||cycleClear(r,t))continue;
      if(f.crossing){
        bridgeLamp(k,r,t,atan2(dx,dz),f.crossing,floor((s.offset+u)/step),side);continue
      }
      if(f.bridge){
        if(inletSpan(f,s))continue;
        if(n%2||f.type>=2){
          k.lamp(r,t);
          if(f.name&&n%5===1)board(face(k,r+dx*1.34,t+dz*1.34,atan2(dx,dz)),f.name)
        }
        continue
      }
      const theme=nearest(points,x,z);
      const curb=curbOffsets.get(f.id);
      if(curb&&hypot(r-curb[0],t-curb[1])<.02){
        r+=dx*curb[2];t+=dz*curb[2]
      }
      if(!fits(r,t))continue;
      const p=face(k,r,t,a+(side>0?Math.PI:0));
      if(f.name&&!markers.has(f.name)&&n%4===0){board(p,f.name.slice(0,14));markers.add(f.name)}
      else if(n%5===1||n%5===3){
        if(cartSight(r,t))tree(r,t,.7,0);
        else k.lamp(r,t)
      }
      else if(n%9===0)bench(p);
      else if(n%8===4&&f.type!==0)cart(k,r,t,a+(side>0?Math.PI:0),(floor(n/8)+theme)%4);
      else tree(r,t,.68+rand(0,.32),n%4);
      if(n%5===0&&f.type!==0&&f.type!==3&&[0,4,5,7,8].includes(theme)){
        const side=f.width/2+.92;
        if(!onStripes(x+dz*side,z-dx*side)&&!onStripes(x-dz*side,z+dx*side))
          lightWalk(k,x,z,dx,dz,f.width+1.84,n,n%2===0)
      }
      const b=x+side*dz*(offset+1.52),c=z-side*dx*(offset+1.52);
      if(n%4!==2&&fits(b,c,3.56)){
        if(n%11===1&&f.type!==0)cafeSet(face(k,b,c,a),0,0,shade(b,c));
        else if(n%6===5)cart(k,b,c,a+(side<0?Math.PI:0),floor(n/6));
        else if(n%7===0)bench(face(k,b,c,a));
        else if(n%4===1){
          if(Math.hypot(b-7547.58,c-2409.52)>3.1)planter(face(k,b,c),0,0,.43)
        }
        else tree(b,c,rand(.78,1.18),floor(n/2)%4)
      }
    }
  }
  // Street festivals in the narrowest quarters. The lantern lines are
  // attached to the eaves so no poles impede the narrow pedestrian streets.
  if(owns(7908.11,1806.34)){
    for(let i=0;i<6;i++){
      const x=7908.11+i*.057,z=1808.48+4.97*i;
      lightWalk(k,x,z,.015,1,2.89,i,false);
      for(const side of [-1,1]){
        const p=face(k,x+side*1.193,z,side*Math.PI/2);
        lantern(p,0,2.956,0,i%2?0xff6541:0xffcf6a)
      }
    }
  }
  // An unmapped frontage stays open. Set a short row of picnic tables or a
  // flower kiosk back from the road instead of inventing a building footprint.
  const parks=features.filter(f=>f.kind==='p');
  if(stores.length<3&&!parks.length&&roads.length){
    const nearWater=features.some(f=>f.kind==='a');
    for(let i=0;i<12;i++){
      const x=X+rand(3,width-3),z=Z+rand(3,width-3),hit=nearestRoad(x,z,roads);
      if(!hit||hit.r.f.bridge||hit.d<hit.r.f.width/2+3||hit.d>hit.r.f.width/2+11)continue;
      if(!fits(x,z,4.95))continue;
      const a=atan2(hit.dx,hit.dz),p=face(k,x,z,a);
      if(i%3===0&&!nearWater)cart(k,x,z,a,(floor(x/16)+floor(z/16))%4);
      else if(i%3===1)cafeSet(p,0,0,shade(x,z));
      else{
        bench(p);planter(p,-1.56,0,.48);planter(p,1.56,0,.48)
      }
      const lx=x+2.08*Math.cos(a),lz=z-2.08*Math.sin(a);
      if(!atDoor(lx,lz))k.lamp(lx,lz);
      break
    }
  }
  for(let i=0;i<27;i++){
    const x=X+rand(0,width),z=Z+rand(0,width);
    if((i<5||parks.some(f=>contains(f,x,z)))&&fits(x,z,4.14)){
      tree(x,z,rand(.83,1.37),floor(rand(0,4)));
      for(let j=-2;j<=2;j++)k.ball(x+.43*j,.265,z+rand(-.42,.42),.6,rand(.29,.67),.56,j%2?0x7e8946:0x9c9e51)
    }
  }
  if(stores.length<5)plazas(k,features,roads,points,occupied,owns)
}
