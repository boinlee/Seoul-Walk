// Keep the five expected legs independent of the game's route planner.
// A new survey can change their length without changing their identity.
const assert=require('node:assert/strict');
const {courses}=require('../site/dist/assets/seoul/courses.json');
const legs=['7-1','1-2','2-5','5-8','8-9'];
const metres=legs.reduce((n,id)=>{
  const rows=courses.filter(([a,b])=>a+'-'+b===id);
  assert.equal(rows.length,1,'Missing or duplicated leg '+id);
  return n+rows[0][2]
},0);
const distance=(metres/1000).toFixed(2)+' km';
async function checkPreview(p){
  const preview=await p.locator('.depart').innerText();
  assert(preview.includes(distance),'Expected '+distance+' in '+preview)
}
module.exports={legs,distance,checkPreview};
