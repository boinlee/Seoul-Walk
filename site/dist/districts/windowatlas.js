// A single 1024px sheet for these two streets. Beyond the detail cells,
// the lower wall itself carries the shopfront. The full 3D shop covers it
// as soon as its cell loads, with no coplanar surfaces or floating signs.
import {shopLabels} from './shopwindows.js';
export function windowMap(){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=Math.ceil(shopLabels.length/8)*64;
  const g=canvas.getContext('2d');
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const paint=['#224557','#833d40','#365351','#482d47','#2d303e'];
  for(const [i,tag] of shopLabels.entries()){
    const a=paint[i%5],ink='#312438',t=i%3?'#ffc071':'#ed9475',lights=i%2?'#8ce9d3':'#ffdd9d';
    g.save();g.translate(i%8*128,Math.floor(i/8)*64);
    rect(0,0,128,64,a);rect(3,3,122,19,ink);
    g.font='bold 15px sans-serif';g.fillStyle=lights;g.textAlign='center';g.fillText(tag.slice(1),64,18,109);
    rect(4,22,120,3,lights);rect(5,27,118,31,ink);rect(53,29,22,34,t);rect(63,29,2,33,ink);
    for(const x of [8,79]){
      rect(x,29,41,24,t);
      for(let j=0;j<4;j++){
        const h=6+(j*9+i)%11;
        rect(x+3+j*9,52-h,7,h,paint[(i+j)%5]);rect(x+4+j*9,56-h,5,2,lights)
      }
      rect(x+19,29,2,25,ink);rect(x,35,41,2,a)
    }
    g.restore()
  }
  return canvas
}
export function windowUV(index,reverse){
  const rows=Math.ceil(shopLabels.length/8),x=index%8,y=Math.floor(index/8);
  const l=(x+.017)/8,r=(x+.983)/8,b=1-(y+.965)/rows,t=1-(y+.035)/rows;
  return reverse?[r,l,b,t]:[l,r,b,t]
}
