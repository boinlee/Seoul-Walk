// A gift from either shelf counts once per seller. The physical order
// changes with the walk. Never send a returning player past a nearer shop.
export function shopProgress(shops,stamp,collection,ahead=[]){
  const missing=shops.filter(q=>!q.goods.dialog.slice(3).some(([title])=>collection.includes(title)));
  const next=ahead.find(title=>missing.some(q=>q.title===title))??missing[0]?.title;
  return {stamp,total:shops.length,count:shops.length-missing.length,next}
}
