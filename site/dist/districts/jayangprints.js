// Shop-specific enamel signs on the narrow return walls in Jayang and Sindang.
// The label and illustration come from the front window's own stock.
const palettes=[
  ['#184c4b','#ffe9b0','#eb7043'],['#793347','#ffe5ba','#ff9265'],
  ['#254464','#ffe9b1','#5fc4c0'],['#693e2a','#ffdda1','#e5925f'],
  ['#31402d','#fff2cb','#a8c364'],['#703928','#ffe3aa','#f88646']
];
export function jaySign(k,p,b,side,{name,item,caption}){
  const [bg,ivory,accent]=palettes[(b.local+Math.floor(b.metres/38))%6];
  const u=side*(b.width*.5+.071),v=-b.depth*.49,w=b.depth*.787;
  p.box(u,1.929,v,.107,2.756,w+.156,0x382e38);
  p.box(u+side*.057,1.929,v,.042,2.661,w+.08,0xffab5c);
  k.sign(name+' · '+caption,...p.point(u+side*.082,1.929,v),w,2.582,b.angle+side*Math.PI/2,bg,ivory,true,(g,W,H)=>{
    g.save();g.scale(W/400,H/300);
    const fill=(path,c)=>{g.fillStyle=c;g.fill(new Path2D(path))};
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
    dot(200,162,86,accent);dot(200,162,79,ivory);
    const label=(t,y,size,c)=>{
      g.fillStyle=c;g.font='900 '+size+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,200,y,344)
    };
    label(name,48,43,ivory);label(caption,269,28,ivory);
    for(const x of [74,326])for(let j=0;j<3;j++)dot(x,138+24*j,4,j===1?accent:ivory);
    if(item==='snack'&&caption==='오늘의 떡볶이'){
      fill('M131 149H269Q254 222 200 222Q146 222 131 149',bg);
      dot(200,156,54,'#b73923');rect(136,146,128,16,'#b73923');
      for(let i=0;i<6;i++){
        g.save();g.translate(165+i%3*34,136+Math.floor(i/3)*32);g.rotate(i%2?-.5:.47);
        rect(-9,-19,18,38,accent);rect(-5,-16,4,20,ivory);g.restore()
      }
      fill('M129 178H271Q246 219 200 219Q154 219 129 178',bg);rect(156,194,88,6,ivory)
    }else if(item==='snack'&&caption==='꼬마김밥 포장'){
      for(const [x,y] of [[168,178],[231,178],[200,135]]){
        dot(x,y,31,bg);dot(x,y,23,ivory);rect(x-11,y-9,15,18,accent);rect(x+3,y-6,9,15,bg)
      }
    }else if(item==='snack'&&caption==='따끈한 어묵'){
      for(let i=0;i<3;i++){
        const x=159+i*41;
        rect(x-3,108,6,107,bg);
        for(let j=0;j<4;j++)fill('M'+(x-18)+' '+(124+j*18)+'l34 -7v16l-34 7z',j%2?accent:bg)
      }
    }else if(item==='roll'){
      for(let j=0;j<3;j++){
        const x=152+34*j,y=126+(j%2)*12;
        rect(x,y,31,72,j%2?accent:bg);dot(x+15,y,15,j%2?accent:bg);dot(x+15,y,7,ivory);rect(x+4,y+46,23,6,ivory)
      }
    }else if(item==='coffee'){
      dot(238,172,24,bg);dot(238,172,16,ivory);
      fill('M151 149H236Q239 208 193 208Q148 208 151 149',bg);rect(148,208,99,6,bg);
      for(const x of [177,193,209])fill('M'+x+' 143q-16 -18 3 -35q-6 17 4 34z',accent)
    }else if(item==='camera'&&name.endsWith('필름')){
      rect(181,140,71,53,bg);rect(184,151,65,31,accent);
      for(let j=0;j<4;j++)for(const y of [143,185])rect(197+j*14,y,9,5,ivory);
      rect(148,126,48,80,bg);rect(152,137,40,53,accent);
      rect(155,119,34,9,bg);rect(145,127,54,6,bg);rect(145,199,54,6,bg);dot(172,162,11,ivory)
    }else if(item==='camera'){
      rect(145,133,110,69,bg);rect(164,120,38,13,bg);dot(202,168,29,ivory);dot(202,168,21,bg);
      dot(195,161,7,accent);rect(231,140,14,9,accent)
    }else if(item==='light'){
      dot(200,147,40,bg);dot(200,147,31,accent);
      rect(182,176,36,18,bg);rect(185,198,30,7,bg);rect(191,209,18,6,bg)
    }else if(item==='flower'){
      rect(197,145,7,72,bg);fill('M199 199Q164 201 157 172Q190 168 199 199 M201 212Q207 181 243 181Q239 210 201 212',bg);
      for(let i=0;i<7;i++)dot(200+22*Math.cos(i*.898),140+22*Math.sin(i*.898),16,accent);dot(200,140,14,bg)
    }else if(item==='book'){
      fill('M146 122Q175 114 196 133V210Q176 192 146 197 M254 122Q225 114 204 133V210Q224 192 254 197',bg);
      rect(218,119,13,43,accent)
    }else if(item==='bag'){
      dot(200,144,33,bg);dot(200,144,25,ivory);
      fill('M158 142H242L250 208H150Z',bg);dot(200,170,9,accent)
    }else if(item==='radio'){
      rect(144,132,112,69,bg);dot(177,166,24,ivory);
      for(let j=0;j<4;j++)rect(207,144+9*j,38,4,accent);
      fill('M156 133L220 101L223 106L164 135Z',bg)
    }else if(item==='dress'){
      fill('M172 109L155 127L181 144L164 208H236L219 144L245 127L228 109Q199 139 172 109',bg);rect(178,150,44,8,accent)
    }else if(item==='shoe'){
      fill('M145 137Q162 154 188 129Q214 160 248 166Q259 170 256 188H145Z',bg);
      rect(145,192,110,8,accent);for(let j=0;j<3;j++)rect(186+10*j,149+6*j,5,15,ivory)
    }else if(item==='bread'){
      fill('M162 205V158C117 124 178 92 200 110C225 92 281 121 238 158V205Z',bg);
      rect(173,153,54,42,accent);dot(201,150,27,accent);rect(184,154,32,17,ivory)
    }else if(item==='print'){
      rect(145,116,110,94,bg);dot(219,144,17,accent);fill('M151 199L183 149L201 178L217 163L247 199Z',ivory)
    }else{
      fill('M142 163H258Q246 210 200 210Q154 210 142 163',bg);
      rect(137,153,126,7,accent);
      for(let j=0;j<3;j++)dot(176+24*j,134+5*Math.cos(j*3),13,bg)
    }
    g.restore()
  });
  for(const y of [.554,3.307])p.box(u+side*.047,y,v,.139,.053,w+.31,0x734332)
}
