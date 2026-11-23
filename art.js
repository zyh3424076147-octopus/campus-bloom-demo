/* Small original pixel illustrations, rendered at their native grid resolution. */
function paint(el){
 const kind=el.dataset.art, garden=kind==='garden', bus=kind==='bus', wide=garden||bus;
 const W=bus?292:garden?248:108,H=bus?135:garden?111:78;
 el.width=W;el.height=H;const c=el.getContext('2d');if(!c)return;
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const poly=(p,col)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const line=(p,col,n=1)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()};
 const spark=(x,y,col)=>{rect(x,y-3,1,7,col);rect(x-3,y,7,1,col)};
 function tree(x,y,s){c.save();c.translate(x,y);c.scale(s,s);rect(-2,0,4,11,'#8f7054');poly([[-11,2],[-11,-7],[-7,-7],[-7,-13],[-2,-13],[-2,-18],[5,-18],[5,-14],[10,-14],[10,-8],[14,-8],[14,0],[9,0],[9,4],[-6,4],[-6,2]],'#6c9270');rect(-7,-10,6,6,'#94b286');rect(-2,-15,6,7,'#a5bf8b');c.restore()}
 if(bus){
  const road=[[8,128],[95,88],[54,68],[143,28],[204,56],[291,15]];c.setLineDash([3,4]);line(road,'#d29c8e',1);c.setLineDash([]);
  for(const [x,y] of [[55,68],[143,28],[204,56]]){ellipse(x,y,4,2.5,'#c97c6d');ellipse(x,y,2,1,'#fff1e1')}
  tree(244,63,.93);tree(258,67,.66);tree(65,95,.64);
  const outline='#503f3b',red='#bf5143',cream='#fff0ce',shade='#e3b985';
  c.save();c.translate(102,28);
  poly([[2,59],[78,89],[147,59],[70,34]],'#d7ab95');
  poly([[0,26],[52,4],[60,3],[134,32],[134,66],[79,90],[2,61]],outline);
  poly([[3,27],[56,5],[62,6],[130,32],[77,55]],cream);
  poly([[4,30],[76,56],[76,84],[4,58]],red);
  poly([[79,56],[131,34],[131,64],[79,86]],'#b9463c');
  poly([[4,29],[76,55],[76,73],[4,47]],cream);
  poly([[79,54],[131,32],[131,50],[79,73]],shade);
  for(let i=0;i<5;i++){let x=7+13*i,y=32+i*4.74;poly([[x,y],[x+10,y+3.5],[x+10,y+14],[x,y+10.5]],'#4a6564');line([[x+2,y+2],[x+6,y+3]],'#c6dfd1',2)}
  poly([[83,55],[126,37],[126,49],[83,68]],'#496667');poly([[85,56],[100,50],[92,62],[85,64]],'#849d93');
  line([[4,51],[75,77]],'#f3b183',2);line([[80,77],[130,56]],'#f8dda8',3);
  for(const [x,y] of [[18,62],[61,78]]){ellipse(x,y,5,7,outline);ellipse(x,y,2.2,3,'#b7b2a3')}
  poly([[84,76],[90,74],[90,77],[84,80]],cream);poly([[119,62],[126,59],[126,62],[119,65]],cream);
  poly([[23,24],[58,10],[91,22],[56,37]],'#eacb9f');poly([[43,24],[61,16],[74,21],[55,29]],'#ba9980');c.restore();
  spark(235,22,'#b67d65');spark(97,45,'#c19377');return
 }
 if(garden){
  rect(0,0,W,H,'#e9eddb');rect(0,81,W,30,'#d9e2c7');
  // Distant hedges, a tiny greenhouse window, and a tiled ledge.
  for(let x=0;x<W;x+=14){let h=8+Math.round(4*Math.sin(x*.09));rect(x,80-h,14,h+2,'#d7e1cb');rect(x+3,76-h,8,6,'#d7e1cb')}
  for(let x=-40;x<W;x+=32)line([[x,111],[x+30,82]],'#c5d4b7');line([[0,99],[248,99]],'#c7d4b8');
  for(const [x,y] of [[32,40],[190,23],[215,49],[83,20],[55,69],[170,63]])spark(x,y,'#aabd8b');
  tree(223,73,.5);tree(22,77,.45);
  const st=Math.min(3,Number(el.dataset.stage||1)), P=2;
  function pixels(rows,x,y,pal){rows.forEach((r,j)=>[...r].forEach((q,i)=>{if(pal[q])rect(x+i*P,y+j*P,P,P,pal[q])}))}
  const stem='#52714f';rect(122,29,4,43,stem);pixels(['11110000','12221100','01222210','00122211','00011111'],107,41,{'1':stem,'2':'#83a967'});pixels(['00001111','00112221','01222210','11222100','11110000'],126,37,{'1':stem,'2':'#91b478'});
  if(st>=1){const pink=st===2?'#e5a44f':st>=3?'#b389bf':'#e48082';pixels(['0000111000','0011222110','0122222221','1122332221','1223333221','1222332221','0122222210','0011111100'],114,20,{'1':'#975b62','2':pink,'3':'#f5da81'})}
  ellipse(125,95,29,4,'#bdcbab');pixels(['11111111111111111111','12222222222222222221','13333333333333333331','01111111111111111110','00122222222222223310','00122222222222223310','00122422224222223310','00122225522222223310','00012222222222233100','00001222222222331000','00000111111111110000'],104,70,{'1':'#795846','2':'#e9b78a','3':'#d39268','4':'#54443d','5':'#d98c81'});
  if(typeof S!=='undefined'&&S.skin==='星星花盆'){spark(116,84,'#ffe373');spark(135,86,'#ffe373')}
  if(typeof S!=='undefined'&&S.hero){ellipse(165,93,10,3,'#b6c49d');pixels(['0011100','0122210','1222221','0131310','0011100','0144410','0110110'],158,77,{'1':'#79674e','2':'#a2be80','3':'#f4d6ad','4':'#dba172'})}
  return
 }
 if(kind==='campus'){rect(0,0,W,H,'#c5d7db');rect(0,44,W,34,'#c1d1aa');rect(0,62,W,16,'#9eaf94');rect(0,54,108,7,'#d8cdb0');poly([[13,47],[59,28],[96,41],[50,62]],'#906950');poly([[13,31],[59,13],[96,26],[50,46]],'#ba8066');poly([[13,31],[50,45],[50,59],[13,46]],'#d8ac88');poly([[50,45],[96,26],[96,40],[50,59]],'#eee0bd');for(let i=0;i<6;i++){let x=54+i*7;rect(x,46-i*3,3,6,'#67746d')}for(let i=0;i<5;i++)rect(16+i*7,34+i*2.7,3,6,'#67746d');tree(10,55,.72);tree(92,57,.95);tree(19,65,.45)}
 else if(kind==='book'){rect(0,0,W,H,'#e5d5b9');poly([[10,44],[66,22],[98,38],[43,61]],'#ab856c');poly([[15,43],[47,29],[58,38],[68,23],[95,37],[60,54],[48,52],[42,58]],'#ffedcb');line([[16,46],[42,59],[54,54],[62,55],[96,40]],'#715c51',2);for(let i=0;i<3;i++)line([[25+i*4,42+i*2],[40+i*4,36+i*2]],'#b1987f');poly([[59,21],[84,10],[88,12],[64,24]],'#a74940');spark(23,24,'#b69c72')}
 else{rect(0,0,W,H,'#edbd9e');rect(0,0,W,20,'#dcc0ba');ellipse(74,31,10,10,'#fae1a7');poly([[0,50],[20,41],[28,47],[45,32],[63,45],[81,37],[108,48],[108,78],[0,78]],'#a3ab97');rect(0,54,W,24,'#939e92');for(let i=0;i<7;i++)rect(48+i%3*9,56+i*3,15-i,1,'#f3d1ac');tree(10,53,1.4);tree(25,56,.72)}
}
function paintAll(){document.querySelectorAll('canvas[data-art]').forEach(paint)}
