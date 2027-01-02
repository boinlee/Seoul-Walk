import {booth as recordShop} from './districts/moonrecord.js';
import {recordPhoto} from './districts/recordsleeve.js';
import {playRings} from './districts/ringplay.js';
import {ringFair} from './districts/ringfair.js';
import {skyLamps,lampRoute,lampTitle,lampStops,lampStamp} from './districts/lanternpath.js';
import {lampPhoto} from './districts/lanternphoto.js';
import {frameRoute,frameStops,frameTitle} from './districts/railwork.js';
import {sangwonCue} from './districts/sangwon.js';
import {playPaper} from './districts/majophoto.js';
import {stage,acts,actOf} from './districts/majopath.js';
import {fox,foxCue} from './districts/foxpath.js';
import {foxPhoto} from './districts/foxphoto.js';
import {glassStops,glassTitle,onGlassWalk} from './districts/glasswalk.js';
import {charmStops,charmRoute,charmTitle} from './districts/companionwalk.js';
import {bookTitle,storyStops,storyRoute} from './districts/pildong.js';
import {lanterns} from './districts/wonhyo.js';
import {lightKoi,koiCaption} from './districts/koiphoto.js';
import {tinyTrain} from './districts/littleline.js';
import {littleTrip,littleCaption} from './districts/littlephoto.js';
import {visitWord,wordCaption} from './districts/wordphoto.js';
import {wordViews,wordStops} from './districts/wordwalk.js';
import {spoolCat,ribbonStops,pairStamp as catStamp} from './districts/sindang.js';
import {catPortrait,matchingRibbon} from './districts/spoolcat.js';
import {flight,paperColors,iceShop} from './districts/sogang.js';
import {yeouiPlace} from './districts/yeouiwalk.js';
import {onInlet} from './districts/inletwalk.js';
import {atDock} from './districts/forestbank.js';
import {butterfly,glassAngle,trailLabel} from './districts/grovepath.js';
import {whale} from './districts/whalepath.js';
import {whalePhoto} from './districts/whalephoto.js';
import {tramDesk,tramView,onTramWalk} from './districts/tramline.js';
import {issueTicket,tramPortrait} from './districts/tramride.js';
import {threadWalk,threadStamp,threadPortrait,guidedThread,threadStops} from './districts/threadwalk.js';
import {windGarden} from './districts/windpath.js';
import {orderBread} from './districts/bakery.js';
import {punch,flavours,ticketIndex,tickets} from './districts/breadpass.js';
import {namCue,bakery,stationPath,stationPin} from './districts/namwalk.js';
import {carveSeal} from './districts/sealshop.js';
import {sealShop} from './districts/jongseal.js';
import {jongCue,fishView} from './districts/jongno.js';
import {choosePrint} from './districts/silverprint.js';
import {marketCue,tiger,gallery} from './districts/marketwalk.js';
import {samilCue,eveningPaper} from './districts/samil.js';
import {arcadeCue,alleyTheatre} from './districts/euljiwalk.js';
import {ginkgo,poems,poemIndex,shelfCue} from './districts/ginkgo.js';
import {choosePoem,streetPortrait} from './districts/ginkgoreader.js';
import {openPrint,design} from './districts/folio.js';
import {paperScenes,pairStamp} from './districts/pagewalk.js';
import {walkFriends} from './districts/walkfriends.js';
import {wildlife,wildStops,guidedWild} from './districts/wildpath.js';
import {observe} from './districts/fieldbook.js';
import {carousel,cinema,filmStops,guidedFilm} from './districts/filmwalk.js';
import {festivalPhoto} from './districts/cinemaclub.js';
import {papers,paperArt,pickPaper,validPaper,ownedPapers} from './districts/cloudstamps.js';
import {airfield,mailStops,guidedMail,stampGarden} from './districts/airmail.js';
import {chooseKite} from './districts/kitefly.js';
import {pilotPhoto} from './districts/pilot.js';
import {exhibition,craftStops} from './districts/ceramics.js';
import {ceramicPhoto,jarCaption} from './districts/ceramicphoto.js';
import {comic} from './districts/wausan.js';
import {openComic} from './districts/comic.js';
import {creekScenes,creekStamp} from './districts/creekpath.js';
import {creekPhoto} from './districts/creekphoto.js';
import {hillScenes,hillStamp} from './districts/hillpath.js';
import {hillPortrait} from './districts/hillphoto.js';
import {exhibits,ticketStamp,glance} from './districts/transfer.js';
import {clockText} from './climate.js';
import {composeLine} from './districts/skyletter.js';
import {garlands,typewriter,keyAngle} from './districts/bangsan.js';
import {foldCard} from './rivercard.js';
import {riverScenes,sails,sailIndex} from './districts/jamsilway.js';
import {starChart} from './starchart.js';
import {riverViews,wingTints,paperBird,birdStamp,reedCue,wishes,wishOf} from './districts/jungnang.js';
import {upcomingStops} from './waystops.js';
import {murals} from './districts/campusart.js';
import {inSinchon} from './districts/sinchon.js';
import {inVillage} from './districts/saemunan.js';
import {localPath,validPin} from './nearby.js';
import {lights,inPrintLane} from './districts/downtown.js';
import {cats} from './districts/yeonpath.js';
import {lotusColors} from './districts/forestpath.js';
import {docks,paints,rideWay} from './districts/cyclepath.js';
import {skies,selection} from './districts/mulbit.js';
import {fountainTints,tintOf} from './districts/lakeart.js';
import {diary,save,collect,btn,el,$} from './journey.js';
import {nextService} from './districts/line2.js';
import {viewpoints} from './districts/views.js';
import {wishLight} from './districts/wish.js';
import {streetMarket} from './districts/market.js';
import {kiteHouse,bridgeCue} from './districts/kitepath.js';
import {clothCue} from './districts/clothwalk.js';
import {crossingCue} from './districts/wangwalk.js';
import {cueAt} from './streetplan.js';
import {itinerary,onward} from './courseplan.js';
export const names=['북촌','광화문','청계천','남산','익선동','을지로','한강','홍대','성수','잠실'];
const gardenFrame={target:stampGarden.target,span:21.1};
const compositions=['북촌 돌담과 처마','궁 앞의 저녁','물길의 반짝임','남산 숲의 빛','익선동 작은 가게','인쇄 골목의 불빛','강변 산책로','홍대의 색','연무장길의 창','석촌호수 물결'];
const {hypot,atan2,sin,cos}=Math;
export const metres=n=>n<1000?Math.ceil(Math.round(n*1000)/1000)+' m':(n/1000).toFixed(2)+' km';
// Find a photo composition a short walk away along a connected lane.
function photoPoint(courses,from){
  const route=itinerary(courses.find(([a,b])=>a===from||b===from),from);
  let d=36+from*2;
  for(let i=1;i<route.points.length;i++){
    const [a,b]=route.points[i-1],[x,z]=route.points[i],l=hypot(x-a,z-b);
    if(d<=l)return [a+(x-a)*d/l,b+(z-b)*d/l];
    d-=l
  }
}
export function navigation(ctx,space,data,from,course,open,saved,boarding){
  const {pos,toast}=ctx;
  let route=space.route=itinerary(course,from);
  space.points=data.points;
  const spots=data.points.map((_,i)=>photoPoint(data.courses,i));
  const hint=$('turnHint'),hud=$('trail'),arrow=$('bearing'),label=$('routeName'),follow=$('follow');
  const streetTitle=el('span','','streetTitle'),measure=document.createTextNode('');
  let step=route&&Number.isInteger(saved?.step)&&saved.step>0&&saved.step<route.points.length?saved.step:1,auto=false,last=-2,record=-1,wasNear=false;
  let leg=route?.legs.findIndex(l=>step<=l.end),view=null;
  let anchorX,anchorZ,stall=0,paused=null,rerouted=false,waitingForMap=false;
  const visitedStops=new Set(Array.isArray(saved?.visitedStops)?saved.visitedStops:[]);
  space.availableStops=()=>upcomingStops(route,step,space.remaining).filter(s=>!visitedStops.has(s.pin.title));
  let stop=upcomingStops(route,step).find(s=>s.pin.title===(saved?.stopName??route?.stopName));
  const tramWindow=()=>upcomingStops(route,step).find(s=>s.pin.title===tramDesk.name);
  if(onTramWalk(route?.id)&&!saved?.id)stop=tramWindow();
  // Opt-in only. An ordinary Bukchon walk keeps its single chosen stop.
  let tour=lampRoute(route?.id)&&saved?.lampTour!==false?lampStops:
    frameRoute(route?.id)&&saved?.framesTour!==false?frameStops:
    route?.id==='0-4'&&saved?.pottery?craftStops:guidedMail(route?.id)&&saved?.mailTour!==false?mailStops:guidedFilm(route?.id)&&saved?.filmTour!==false?filmStops:
    route?.id==='wordwalk'&&saved?.wordTour!==false?wordStops:
    route?.id==='ribbonwalk'&&saved?.ribbonTour!==false?ribbonStops:
    onGlassWalk(route?.id)&&(!saved?.id&&!route.stopName||saved?.glassTour===true)?glassStops:
    charmRoute(route?.id)&&(!saved?.id&&!route.stopName||saved?.charmTour===true)?charmStops:
    storyRoute(route?.id)&&(!saved?.id&&!route.stopName||saved?.storyTour===true)?storyStops:
    guidedThread(route?.id)&&saved?.threadTour!==false?threadStops:guidedWild(route?.id)&&saved?.wildTour!==false?wildStops:null;
  const nextTourStop=()=>upcomingStops(route,step).find(s=>tour.includes(s.pin.title)&&!visitedStops.has(s.pin.title));
  if(tour&&!stop)stop=nextTourStop();
  space.tourCount=()=>tour===glassStops||tour===charmStops||tour===storyStops||tour===wordStops||tour===ribbonStops||tour===threadStops?tour.length:tour===wildStops?upcomingStops(paused?.route||route).filter(s=>wildStops.includes(s.pin.title)).length:3;
  space.tourName=()=>tour===lampStops?lampTitle:tour===frameStops?frameTitle:tour===glassStops?glassTitle:tour===charmStops?charmTitle:tour===storyStops?bookTitle:tour===wordStops?'해치의 낱말길':tour===ribbonStops?'퇴계로 수예길':tour===threadStops?'고양이의 실타래':tour===wildStops?(paused?.route||route)?.grove?.area||'남산 숲 도감':tour===filmStops?'골목 영화제':tour===mailStops?'뚝섬 밤우편':tour===craftStops?'도자기 산책':'';
  space.chooseStop=selection=>{
    tour=null;
    stop=selection;last=-1;refresh(ctx.now());remember()
  };
  space.chosenStop=()=>stop;
  space.followTo=selection=>{space.chooseStop(selection);if(!auto)toggle()};
  // The detour has no course ID. Suspend the exact leg and step, so a
  // visit to a shop cannot award stamps or reset a long walk.
  const planTo=space.planTo=pin=>{
    if(pin?.breadWalk)return stationPath(space.blocked,pos);
    const stalls=space.stalls(),stall=stalls.find(s=>s.x===pin.x&&s.z===pin.z);
    // The sides of a bookcase are solid. Prefer the nearest open counter
    // so the merchant is visible at the end of the walk.
    if(stall?.counters&&distance([pin.x,pin.z])>pin.range+.16){
      for(const [x,z] of [...stall.counters].sort((a,b)=>distance(a)-distance(b))){
        // The market offers the closest seller. A free patch between a
        // bookcase and a flower cart can belong to the wrong merchant.
        const d=hypot(x-stall.x,z-stall.z);
        if(stalls.some(s=>s!==stall&&hypot(x-s.x,z-s.z)<d+.14))continue;
        const path=localPath(space.blocked,[pos.x,pos.z],{x,z,title:pin.title,range:0,aim:[pin.x,pin.z]});
        if(path){path.local=pin;return path}
      }
    }
    const own=stall?.wall;
    const blocked=own?(x,z,cam)=>space.blocked(x,z,cam,cam?own:null):space.blocked;
    return localPath(blocked,[pos.x,pos.z],pin)
  };
  space.walkTo=(near,followNow=false)=>{
    if(!near?.local||route?.bike)return;
    if(route&&!route.local)paused={route,leg,step};
    route=space.route=near;leg=0;step=1;auto=followNow;
    last=record=-1;stall=0;rerouted=false;hud.hidden=false;
    if(followNow)focus();
    refresh(ctx.now())
  };
  function endNearby(){
    const previous=paused;paused=null;
    route=space.route=previous?.route||null;
    leg=previous?.leg??0;step=previous?.step??1;
    auto=space.following=false;stall=0;hud.hidden=!route;
    last=record=-1;refresh(ctx.now())
  }
  const atBranch=()=>!route?.local&&stop?.step===step;
  const next=()=>atBranch()?stop.anchor:route?.points[step];
  const onCourse=()=>cueAt(route,step,pos.x,pos.z).onLine;
  const distance=([x,z])=>hypot(pos.x-x,pos.z-z);
  // The kiosk shortcut faces the rack from the far edge of the lane.
  // On the first step that apron already leads to the next waypoint.
  const offCourse=point=>distance(point)>1.5&&!(step===1&&route.points[0]===atDock(pos.x,pos.z)?.door);
  function focus(){
    if(!next())return;
    const [x,z]=next();
    ctx.setLook(atan2(pos.x-x,pos.z-z),.056)
  }
  function toggle(){
    if(!space.route)return;
    if(!auto&&route.local){
      const updated=planTo(route.local);
      if(!updated){
        if(distance([route.local.x,route.local.z])<route.local.range+.32)arrive();
        else toast('현재 위치에서 길을 찾지 못했어요. 지도에서 가까운 곳을 다시 골라 주세요.');
        return
      }
      space.walkTo(updated,true);return
    }
    // Following the next distant bend directly can cut across water or a
    // wall after a visit. Find a walkable path back to the original segment.
    if(!auto&&!route.bike){
      const back=onCourse();
      if(offCourse(back)){
        const path=planTo({title:'걷던 코스',x:back[0],z:back[1],range:0,returning:true});
        if(path){space.walkTo(path,true);return}
        toast('복귀할 길을 찾지 못했어요. 지도를 열어 코스 가까이로 이동해 주세요.');return
      }
    }
    auto=!auto;stall=0;
    if(auto)focus();else remember();
    last=-1;refresh(ctx.now())
  }
  function rent(dock){
    pause();
    const panel=ctx.modal(dock.name+' 자전거','rental','색과 도착지를 고르세요. 직접 운전하거나 화면 위의 따라 타기를 누르면 돼요.');
    if(dock.id>=3)panel.append(el('p','한강북자전거길  ·  성수 강변 ↔ 뚝섬 나루 ↔ 자양 둔치 ↔ 잠실대교 북단'));
    let paint=paints[diary.paint]?diary.paint:0;
    const row=el('div','','row');panel.append(row);
    const options=paints.map(([name,color],i)=>{
      const b=btn(name,()=>{paint=i;mark()},row,'mini');
      b.style.borderBottom='5px solid #'+color.toString(16).padStart(6,'0');
      return b
    });
    function mark(){
      options.forEach((b,i)=>{
        b.classList.toggle('selected',paint===i);
        b.setAttribute('aria-pressed',String(paint===i))
      })
    }
    mark();
    for(const dest of docks){
      const ride=rideWay(dock.id,dest.id);
      if(!ride)continue;
      btn(dest.name+'까지 타기  ·  '+metres(ride.length),()=>{
        ctx.close();diary.paint=paint;
        paused=null;stop=null;route=space.route=ride;leg=0;step=1;auto=false;stall=0;last=record=-1;
        ctx.cycle(true,paint);space.viewpoint=null;hud.hidden=false;
        focus();refresh(ctx.now())
      },panel,'main')
    }
    panel.append(el('small',(space.route?'기존 걷기 안내는 종료돼요. ':'')+'도착하면 수첩에 기념표가 남아요. 중간 반납도 가능해요.'))
  }
  // Switch the guide in place at a shared endpoint. Preserve the same
  // world and avatar, and start the new course with an empty detour list.
  space.continueOn=trip=>{
    if(route||!trip||!onward(data,pos.x,pos.z).some(w=>w.from===trip.from&&w.id===trip.id))return false;
    tour=null;visitedStops.clear();stop=null;paused=null;
    from=trip.from;route=space.route=trip;step=trip.startStep??1;leg=0;
    if(onTramWalk(trip.id))stop=tramWindow();
    if(trip.id==='wordwalk'){tour=wordStops;stop=nextTourStop()}
    if(trip.id==='ribbonwalk'){tour=ribbonStops;stop=nextTourStop()}
    if(onGlassWalk(trip.id)){tour=glassStops;stop=nextTourStop()}
    if(charmRoute(trip.id)){tour=charmStops;stop=nextTourStop()}
    if(storyRoute(trip.id)){tour=storyStops;stop=nextTourStop()}
    if(guidedThread(trip.id)){tour=threadStops;stop=nextTourStop()}
    if(guidedWild(trip.id)){tour=wildStops;stop=nextTourStop()}
    if(guidedFilm(trip.id)){tour=filmStops;stop=nextTourStop()}
    if(lampRoute(trip.id)){tour=lampStops;stop=nextTourStop()}
    if(frameRoute(trip.id)){tour=frameStops;stop=nextTourStop()}
    if(guidedMail(trip.id)){tour=mailStops;stop=nextTourStop()}
    last=record=-1;auto=false;stall=0;rerouted=false;hud.hidden=false;
    focus();ctx.hero().rotation.y=ctx.yaw()+Math.PI;
    refresh(ctx.now());return true
  };
  space.stopRoute=(resume=false)=>{
    if(resume&&route?.local){endNearby();return}
    tour=null;paused=null;stop=null;
    if(space.route?.bike)ctx.cycle(false);
    route=null;last=-1;
    space.route=null;space.following=auto=false;hud.hidden=true;
    remember()
  };
  function arrive(){
    if(route.local){
      const pin=route.local;
      const resume=pin.returning===true&&auto&&paused;
      endNearby();
      if(resume){auto=true;focus();last=-1;refresh(ctx.now())}
      else arriveHere(pin);
      return true
    }
    if(route.grove){
      if(auto&&route.foxBands&&route.title===fox.name)ctx.setLook(atan2(pos.x-fox.target[0],pos.z-fox.target[1]),fox.pitch);
      collect(route.grove.labels[0]+' → '+route.title+' · '+route.grove.area+' 산책 도장');
      const joined=onward(data,pos.x,pos.z).length>0;
      toast(route.title+' 도착  ·  '+metres(route.length)+' 완주  ·  '+(joined?'지도에서 다음 코스를 이을 수 있어요.':route.grove.area+' 도장을 찍었어요.'),3200);
      space.stopRoute();return true
    }
    if(route.bike){
      const ticket=docks[route.bike.start].name+' → '+route.title+' 자전거 기념표';
      collect(ticket);
      const joined=onward(data,pos.x,pos.z).length>0;
      toast(route.title+' 도착  ·  '+metres(route.length)+' 완주  ·  '+(joined?'지도에서 이어 걸어요.':'수첩에 기념표를 담았어요.'),3200);
      space.stopRoute();return true
    }
    const {from,to,id}=route.legs[leg];
    if(!diary.realVisited.includes(to))diary.realVisited.push(to);
    if(!diary.realCourses.includes(id)){
      diary.realCourses.push(id);
      collect(names[from]+' ↔ '+names[to]+' 산책 도장')
    }
    if(++leg===route.legs.length){
      if(leg>1)collect(names[route.from]+' → '+names[to]+' · '+metres(route.length));
      toast(names[to]+' 도착  ·  '+metres(route.length)+' 완주  ·  지도에서 다음 길을 골라 보세요.',3100);
      space.stopRoute();return true
    }
    toast(names[to]+' 도착  ·  다음은 '+names[route.legs[leg].to],2400);
    last=-1;record=-1;return false
  }
  function remember(){
    // Photo mode records the walking direction before applying a pose.
    // This also runs on pagehide when the player leaves the camera open.
    if(ctx.room()==='store'||space.lens||space.portrait||space.windowRide||ctx.state.bikeAngle||ctx.state.posingWithCharm)return;
    diary.realLast={sangwonVersion:1,marketVersion:1,namVersion:1,jongVersion:1,chungVersion:1,samilVersion:1,arcadeVersion:1,clothVersion:1,plazaVersion:1,from:route?.bike?route.from:from,x:pos.x,z:pos.z,yaw:ctx.yaw(),pitch:ctx.pitch(),
      step:paused?.step??step,id:(paused?.route||space.route)?.id,nearby:route?.local,
      wordTour:(paused?.route||route)?.id==='wordwalk'?tour===wordStops:undefined,
      ribbonTour:(paused?.route||route)?.id==='ribbonwalk'?tour===ribbonStops:undefined,
      glassTour:onGlassWalk((paused?.route||route)?.id)?tour===glassStops:undefined,
      charmTour:charmRoute((paused?.route||route)?.id)?tour===charmStops:undefined,
      storyTour:storyRoute((paused?.route||route)?.id)?tour===storyStops:undefined,
      threadTour:guidedThread((paused?.route||route)?.id)?tour===threadStops:undefined,
      wildTour:guidedWild((paused?.route||route)?.id)?tour===wildStops:undefined,
      filmTour:guidedFilm((paused?.route||route)?.id)?tour===filmStops:undefined,
      lampTour:lampRoute((paused?.route||route)?.id)?tour===lampStops:undefined,
      framesTour:frameRoute((paused?.route||route)?.id)?tour===frameStops:undefined,
      pottery:tour===craftStops||undefined,mailTour:guidedMail((paused?.route||route)?.id)?tour===mailStops:undefined,
      stopName:stop?.pin.title,visitedStops:route&&!route.bike&&visitedStops.size?[...visitedStops]:undefined};
    save()
  }
  space.rememberWalk=remember;
  function pause(){if(auto)toggle();remember()}
  const friends=walkFriends(ctx,space,pause),market=streetMarket(ctx,space,pause),wish=wishLight(ctx,space,pause);
  let offered=null;
  function findStop(){
    // At a running pace 5 metres gives less than half a second to tap.
    // Show the stop on approach and keep it when a walker pauses to read.
    let stop=null,best=15;
    for(const item of space.transit(pos.x-15,pos.z-15,30)){
      if(item.parts)continue;
      const dx=item.x-pos.x,dz=item.z-pos.z,d=hypot(dx,dz);
      if(d>=best||d>(offered===item?15:auto?13.8:5.7))continue;
      // Don't offer a ride through a building. The last metre can contain
      // a shelter's own glazed panel, so stop the sight test just before it.
      let blocked=false;
      for(let along=.32;along<d-(item.type===1?1.14:.36);along+=.33){
        if(space.blocked(pos.x+dx*along/d,pos.z+dz*along/d,true)){blocked=true;break}
      }
      if(!blocked){stop=item;best=d}
    }
    offered=stop;
    space.board=stop?{label:stop.type===2?'지하철 타기':'버스 타기',open:()=>{pause();boarding(stop)}}:null
  }
  function frameView(){
    if(auto)toggle();
    if(view?.target||view?.aim){
      const [x,z]=view.target||view.aim;
      if(view.portrait){
        const before=[ctx.yaw(),ctx.pitch()],hero=ctx.hero(),rotation=hero.rotation.y;
        space.photoClosed=()=>{
          hero.rotation.y=rotation;ctx.setLook(...before);space.photoClosed=null;remember()
        }
      }
      ctx.setLook(atan2(pos.x-x,pos.z-z),view.pitch??-.167);
      ctx.hero().rotation.y=ctx.yaw()+(view.portrait?0:Math.PI)
    }
    remember();ctx.photo(true)
  }
  function glassPortrait(){
    pause();
    const before=[ctx.yaw(),ctx.pitch()],hero=ctx.hero(),rotation=hero.rotation.y;
    const [x,z]=butterfly.target;
    ctx.photo(true);ctx.setLook(glassAngle,0);
    space.lens=camera=>{
      // Pose beside the lantern, even if the button was tapped from the
      // far side of the clearing. The saved feet stay on the real footway.
      const a=ctx.yaw(),portrait=camera.aspect<.8,r=portrait?10.75:11.29;
      const side=portrait?-1.74:-3.42;
      hero.visible=!ctx.state.hide;hero.rotation.y=glassAngle;
      hero.position.set(x+sin(glassAngle)*3.15+cos(glassAngle)*side,0,z+cos(glassAngle)*3.15-sin(glassAngle)*side);
      camera.position.set(x+r*sin(a),Math.max(.92,2.91+r*ctx.pitch()),z+r*cos(a));
      camera.fov=Math.min(105,Math.max(43,2*Math.atan(4.29/(r*camera.aspect))*180/Math.PI));
      camera.lookAt(x,2.58,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      return true
    };
    space.photoClosed=()=>{
      hero.position.copy(pos);hero.rotation.y=rotation;ctx.setLook(...before);
      space.lens=null;space.photoClosed=null;remember()
    }
  }
  function gardenPortrait(){
    pause();
    const before=[ctx.yaw(),ctx.pitch()],hero=ctx.hero(),rotation=hero.rotation.y;
    const {target:[x,z],angle}=windGarden;
    ctx.photo(true);ctx.setLook(angle,0);
    space.lens=camera=>{
      // Frame the flowers from inside the verge. The path and its guard
      // rail stay intact. Only the visible model poses beside the sign.
      const portrait=camera.aspect<.8,r=8.617,a=ctx.yaw(),side=portrait?-1.12:-1.82;
      hero.position.set(x+sin(angle)*3.384+cos(angle)*side,0,z+cos(angle)*3.384-sin(angle)*side);
      hero.rotation.y=angle;hero.visible=!ctx.state.hide;
      camera.position.set(x+r*sin(a),Math.max(.95,3.125+r*ctx.pitch()),z+r*cos(a));
      camera.fov=portrait?Math.min(103,Math.max(81,2*Math.atan(3.868/(r*camera.aspect))*180/Math.PI)):79;
      camera.lookAt(x,3.884,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      return true
    };
    space.photoClosed=()=>{
      hero.position.copy(pos);hero.rotation.y=rotation;ctx.setLook(...before);
      space.lens=null;space.photoClosed=null;remember()
    }
  }
  function keyPortrait(){
    const before=[ctx.yaw(),ctx.pitch()],hero=ctx.hero(),rotation=hero.rotation.y;
    const [x,z]=typewriter.target;
    ctx.photo(true);ctx.setLook(keyAngle,0);
    space.lens=camera=>{
      // Pose in front of the keyboard without changing the saved path or the walker's position.
      hero.position.set(x+sin(keyAngle)*5.5+cos(keyAngle)*.47,0,z+cos(keyAngle)*5.5-sin(keyAngle)*.47);
      hero.rotation.y=keyAngle;
      const a=ctx.yaw(),r=23.3;
      camera.position.set(x+r*sin(a),Math.max(1.6,7.08+r*ctx.pitch()),z+r*cos(a));
      camera.fov=Math.min(96,Math.max(34,Math.atan(7.338/(r*camera.aspect))*360/Math.PI));
      camera.lookAt(x,4.23,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      return true
    };
    space.photoClosed=()=>{
      hero.position.copy(pos);hero.rotation.y=rotation;
      ctx.setLook(...before);space.lens=null;space.photoClosed=null;remember()
    }
  }
  function exhibitPortrait(){
    pause();
    const scene=view,{angle,base,span,index,depth,target:[x,z]}=scene;
    const hero=ctx.hero(),rotation=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
    ctx.photo(true);ctx.setLook(angle,0);space.perform(scene.key,ctx.now());
    space.lens=camera=>{
      // Keep the wide lens inside the arch. A normal 5.65 m orbit places
      // the first pair of columns and hanging tentacles against the camera.
      if(index===3){
        const a=ctx.yaw(),r=camera.aspect<.8?4.78:3.37;
        hero.visible=!ctx.state.hide;hero.rotation.y=angle+Math.PI;
        hero.position.set(scene.spot[0],0,scene.spot[1]);
        camera.position.set(hero.position.x+r*sin(a),Math.max(.45,1.61+ctx.pitch()*r),hero.position.z+r*cos(a));
        camera.fov=camera.aspect<.8?71:66;
        camera.lookAt(hero.position.x-8*sin(a),2.54,hero.position.z-8*cos(a));
        camera.updateProjectionMatrix();camera.updateMatrixWorld();
        return true
      }
      const d=depth+(index===2?1.15:2.05);
      hero.position.set(x+scene.s*d+scene.c*2.12,0,z+scene.c*d-scene.s*2.12);
      hero.rotation.y=angle;hero.visible=!ctx.state.hide;
      const r=index===1?25:24,a=ctx.yaw(),v=ctx.pitch();
      camera.position.set(x+r*sin(a),Math.max(1.35,base+2.39+r*v),z+r*cos(a));
      const height=Math.max([5.22,9.768,8.746][index],(span+1.091)/camera.aspect);
      camera.fov=Math.min(102,Math.atan(height/r)*360/Math.PI);
      camera.lookAt(x,base,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      return true
    };
    space.photoClosed=()=>{
      hero.position.copy(pos);hero.rotation.y=rotation;ctx.setLook(...before);
      space.lens=null;space.photoClosed=null;remember()
    }
  }
  function riverPortrait(){
    const hero=ctx.hero(),yaw=ctx.yaw(),pitch=ctx.pitch(),rotation=hero.rotation.y;
    const {spot:[a,b],target:[x,z],pitch:tilt}=view;
    const angle=atan2(a-x,b-z),family=view.otters,boat=view.flotilla;
    frameView();ctx.state.hide=true;$('toggleHero').textContent='인물 보이기';
    const base=ctx.yaw();
    space.lens=camera=>{
      if(!ctx.state.photo||!ctx.state.hide)return false;
      const narrow=camera.aspect<.8;
      const d=family?(narrow?7.34:4.07):boat?(narrow?11.76:8.31):narrow?7.25:5.51;
      const heading=angle+ctx.yaw()-base;
      camera.fov=narrow?62:38;
      camera.position.set(x+sin(heading)*d,Math.max(.37,(boat?2.24:family?1.18:1.652)+(ctx.pitch()-tilt)*d),z+cos(heading)*d);
      camera.lookAt(x,boat?1.46:family?.702:.986,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      hero.visible=false;return true
    };
    space.photoClosed=()=>{
      ctx.setLook(yaw,pitch);hero.rotation.y=rotation;space.lens=null;space.photoClosed=null;remember()
    }
  }
  function callCat(){
    pause();
    const cat=view;
    const panel=ctx.modal(cat.pet,'dialog',cat.view+'  ·  연남동 철길 고양이');
    panel.append(el('p',cat.story));
    const missing=cats.filter(c=>!diary.landmarkPhotos.includes(c.name));
    panel.append(el('small',missing.length?'사진 '+(3-missing.length)+'/3  ·  남은 곳은 '+missing.map(c=>c.view).join(', '):'세 고양이의 발자국 도장을 모았어요.'));
    const yaw=ctx.yaw(),pitch=ctx.pitch(),hero=ctx.hero(),rotation=hero.rotation.y;
    const [x,z]=cat.target,base=atan2(pos.x-x,pos.z-z);
    // Leave room for the story card and return to the exact approach
    // heading after the portrait, including when the user closes the card.
    space.lens=camera=>{
      const story=ctx.state.tab==='dialog'&&!ctx.state.photo;
      if(!story&&!ctx.state.photo){space.lens=null;return false}
      if(!story&&!ctx.state.hide)return false;
      const a=cat.angle+(story?0:ctx.yaw()-base);
      const d=story?3.81:camera.aspect<.8?3.45:2.73;
      camera.fov=camera.aspect<.8?51:40;
      camera.position.set(x+sin(a)*d,1.48+(story?0:ctx.pitch()+.167)*d,z+cos(a)*d);
      camera.lookAt(x,story ? .68 : 1.15,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      hero.visible=false;return true
    };
    btn('고양이 사진 찍기',()=>{
      ctx.close();frameView();
      ctx.state.hide=true;$('toggleHero').textContent='인물 보이기';
      space.photoClosed=()=>{
        ctx.setLook(yaw,pitch);hero.rotation.y=rotation;space.lens=null;space.photoClosed=null;remember()
      }
    },panel,'main')
  }
  let concert,forecast;
  function stopShow(){concert?.pause()}
  function openConcert(){
    pause();
    const [x,z]=view.target;
    ctx.setLook(atan2(pos.x-x,pos.z-z),view.pitch);
    ctx.hero().rotation.y=ctx.yaw()+Math.PI;
    remember();
    const panel=ctx.modal('홍대 레드로드','concert','오늘은 어쿠스틱 기타 한 대로 무대를 열어요.');
    const live=concert&&!concert.paused;
    btn(live?'연주 멈추기':'기타 연주 듣기',()=>{
      ctx.close();
      if(live)return stopShow();
      if(!concert){
        concert=new Audio(new URL('./assets/hongdae.mp3',import.meta.url));
        window.addEventListener('pagehide',stopShow)
      }
      concert.volume=.67;
      concert.play().then(()=>{
        if(!concert||concert.paused)return;
        if(!diary.collection.includes('레드로드 공연 티켓')){
          collect('레드로드 공연 티켓');toast('산책 수첩에 공연 티켓을 넣었어요.')
        }
      }).catch(error=>{
        if(concert&&error.name!=='AbortError')toast('기타 연주를 재생할 수 없어요. 브라우저의 소리 설정을 확인해 주세요.')
      })
    },panel,'main');
    btn('공연 사진 찍기',()=>{ctx.close();frameView()},panel);
    panel.append(el('small','무대에서 멀어지면 연주가 잦아들어요.'))
  }
  function fireworks(){
    pause();
    const panel=ctx.modal('여의도 물빛무대','mulbit','불꽃을 고르면 공연이 시작돼요. 가장 예쁜 순간에 셔터를 눌러 보세요.');
    const row=el('div','','row');panel.append(row);
    skies.forEach(([name,first],i)=>{
      const b=btn(name,()=>{
        diary.mulbit=i;save();space.playFireworks(ctx.now());ctx.close();frameView()
      },row,'mini');
      b.classList.toggle('selected',i===selection());
      b.style.borderBottom='5px solid #'+first.toString(16).padStart(6,'0')
    });
    panel.append(el('small','낮에도 불꽃을 띄울 수 있어요. 야경은 시간과 날씨에서 20시를 골라 보세요.'))
  }
  function launchFlight(){
    pause();
    const panel=ctx.modal(flight.name,'lotus','어떤 색종이를 접을까요? 접은 새가 강바람을 타고 날아올라요.');
    const row=el('div','','row');panel.append(row);
    paperColors.forEach(([label,tint],i)=>{
      const choice=btn(label,()=>{
        const before=[ctx.yaw(),ctx.pitch()],rotation=ctx.hero().rotation.y;
        diary.flightInk=i;save();ctx.close();frameView();
        const again=el('button','다시 날리기','glass gondolaView whaleCall');
        $('photo').append(again);
        again.onclick=()=>space.perform(flight.key,ctx.now());
        again.onclick();
        space.photoClosed=()=>{
          again.remove();space.perform(flight.key,undefined);
          ctx.hero().rotation.y=rotation;ctx.setLook(...before);space.photoClosed=null;remember()
        }
      },row,'mini');
      choice.classList.toggle('selected',i===(diary.flightInk??0));
      choice.style.borderBottom='5px solid #'+tint.toString(16).padStart(6,'0')
    })
  }
  function pressStamp(){
    pause();
    const panel=ctx.modal(stampGarden.name,'stampDesk','우표를 골라 찍으면 앨범의 다른 사진에도 붙일 수 있어요.');
    const row=el('div','','stampTray'),note=el('p');
    panel.append(row,note);
    const owned=ownedPapers(diary);
    let chosen=validPaper(diary.cloudStamp)?diary.cloudStamp:0;
    const options=papers.map(([name],i)=>{
      const card=btn('',()=>{chosen=i;refreshPress()},row,'stampChoice');
      const picture=el('canvas');picture.width=360;picture.height=400;
      paperArt(picture.getContext('2d'),360,400,i);picture.setAttribute('aria-hidden','true');
      card.setAttribute('aria-label',name);card.append(picture,el('span',owned.has(i)?'✓ 모은 우표':'새 우표'));
      return card
    });
    const action=btn('우표 찍고 사진 남기기',()=>{
      if(!pickPaper(diary,chosen,save)){note.textContent='우표를 담을 공간이 부족해요. 저장 공간을 확인해 주세요.';return}
      space.photoStamp=chosen;ctx.close();frameView()
    },panel,'main');
    function refreshPress(){
      options.forEach((card,i)=>card.setAttribute('aria-pressed',String(i===chosen)));
      note.textContent=papers[chosen][1];
      action.style.background=papers[chosen][2]
    }
    refreshPress()
  }
  function chooseWish(){
    pause();
    const panel=ctx.modal(paperBird.name,'lotus','어떤 마음을 담아 날려 보낼까요? 고른 소원은 종이학의 빛깔과 사진 제목에 남아요.');
    const row=el('div','','row');panel.append(row);
    for(const [i,wish] of wishes.entries()){
      const b=btn(wish[0],()=>{
        const old=diary.paperWish;
        diary.paperWish=i;
        if(!save()){diary.paperWish=old;ctx.toast('소원을 저장할 공간이 부족해요.');return}
        ctx.close();frameView()
      },row,'mini');
      b.classList.toggle('selected',wish===wishOf(diary.paperWish));
      b.style.borderBottom='5px solid #'+wish[2].toString(16).padStart(6,'0')
    }
  }
  function chooseLantern(){
    pause();
    const key=view.wind?'windPaper':view.stars?'starlight':'lotus',colors=view.wind?wingTints:view.stars?lights:lotusColors;
    const panel=ctx.modal(view.name,'lotus',view.wind?'중랑천을 건너는 바람개비에 어떤 색을 입힐까요?':view.stars?'빛마당 한가운데, 오늘의 별을 밝혀 보세요.':'연못을 밝힐 수련등을 골라 보세요. 맑은 여름과 가을밤에는 반딧불도 만날 수 있어요.');
    const row=el('div','','row');panel.append(row);
    colors.forEach(([name,color],i)=>{
      const b=btn(name,()=>{diary[key]=i;save();ctx.close();frameView()},row,'mini');
      b.classList.toggle('selected',i===(diary[key]??0));
      b.style.borderBottom='5px solid #'+color.toString(16).padStart(6,'0')
    })
  }
  function chooseLight(){
    pause();
    const panel=ctx.modal('석촌호수 달빛 분수','fountain','분수에 비출 빛을 골라 사진으로 남겨 보세요.');
    const current=tintOf(ctx.climate.season);
    const row=el('div','','row');panel.append(row);
    fountainTints.forEach(([name,first],i)=>{
      const b=btn(name,()=>{
        diary.fountain=i;save();ctx.close();frameView()
      },row,'mini');
      b.classList.toggle('selected',i===current);
      b.style.borderBottom='4px solid #'+first.toString(16).padStart(6,'0')
    });
    btn('계절에 맞추기',()=>{delete diary.fountain;save();ctx.close();frameView()},panel)
  }
  function refresh(t){
    if(t<last+.12)return;
    last=t;
    const i=space.current;
    if(distance(data.points[i])<22&&!diary.realVisited.includes(i)){diary.realVisited.push(i);save()}
    findStop();
    const photo=distance(spots[i])<8.5;
    if(photo&&!wasNear&&!diary.realPhotos.includes(i))toast('숨은 사진 지점  ·  카메라로 담아 보세요.',2600);
    wasNear=photo;
    const scene=viewpoints.find(c=>distance(c.spot)<(c.radius??(c.target?13:17)));
    const fresh=scene&&!(scene.target?diary.landmarkPhotos:diary.riverPhotos).includes(scene.name);
    if(concert&&!concert.paused){
      const away=distance([2338.8,3718]);
      if(away>26)stopShow();
      else concert.volume=.67*Math.min(1,(26-away)/11)
    }
    if(fresh&&scene!==recordShop&&scene!==ringFair&&!skyLamps.includes(scene)&&!scene.fireworks&&!scene.concert&&!scene.fountain&&view!==scene)toast(scene.name+(scene.pet?'  ·  이름을 불러 사진을 찍어 보세요.':scene.target?'  ·  명소 사진 지점':'  ·  한강 사진 지점'),2100);
    view=scene;
    space.umbrellaTurn=view?.umbrellaTurn;
    space.subject=view===stampGarden?gardenFrame:view?.span?view:null;
    if(scene?.train&&ctx.state.photo&&!space.windowRide){
      if(!forecast){
        forecast=el('div','','glass railForecast');
        $('photo').append(forecast)
      }
      const seconds=nextService(t);
      forecast.textContent=seconds?'전동차가 지나기까지 약 '+seconds+'초':'지금 전동차가 지나가요'
    }else if(forecast){forecast.remove();forecast=null}
    space.viewpoint=fresh?{label:scene.button||'한강 사진 찍기',open:frameView}:null;
    if(scene?.train||scene?.grove||scene?.name===stationPin.title&&tickets(diary).length)space.viewpoint={label:scene.button,open:frameView};
    space.photoStamp=scene===stampGarden?diary.cloudStamp:undefined;
    if(scene===stampGarden)space.viewpoint={label:scene.button,open:pressStamp};
    if(scene===paperBird)space.viewpoint={label:scene.button,open:chooseWish};
    if(scene?.wind||scene?.lotus||scene?.stars)space.viewpoint={label:scene.button,open:chooseLantern};
    if(scene?.wild)space.viewpoint={label:scene.button,open:()=>{pause();observe(ctx,space,scene,remember)}};
    if(scene===carousel||scene===cinema)space.viewpoint={label:scene.button,open:()=>{pause();festivalPhoto(ctx,space,scene,remember)}};
    if(scene===bakery)space.viewpoint={label:scene.button,open:()=>{
      pause();
      const station=space.availableStops().find(s=>s.pin.title===stationPin.title);
      orderBread(ctx,space,remember,station?()=>{
        ctx.close();space.chooseStop(station);toggle()
      }:!route?()=>{
        const path=planTo(stationPin);
        if(!path){toast('빵집 앞 보도에서 다시 길을 찾아보세요.');return}
        ctx.close();space.walkTo(path,true);remember()
      }:null)
    }};
    if(scene===gallery)space.viewpoint={label:scene.button,open:()=>{pause();choosePrint(ctx,space,remember)}};
    if(scene===tiger||scene===eveningPaper||scene===alleyTheatre||scene===fishView)space.viewpoint={label:scene.button,open:()=>{pause();streetPortrait(ctx,space,remember,scene)}};
    if(scene===sealShop)space.viewpoint={label:scene.button,open:()=>{pause();carveSeal(ctx,space,remember)}};
    if(scene===tramView)space.viewpoint={label:scene.button,open:()=>{pause();tramPortrait(ctx,space,remember)}};
    if(scene===tramDesk)space.viewpoint={label:scene.button,open:()=>{
      pause();
      const museum=space.availableStops().find(s=>s.pin.title===tramView.name);
      const onward=route?.id==='tramwalk'?()=>{space.chooseStop(null);toggle()}:museum?()=>space.followTo(museum):null;
      issueTicket(ctx,onward)
    }};
    if(lanterns.includes(scene))space.viewpoint={label:scene.button,open:()=>{pause();lightKoi(ctx,space,remember,scene)}};
    if(scene===tinyTrain)space.viewpoint={label:scene.button,open:()=>{pause();littleTrip(ctx,space,remember)}};
    if(wordViews.includes(scene))space.viewpoint={label:scene.button,open:()=>{pause();visitWord(ctx,space,scene,remember)}};
    if(scene===spoolCat)space.viewpoint={label:scene.button,open:()=>{pause();catPortrait(ctx,space,remember)}};
    if(scene===flight)space.viewpoint={label:scene.button,open:launchFlight};
    if(scene===whale)space.viewpoint={label:scene.button,open:()=>{pause();whalePhoto(ctx,space,remember)}};
    if(scene===butterfly)space.viewpoint={label:scene.button,open:glassPortrait};
    if(scene===windGarden)space.viewpoint={label:scene.button,open:gardenPortrait};
    if(scene===ginkgo)space.viewpoint={label:scene.button,open:()=>{pause();choosePoem(ctx,space,remember)}};
    if(scene===kiteHouse)space.viewpoint={label:scene.button,open:()=>{pause();chooseKite(ctx,space,remember)}};
    if(scene===airfield)space.viewpoint={label:scene.button,open:()=>{pause();pilotPhoto(ctx,space,remember)}};
    if(scene===exhibition)space.viewpoint={label:scene.button,open:()=>{pause();ceramicPhoto(ctx,space,remember)}};
    if(creekScenes.includes(scene))space.viewpoint={label:scene.button,open:()=>{pause();creekPhoto(ctx,space,scene,remember)}};
    if(scene?.paper)space.viewpoint={label:scene.button,open:()=>{pause();openPrint(ctx,space,scene,remember)}};
    if(scene===comic)space.viewpoint={label:comic.button,open:()=>{pause();openComic(ctx,space,remember)}};
    if(scene===recordShop)space.viewpoint={label:scene.button,open:()=>{pause();recordPhoto(ctx,space,remember)}};
    if(scene===ringFair)space.viewpoint={label:scene.button,open:()=>{pause();playRings(ctx,space,remember)}};
    if(skyLamps.includes(scene))space.viewpoint={label:scene.button,open:()=>{pause();lampPhoto(ctx,space,scene,remember)}};
    if(threadWalk.includes(scene))space.viewpoint={label:scene.button,open:()=>{pause();threadPortrait(ctx,space,scene,remember)}};
    if(hillScenes.includes(scene))space.viewpoint={label:scene.button,open:()=>{pause();hillPortrait(ctx,space,scene,remember)}};
    if(scene===stage)space.viewpoint={label:stage.button,open:()=>{pause();playPaper(ctx,space,remember)}};
    // The station prompt lingers while approaching the garden on foot.
    if(scene===fox)space.viewpoint=space.board&&distance(fox.spot)>3.04?null:
      {label:fox.button,open:()=>{pause();foxPhoto(ctx,space,remember)}};
    if(exhibits.includes(scene))space.viewpoint={label:scene.button,open:exhibitPortrait};
    if(scene===typewriter)space.viewpoint={label:scene.button,open:()=>{pause();composeLine(ctx,keyPortrait)}};
    if(scene?.fireworks)space.viewpoint={label:scene.button,open:fireworks};
    if(scene?.concert)space.viewpoint={label:scene.button,open:openConcert};
    if(scene?.egret||scene?.otters)space.viewpoint={label:scene.button,open:riverPortrait};
    if(scene?.flotilla)space.viewpoint={label:scene.button,open:()=>{pause();foldCard(ctx,riverPortrait)}};
    if(scene?.pet)space.viewpoint={label:scene.button,open:callCat};
    if(scene?.stargazing)space.viewpoint={label:scene.button,open:()=>{pause();starChart(ctx,scene,frameView)}};
    if(scene?.fountain)space.viewpoint={label:scene.button,open:chooseLight};
    if(wish.near()&&!space.stall)space.viewpoint={label:'소원등 띄우기',open:wish.compose};
    // The west rack and the riverside shop share a pavement. Do not let
    // a more distant rental prompt mask the counter the walker is facing.
    const iceDistance=space.stall?.title===iceShop.title?distance(iceShop.door):Infinity;
    const dock=docks.find(d=>distance(d.door)<Math.min(6.2,iceDistance)&&(pos.x-d.x)*d.s+(pos.z-d.z)*d.c>1.54);
    if(dock&&!route?.bike)space.viewpoint={label:'자전거 빌리기',open:()=>rent(dock)};
    const near=distance(data.points[i])<210;
    space.label=view?'📷 '+(view.short||view.name):photo?'📷 '+names[i]:near?names[i]+'  ·  실제 거리':space.road||names[i]+' 방면';
    if(!view&&pos.x>9711&&pos.x<10643&&pos.z>2660&&pos.z<2792)space.label=pos.x<10141?'퇴계로  ·  수예길':'신당  ·  '+(space.road||'분식 골목');
    if(!view&&pos.x>9435&&pos.x<9505&&pos.z>2626&&pos.z<2642)space.label='동대문  ·  원단길';
    if(!view&&pos.x>12724&&pos.x<12786&&pos.z>4252&&pos.z<4390)space.label=pos.z<4309?'성동교 남단  ·  광나루로':'성수  ·  바람길';
    if(!view&&pos.x>12708&&pos.x<12868&&pos.z>3991&&pos.z<4011)
      space.label=pos.x<12726?'성동교 북단':pos.x<12824?'행당동  ·  왕십리로':'살곶이길  ·  물새길';
    if(!view&&inPrintLane(pos.x,pos.z))space.label='을지 활판 골목';
    if(!view&&pos.x>11229&&pos.x<12042&&pos.z>2760&&pos.z<3279)space.label=(pos.x<11580?'상왕십리':'왕십리')+'  ·  '+(space.road||'역 앞 거리');
    if(!view&&pos.x>14820&&pos.x<15540&&pos.z>5458&&pos.z<5775)space.label='건대입구  ·  '+(space.road||'대학가');
    if(!view&&pos.x>8746&&pos.x<8964&&pos.z>2348&&pos.z<2550)space.label='방산시장  ·  '+(space.road||'종이 골목');
    if(!view&&pos.z>3125&&pos.z<3488&&Math.abs(pos.x-.637*pos.z-35)<33)space.label='경의선숲길  ·  연남동';
    if(!view&&pos.x>12335&&pos.x<12792&&pos.z>3380&&pos.z<3980)space.label='행당동  ·  '+(space.road||'대학가 골목');
    if(!view&&pos.x>12534&&pos.x<12566&&pos.z>3406&&pos.z<3544)space.label='행당동  ·  필름 산책길';
    if(!view&&pos.x>13595&&pos.x<13936&&pos.z>5099&&pos.z<5351)space.label='성수  ·  '+(space.road||'공방 골목');
    if(!view&&pos.x>15390&&pos.x<15718&&pos.z>5240&&pos.z<5640)space.label='일감호  ·  별빛길';
    if(!view&&pos.x>4350&&pos.x<5240&&pos.z>2810&&pos.z<3450)space.label='북아현  ·  '+(space.road||'그림책 언덕');
    if(!view&&pos.x>5520&&pos.x<5850&&pos.z>2658&&pos.z<2860)space.label='충정로  ·  '+(space.road||'다방 골목');
    if(!view&&inSinchon(pos.x,pos.z))space.label='신촌  ·  '+(space.road||'대학가 골목');
    if(!view&&inVillage(pos.x,pos.z))space.label='돈의문  ·  '+(space.road||'새문안 골목');
    if(!view&&pos.x>12100&&pos.x<12490&&pos.z>4830&&pos.z<5150)space.label='서울숲  ·  성수';
    if(!view)space.label=yeouiPlace(pos.x,pos.z)||onInlet(pos.x,pos.z)?.name||trailLabel(pos.x,pos.z)||space.label;
    if(route?.bike)space.label=route.bike.start>=3?'한강북자전거길':'한강 자전거길';
    else if(dock)space.label=dock.name+' 대여소';
    else if(space.stall?.title)space.label=space.stall.title;
    if(t>=record){record=t+4;remember()}
    if(!space.route)return;
    const remaining=route.remaining[step]+distance(route.points[step]);
    const [x,z]=next();
    arrow.style.transform='rotate('+(ctx.viewYaw()-atan2(pos.x-x,pos.z-z))+'rad)';
    streetTitle.textContent=route.title||names[route.to];measure.data='  '+metres(remaining);
    const nextLeg=route.legs[leg];
    const nextDistance=remaining-route.remaining[nextLeg.end];
    const cue=cueAt(route,step,pos.x,pos.z);
    const toStop=stop&&!route.local?Math.max(0,remaining-stop.remaining):Infinity;
    const crossing=!cue.offCourse&&(sangwonCue(route,step,remaining)||foxCue(route,step,remaining)||marketCue(route,step,remaining)||namCue(route,step,remaining)||jongCue(route,step,remaining)||crossingCue(route,step,remaining)||bridgeCue(route,step,remaining)||reedCue(route,step,remaining)||clothCue(route,step,remaining)||arcadeCue(route,step,remaining)||samilCue(route,step,remaining));
    const bend=!cue.offCourse&&shelfCue(route,step,remaining,stop);
    const message=auto&&waitingForMap?'지도 불러오는 중 · 잠시 후 출발':bend||(toStop<85&&!cue.offCourse?stop.pin.title+' · '+metres(toStop)+' 앞':crossing||cue.message||(route.legs.length>1?'다음 '+names[nextLeg.to]+' · '+metres(nextDistance):''));
    if(hint.textContent!==message)hint.textContent=message;
    hint.hidden=!message;
    follow.textContent=auto?'Ⅱ 멈춤':route.bike?'▶ 따라 타기':!route.local&&offCourse(cue.onLine)?'▶ 코스 복귀':'▶ 따라 걷기';
    space.remaining=remaining;space.step=step;space.following=auto;space.leg=leg
  }
  function visit(){
    const {pin}=stop;stop=null;
    if(distance([pin.x,pin.z])<=pin.range+.16){
      arriveHere(pin);return
    }
    const path=planTo(pin);
    if(path){space.walkTo(path,auto);return}
    auto=false;last=-1;refresh(ctx.now());remember();
    toast(pin.title+'까지 가는 길이 막혔어요. 내 주변 지도를 확인해 주세요.')
  }
  // A tree can miss the character-to-camera ray but hide the shopkeeper.
  // Sample both sightlines once on arrival, without moving the walker.
  function counterAngle(stall,facing){
    const preferred=stall.fishpaint?.521:.36;
    for(const offset of [preferred,-preferred,.648,-.648]){
      const a=facing+offset,lensX=pos.x+5.65*sin(a),lensZ=pos.z+5.65*cos(a);
      const clear=(x,z)=>{
        const dx=lensX-x,dz=lensZ-z,n=Math.ceil(hypot(dx,dz)/.31);
        for(let i=1;i<=n;i++){
          const u=x+dx*i/n,v=z+dz*i/n;
          if(space.blocked(u,v,true,stall.wall)||space.underAwning?.(u,v))return false
        }
        return true
      };
      if(clear(pos.x,pos.z)&&clear(stall.x,stall.z))return a
    }
    return facing+preferred
  }
  // A player can reach a counter from the side and interact without ever
  // stepping on the short detour's final waypoint. Finish only the matching
  // visit, leaving the player's camera and unrelated navigation untouched.
  space.checkInAtStall=stall=>{
    const pin=route?.local||stop?.pin;
    if(!pin||pin.returning||pin.title!==stall.title||hypot(stall.x-pin.x,stall.z-pin.z)>.01)return;
    if(route?.local)endNearby();
    recordVisit(pin);last=-1;refresh(ctx.now());remember()
  };
  function recordVisit(pin){
    auto=false;
    if(stop?.pin.title===pin.title)stop=null;
    if(route&&upcomingStops(route).some(s=>s.pin.title===pin.title))visitedStops.add(pin.title);
    if(tour&&tour.includes(pin.title)){
      stop=nextTourStop();
      if(!stop)tour=null
    }
  }
  function arriveHere(pin){
    recordVisit(pin);
    if(pin.aim||pin.range>2.5){
      const [x,z]=pin.aim||[pin.x,pin.z];
      const subject=viewpoints.find(v=>v.name===pin.title);
      // Leave the shopkeeper visible over the walker's shoulder.
      const facing=atan2(pos.x-x,pos.z-z);
      const counter=pin.range>2.5&&space.stalls().find(s=>s.x===pin.x&&s.z===pin.z);
      const merchant=space.stalls().find(s=>s.fair?.pin.title===pin.title)?.fair;
      const desk=counter?.post||counter?.festival||counter?.tea;
      const pitch=desk?-.24:subject?.pitch??.015;
      const offset=desk?desk.angle-facing-.426:counter?.maker?counter.maker.angle-facing+.027:counter?.store?.paperRoom?counter.store.viewOffset:counter ? .32 : 0;
      // Frame the seller to the right of the umbrella on rainy days.
      // At the stationery shop, frame the sunset to the right. Looking
      // across the corner here puts a streetlight between the two faces.
      if(counter?.companion?.key==='pencilpup')ctx.setLook(counter.companion.angle-.297,-.226);
      else if(counter?.glass)ctx.setLook(facing+.415,-.212);
      else if(counter?.companion)ctx.setLook(facing+.368,-.178);
      else if(counter?.chapter?.key==='boripost')ctx.setLook(counter.chapter.angle+.401,-.218);
      else if(counter?.counters&&!merchant&&!desk&&!counter.store&&!counter.maker)ctx.setLook(counterAngle(counter,facing),counter.fishpaint?.079:pitch);
      else if(merchant)ctx.setLook(merchant.angle+.576,.092);
      else ctx.setLook(facing+offset,pitch<-.45?pitch-.127:pitch);
      ctx.hero().rotation.y=facing+Math.PI
    }
    last=-1;refresh(ctx.now());remember();
    if(pin.title===recordShop.name){toast('달토끼 음반사  ·  재킷을 만들어 봐요',1700);return}
    toast(pin.title+' 도착'+(route?'  ·  위쪽 안내를 누르면 산책을 이어가요.':''),2600)
  }
  // Missing terrain is temporary. Look around the next bends as well as
  // along the current heading. Only the next 40 m need to be ready, well
  // inside the 132 m terrain radius. Never bypass physical collisions.
  function readyAhead(){
    let x=pos.x,z=pos.z,left=40;
    const end=Math.min(route.legs[leg].end,stop&&!route.local?stop.step:Infinity);
    for(let i=step;i<=end&&left>0;i++){
      const [a,b]=i===stop?.step&&!route.local?stop.anchor:route.points[i];
      const dx=a-x,dz=b-z,d=hypot(dx,dz);
      if(d>left)return space.loaded(x+dx*left/d,z+dz*left/d);
      if(!space.loaded(a,b))return false;
      x=a;z=b;left-=d
    }
    return true
  }
  // Move toward a waypoint through game.js's ordinary collision substeps.
  // Direct joystick or keyboard input always hands steering back to the player.
  let approachPitch;
  space.steer=(dt,manual,sprint,drag)=>{
    waitingForMap=false;
    if(drag||manual||!auto)approachPitch=undefined;
    if(!space.route)return;
    if(manual){auto=false;last=-1}
    // Pausing just before a corner is not a shortcut. Only widen the
    // waypoint tolerance while the player is actively steering by hand.
    const tolerance=manual?(route.local?.range>2.5 ? .72 : 1.65):.03;
    while(distance(next())<tolerance){
      if(atBranch()){visit();return}
      if(step===route.legs[leg].end&&arrive())return
      step++;stall=0
    }
    if(!auto){
      if(!manual)return;
      // When a walker cuts across a plaza, rejoin the next few waypoints.
      const limit=route.local||!stop?Infinity:stop.step+1;
      for(let n=step+1;n<Math.min(step+9,route.legs[leg].end+1,limit);n++)
        if(distance(route.points[n])<2.1)step=n;
      return
    }
    const [a,b]=next(),dx=a-pos.x,dz=b-pos.z,d=hypot(dx,dz);
    const fraction=Math.min(1,dt*(route.bike?13.8:sprint?11.2:4.28)/Math.max(.001,d));
    if(!drag){
      const look=route.local?0:glance(pos.x,pos.z,dx,dz);
      const turn=atan2(-dx,-dz)-ctx.yaw()+look,ease=1-Math.exp(-4*dt);
      ctx.rotate(atan2(sin(turn),cos(turn))*(1-Math.exp(-5*dt)));
      if(look&&approachPitch===undefined&&Math.abs(ctx.pitch()-.056)<.01)approachPitch=ctx.pitch();
      if(approachPitch!==undefined){
        const tilt=Math.max(-.129,approachPitch-Math.abs(look)*.256);
        ctx.setLook(ctx.yaw(),ctx.pitch()+(tilt-ctx.pitch())*ease);
        if(!look&&Math.abs(approachPitch-ctx.pitch())<.001)approachPitch=undefined
      }
    }
    if(!readyAhead()){
      waitingForMap=true;stall=0;
      return
    }
    if(hypot(pos.x-anchorX,pos.z-anchorZ)<.005)stall+=dt;
    else{anchorX=pos.x;anchorZ=pos.z;stall=0}
    // A new block of street furniture can load after the map was opened.
    // Replan once against the live scene, never step through a new obstacle.
    if(stall>.48&&route.local&&!rerouted){
      const updated=planTo(route.local);
      if(updated)space.walkTo(updated,true);
      rerouted=true;return
    }
    if(stall>1.4){auto=false;toast('길이 막혔어요. 화살표 쪽으로 조금 이동해 보세요.');return}
    return {x:dx*fraction,z:dz*fraction}
  };
  space.snapshot=()=>{
    if(route?.bike)return docks[route.bike.start].name+' → '+route.title+' · '+paints[diary.paint]?.[0]+' 자전거';
    if(space.windowRide)return space.windowRide.caption();
    if(space.portrait)return space.portrait.caption;
    if(view?.pet&&!space.lens)return view.view+' · 연남동 산책';
    if(view){
      const visited=view.target?diary.landmarkPhotos:diary.riverPhotos;
      if(!visited.includes(view.name)){
        visited.push(view.name);collect(view.name+' · '+view.view)
      }
      if((view===paperBird||view.egret)&&visited.includes(paperBird.name)&&visited.includes(riverViews[0].name))collect(birdStamp);
      if((view.wind||view.egret)&&riverViews.every(c=>visited.includes(c.name)))collect('중랑천 두 다리 · 백로와 바람개비 도장');
      if((view.otters||view.flotilla)&&riverScenes.every(v=>visited.includes(v.name)))collect('잠실대교 · 한강 물빛 사진 도장');
      if(garlands.includes(view)&&garlands.every(v=>visited.includes(v.name)))collect('을지로에서 동대문까지 · 세 골목 사진 도장');
      if(skyLamps.includes(view)){
        if(lampStops.every(n=>visited.includes(n)))collect(lampStamp);
        return view.name+' · '+(space.lampCaption?.()||view.view)
      }
      if(threadWalk.includes(view)&&threadWalk.every(e=>visited.includes(e.name)))collect(threadStamp);
      if(hillScenes.includes(view)&&hillScenes.every(e=>visited.includes(e.name)))collect(hillStamp);
      if(view===bakery&&ticketIndex(diary.breadOrder))return view.name+' · '+flavours[diary.breadOrder][0];
      if(view.name===stationPin.title){
        const old=diary.breadPunches;
        if(punch(diary)){
          if(save())toast('남영역 도장 · '+flavours[diary.breadOrder][0]+' 승차권');
          else{diary.breadPunches=old;toast('승차권에 도장을 저장하지 못했어요.')}
        }
      }
      if(view===ginkgo)return view.name+' · '+poems[poemIndex(diary.ginkgo)][0];
      if(view.paper){
        if(paperScenes.every(e=>visited.includes(e.name)))collect(pairStamp);
        return view.name+' · '+design(view).text
      }
      if(view===stage)return stage.name+' · '+acts[actOf(diary)];
      if(view===ringFair)return view.name+' · '+(space.ringCaption?.()||view.view);
      if(view===fox)return fox.name+' · '+(space.foxCaption?.()||fox.view);
      if(exhibits.includes(view)){
        const key=view.key;
        diary.transferTimes={...diary.transferTimes,[key]:clockText(ctx.climate.minutes)};
        if(exhibits.every(e=>diary.transferTimes[e.key]))collect(ticketStamp);
        else save();
        return view.name+' · '+diary.transferTimes[key]
      }
      if(view.wild){
        if(wildlife.every(e=>visited.includes(e.name)))collect('남산 숲 도감 · 네 동물 사진 도장');
        return view.name+' · '+(space.wildCaption?.()||view.view)
      }
      if(view===whale&&space.whaleFamily?.()){
        collect('건대입구역 고래극장 · 범고래 가족사진 도장');
        return view.name+' · 엄마를 찾은 아기 범고래'
      }
      if(view===kiteHouse&&space.kiteCaption)return view.name+' · '+space.kiteCaption();
      if(view===cinema&&space.filmCaption)return view.name+' · '+space.filmCaption;
      if(view===exhibition)return jarCaption();
      if(creekScenes.includes(view)){
        if(creekScenes.every(e=>visited.includes(e.name)))collect(creekStamp);
        return view.name+' · '+(space.creekCaption?.()||view.view)
      }
      if(view===comic&&diary.comicPanel)return view.name+' · '+diary.comicPanel.line;
      if(view===typewriter&&diary.skyLine)return view.name+' · '+diary.skyLine;
      if(view.flotilla)return view.name+' · '+sails[sailIndex(diary.paperBoat)][0]+(diary.boatLine?' · '+diary.boatLine:'');
      if(lanterns.includes(view))return koiCaption(view,!!space.lens);
      if(view===tinyTrain)return littleCaption(!!space.lens);
      if(wordViews.includes(view))return wordCaption(view,!!space.lens);
      if(view===spoolCat){
        const ribbon=matchingRibbon();
        if(ribbon&&!ctx.state.hide&&space.lens){
          collect(catStamp);return view.name+' · '+ribbon.name+' · 짝꿍 사진'
        }
        return view.name+' · '+view.view
      }
      if(view===flight)return view.name+' · '+(paperColors[diary.flightInk]||paperColors[0])[0]+' · '+view.view;
      if(view===stampGarden&&validPaper(diary.cloudStamp))return view.name+' · '+papers[diary.cloudStamp][0];
      if(view===paperBird)return view.name+' · '+wishOf(diary.paperWish)[0];
      if(view.wind)return view.name+' · '+(wingTints[diary.windPaper]||wingTints[0])[0]+' · '+view.view;
      if(view.mural&&murals.every(c=>visited.includes(c.name)))collect('대학가 두 벽화 · 고래와 배꽃 도장');
      if(view.pet&&cats.every(c=>visited.includes(c.name)))collect('연남동 세 고양이 · 발자국 도장');
      if(view.stars)return view.name+' · '+(lights[diary.starlight]||lights[0])[0]+' · '+view.view;
      return view.name+' · '+(view.lotus?(lotusColors[diary.lotus]||lotusColors[0])[0]+' · ':view.fireworks?skies[selection()][0]+' · ':view.fountain?fountainTints[tintOf(ctx.climate.season)][0]+' · ':'')+view.view
    }
    if(wish.caption())return wish.caption();
    if(inPrintLane(pos.x,pos.z))return '을지 활판 골목 · 실제 서울';
    if(wasNear){
      const i=space.current;
      if(!diary.realPhotos.includes(i)){diary.realPhotos.push(i);collect(compositions[i]+' 사진')}
      return compositions[i]
    }
    return (space.road||names[space.current])+' · 실제 서울'
  };
  const update=space.update,dispose=space.dispose;
  space.update=(t,...args)=>{update(t,...args);if(!space.windowRide){market(t);wish.update(t);refresh(t)}friends.update(t,args[0])};
  space.dispose=()=>{
    forecast?.remove();
    if(concert){
      window.removeEventListener('pagehide',stopShow);
      stopShow();concert.removeAttribute('src');concert.load();concert=null
    }
    friends.dispose();wish.dispose();remember();if(route?.bike)ctx.cycle(false);space.windowRide?.dispose();window.removeEventListener('pagehide',remember);
    hud.hidden=true;hud.onclick=null;dispose()
  };
  space.reset=()=>view?frameView():wasNear?ctx.photo(true):open();
  space.activate=()=>{
    if(route?.bike){
      if(!paints[diary.paint])diary.paint=0;
      ctx.cycle(true,diary.paint)
    }
    label.replaceChildren(streetTitle,measure);
    hud.hidden=!route;hud.onclick=toggle;
    if(!route?.bike&&validPin(saved?.nearby)){
      const near=planTo(saved.nearby);
      if(near)space.walkTo(near)
    }
    if(route&&!saved){focus();ctx.hero().rotation.y=ctx.yaw()+Math.PI}
    refresh(ctx.now());window.addEventListener('pagehide',remember);
    if(tour&&stop&&!saved?.nearby)toast(space.tourName()+'  ·  따라 걷기를 누르면 '+stop.pin.title+'에 들러요.',3580)
  }
}
