import {recordStart} from './districts/moonrecord.js';
import {ringStart} from './districts/ringfair.js';
import {addFinder,placeIndex} from './placefinder.js';
import {lampStarts,lampRoute,lampTitle} from './districts/lanternpath.js';
import {railWork,frameStarts,frameRoute,frameTitle} from './districts/railwork.js';
import {restoreSangwon} from './districts/sangwon.js';
import {stageStart,majoStarts} from './districts/majopath.js';
import {foxStarts,foxStart} from './districts/foxpath.js';
import {glassShops,glassStarts} from './districts/glasswalk.js';
import {charmShops,companionStarts} from './districts/companionwalk.js';
import {storyShops} from './districts/pildong.js';
import {seaBays} from './districts/seabays.js';
import {hillShops,riverStands} from './districts/yongsanwalk.js';
import {southStarts,lanterns} from './districts/wonhyo.js';
import {littleStart,railShops} from './districts/littleline.js';
import {eastStarts} from './districts/eastlinks.js';
import {pencilStart} from './districts/pencils.js';
import {stitchStarts} from './districts/sindang.js';
import {northEnd,flightStart,iceStart} from './districts/sogang.js';
import {inletStarts} from './districts/inletwalk.js';
import {glassStart} from './districts/grovepath.js';
import {dockStarts,isDockWalk,placeAt} from './districts/forestbank.js';
import {northDocks} from './districts/northbank.js';
import {whaleStart} from './districts/whalepath.js';
import {windStart} from './districts/windpath.js';
import {workshopStart} from './districts/pondlane.js';
import {cinemaStart} from './districts/marquee.js';
import {flowerStart} from './districts/railgarden.js';
import {resumeNam,bakery} from './districts/namwalk.js';
import {sealShop} from './districts/jongseal.js';
import {resumeJong,fishView} from './districts/jongno.js';
import {resumeMarket,tiger,gallery} from './districts/marketwalk.js';
import {resumeSamil} from './districts/samil.js';
import {resumeArcade,resumeChung} from './districts/euljiwalk.js';
import {ginkgo} from './districts/ginkgo.js';
import {bookScene,sewingScene} from './districts/pagewalk.js';
import {eveningStarts} from './districts/sunsetmarket.js';
import {wildStarts,animalStarts} from './districts/wildpath.js';
import {filmStarts} from './districts/filmwalk.js';
import {mailStarts} from './districts/airmail.js';
import {northStarts,teaStart} from './districts/ceramics.js';
import {lanternStudio} from './districts/creekshops.js';
import {fairStart} from './districts/redfair.js';
import {wausanStarts} from './districts/wausan.js';
import {bookStops} from './districts/wordmarket.js';
import {wordStarts} from './districts/wordwalk.js';
import {creekStarts} from './districts/creekpath.js';
import {hillStarts} from './districts/hillpath.js';
import {clothStarts,resumeCloth} from './districts/clothwalk.js';
import {kiteStarts} from './districts/kitepath.js';
import {plazaStarts,resumePlaza} from './districts/wangwalk.js';
import {exhibitStarts} from './districts/transfer.js';
import {marketWalkStarts} from './districts/bangsan.js';
import {studioStarts} from './districts/songpa.js';
import {riverStarts,bowStarts,longStarts,sectionStarts} from './districts/jamsilway.js';
import {lakeStarts} from './districts/ilgam.js';
import {craftStarts} from './districts/yeonmu.js';
import {filmStand} from './districts/wangsimni.js';
import {bankStarts,birdStarts} from './districts/jungnang.js';
import {upcomingStops} from './waystops.js';
import {muralStarts} from './districts/campusart.js';
import {sinchonStarts} from './districts/sinchon.js';
import {districtStarts} from './districts/saemunan.js';
import {venueStarts} from './districts/downtown.js';
import {yeonStarts,yeonWalk,catStarts} from './districts/yeonpath.js';
import {forestStarts,forestWalk,lake} from './districts/forestpath.js';
import {boardAt,callsAlongRiver,laterStops} from './districts/busway.js';
import {destinations} from './districts/eastmarket.js';
import {docks} from './districts/cyclepath.js';
import {stops as greenStops} from './districts/line2.js';
import {nearMap} from './nearmap.js';
import {validPin} from './nearby.js';
import {btn,el,diary,collect} from './journey.js';
import {names,metres,navigation} from './directions.js';
import {source,unpack} from './districts/geography.js';
import {onward,connect,ends,other,keyOf,restoreRoute,itinerary} from './courseplan.js';

