import {diary,save,btn,el} from './journey.js';
import {places,doors,stations,district} from './districts/city.js';
import {clockText,seasons,weathers} from './climate.js';

export function guide({modal,close,go,loc,approach,openReal,weatherChange}){
  function atlas(rail=false){
    const here=loc();
    const b=modal(rail?'지하철 노선도':'산책 지도','journeyMap',rail?'내릴 역을 선택하세요.':'가고 싶은 동네를 고르세요.   ·   도장 '+diary.visited.length+'/10');
    if(!rail)btn('실제 서울 지도  ·  열 동네 이어 걷기',openReal,b,'realLink');
    const c=el('canvas','','stampmap'),g=c.getContext('2d');c.width=940;c.height=400;b.append(c);
    g.scale(2,2);g.fillStyle='#f2dfc0';g.fillRect(0,0,470,200);
    function path(pts,w,col){
      g.beginPath();g.lineCap=g.lineJoin='round';g.strokeStyle=col;g.lineWidth=w;
      for(const p of pts)g.lineTo(...p);g.stroke()
    }
    for(let i=0;i<25;i++)path([[i*24-42,-4],[i*24-69,210]],1.4,'#e6ccaa');
    for(let i=0;i<12;i++)path([[0,20*i],[478,20*i-6]],1.3,'#e5cda9');
    for(let [x,y,r] of [[46,27,38],[94,36,26],[179,12,29],[217,25,32],[328,23,27],[459,80,46],[71,172,32]]){
      g.fillStyle='#bdc99d';g.beginPath();g.arc(x,y,r,0,7);g.fill()
    }
    path([[-10,69],[43,63],[114,66],[224,65],[305,52],[484,35]],11,'#87bebc');
    path([[-10,143],[46,149],[116,178],[170,186],[251,179],[331,189],[387,197],[480,192]],26,'#7aafb5');
    const dots=[[148,107],[119,31],[148,65],[208,29],[248,106],[352,106],[148,162],[44,107],[248,161],[401,161]];
    for(const line of [[7,0,4,5,9],[1,2,0,6,8,9],[3,2],[4,8]]){
      const p=line.map(i=>dots[i]);path(p,rail?8:10,'#fff4de');path(p,rail?4:2,rail?'#288a86':'#c7a087')
    }
    g.font='bold 13px sans-serif';g.textAlign='center';g.textBaseline='middle';
    dots.forEach(([x,y],i)=>{
      g.fillStyle=i===here?'#226963':diary.visited.includes(i)?'#a44435':'#8a6550';
      g.beginPath();g.arc(x,y,13,0,7);g.fill();g.strokeStyle='#fff9e9';g.lineWidth=2;g.stroke();
      g.fillStyle='#fff5df';g.fillText(i+1,x,y+1);
      const label=['북촌','광화문','청계천','남산','익선동','을지로','한강','홍대','성수','잠실'][i];
      g.lineWidth=4;g.strokeStyle='#f4e3c6';g.strokeText(label,x,y+(i===2?19:-20));g.fillStyle='#4e3731';g.fillText(label,x,y+(i===2?19:-20))
    });
    c.onclick=e=>{
      const r=c.getBoundingClientRect();
      const i=dots.findIndex(([x,y])=>Math.hypot(x-(e.clientX-r.left)*470/r.width,y-(e.clientY-r.top)*200/r.height)<21);
      if(i>=0)go(i,null,rail)
    };
    const list=el('div','','places');b.append(list);
    places.forEach((p,i)=>{
      const item=btn(rail?p.replace(' 한옥마을','').replace('·경복궁','')+'역':p,()=>go(i,null,rail),list,'visit '+(diary.visited.includes(i)?'been ':'')+(here===i?'here':''));
      item.prepend(el('span',i+1,'sealNum'))
    });
    if(!rail)btn('동네별 즐길 거리',()=>activities(here),b,'main')
  }
  function activities(i=loc()){
    const b=modal(places[i],'guide','장소 앞에 도착하면 화면의 이름을 누르세요.');
    for(const d of doors)if(d[0]!=='station'&&district(d[2],d[3])===i)btn(d[1],()=>approach(d),b);
    if(i===2)btn('청계천 징검다리',()=>approach(['stones','징검다리',-13,1.5]),b);
    btn('지하철역으로',()=>approach(['station',places[i]+'역',...stations[i]]),b);
    btn('다른 동네 보기',()=>atlas(),b,'main')
  }
  function climateMenu(){
    const o=diary.climate,b=modal('시간과 날씨','climate');
    const time=el('section','','hours'),sky=el('section','','skies');
    b.append(time,sky);
    const heading=el('h3');time.append(heading);
    const slider=el('input');slider.type='range';slider.max=1439;
    slider.setAttribute('aria-label','하루 중 시각');time.append(slider);
    const items=[];
    function options(parent,labels,value,set){
      const r=el('div','','row');parent.append(r);
      labels.forEach((s,i)=>{
        const option=btn(s,()=>{set(i);change()},r,'mini');
        items.push(()=>{
          const selected=value()===i;
          option.classList.toggle('selected',selected);
          option.setAttribute('aria-pressed',String(selected))
        })
      });
      return r
    }
    // Keep the controls in place as the walker previews a time or colour.
    function refresh(){
      heading.textContent=clockText(o.minutes)+'  ·  서울';
      slider.value=Math.floor(o.minutes);
      slider.setAttribute('aria-valuetext',clockText(o.minutes));
      shades.hidden=o.weather!==1;
      for(const update of items)update()
    }
    function change(){save();weatherChange();refresh()}
    function fix(minutes){o.minutes=minutes;o.mode='fixed'}
    slider.oninput=()=>{fix(+slider.value);change()};
    const presets=[5,16,18,20,22],modes=['walk','live','fixed'];
    options(time,presets.map(h=>h+'시'),()=>presets.indexOf(o.minutes/60),i=>fix(presets[i]*60));
    options(time,['산책 시간','서울 실시간','고정'],()=>modes.indexOf(o.mode),i=>o.mode=modes[i]);
    sky.append(el('h3','계절'));
    options(sky,seasons,()=>o.season,i=>{o.season=i;o.weather=[0,1,0,2][i]});
    sky.append(el('h3','날씨'));options(sky,weathers,()=>o.weather,i=>o.weather=i);
    const shades=el('section','','shades');sky.append(shades);shades.append(el('h3','내 우산'));
    options(shades,['유리','벚꽃','소다','귤빛'],()=>diary.umbrella??0,i=>diary.umbrella=i);
    refresh();
    btn('이 풍경으로 걷기',close,b,'main')
  }
  return {atlas,climateMenu,activities}
}
