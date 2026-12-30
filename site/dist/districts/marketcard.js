// Compose the postcard entirely in the browser. A missing or deleted image
// is replaced by a printed shop stamp, without a network request.
export async function marketCard(visits,photos){
  const stops=[['sindang','신당','#b64333'],['haengdang','행당','#305f78'],['jayang','자양','#277758'],['naru','잠실대교 북단','#89516a']];
  const canvas=document.createElement('canvas');
  canvas.width=1660;canvas.height=1220;
  const g=canvas.getContext('2d'),ink='#432e35',paper='#fff3d7';
  function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function circle(x,y,r,col,edge){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);
    if(edge){g.strokeStyle=col;g.lineWidth=edge;g.stroke()}
    else{g.fillStyle=col;g.fill()}
  }
  function label(text,x,y,size,col,width,align='left'){
    g.textAlign=align;g.fillStyle=col;g.font='bold '+size+'px "Noto Sans CJK KR",sans-serif';g.fillText(text,x,y,width)
  }
  rect(0,0,1660,1220,paper);
  for(let i=0;i<20000;i++)rect((i*436.59)%1660,(i*317.94)%1220,1.6,1.6,'#bc76471a');
  for(let i=0;i<80;i++)rect(30+i*20,22,11,5,i%2?'#ce6851':'#558b7f');
  label('동쪽 네 가게 산책',67,126,73,ink,820);
  label('SEOUL  WALK     /     04',1567,98,32,'#805343',500,'right');
  const places=await Promise.all(stops.map(async([k])=>{
    const {title,item}=visits[k],matching=photos.filter(p=>p.place.startsWith(title+' · ')&&p.place.endsWith(' · '+item));
    for(const shot of matching){
      try{
        const img=new Image();img.src=shot.src;await img.decode();return img
      }catch{}
    }
    return null
  }));
  for(const [j,[k,area,color]] of stops.entries()){
    const {title,item}=visits[k],im=places[j],x=63+(j%2)*782,y=171+Math.floor(j/2)*473,w=751,h=355;
    rect(x-4,y-4,w+8,h+8,ink);rect(x,y,w,h,color);
    // The side strips remain visible on portrait cards.
    for(let i=0;i<30;i++)rect(x+15+25*i,y,2,h,'#fff0c122');
    if(im){
      const portrait=im.width<im.height;
      const scale=(portrait?Math.min:Math.max)(w/im.width,h/im.height);
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
      g.drawImage(im,x+(w-im.width*scale)/2,y+(h-im.height*scale)/2,im.width*scale,im.height*scale);
      g.restore();
      if(portrait)label(title,x+37,y+198,36,paper,198)
    }else{
      for(let i=0;i<19;i++){
        const height=47+85*Math.sin(1.13*i)**2;
        rect(x+12+i*38,y+h-height,32,height,'#2e233644');
        for(let j=0;j<3;j++)rect(x+19+i*38,y+h-height+11+j*16,10,6,'#ffe7af88')
      }
      circle(x+w/2,y+166,128,paper,7);circle(x+w/2,y+166,114,paper,2);
      label(title,x+w/2,y+168,38,paper,197,'center');label('방문 기념',x+w/2,y+213,25,paper,160,'center')
    }
    rect(x+17,y+19,76,60,color);label('0'+(j+1),x+55,y+62,36,paper,62,'center');
    label(title,x+3,y+416,42,color,300);label(item,x+w-2,y+414,32,ink,390,'right');
    g.save();g.translate(x+w-86,y+h-42);g.rotate(-.174);
    circle(0,0,68,paper);circle(0,0,62,color,5);circle(0,0,53,color,2);
    label(area,0,4,29,color,94,'center');label('서울',0,33,20,color,62,'center');g.restore()
  }
  rect(62,1118,1536,3,'#99664c');
  label('내가 기억하고 싶은 서울',64,1180,32,'#875842',518);
  label('© OpenStreetMap contributors · ODbL',1596,1178,22,'#875842',610,'right');
  return {canvas,count:places.filter(Boolean).length}
}
