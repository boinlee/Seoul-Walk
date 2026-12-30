// A temporary hand prop for the booth portrait. All dimensions are in
// metres relative to the character, including when the user turns the lens.
import * as T from 'three';
import {makeKit} from './kit.js';

export function souvenir(hero,market,choice){
  const prop=new T.Group(),k=makeKit(prop);
  hero.add(prop);
  const second=choice===1;
  if(market.key==='skyvendor'){
    const c=second?0x469bea:0xff80ac;
    k.rod([.226,.462,.068],[.594,1.071,.095],.009,0xfffed7);
    k.rod([.594,1.071,.095],[.78,1.681,.136],.009,0xfffed7);
    k.cyl(.78,1.688,.136,.048,.108,c,.009);
    k.ball(.78,2.042,.136,.313,.382,.301,c);
    k.ball(.652,2.18,.389,.051,.088,.039,0xfff2dd,true);
    k.ball(.706,2.257,.375,.025,.027,.023,0xfff2dd,true)
  }else if(market.key==='fruitcup'){
    const c=second?0xffb839:0xf4425a;
    k.cyl(.336,.506,.143,.115,.242,0xabebec,.148);
    k.cyl(.336,.632,.143,.158,.026,0xfff4bb);
    for(let i=0;i<11;i++){
      const a=i*2.4,r=.097*Math.sqrt(i/11);
      k.box(.336+r*Math.cos(a),.666+.044*Math.cos(i*2.441),.143+r*Math.sin(a),.092,.085,.091,c,a,.206)
    }
    k.rod([.381,.638,.151],[.494,.927,.171],.012,0xfce6a1)
  }else{
    const c=second?0xffedb1:0xff9159;
    for(const d of [-1,1])k.rod([.242,.456,.082],[.394+d*.115,.381,.134],.014,0xde9558);
    k.cyl(.394,.25,.134,.139,.264,c,.142,true);
    for(const d of [-1,1])k.cyl(.394,.25+d*.124,.134,.143,.028,0x623232);
    k.cyl(.394,.075,.134,.025,.104,0xe64f3d);
    k.glow(.394,.25,.265,1.037,c)
  }
  const key=new T.PointLight(0xffe1be,3.65,6,1.465);
  key.position.set(-.438,2.608,1.89);prop.add(key);
  k.finish();
  return ()=>k.dispose()
}
