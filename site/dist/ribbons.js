// Souvenir names are the keys in existing walk diaries. Previously collected
// ribbons are available in the case, with no automatic change to the outfit.
export const ribbons=[
  {name:'배꽃 리본',silk:0xfff3cf,edge:0xffbd58,fold:0xe48c58,bloom:0xff95a7},
  {name:'자줏빛 리본',silk:0xcb68b8,edge:0xffcd9e,fold:0x812967,bloom:0xffeed6},
  {name:'하늘 단추 리본',button:true,silk:0x43d1ec,edge:0xffefb7,fold:0x22789d,bloom:0xffd359},
  {name:'산딸기 단추 리본',button:true,silk:0xf15680,edge:0xffdfbd,fold:0x952851,bloom:0xfff5cf}
];
export const ribbonCase=diary=>ribbons.filter(r=>diary.collection.includes(r.name));
export const pinnedRibbon=diary=>ribbonCase(diary).find(r=>r.name===diary.ribbon);

export function fasten(diary,name,save){
  if(name!==null&&!ribbons.some(r=>r.name===name))return false;
  const previous=diary.ribbon,items=diary.collection;
  if(name&&!items.includes(name))diary.collection=[...items,name];
  diary.ribbon=name;
  if(save())return true;
  diary.collection=items;
  if(previous===undefined)delete diary.ribbon;
  else diary.ribbon=previous;
  return false
}
