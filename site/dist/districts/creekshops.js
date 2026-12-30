// New fictional shop plots across from the lantern walk. Units match the
// other market packs (decimetres, angles in 1/10000 rad, distance in metres).
export const creekRows=[
  [74028,23885,28948,71,68,1340],[74116,23906,28948,81,78,1349],
  [74203,23928,28948,73,77,1358],[74290,23950,28948,75,67,1367],
  [74377,23972,28948,78,74,1376],[74465,23994,28948,74,64,1385],
  [74552,24016,28948,71,78,1394],[74642,24039,29179,78,71,1403],
  [74730,24059,29179,79,83,1412],[74818,24079,29179,76,79,1421],
  [74906,24099,29179,72,66,1430],[74993,24119,29179,82,76,1439],
  [75081,24139,29179,75,70,1448],[75169,24158,29179,79,68,1457]
];
export const creekTitles=[
  '달무리 제과','골목 홍차','비단결 포목','흐르는 책장','금빛자수','도자기 숲','저녁 우체국',
  '하루 한 송이','청계 등불 사진관','나루 국수','봄날 화방','창가 레코드','별사탕 가게','작은 등 공방'
];
const [a,b,r]=creekRows[8],angle=r/10000;
const at=v=>[a/10+v*Math.sin(angle),b/10+v*Math.cos(angle)];
export const lanternStudio={
  key:'creekprint',title:creekTitles[8],door:at(1.84),kind:31,spawn:[...at(5.379),angle+.113,-.175]
};