// Street starts, including the guided spur. No city stamp on entry.
const marketStarts=destinations.map(d=>[d.key,d.label,...d.spawn]);
const byways={0:northStarts,1:[...wordStarts,...bookStops.map(e=>e.start),...districtStarts,bookScene.start,...filmStarts[1]],2:[...creekStarts,tiger.start,[lanternStudio.key,lanternStudio.title,...lanternStudio.spawn]],3:[
  ...southStarts(3),...hillShops.map(v=>v.start),lanterns[0].start,...wildStarts(3),...animalStarts,
  ['haebangchon','해방촌 뜨개 골목',7434.2,4871.5,.83,.048],
  ['huam','후암동 책방길',7101.4,4749.6,1.87,.048],
  bakery.start,
  ['namyeong','남영역 철길',6338.2,5342.6,1.89,-.078],
  ['wonhyo','원효로 전자 골목',4865.7,6271.7,1.91,.048]
],4:[['potteryback','도자기 산책 · 익선동 → 안국 → 북촌'],teaStart,sealShop.start,...venueStarts(4)],5:[...glassStarts,...foxStarts,...exhibitStarts(3),...majoStarts,foxStart,stageStart,ringStart,...glassShops.map(b=>b.start),...wildStarts(5),...storyShops.map(v=>v.start),...marketWalkStarts,gallery.start,fishView.start,['chungmuro','충무로 골목극장',8190.3,2604.65,-.205,-.049],...clothStarts,...stitchStarts,...exhibitStarts(0),...exhibitStarts(2),...birdStarts,pencilStart,cinemaStart,...plazaStarts,sewingScene.start,...venueStarts(5),['lightcourt','을지로 빛마당',8031.96,2439.61,3.062,-.052],...marketStarts.slice(0,2),['hangfilm',filmStand.name,...filmStand.spawn],['toegye','퇴계로 분식 산책길',10473.79,2693.85,-1.53587,.042]],6:[
  ['sogang','서강대교 북단',...northEnd,2.7365,-.091],flightStart,iceStart,
  ['yeouido','여의도 소풍길',2344.31,6411.04,-2.077,.019],
  ['bikewest','서강 나루 자전거',2023,6301.8,-1.712,.032],
  ['bike','물빛광장 자전거',2503.4,6647,-2.241,.032],
  ['bikeeast','여의나루 자전거',3028,6882.9,-2.268,.032],
  ...southStarts(6),lanterns[1].start,...riverStands.map(v=>v.start),...dockStarts(6),
  ['mulbit','여의도 물빛무대',2445.28,6453.36,-.5064,-.167],
  ['hangangmarket','한강 야시장',2513.19,6504.46,-2.062,.024]
],7:[
  ...dockStarts(7),...wausanStarts,
  ...companionStarts,
  ...charmShops.map(b=>b.start),fairStart,flowerStart,...yeonStarts,...catStarts,...sinchonStarts,recordStart,...hillStarts,...lampStarts,...filmStarts[0],...muralStarts,
  ['sangsu','상수 음반 골목',2317.82,4688.22,-1.617,.011],
  ['dokmak','독막로 찻집 거리',2713.8,4856.75,2.774,.018],
  ['redroad','홍대 레드로드',2331.26,3734.12,-.437,-.076],
  ['ewha','이대 앞 옷장길',4048.62,3465.47,-1.528,.048],
  ['ahyeon','북아현 예술 골목',4985.46,3012.29,-1.199,.048]
],8:[
  longStarts[0],...eastStarts(8),littleStart,...railShops.map(q=>q.start),...seaBays.map(q=>q.start),...kiteStarts,...mailStarts,...frameStarts,...railWork.map(s=>s.start),...craftStarts,...exhibitStarts(1),whaleStart,workshopStart,...lakeStarts,...forestStarts,...bankStarts,
  ...northDocks.slice(0,3).map(d=>d.start),...dockStarts(8),
  ['deer','서울숲 꽃사슴 길',12459.55,4987.28,1.132,.129],
  ['mirror','서울숲 거울연못',12430.91,5067.55,-1.903,.093],
  ...inletStarts,glassStart,['ducklings','서울숲 호수 다리',...lake,.57,.094],
  ...marketStarts.slice(2),...eveningStarts,callsAlongRiver[0].start,
  ['jayangwalk','자양로 강변 산책길',16232.01,6034.41,-2.83709,.042],
  ['ttukseom','뚝섬역 2번 출구',12960.53,4705.22,-1.957,-.048],
  ['seongsustation','성수역 3번 출구',13849.8,5087.8,-1.915,-.044],
  ['kkustation','건대입구역 6번 출구',14864.05,5486.29,-1.978,-.048],
  ['guui','구의역 4번 출구',16357.3,5912.6,-1.225,-.064],
  ['greenline','아차산로 고가길',14118.33,5181.88,-1.925,-.109]
],9:[
  ...bowStarts,...eastStarts(9),northDocks[3].start,...dockStarts(9),longStarts[1],...sectionStarts,windStart,ginkgo.start,...riverStarts,...studioStarts,
  ...[3,1,4].map(i=>callsAlongRiver[i].start),
  ['jamsilbridge','잠실대교 야경길',16854,7191.5,-2.50,-.107],
  ['songpa','송파대로 산책로',17528.4,8326.1,-2.58,-.077],
  ['jamsilstation','잠실역 사거리',17651.2,8531.6,-2.44,.021],
  ['laketower','타워 전망길',17837.2,8847.1,-.257,-.525]
]};
let network,overview;
const routes=async()=>network??=await source('courses');
async function basemap(){
  if(!overview){
    const data=await source('overview');
    overview=data.lines.map(([type,line])=>[type,unpack(line)])
  }
  return overview
}
// Anchor every stop at its true location. Place its text separately so the
// short Cheonggyecheon–Euljiro section still reads on a 24 km overview.
function stopLabels(g,route,points,xy,targets,here){
  g.font='bold 28px sans-serif';
  const pins=route.grove?route.grove.pins.map((p,i)=>[...xy(p),i]):route.bike?[route.bike.start,route.bike.end].map(i=>[...xy(docks[i].door),i]):route.stops.map(i=>[...xy(points[i]),i]);
  const caption=i=>route.grove?route.grove.labels[i]:route.bike?docks[i].name:names[i];
  const dots=here?[...pins,xy(here)]:pins,labels=[];
  const path=route.points.map(xy);
  for(const [u,v,i] of pins){
    const w=g.measureText(caption(i)).width/2+16;
    let best=Infinity,label;
    for(let y=33;y<=465;y+=8)for(let x=Math.max(w+7,u-165);x<=Math.min(953-w,u+165);x+=10){
      const cost=(x-u)**2+(y-v)**2;
      if(cost>=best||Math.abs(y-v)<39)continue;
      if(dots.some(([a,b])=>Math.abs(x-a)<w+18&&Math.abs(y-b)<44))continue;
      if(labels.some(l=>Math.abs(x-l.x)<w+l.w+9&&Math.abs(y-l.y)<57))continue;
      const overPath=path.some(([a,b])=>Math.abs(x-a)<w+5&&Math.abs(y-b)<29);
      const score=cost+(overPath?7100:0);
      if(score<best){
        best=score;label={i,u,v,x,y,w,color:i===(route.grove?0:route.bike?.start??route.from)?'#226c67':i===(route.grove?2:route.bike?.end??route.to)?'#a74134':'#704546'}
      }
    }
    if(label)labels.push(label)
  }
  for(const {u,v,x,y,color} of labels){
    g.beginPath();g.moveTo(u,v);g.lineTo(x,y);g.strokeStyle=color;g.lineWidth=3;g.stroke()
  }
  for(const {i,u,v,x,y,w,color} of labels){
    if(!route.bike&&!route.grove)targets[i]=[x,y];
    g.fillStyle=color;g.strokeStyle='#fff9e8';g.lineWidth=4;
    g.beginPath();g.arc(u,v,10,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.roundRect(x-w,y-23,w*2,46,17);g.fill();g.stroke();
    g.fillStyle='#fffbe8';g.fillText(caption(i),x,y+1)
  }
}
function draw(canvas,lines,points,selected,route,here,view,choose,step,stop){
  const g=canvas.getContext('2d'),W=canvas.width=960,H=canvas.height=498;
  const zoom=view!=='city';
  let center=zoom?(here||points[selected]):[10240,5120],scale=zoom?.229:.0462;
  const routePath=route?.points;
  if(view==='course'&&routePath){
    const bounds=routePath.slice();
    if(here)bounds.push(here);
    if(stop)bounds.push([stop.pin.x,stop.pin.z]);
    const xs=bounds.map(p=>p[0]),zs=bounds.map(p=>p[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
    center=[(l+r)/2,(t+b)/2];scale=Math.min((W-165)/(r-l),(H-134)/(b-t))
  }
  canvas.setAttribute('aria-label',view==='course'&&route?(route.grove?route.grove.labels.join(' → '):route.bike?docks[route.bike.start].name+' → '+route.title:route.stops.map(i=>names[i]).join(' → '))+' · '+metres(route.length):'서울 도로와 열 곳의 출발지');
  const xy=([x,z])=>[W/2+(x-center[0])*scale,H/2+(z-center[1])*scale];
  g.fillStyle='#f1e0c3';g.fillRect(0,0,W,H);g.lineCap=g.lineJoin='round';
  function line(path,col,w){
    g.beginPath();for(const p of path)g.lineTo(...xy(p));
    if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}
  }
  for(const pass of [2,1,0])for(const [kind,p] of lines)if(kind===pass)
    line(p,['#fffcf1','#77b5bd','#b6c89b'][pass],pass===0?(zoom?3.1:1.65):0);
  if(route){
    line(routePath,'#fffbe7',12);line(routePath,'#bc5138',6);
    if(here&&step)line([...routePath.slice(0,step),here],'#2b746d',6)
  }
  const offsets=[[-6,0],[-51,0],[-63,47],[0,20],[56,-5],[72,53],[0,0],[0,0],[0,0],[0,0]],targets=[];
  g.textAlign='center';g.textBaseline='middle';g.font='bold 24px sans-serif';
  if(view==='course'){
    points.forEach(()=>targets.push([Infinity,Infinity]));
    stopLabels(g,route,points,xy,targets,here);
    if(stop){
      const {pin}=stop,[u,v]=xy([pin.x,pin.z]);
      canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' · 들를 곳 '+pin.title);
      g.beginPath();g.moveTo(u,v);g.bezierCurveTo(u-6,v-10,u-22,v-20,u-22,v-34);
      g.arc(u,v-34,22,Math.PI,2*Math.PI);g.bezierCurveTo(u+22,v-20,u+6,v-10,u,v);
      g.fillStyle='#176260';g.fill();g.strokeStyle='#fff7d6';g.lineWidth=4;g.stroke();
      g.fillStyle='#ffdd86';g.beginPath();g.arc(u,v-34,9,0,Math.PI*2);g.fill()
    }
  }else points.forEach((p,i)=>{
    const [x,z]=xy(p),[a,b]=zoom?[0,0]:offsets[i],u=x+a,v=z+b;
    const col=i===selected?'#a44132':diary.realVisited.includes(i)?'#216561':'#674443';
    targets.push([u,v]);
    g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.moveTo(x,z);g.lineTo(u,v);g.stroke();
    g.beginPath();g.arc(u,v,i===selected?23:20,0,7);g.fillStyle=col;g.fill();g.lineWidth=3;g.strokeStyle='#fffae8';g.stroke();
    g.fillStyle='#fffbe8';g.fillText(i+1,u,v+1);
  });
  if(here){
    g.beginPath();g.arc(...xy(here),11,0,7);g.fillStyle='#1383b1';g.strokeStyle='white';g.lineWidth=4;g.fill();g.stroke()
  }
  canvas.onclick=e=>{
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*W/box.width,z=(e.clientY-box.top)*H/box.height;
    const d=targets.map(([a,b])=>Math.hypot(a-x,b-z));
    if(Math.min(...d)<45)choose(d.indexOf(Math.min(...d)))
  }
}
export function realAtlas(ctx){
  let request=0;
  async function start(i,entry=null,button,saved){
    const ticket=++request;
    if(button){button.disabled=true;button.textContent='골목을 불러오는 중…'}
    let space;
    try{
      const [{createSeoul},data]=await Promise.all([import('./districts/seoul.js'),routes()]);
      if(typeof entry==='string'){
        const pottery=entry==='pottery'||entry==='potteryback';
        entry=restoreRoute(data.courses,{from:i,id:pottery?'0-4':entry});
        if(!entry)throw new Error('산책 코스와 지도의 버전이 달라요.');
        // At Seongsu the first 2.6 m connect the exit to a right turn.
        // Start the outbound walk at that corner facing the long pavement.
        // Keep the original point indices for saved walks and the return leg.
        const step=entry.id==='aquarium'?2:1;
        const [x,z]=entry.points[step-1],[a,b]=entry.points[step];
        saved={from:i,x,z,yaw:Math.atan2(x-a,z-b),pitch:.04,step,pottery}
      }
      saved=resumeNam(entry,resumeJong(entry,resumeSamil(entry,saved)));
      saved=resumeChung(entry,resumeArcade(entry,resumeCloth(entry,resumePlaza(entry,saved))));
      saved=restoreSangwon(entry,resumeMarket(entry,saved));
      space=await createSeoul(ctx,data.points,i,saved);
      if(ticket!==request||button&&!button.isConnected){space.dispose();return}
      navigation(ctx,space,data,i,entry,map,saved,boarding);
      await ctx.enter('real',space);
      if(ctx.extra()===space){space.activate();return true}
      space.dispose()
    }catch(e){
      if(ticket!==request||button&&!button.isConnected)return;
      console.error(e);if(button?.isConnected){button.disabled=false;button.textContent='다시 시도하기'}
      ctx.toast('지도를 열지 못했어요. 연결을 확인하고 다시 시도해 주세요.',4000)
    }
  }
  const byway=(key,button)=>{
    const from=Number(Object.keys(byways).find(id=>byways[id].some(q=>q[0]===key)));
    const place=byways[from]?.find(q=>q[0]===key);
    if(!place)return;
    const [,,x,z,yaw,pitch]=place;
    if(place.length===2)return start(from,key,button);
    const guide=yeonStarts.some(([id])=>id===key)?yeonWalk(key==='yeonnamback'):
      forestStarts.some(([id])=>id===key)?forestWalk(key==='forestback'):null;
    return start(from,guide,button,{from,x,z,yaw,pitch,step:1})
  };
  function boarding(stop){
    const space=ctx.extra(),metro=stop.type===2,mode=metro?'지하철':'버스';
    const title=stop.station?stop.station+' '+stop.name+'번 출구':metro?'지하철 '+stop.name+'번 출구':stop.name.replaceAll('.',' · ');
    const panel=ctx.modal(title,'boarding',mode+'  ·  서울 산책 급행');
    const local=boardAt(stop);
    if(local){
      const options=el('div','','localRail localBus');
      options.append(el('strong','01  노을버스  ·  '+local.name+' 출발'));
      for(const dest of laterStops(local)){
        btn(dest.name+'까지 타기',async e=>{
          const b=e.currentTarget;b.disabled=true;
          try{
            const {busTrip}=await import('./districts/buswindow.js');
            if(b.isConnected&&ctx.extra()===space)busTrip(ctx,space,local,dest)
          }catch{
            if(b.isConnected){b.disabled=false;ctx.toast('버스를 불러오지 못했어요. 다시 눌러 주세요.')}
          }
        },options,'mini')
      }
      options.append(el('small','차창으로 거리를 보며 이동해요. 사진도 찍어 보세요.'));
      panel.append(options)
    }
    if(stop.line2){
      const nearby=el('div','','localRail');
      nearby.append(el('strong','②  한 정거장 창가 여행'));
      for(const i of [stop.line2.i-1,stop.line2.i+1]){
        const dest=greenStops[i];if(!dest)continue;
        btn(dest.name+'까지 타기',async e=>{
          const button=e.currentTarget;button.disabled=true;
          try{
            const {boardTrain}=await import('./districts/carwindow.js');
            if(button.isConnected&&ctx.extra()===space)boardTrain(ctx,space,stop.line2,dest)
          }catch(error){
            if(button.isConnected){button.disabled=false;ctx.toast('열차를 불러오지 못했어요. 다시 눌러 주세요.')}
          }
        },nearby,'mini')
      }
      panel.append(nearby)
    }
    const list=el('div','','stops'),ticket=el('div','','ticket');
    const origin=el('span',stop.station||names[space.current]+' 일대'),to=el('strong','도착지 선택');
    ticket.append(origin,el('span','→'),to);panel.append(ticket,list);
    const notice=space.route?'이동하면 걷기 안내가 끝나요. 완주한 구간의 도장은 남아요.':'게임 속 이동편이에요. 실제 노선과 다를 수 있어요.';
    panel.append(el('p',notice,'hint'));
    let dest=null;
    const buttons=names.map((label,i)=>btn(label,()=>{
      dest=i;to.textContent=label;
      buttons.forEach((b,j)=>{b.classList.toggle('selected',j===i);b.setAttribute('aria-pressed',String(j===i))});
      go.disabled=false;go.textContent=label+'에서 내리기'
    },list,'mini'));
    const row=el('div','','row');panel.append(row);
    btn('계속 걷기',ctx.close,row);
    const go=btn('도착지 선택',async e=>{
      if(dest===null)return;
      const i=dest;
      buttons.forEach(b=>b.disabled=true);
      if(await start(i,null,e.currentTarget)){
        collect(names[i]+'행 '+mode+' 승차권');
        ctx.toast(names[i]+'에 도착했어요. 수첩에 승차권을 담았어요.',2300)
      }else if(panel.contains(go))buttons.forEach(b=>b.disabled=false)
    },row,'main boardNow');
    go.disabled=true
  }
  async function map(){
    const active=ctx.room()==='real'?ctx.extra():null;
    active?.rememberWalk?.();
    const here=active?[ctx.pos.x,ctx.pos.z]:null;
    // The closest district start can be several kilometres away. At a
    // shared endpoint use the name printed on its own walking itinerary.
    const locationText=origin=>{
      if(!active)return '출발지를 누른 뒤 목적지를 고르거나 자유롭게 걸어 보세요.';
      const atStart=origin&&Math.hypot(here[0]-origin.pins[0][0],here[1]-origin.pins[0][1])<1.66;
      const current=placeAt(...here)||(atStart&&origin.labels[0])||active.stall?.title||
        active.label?.replace(/^📷\s*|\s*·\s*실제 거리$/gu,'')||active.road||names[active.current];
      const goal=active.route?(active.route.title||names[active.route.to])+' '+metres(active.remaining).replace(' ','\u00a0'):'';
      return '● 내 위치  ·  '+current+(goal?'   →   '+goal:'')
    };
    let summary=locationText(active?.route?.grove);
    const body=ctx.modal('실제 서울 지도','realMap',summary);
    const subtitle=body.querySelector('small');
    const status=el('p','한강과 골목길을 그리는 중…');body.append(status);
    let data,lines=overview,loadingOverview=false;
    try{
      if(active)data=await routes();
      else [data,lines]=await Promise.all([routes(),basemap()])
    }
    catch{if(status.isConnected){status.textContent='지도 연결이 끊겼어요.';btn('다시 불러오기',map,body)}return}
    if(!status.isConnected)return;status.remove();
    let selected=active?.current??ctx.locationId(),view=active?'near':'city';
    const canvas=el('canvas','','stampmap');canvas.setAttribute('aria-label','서울 도로와 열 곳의 출발지');
    const tools=el('div','','mapTools'),info=el('a','© OpenStreetMap contributors · ODbL','credit');
    info.href='https://www.openstreetmap.org/copyright';info.target='_blank';info.rel='noopener';tools.append(info);
    const modes=el('div','','mapModes');
    const current=active?.route;
    let draft=null,tabs,switches;
    const along=el('div','','along');along.hidden=true;
    function renderStops(trip){
      along.replaceChildren();along.hidden=true;
      if(!trip||trip.local||trip.bike)return;
      const stops=trip===current?active.availableStops():upcomingStops(trip);
      if(!stops.length)return;
      const chosen=trip===current?active.chosenStop():stops.find(s=>s.pin.title===trip.stopName);
      const pick=el('select','','wayStops');
      pick.setAttribute('aria-label','산책 중 들를 곳');
      pick.append(new Option('선택 안 함 · 후보 '+stops.length+'곳',''));
      const left=trip===current?active.remaining:trip.remaining[0];
      for(const s of stops){
        const d=Math.max(0,left-s.remaining);
        pick.append(new Option(s.pin.title+' · '+(d<1?'여기서':metres(d)),s.pin.title,false,s===chosen))
      }
      const text=el('div',chosen?chosen.pin.story+'  ·  '+(chosen.gap>5?'코스에서 약 '+metres(chosen.gap):'산책길에서 잠시 멈춰요.'):'가게나 명소를 고르면 따라 걷다가 잠시 멈춰요.','stopStory');
      if(chosen&&trip===current&&active.tourName())text.textContent+='  ·  '+active.tourName()+' 코스는 '+active.tourCount()+'곳에 차례로 들러요. 목록을 바꾸면 개별 안내로 전환해요.';
      text.setAttribute('aria-live','polite');
      along.append(el('strong','들를 곳'),pick,text);
      along.hidden=false;
      pick.onchange=()=>{
        const stop=stops.find(s=>s.pin.title===pick.value);
        if(trip===current)active.chooseStop(stop);
        else trip.stopName=stop?.pin.title;
        view='course';paint();along.querySelector('select')?.focus({preventScroll:true})
      }
    }
    function setTabs(){
      const trip=(current&&!current.local||draft)?[['course','코스 전체']]:[];
      tabs=active?[['near','내 주변'],...trip,['city','서울 전체']]:[['city','서울 전체'],['area','출발지 확대'],...trip];
      modes.replaceChildren();
      switches=tabs.map(([id,title])=>btn(title,()=>{
        view=id;
        if(draft&&id==='near'){draft=null;selected=active.current;render()}else paint()
      },modes,'mini'))
    }
    const list=el('div','','starts'),detail=el('div','','courseList');
    const plan=el('section','','atlasView'),actions=el('section','','atlasStarts');
    status.hidden=true;status.setAttribute('role','status');
    const progress=el('div','','tripProgress');progress.hidden=true;
    const nearby=el('div','','nearPanel');nearby.hidden=true;
    const display=active&&nearMap(ctx,active,here,canvas,nearby);
    plan.append(modes,canvas,tools,progress,status);actions.append(nearby,along,list,detail);body.append(plan,actions);
    function choose(i){selected=i;draft=null;if(view!=='area')view='city';render()}
    const items=names.map((name,i)=>btn((i+1)+' '+name,()=>choose(i),list,'mini'));
    function paint(preview=draft||current){
      const connections=actions.querySelector('.continuations');
      if(connections)connections.hidden=view!=='near';
      switches.forEach((b,j)=>{
        const on=tabs[j][0]===view;
        b.setAttribute('aria-pressed',String(on));b.classList.toggle('selected',on)
      });
      status.hidden=true;
      subtitle.textContent=draft?names[draft.from]+'에서 출발  ·  '+draft.legs.length+'개 구간  ·  '+metres(draft.length):summary;
      progress.hidden=!current||current.legs.length<2||!!draft;
      if(!progress.hidden){
        progress.replaceChildren();
        const next=current.legs[active.leg];
        if(next)subtitle.textContent=names[current.to]+'까지 '+metres(active.remaining)+'  ·  다음 '+names[next.to]+'  ·  '+(active.leg+1)+'/'+current.legs.length+' 구간';
        current.stops.forEach((id,index)=>{
          if(index)progress.append(' › ');
          const tag=el('span',names[id],index<=active.leg?'visited':index===active.leg+1?'upcoming':'');
          if(index===active.leg+1)tag.setAttribute('aria-current','step');
          progress.append(tag)
        })
      }
      nearby.hidden=view!=='near';
      renderStops(draft||current);
      if(view==='near'){
        display(active.route?.title||names[active.route?.to]);
        return
      }
      // A slow city overview must not hold up the nearby street plan or stop
      // the walker from ending a course. Both use the already resident tiles.
      canvas.classList.remove('chooseStreet');
      if(preview?.local)preview=null;
      draw(canvas,lines||[],data.points,selected,preview,draft?null:here,view,choose,preview===current?active?.step:null,
        draft?upcomingStops(draft).find(s=>s.pin.title===draft.stopName):active?.chosenStop());
      if(lines)return;
      status.hidden=false;status.textContent='서울 전체 지도를 불러오고 있어요.';
      if(loadingOverview)return;
      loadingOverview=true;
      basemap().then(result=>{
        lines=result;
        if(plan.isConnected&&view!=='near')paint()
      }).catch(()=>{
        if(!plan.isConnected||view==='near')return;
        status.textContent='전체 도로를 표시할 수 없어요.';
        btn('다시 불러오기',()=>paint(),status,'mini')
      }).finally(()=>loadingOverview=false)
    }
    const guidedStart=place=>place.length===2||yeonStarts.includes(place)||forestStarts.includes(place);
    function render(){
      const i=selected;
      items.forEach((item,j)=>{item.classList.toggle('selected',i===j);item.setAttribute('aria-pressed',String(i===j))});
      const options=data.courses.filter(c=>ends(c,i));
      setTabs();paint();
      detail.replaceChildren();
      if(!draft)actions.insertBefore(along,list);
      if(!draft)btn(names[i]+'  ·  '+data.points[i][3]+'에서 걷기',e=>start(i,null,e.currentTarget),detail,'main');
      const heading=el('div','','tripHeading'),destination=el('select','','destination');
      destination.setAttribute('aria-label',names[i]+'에서 걸어갈 목적지');
      const first=el('option',draft?'코스 목록으로':'목적지 선택');first.value='';destination.append(first);
      names.forEach((name,j)=>{
        if(j===i)return;
        const option=el('option',name);option.value=String(j);option.selected=j===draft?.to;destination.append(option)
      });
      heading.append(el('h3',names[i]+' 출발 코스'),destination);detail.append(heading);
      destination.onchange=()=>{
        if(destination.value===''){choose(i);return}
        draft=connect(data.courses,i,Number(destination.value));
        if(!draft){ctx.toast('이 동네까지 연결되는 코스가 없어요.');return}
        view='course';render();detail.querySelector('.destination').focus({preventScroll:true})
      };
      if(draft){
        const path=draft.stops.map(j=>names[j]).join(' → ');
        detail.append(el('div',path,'tripPath'),along);
        const go=draft;
        btn(names[go.to]+'까지 걷기  ·  '+metres(go.length),e=>start(i,go,e.currentTarget),detail,'main depart');
        return
      }
      for(const entry of options){
        const id=keyOf(entry);
        const button=btn('→  '+names[other(entry,i)]+'  ·  '+metres(entry[2])+(diary.realCourses.includes(id)?'   ✓':''),e=>start(i,entry,e.currentTarget),detail,'course');
        button.onmouseenter=button.onfocus=()=>{if(view==='city'||view==='area')paint(itinerary(entry,i))};
        button.onmouseleave=button.onblur=()=>{if(view==='city'||view==='area')paint()}
      }
      // Keep the inter-district destination visible even when a district has
      // dozens of individual shops. Resolve distances from the same route
      // used on departure instead of maintaining a second list of lengths.
      const stops=[],walks=[],sections=[],riverside=[],companions=[],globes=[],gardens=[];
      for(const place of byways[i]||[]){
        const key=place[0];
        const guided=guidedStart(place);
        const trip=guided&&restoreRoute(data.courses,{from:i,id:key});
        if(!trip)stops.push([place]);
        else if(majoStarts.includes(place)||foxStarts.includes(place)||plazaStarts.includes(place)||trip.id.startsWith('haengwalk'))gardens.push([place,trip]);
        else if(glassStarts.includes(place))globes.push([place,trip]);
        else if(companionStarts.includes(place))companions.push([place,trip]);
        else if(sectionStarts.includes(place))sections.push([place,trip]);
        else if(isDockWalk(key))riverside.push([place,trip]);
        else walks.push([place,trip])
      }
      function group(title,rows){
        if(!rows.length)return;
        detail.append(el('h3',title,'streetHeading'));
        for(const [[key,label],trip] of rows){
          const button=btn(label,e=>byway(key,e.currentTarget),detail,'mini streetChoice');
          if(!trip)continue;
          const stamp=trip.grove&&trip.grove.labels[0]+' → '+trip.title+' · '+trip.grove.area+' 산책 도장';
          const earned=stamp&&diary.collection.includes(stamp);
          const caption=metres(trip.length)+(earned?'  ✓ 완주':'');
          button.setAttribute('aria-label',label);button.setAttribute('aria-description',caption);
          button.replaceChildren(el('span',label),el('small',caption));button.classList.toggle('walked',!!earned)
        }
      }
      group('왕십리 눈꽃열차 · 여섯 가게에서 스노볼 만들기',globes);
      group('왕십리광장 · 별빛정원과 행당 공방길',gardens);
      group('신촌 인형 산책 · 다섯 가게는 동교동과 명물길 사이에 있어요',companions);
      group('한강 대여소 연결길',riverside);
      group('잠실 구간별 산책',sections);
      group(i===9?'한강을 건너는 긴 산책':names[i]+' 산책 코스',walks);
      group('가게와 명소에서 시작',stops)
    }
    const saved=diary.realLast;
    if(active){
      const row=el('div','','row mapActions');body.insertBefore(row,plan);
      btn(active.route?.bike?'계속 타기':'계속 걷기',ctx.close,row,'mini');
      if(active.route)btn(active.route.bike?'자전거 반납':'안내 종료',()=>{active.stopRoute(true);ctx.close()},row,'mini');
      btn('원래 산책으로',ctx.leave,row,'mini');
      if(!active.route){
        const links=onward(data,...here);
        if(links.length){
          summary=locationText(links.find(w=>w.grove)?.grove);
          const choices=el('section','','continuations');
          choices.append(el('strong','여기서 이어 걷기'));
          for(const next of links){
            // The river crossing and the lake walk share their endpoints
            // with the city course. Show which way each one goes.
            const via=next.grove&&/^(yeonmu|ilgam|hanwalk|eastramble)(back)?$/.test(next.id);
            const label=lampRoute(next.id)?lampTitle+' → '+next.title:frameRoute(next.id)?frameTitle+' → '+next.title:via?next.grove.labels.slice(1).join(' → '):(next.title||names[next.to])+' 방면';
            btn(label+'\n'+metres(next.length),()=>{
              if(active.continueOn(next))ctx.close();
              else ctx.toast('출발 지점에서만 길을 이을 수 있어요.')
            },choices,'mini')
          }
          actions.prepend(choices)
        }
      }
    }else if(saved&&data.points[saved.from]&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)){
      const route=restoreRoute(data.courses,saved);
      const goal=validPin(saved.nearby)?saved.nearby.title:route&&(route.title||names[route.to]);
      btn((route?.bike?'마지막 위치에서 이어 타기':'마지막 위치에서 이어 걷기')+(goal?'  ·  '+goal+' 방면':''),e=>start(saved.from,route,e.currentTarget,saved),actions,'mini')
    }
    body.append(el('p','실제 지도에 게임 속 상가와 노점을 더했어요. 붉은색 건물은 게임에서 만든 상가예요. 게임용 산책 코스입니다.','note'));
    addFinder({body,el,btn,names,guiding:!!active?.route,
      plan:(from,to)=>{
        const route=connect(data.courses,from,to);
        if(route)return {length:metres(route.length),show:()=>{
          selected=from;draft=route;view='course';render();
          detail.querySelector('.destination').focus({preventScroll:true})
        }}
      },
      entries:()=>placeIndex(names,data.points,byways,guidedStart),
      caption:({i,key,kind})=>{
        if(!key)return data.points[i][3];
        if(kind!=='코스')return '장소';
        const id=key==='pottery'||key==='potteryback'?'0-4':key;
        const route=restoreRoute(data.courses,{from:i,id});
        return route?'코스 · '+metres(route.length):kind
      },
      open:({i,key},button)=>key?byway(key,button):start(i,null,button)
    });
    render()
  }
  return {map,start,byway}
}
