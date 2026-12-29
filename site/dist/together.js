import * as T from 'three';
import {person} from './people.js';
import {btn,el,textInput} from './journey.js';

export function together(ctx){
  const {pos,scene,now,room,hero,modal,close,toast}=ctx;
  const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
  const peers=new Map(),pool=[];
  let lan='',connection,channel,next=0,posting=false,epoch=0;
  const pose=()=>room()?[0,0,0,0,0]:[pos.x,pos.y,pos.z,hero().rotation.y%(Math.PI*2),1].map(v=>+v.toFixed(3));
  function receive(uid,p){
    if(!Array.isArray(p)||p.length!==5||p.some(x=>!Number.isFinite(x)||Math.abs(x)>1000))return;
    let other=peers.get(uid);
    if(!other){
      if(peers.size>=7)return;
      const model=pool.pop()||person(1+peers.size%5);
      scene.add(model);model.position.fromArray(p);model.rotation.y=p[3];
      other={model,dest:new T.Vector3()};peers.set(uid,other);toast('산책 친구가 도착했어요.')
    }
    other.dest.fromArray(p);other.yaw=p[3];other.time=now();other.out=!!p[4]
  }
  function remove(uid){
    const o=peers.get(uid);if(!o)return;o.model.removeFromParent();pool.push(o.model);peers.delete(uid)
  }
  function send(code,value){
    return fetch('/walk/positions',{method:'POST',headers:{'Content-Type':'application/json'},
      cache:'no-store',body:JSON.stringify({room:code,uid:id,pose:value}),keepalive:value===null})
      .then(r=>{if(!r.ok)throw Error('LAN');return r.json()})
  }
  function stop(){
    ++epoch;if(lan)send(lan,null).catch(()=>{});lan='';posting=false;
    if(connection){connection.onconnectionstatechange=null;connection.close();connection=channel=null}
    for(const uid of peers.keys())remove(uid)
  }
  function update(dt){
    if(now()>next){
      next=now()+.105;
      if(lan&&!posting){
        posting=true;const seq=epoch;
        send(lan,pose()).then(list=>{if(epoch===seq)for(const [key,p] of Object.entries(list))receive(key,p)})
          .catch(()=>{if(epoch===seq){stop();toast('와이파이 방에 연결할 수 없어요. play.py 서버의 주소를 확인하세요.',4500)}})
          .finally(()=>{if(epoch===seq)posting=false})
      }
      if(channel?.readyState==='open'&&channel.bufferedAmount<4096)channel.send(JSON.stringify(pose()))
    }
    for(const [uid,o] of peers){
      if(now()-o.time>5){remove(uid);continue}
      const m=o.model,d=m.position.distanceTo(o.dest),a=1-Math.exp(-dt*14);
      m.position.lerp(o.dest,d>6?1:a);m.rotation.y+=Math.atan2(Math.sin(o.yaw-m.rotation.y),Math.cos(o.yaw-m.rotation.y))*a;
      m.visible=!room()&&o.out&&pos.distanceTo(o.dest)<49;
      if(m.visible)m.userData.animate(now(),Math.min(1,d*2))
    }
  }
  function attach(c){
    channel=c;
    c.onmessage=e=>{
      if(c!==channel||typeof e.data!=='string'||e.data.length>180)return;
      try{receive('friend',JSON.parse(e.data))}catch{}
    };
    c.onopen=()=>{if(c!==channel)return;close();toast('친구와 연결됐어요. 같은 동네에서 만나 보세요.',3500)};
    c.onclose=()=>{if(channel===c){stop();toast('친구와의 산책이 끝났어요.')}}
  }
  function pairing(){
    stop();const pc=connection=new RTCPeerConnection({iceServers:[]});
    pc.ondatachannel=e=>{if(pc===connection)attach(e.channel)};
    pc.onconnectionstatechange=()=>{if(connection===pc&&pc.connectionState==='failed'){stop();toast('직접 연결에 실패했어요. 같은 와이파이인지 확인해 주세요.',4000)}};
    return pc
  }
  function copyField(b,s){
    const out=textInput(b,'친구에게 전달할 연결 코드',s,32768);out.readOnly=true;out.onclick=()=>out.select();
    btn('코드 복사',async()=>{
      try{await navigator.clipboard.writeText(s);toast('복사했어요. 친구에게만 전달하세요.')}catch{out.focus();out.select();toast('선택한 코드를 복사하세요.')}
    },b)
  }
  function decode(s,type){
    if(s.length>32768)throw Error('Invalid code');
    const [prefix,body]=s.trim().split('.');
    if(prefix!==(type==='offer'?'SEOUL1':'SEOUL2'))throw Error('Invalid type');
    const sdp=atob(body);
    if(!sdp.includes('m=application')||/m=(audio|video)/.test(sdp))throw Error('Data only');
    return {type,sdp}
  }
  async function createCode(pc,offer){
    await pc.setLocalDescription(offer?await pc.createOffer():await pc.createAnswer());
    if(pc.iceGatheringState!=='complete')await new Promise(ok=>{
      const timer=setTimeout(ok,4500);
      pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timer);ok()}}
    });
    return (offer?'SEOUL1.':'SEOUL2.')+btoa(pc.localDescription.sdp)
  }
  async function host(){
    const b=modal('친구 초대','friends','초대 코드를 전달하고 친구의 답장을 아래에 붙여 넣으세요.');
    const pc=pairing(),pending=el('p','초대 코드 만들기…');b.append(pending);
    try{
      attach(pc.createDataChannel('walking',{ordered:false,maxRetransmits:0}));
      const code=await createCode(pc,true);if(!pending.isConnected||connection!==pc)return;
      pending.remove();copyField(b,code);
      const input=textInput(b,'답장 코드 붙여넣기','',32768);
      btn('함께 걷기',async()=>{
        try{await pc.setRemoteDescription(decode(input.value,'answer'));toast('연결하는 중이에요.')}
        catch{toast('답장 코드를 확인해 주세요.')}
      },b,'main')
    }catch{stop();toast('직접 연결을 시작할 수 없어요.')}
  }
  function join(){
    const b=modal('초대받기','friends','친구가 보내 준 초대 코드를 붙여 넣으세요.');
    const input=textInput(b,'초대 코드','',32768);
    btn('답장 코드 만들기',async()=>{
      const pc=pairing();
      try{
        await pc.setRemoteDescription(decode(input.value,'offer'));
        const code=await createCode(pc,false);if(!input.isConnected||pc!==connection)return;
        copyField(modal('친구에게 답장','friends','이 코드를 친구에게 보내고 연결될 때까지 기다려 주세요.'),code)
      }catch{stop();toast('초대 코드를 확인해 주세요.')}
    },b,'main')
  }
  function menu(){
    const b=modal('친구와 걷기','friends','함께 걷는 동안 야외 캐릭터의 위치와 방향을 공유해요. 사진·편지·개인 장면은 공유하지 않아요.');
    if(lan||connection){
      b.append(el('p',(lan?'방 '+lan:'직접 연결')+'  ·  친구 '+peers.size+'명'));
      btn('연결 종료',()=>{stop();close()},b,'main');return
    }
    if(typeof RTCPeerConnection!=='undefined'){
      b.append(el('h3','둘이서 직접 연결'),el('small','같은 와이파이에서 가장 잘 연결돼요. 네트워크 정보가 포함된 코드는 믿을 수 있는 친구끼리만 주고받으세요.'));
      const r=el('div','','row');b.append(r);btn('친구 초대',host,r,'main');btn('초대받기',join,r)
    }
    if(location.protocol==='http:'){
      b.append(el('h3','와이파이 방 · 최대 8명'),el('small','같은 play.py 서버에 접속한 뒤 같은 영문·숫자 6~12자를 입력하세요.'));
      const input=el('input');input.type='text';input.placeholder='방 코드';input.maxLength=12;b.append(input);
      btn('방 만들기 또는 참가',()=>{
        const code=input.value.trim().toUpperCase();if(!/^[0-9A-Z]{6,12}$/.test(code)){toast('영문·숫자 6~12자로 입력하세요.');return}
        stop();lan=code;close();toast('와이파이 방 · '+lan)
      },b)
    }
  }
  window.addEventListener('pagehide',stop);
  return {menu,update,stop,get count(){return peers.size}}
}
