// Sample the same swept collision checks used in the game. Freeze streaming
// during the search to keep all the district collision hulls resident.
async function connectivity(){
  const {town,doors,routes,spots,blocked}=window.qa;
  const load=town.update;town.update=()=>{};
  try{
    await Promise.all([4,5,6,7,8,9].map(i=>town.load(i)));
    const w=580,h=360,seen=new Uint8Array(w*h),q=new Int32Array(w*h);
    const key=(x,z)=>Math.round((z+76)*2)*w+Math.round((x+112)*2);
    const X=k=>(k%w)/2-112,Z=k=>Math.floor(k/w)/2-76;
    let size=1;seen[q[0]=key(0,22)]=1;
    for(let i=0;i<size;i++)for(const d of [1,-1,w,-w]){
      const current=q[i],k=current+d;
      if(seen[k]!==0)continue;
      const x=X(k),z=Z(k);
      if(blocked(x,z)){seen[k]=2;continue}
      if(blocked((x+X(current))/2,(z+Z(current))/2))continue;
      seen[k]=1;q[size++]=k
    }
    const near=(x,z,r)=>{
      for(let i=0;i<size;i++)if((X(q[i])-x)**2+(Z(q[i])-z)**2<r*r)return true;
      return false
    };
    const failures=[];
    for(const [i,[x,z]] of routes.entries())if(!near(x,z,1))failures.push('route '+i);
    for(const [,s,x,z] of doors)if(!near(x,z,2.9))failures.push('door '+s);
    for(const [i,[s,x,z]] of spots.entries())if(i!==5&&!near(x,z,1.33))failures.push('spot '+s);
    return {size,failures}
  }finally{town.update=load}
}
if(typeof module!=='undefined')module.exports=connectivity;
