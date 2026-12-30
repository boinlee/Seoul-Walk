import {btn,el} from './journey.js';
import {streetPlan,cueAt} from './streetplan.js';

// Repaint the small map in place, without reloading a district or changing
// the active walk until the player explicitly starts the preview.
export function nearMap(ctx,space,here,canvas,panel){
  let preview=null,error='';
  const [x,z]=here;
  const distance=pin=>Math.hypot(pin.x-x,pin.z-z);
  function choose(pin){
    preview=space.planTo(pin);
    error=preview?'':distance(pin)<=pin.range+.16?'이미 도착한 곳이에요.':
      !pin.range&&space.blocked(pin.x,pin.z)?'걸을 수 없는 곳이에요. 골목이나 다리 위를 눌러 보세요.':
      '이 근처에서 이어지는 길을 찾지 못했어요. 더 가까운 길을 골라 보세요.';
    display()
  }
  function begin(automatic){
    if(!preview||space!==ctx.extra())return;
    ctx.close();space.walkTo(preview,automatic)
  }
  let name;
  function display(destination=name){
    name=destination;
    const places=streetPlan(canvas,space,here,ctx.viewYaw(),destination||space.route?.title,
      space.route?.bike?null:choose,preview);
    panel.hidden=!!space.route?.bike;
    canvas.classList.toggle('chooseStreet',!panel.hidden);
    panel.replaceChildren();
    if(panel.hidden)return;
    if(preview){
      const title=el('strong',preview.title+'  ·  '+Math.ceil(preview.length)+' m');
      const cancel=btn('선택 취소',()=>{preview=null;error='';display(destination)},panel,'mini clearPin');
      panel.insertBefore(title,cancel);
      if(space.route&&!space.route.local)panel.append(el('span','다녀오면 지금 걷던 코스를 다시 안내해요.','nearNote'));
      btn('방향만 보기',()=>begin(false),panel,'mini showWay');
      btn('따라 걷기',()=>begin(true),panel,'mini main followPin');
      return
    }
    if(space.route&&!space.route.local){
      const {onLine,offCourse}=cueAt(space.route,space.step,x,z);
      if(offCourse){
        const back={title:'걷던 코스',x:onLine[0],z:onLine[1],range:0};
        if(distance(back)<124)places.unshift(back)
      }
    }
    const help=el('span',error||'길이나 이름표를 눌러 걸어갈 곳을 골라요.','nearHelp');
    if(error){help.setAttribute('role','alert');help.classList.add('invalidPin')}
    panel.append(help);
    const picker=el('select','','pinList');
    picker.setAttribute('aria-label','내 주변 목적지');
    picker.append(new Option('주변 장소',''));
    places.sort((a,b)=>distance(a)-distance(b));
    for(const [i,pin] of places.entries()){
      const d=distance(pin);
      picker.append(new Option(pin.title+' · '+Math.round(d)+' m',String(i)))
    }
    picker.onchange=()=>{if(picker.value!=='')choose(places[Number(picker.value)])};
    if(places.length)panel.append(picker)
  }
  return display
}
