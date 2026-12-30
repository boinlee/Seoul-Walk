import * as T from 'three';
import {person} from '../people.js';
import {source} from './geography.js';
import {makeKit} from './kit.js';
import {locals,corners,introductions,colorOf} from './neighborbook.js';
import {indexWalks,clearStretch,pace} from './pavementwalk.js';
import {el,btn,diary,save,collect} from '../journey.js';

const {sin,cos,PI,hypot,min,max,atan2}=Math;
const pool=new Map();
let lanes;
const grid=()=>lanes??=source('promenades').then(data=>indexWalks(data.rows)).catch(()=>{lanes=null;return null});

// Alternating fabric panels follow a curved rib with a scalloped valance.
function umbrella(tint){
  const group=new T.Group(),k=makeKit(group),xyz=[],rgb=[];
  const pt=(i,u,q)=>{
    const a=(i+u)*PI/5,r=.831*q;
    return [r*cos(a),2.119-.349*q*q-.084*sin(PI*u)*q**5,r*sin(a)]
  };
  for(let i=0;i<10;i++){
    const color=new T.Color(tint).lerp(new T.Color(0xffedd1),i%2?.349:0);
    for(let j=0;j<4;j++)for(let n=0;n<4;n++){
      const a=pt(i,j/4,n/4),b=pt(i,(j+1)/4,n/4),c=pt(i,j/4,(n+1)/4),d=pt(i,(j+1)/4,(n+1)/4);
      for(const v of [a,b,c,b,d,c]){xyz.push(...v);rgb.push(color.r,color.g,color.b)}
      if(n===3)k.rod(c,d,.008,0xffe2ad)
    }
    k.ball(...pt(i,0,1),.022,.033,.022,0xffe1b1)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  group.add(new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})));
  k.cyl(0,1.344,0,.016,1.633,0x643d38);
  k.cyl(0,2.155,0,.034,.086,0xffc773,.017);
  k.cyl(0,.595,0,.026,.157,0xb56631);
  k.rod([0,.522,0],[.07,.491,0],.022,0xb56631);
  k.rod([.07,.491,0],[.106,.56,0],.021,0xb56631);
  k.finish();group.position.set(.209,0,.358);group.rotation.z=-.13;
  return group
}
function cast(index,contact){
  if(pool.has(index))return pool.get(index);
  const [name,look,,tint]=locals[index],actor=person(look,false,false,true),parasol=umbrella(tint);
  actor.name='산책 이웃 · '+name;parasol.visible=false;actor.add(parasol);
  const shade=new T.Mesh(new T.PlaneGeometry(.983,1.079),contact);
  shade.rotation.x=-PI/2;shade.position.y=.033;actor.add(shade);
  actor.scale.setScalar(.92+(index%4)*.044);
  const model={actor,parasol};
  pool.set(index,model);return model
}
function aim(ctx,space,f){
  // Find a clear background for both people without moving the walk or
  // overriding the camera with a fixed image. Prefer the current heading.
  const {x:fx,z:fz}=f.actor.position;
  let best;
  // In a tight hanok lane the neighbour may be directly under an eave.
  // Try centring the pair first, then step together toward the walker.
  for(const shift of [0,.5,1]){
    const tx=fx+(ctx.pos.x-fx)*shift,tz=fz+(ctx.pos.z-fz)*shift;
    for(let i=0;i<16;i++){
      const yaw=ctx.yaw()+(i%2?1:-1)*Math.ceil(i/2)*PI/8;
      const a=sin(yaw),b=cos(yaw);
      const x=tx+(shift?b*.493:0),z=tz-(shift?a*.493:0),hx=x-b*.986,hz=z+a*.986;
      if(shift&&(space.blocked(x,z)||space.blocked(x,z,true)))continue;
      if(space.blocked(hx,hz)||space.blocked(hx,hz,true))continue;
      const cx=(hx+x)/2,cz=(hz+z)/2;
      let r=.12;
      for(;r<5.38;r+=.158){
        const u=cx+r*a,v=cz+r*b;
        // Check both subjects. A centre ray alone can miss a projecting
        // shop sign in front of one face in a narrow alley.
        const m=.68*(1-r/5.38);
        const blocked=offset=>space.blocked(u+b*offset,v-a*offset,true)||(r>1.24&&space.underAwning(u+b*offset,v-a*offset));
        if(blocked(0)||blocked(-m)||blocked(m))break
      }
      if(!best||r>best.r)best={yaw,hx,hz,x,z,cx,cz,r};
      if(r>5.14)return best
    }
    if(best?.r>3.27)break
  }
  return best&&best.r>2.08?best:null
}
function portrait(ctx,space,f,pose,done){
  const hero=ctx.hero(),angle=hero.rotation.y,before=[ctx.yaw(),ctx.pitch()];
  const {yaw,hx,hz,cx,cz}=pose,origin=f.actor.position.clone();
  ctx.close();ctx.setLook(yaw,0);
  const fill=new T.PointLight(0xffdec6,2.675,5.3,1.61);
  fill.position.set(cx+1.852*sin(yaw),2.617,cz+1.852*cos(yaw));space.scene.add(fill);
  space.portrait={caption:f.street+' · '+locals[f.index][0]+' · 산책 친구'};
  space.lens=cam=>{
    const r=pose.r-.217,top=f.parasol.visible?1.078:.903;
    const delta=ctx.yaw()-yaw;
    const a=yaw+max(-.38,min(.38,atan2(sin(delta),cos(delta)))),u=sin(a),v=cos(a);
    hero.visible=!ctx.state.hide;hero.position.set(hx,0,hz);hero.rotation.y=a;
    f.actor.position.set(pose.x,0,pose.z);f.actor.rotation.y=a;
    cam.position.set(cx+r*u,max(.49,top+.42+ctx.pitch()*r),cz+r*v);
    const half=max(f.parasol.visible?1.636:1.454,(f.parasol.visible?1.826:1.44)/cam.aspect);
    cam.fov=min(112,Math.atan(half/r)*360/PI);
    cam.lookAt(cx,top,cz);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    return true
  };
  space.photoClosed=()=>{
    fill.removeFromParent();f.actor.position.copy(origin);hero.position.copy(ctx.pos);hero.rotation.y=angle;ctx.setLook(...before);
    space.portrait=null;space.lens=null;space.photoClosed=null;done()
  };
  ctx.photo(true)
}
function conversation(ctx,space,f,pause,done){
  pause();
  const profile=locals[f.index],[name,,job,,hello]=profile;
  const book=diary.walkFriends??={};
  const record=book[name]??={heard:0,street:f.street};
  const pose=aim(ctx,space,f);
  const weather=ctx.climate.weather;
  const intro=weather===1?'우산에 떨어지는 빗소리가 좋네요.':weather===2?'발자국을 남기며 걸으니 금방 여기까지 왔어요.':hello;
  function talk(line){
    const heard=(record.heard&1)+(record.heard>>1);
    const panel=el('div','','streetTalk');
    ctx.modal(name,'dialog',job+' · '+(heard?'♥'.repeat(heard):'첫인사')).append(panel);
    panel.style.setProperty('--thread',colorOf(profile));
    panel.append(el('p',line));
    const row=el('div','','chatTopics');panel.append(row);
    introductions.forEach((prompt,i)=>{
      const known=record.heard&(1<<i);
      btn(prompt,()=>{
        record.heard|=1<<i;save();
        if(record.heard===3)collect(name+' · 산책 친구');
        talk(profile[i+5])
      },row,known?'heard':'')
    });
    const chosen=space.chosenStop(),tour=space.tourName();
    const next=chosen||(!tour&&space.route&&!space.route.local&&space.availableStops()[0]);
    btn('이 근처에 어디가 좋아요?',()=>{
      const b=ctx.modal(name,'dialog',job+' · 산책길 추천');
      b.append(el('p',corners[f.s.area]));
      if(next){
        b.append(el('strong',next.pin.title),el('p',next.pin.story,'hint'));
        if(!chosen)btn('이곳을 경유지로 정하기',()=>{
          space.chooseStop(next);ctx.close();ctx.toast('다음에 들를 곳 · '+next.pin.title)
        },b,'main')
      }
      btn('돌아가기',()=>talk(intro),b)
    },row);
    if(pose)btn('나란히 사진 찍기',()=>portrait(ctx,space,f,pose,done),panel,'main');
    btn('산책 계속하기',ctx.close,panel)
  }
  save();talk(intro)
}
export function walkFriends(ctx,space,pause){
  const visible=new Map(),pos=ctx.pos,limit=navigator.maxTouchPoints||ctx.state.quality==='low'?4:6;
  const marker=el('button','','bubble walkHello'),anchor=new T.Vector3();
  marker.hidden=true;marker.innerHTML='<b></b><b></b><b></b>';
  document.getElementById('markers').append(marker);
  marker.onclick=()=>{if(!marker.hidden)space.neighbor?.open()};
  let find,chat,next=0,prev=0,dead=false;
  grid().then(value=>{if(!dead)find=value});
  function drop(f){
    visible.delete(f.index);
    if(f.actor.parent===space.scene)f.actor.removeFromParent()
  }
  function populate(t){
    for(const f of visible.values()){
      if(chat===f)continue;
      if(hypot(pos.x-f.s.x-f.s.dx/2,pos.z-f.s.z-f.s.dz/2)>42)drop(f)
    }
    if(!find||visible.size>=limit)return;
    const stalls=space.stalls();
    const obstructed=(x,z)=>space.blocked(x,z)||space.blocked(x,z,true)||stalls.some(s=>hypot(x-s.x,z-s.z)<1.36);
    for(const {s} of find(pos.x,pos.z,34)){
      const index=s.i%locals.length;
      if(visible.has(index)||!space.loaded(s.x,s.z))continue;
      const track=clearStretch(s,obstructed);if(!track)continue;
      const {actor,parasol}=cast(index,ctx.world.contact);
      const pose=pace(track,t);
      actor.position.set(pose.x,0,pose.z);actor.rotation.y=pose.yaw;
      space.scene.add(actor);
      visible.set(index,{index,actor,parasol,s:track,time:t,waitUntil:0});
      // Stage creation of detailed joint geometry across several frames.
      break
    }
  }
  function update(t,cam){
    const dt=min(.085,max(0,t-prev));prev=t;
    space.neighbor=null;
    if(space.windowRide){
      marker.hidden=true;
      for(const f of visible.values())drop(f);
      return
    }
    if(chat&&!ctx.state.tab&&!ctx.state.photo)chat=null;
    if(t>next&&!chat&&!ctx.state.photo){populate(t);next=t+(visible.size<limit?.131:.459)}
    const rain=ctx.climate.weather===1||ctx.climate.weather===2;
    const a=cam.position.x-pos.x,b=cam.position.z-pos.z,d2=a*a+b*b||1;
    let choice,nearest=4.51;
    for(const f of visible.values()){
      const {actor,s,parasol}=f;
      const dx=actor.position.x-pos.x,dz=actor.position.z-pos.z,dist=hypot(dx,dz);
      const side=(a*dx+b*dz)/d2;
      const close=side>0&&side<1.18&&hypot(dx-a*side,dz-b*side)<(rain?1.18:.622);
      // On a turn a passer-by can miss the centre ray but fill the
      // joystick with a cropped face. Check head height in screen space.
      let clipped=false;
      if(side>.24&&dist<8){
        anchor.copy(actor.position);anchor.y=1.14*actor.scale.x;anchor.project(cam);
        clipped=anchor.z>0&&anchor.z<1&&anchor.y<-.34||hypot(dx-a,dz-b)<1.86
      }
      actor.visible=chat===f||(!close&&!clipped&&dist>.57&&!(ctx.state.photo&&(space.lens||dist<3.26)));
      if(!ctx.state.near&&!space.stall&&!space.board&&!space.viewpoint&&!chat&&!ctx.state.photo&&!ctx.state.tab&&!space.route?.bike&&actor.visible&&dist<nearest&&side<.231){
        anchor.copy(actor.position);anchor.y=1.2;anchor.project(cam);
        let clear=anchor.z>0&&anchor.z<1&&Math.abs(anchor.x)<.97&&Math.abs(anchor.y)<.91;
        for(let u=.09;u<.96;u+=.079)if(space.blocked(pos.x+u*dx,pos.z+u*dz,true)){clear=false;break}
        if(clear){nearest=dist;choice=f}
      }
      const face=chat===f||dist<2.44||t<f.waitUntil;
      if(!face&&!ctx.state.tab&&!ctx.state.photo)f.time+=dt;
      const pose=pace(s,f.time);
      if(!face){
        if(t>=(f.check??0)){
          if(space.blocked(pose.x,pose.z)||space.blocked(pose.x,pose.z,true)){drop(f);continue}
          f.check=t+.107
        }
        actor.position.set(pose.x,0,pose.z)
      }
      if(!actor.visible)continue;
      const angle=(face?atan2(-dx,-dz):pose.yaw)-actor.rotation.y;
      if(!space.lens||chat!==f)actor.rotation.y+=atan2(sin(angle),cos(angle))*(1-Math.exp(-dt*9));
      parasol.visible=rain;
      actor.userData.detail(ctx.state.photo?0:dist);
      actor.userData.animate(t,face?0:pose.strength);
      if(chat===f&&space.lens)actor.userData.portraitPose(0,1);
      actor.userData.greet(t,rain,chat===f||dist<2.44);
      if(chat===f&&space.lens)ctx.hero().userData.portraitPose(1,-1)
    }
    if(!choice)marker.hidden=true;
    if(choice){
      const f=choice,name=locals[f.index][0];
      anchor.copy(f.actor.position);
      anchor.y=(rain?2.58:2.03)*f.actor.scale.x+.034*sin(t*3);anchor.project(cam);
      const label=name+'에게 인사하기';
      if(marker.ariaLabel!==name+'에게 말 걸기')marker.ariaLabel=name+'에게 말 걸기';
      marker.style.transform='translate3d('+((anchor.x+1)*innerWidth/2-21.5)+'px,'+((1-anchor.y)*innerHeight/2-17)+'px,0) scale(.85)';
      space.neighbor={marker,label,onscreen:Math.abs(anchor.x)<.922&&Math.abs(anchor.y)<.76,open:()=>{
        if(visible.get(f.index)!==f||ctx.room()!=='real'||ctx.state.tab||ctx.state.photo)return;
        chat=f;f.street=space.road||space.label||'서울';
        conversation(ctx,space,f,pause,()=>{chat=null;f.waitUntil=ctx.now()+4})
      }}
    }
  }
  return {update,dispose(){dead=true;marker.remove();space.neighbor=null;for(const f of visible.values())drop(f)}}
}
