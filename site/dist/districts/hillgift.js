// Local to the character's lowered hand and released with the photo pose.
export function hillGift(k,shop,second){
  const x=.351,dark=0x2b2944,pearl=0xffefcc;
  const stamp=(u,y,w,h,c,z=.249)=>k.box(x+u,y,z,w,h,.042,c,0,0,0,true);
  switch(shop.item){
    case 'yarn':{
      const c=second?0x5aa760:0xed6147;
      k.ball(x,.46,.216,.196,.192,.161,c);
      for(let j=-1;j<=1;j++)k.rod([x-.08+j*.035,.322,.33],[x+.08+j*.035,.599,.33],.015,pearl);
      for(const s of [-1,1])k.rod([x,.423,.218],[x+s*.129,.781,.242],.015,0xf3af5e);
      break
    }
    case 'book':{
      const c=second?0x289683:0xb53951;
      k.box(x,.485,.224,.326,.405,.09,c);stamp(0,.489,.31,.376,pearl,.282);stamp(0,.486,.321,.398,c,.301);
      k.sign(second?'계단':'언덕',x,.552,.33,.252,.156,0,'#ffe7a3','#402f4a',true);
      stamp(0,.391,.141,.02,pearl,.33);break
    }
    case 'grocery':
      for(const s of [-1,1])k.ball(x+s*.064,.489,.206,.124,.161,.145,second?0x8bcd39:0xf24338);
      k.ball(x-.073,.558,.337,.039,.043,.027,pearl,true);
      k.rod([x,.601,.22],[x+.068,.719,.217],.019,0x66462a);
      k.ball(x+.079,.682,.211,.076,.036,.027,0x429d4a);break;
    case 'flower':
      k.cyl(x,.45,.225,.048,.31,0xffe4b3,.154);
      for(let i=0;i<5;i++){
        const u=x+.109*Math.sin(i*2.15),v=.232+.095*Math.cos(i*2.15);
        k.ball(u,.632+.022*(i%3),v,.086,.084,.079,second?0xa459de:0xff4d66);
        k.ball(u,.673+.022*(i%3),v+.054,.028,.026,.027,0xffdd56,true)
      }
      break;
    case 'print':
      stamp(0,.477,.38,.436,pearl);stamp(0,.501,.334,.344,second?0x59468c:0x4b9bc2,.28);
      k.ball(x+.052,.554,.312,.056,.056,.018,second?pearl:0xffae55,true);
      for(const s of [-1,0,1])stamp(s*.105,.379,.108,s?.097:.17,dark,.314);
      break;
    case 'game':
      k.box(x,.469,.221,.345,.443,.097,second?0x19c6af:0xff6a32);
      stamp(0,.542,.297,.219,dark,.29);stamp(0,.541,.233,.154,0xacefc7,.315);
      for(const s of [-1,1])stamp(.061*s,.532,.039,.047,dark,.342);
      stamp(-.08,.354,.113,.036,dark,.289);stamp(-.08,.354,.032,.103,dark,.289);
      for(const s of [-1,1])k.ball(x+.079+s*.038,.357+s*.024,.284,.033,.031,.031,pearl,true);
      break;
    case 'radio':
      k.box(x,.459,.226,.423,.281,.141,second?0x2497a9:0xe4463d);
      k.rod([x+.125,.582,.202],[x+.213,.828,.214],.011,pearl);
      for(let j=-2;j<=2;j++)stamp(-.078,.469+j*.029,.175,.013,dark,.306);
      k.ball(x+.097,.461,.307,.072,.075,.032,pearl,true);break;
    case 'camera':
      k.box(x,.47,.217,.434,.283,.149,second?0x9e447f:0xffcd25);
      stamp(0,.579,.446,.083,pearl,.298);stamp(-.119,.641,.101,.043,dark,.179);
      for(const [i,c] of [dark,pearl,0x31516f].entries())k.ball(x,.453,.312+.033*i,.136-i*.026,.136-i*.026,.047,c,true);
      k.ball(x+.02,.48,.412,.024,.022,.017,pearl,true);break;
    case 'soda':{
      k.cyl(x,.431,.189,.125,.299,second?0x88c848:0xff7536,.165);
      k.cyl(x,.579,.189,.171,.029,pearl);
      k.rod([x,.563,.232],[x+.078,.802,.215],.018,0xee3757);
      k.ball(x-.13,.604,.233,.081,.084,.027,second?0xbbff51:0xffae3e,true);break
    }
    case 'pastry':{
      k.ball(x,.5,.202,.186,.119,.069,second?0xf8be62:0xcf752d);
      k.ball(x-.081,.539,.266,.019,.019,.014,dark,true);
      for(const d of [-1,1])k.rod([x+.128,.5,.181],[x+.226,.5+d*.081,.181],.052,0xe7944a);
      for(let j=0;j<3;j++)stamp(.02+j*.034,.495,.012,.071,0x9e4521,.262);
      stamp(0,.329,.247,.162,pearl,.226);break
    }
    case 'light':{
      const c=second?0x40aff9:0xff7b31;
      k.rod([x,.531,.212],[x,.416,.212],.012,0x74572c);
      k.ball(x,.315,.208,.189,.136,.107,c,true);
      for(const d of [-1,1])k.rod([x+.132,.326,.22],[x+.249,.322+d*.095,.221],.048,c,true);
      k.ball(x-.094,.348,.302,.041,.043,.025,dark,true);
      k.glow(x,.315,.213,.842,c);break
    }
  }
}
