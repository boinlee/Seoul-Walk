// Saved pairs use stable numeric slots. Never feed arbitrary save data into a material.
export const leather=[['산호',0xe34339],['청록',0x147777],['유자',0xf1a123],['라일락',0x9261d8],['밤하늘',0x2e4279]];
export const laces=[['크림',0xffefc9],['민트',0x71efcb],['분홍',0xff87ab],['레몬',0xffce33]];
export function shoeName(id){
  if(!Number.isInteger(id)||id<0||id>=leather.length*laces.length)return null;
  const [upper,body]=leather[Math.floor(id/laces.length)],[ribbon,thread]=laces[id%laces.length];
  return {body,thread,title:upper+' 가죽 · '+ribbon+' 끈'}
}
export function pairs(diary){
  return [...new Set(Array.isArray(diary.shoes)?diary.shoes:[])].filter(id=>shoeName(id))
}
export function worn(diary){
  return pairs(diary).includes(diary.wearing)?diary.wearing:null
}
