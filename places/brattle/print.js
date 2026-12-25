// Pocket-sized picture of the entrance, book sign and first two trolleys.
export function brattlePrint({box,poly,ring,glass,words,beam,haze}){
 const coal='#17202c',warm='#ffc751',rose='#be5745',oak='#813b34',cream='#ffe3a9'
 const inks=['#df6743','#424b64','#399590','#f8c77e','#e3d3ab','#bb4035']
 function books(x,y,n,s){
  for(let i=0;i<n;i++){
   const h=2.8+.53*(i*11%4),v=x+s*i
   box(v,y-h,s*.8,h,inks[(i*7+Math.round(x))%6])
   if(i%2)box(v,y-h+.7,s*.84,.54,cream)
  }
 }
 box(0,0,164,41,haze(0,42,'#633449','#eb725b','#ffbc71'))
 ring(131,27,10,cream)
 box(98,30,69,59,oak)
 box(98,32,66,3,'#773545')
 for(let y of [39,54])for(let x=100;x<159;x+=11)glass(x,y,7,9,1,x%2===0)
 poly('#622d30',146,16,164,4,164,101,145,84)
 for(let y=45;y<87;y+=12)box(104,y,36,2,coal)
 for(let y=44;y<79;y+=12)poly(coal,105,y+12,109,y+12,138,y,134,y)
 poly('#994637',91,-2,112,13,112,81,88,101)
 for(let i=0;i<15;i++)box(92,i*5,19,.65,'#ed885978')
 box(-2,-1,93,99,'#30303a')
 for(let y of [4,27])for(let i=0;i<4;i++){
  const x=5+i*22
  box(x-1,y-2,15,21,coal);glass(x,y,13,17,1,i!==3)
  books(x+.4,y+16,7,1.65);box(x-2,y+17,17,1.8,'#60545a')
 }
 box(0,46,91,54,coal)
 glass(2,62,19,32,1,true);glass(24,62,15,35,1)
 glass(42,62,46,32,3,true)
 for(let i=0;i<2;i++){
  box(4,79+9*i,15,1.75,coal);books(4,79+9*i,7,2.1)
  box(44,77+9*i,43,1.75,coal);books(44,77+9*i,23,1.9)
 }
 box(0,48,81,12,warm)
 box(0,48,7,12,rose);box(7,48,5,12,'#f9e8d6')
 poly('#e4bb8d',81,48,93,54,81,60)
 poly(coal,88,51,93,54,88,57)
 words('BRATTLE BOOK SHOP',46,54.5,66,10,coal)
 box(75,12,25,2,coal)
 box(82,14,2,7,coal)
 box(79,19,23,24,coal);box(80,18,20,22,'#8b252a')
 box(97,18,3,22,'#652529');box(82,17,17,2,cream)
 words('BOOK',89,26,16,7,cream);words('SHOP',89,33,16,7,cream)
 box(91,69,21,12,coal);books(93,77,9,2)
 box(113,66,9,18,'#253449')
 for(const x of [100,137]){
  box(x,81,20,19,coal);box(x+4,98,3,5,coal);box(x+14,98,3,5,coal)
  for(let i=0;i<3;i++){books(x+1,85+i*6,9,2);box(x,85+i*6,20,1.2,'#9e7e5f')}
  box(x+4,73,13,8,warm)
  words(x===100?'$5':'$3',x+11,77,10,8,coal)
 }
 for(let i=0;i<8;i++)box(i*13,100,8,1.24,oak)
 beam(39,99,66,17,'#e79e55')
}
