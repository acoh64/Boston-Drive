
// The market leases its paired, arched bays from west to east. North
// Market's shops face south into the court. South Market faces north.
// Keep the surveyed offsets in the same frame as the food colonnade.
export const marketAxis=[1580.65,-680.75,-.12455]
export function quay(s,i){
 const end=s<0?163.746:163.508
 const start=s<0?7.382:5.064
 const d=start+(end-start)*i/46
 return [d,s<0?-27.14-.48*i/46:38.88-.92*i/46]
}
const blue='242632 273245 f4f0dc',room='3a3533 362f2c f5eddd'
const gap=[null,'',room]
const windows=[null,'vacant','201d22 789199 ffeedd',{sign:'F A N E U I L   H A L L',small:'MARKETPLACE'}]
export const northShops=[
 [0,'Margaritaville','restaurant','775031 13585e fff5b8',{canopy:0x196454,sections:4,sign:'Margaritaville',valance:'Boston',font:'script',door:1.949,entry:.124,board:true}],
 [4,'Pepper Palace','supermarket','522123 a21f19 fdf0de',{mark:'pepper',small:'THE PLANET’S #1 HOT SHOP',board:true}],
 [6,'Build-A-Bear Workshop','toys','134291 f9d344 1f407b',{sign:'BUILD-A-BEAR',small:'W O R K S H O P',round:true,bladeText:'BUILD-A-BEAR'}],
 [8,...gap],
 [10,'Mini Closet','boutique','e2caaa efd3c6 63423b',{font:'script'}],
 [12,...windows],
 [14,'Radical Adventures','bicycle','243b37 193332 d5fb49',{sign:'RADICAL',small:'ADVENTURES   •   E-BIKES',entry:.179,board:true}],
 [17,...windows],
 [20,'Best of Boston','gift',blue,{sign:'BEST OF BOSTON',font:'serif',border:true,plants:true}],
 [22,'Sunglass Hut','optician','393432 201e20 f3ede9',{sign:'sunglass hut',round:true}],
 [24,...gap],
 [26,'I Love Boston Sports','sports','112642 16223a ffffed',{sign:'I ♥ BOSTON SPORTS',font:'condensed',round:true}],
 [28,'Lucy’s Boutique','clothes','d1b491 31545b fff3e5',{font:'script',bladeText:'Lucy’s'}],
 [30,...windows],
 [32,'Rustic Marlin','gift',room,{sign:'RUSTIC MARLIN',font:'serif',border:true}],
 [34,'Christmas in Boston','gift','194839 1c4333 ffdca2',{sign:'Christmas in Boston',entry:.83,door:1.876,font:'script',bladeText:'Christmas',small:'ORNAMENTS    •    GIFTS',plants:true}],
 [38,...gap],
 [40,'Ben & Jerry’s','ice_cream','193738 29201e f7f3e6',{font:'serif',sign:'BEN & JERRY’S',small:'VERMONT’S FINEST',board:true}],
 [42,...windows],
 // The east-end coffee shop shut in September 2026.
 [44,...windows],
 [46]
]
export const southShops=[
 [0,'Sugar Factory','restaurant','272530 d32958 f9f3eb',{font:'script',sign:'Sugar Factory',small:'AMERICAN BRASSERIE',canopy:0xbd2949,entry:.796,door:1.878,board:true}],
 [3,'Coach','leather','171719 181818 f8f3e9',{sign:'C O A C H',small:'NEW YORK',font:'serif',lamp:true}],
 [7,'Sloomoo Minimoo','toys','d04b9d f591cd 481c72',{entry:.145,sign:'Sloomoo',small:'m i n i m o o',bladeText:'Sloomoo',board:true}],
 [11,...gap],
 [13,'Beantown Flair','boutique','473a33 5e819b f9ebc9',{font:'serif'}],
 [15,'Putt Across America','leisure','253527 24614f fde5a8',{sign:'PUTT ACROSS AMERICA',round:true,small:'INDOOR MINI GOLF',entry:.189}],
 [17,'MaraK Shoes','shoes','403332 343436 ffffff',{sign:'MaraK',small:'SHOES',plants:true}],
 [19,'Iconic Jewelry','gift','5e6055 3b3a32 f9e1bd',{sign:'ICONIC',small:'JEWELRY',font:'serif'}],
 [21,...gap],
 [23,'Flourish & Foundry','gift','71604e e9e4da 2f3a26',{font:'serif',plants:true}],
 [25,'Urban Outfitters','clothes','302a2b 29252a fcefd9',{font:'condensed',sign:'URBAN OUTFITTERS'}],
 [27,'Captain Candy','confectionery','712625 f8d169 791b1b',{font:'serif',border:true}],
 [29,'Newbury Comics','gift','121620 f4f0e7 c12227',{sign:'newbury comics',small:'VINYL • GIFTS • COMICS'}],
 [31,'Neighborhoods','clothes',blue,{sign:'NEIGHBORHOODS',small:'B O S T O N',entry:.158}],
 [33,...gap],
 [35,'The Black Dog','clothes',room,{font:'serif',small:'MARTHA’S VINEYARD',round:true}],
 [37,'Wicked Dog','gift','252123 2a2e30 fcf4e7',{sign:'WICKED DOG',font:'condensed',board:true}],
 [40,'Samsonite','leather','212122 253356 f8f7fa',{door:1.757}],
 [42,"IT’SUGAR",'confectionery','cc2680 ef2c8b ffffff',{bladeText:'IT’SUGAR',round:true,door:1.727}],
 [46]
]
export const marketRow=[]
for(const s of [-1,1]){
 const units=s<0?northShops:southShops
 for(let i=0;i<units.length-1;i++){
  const [k,label,kind,paint,o]=units[i]
  if(!kind)continue
  const a=quay(s,k),b=quay(s,units[i+1][0])
  // The masonry and glass canopy are supplied by the market builder.
  // Leave the shop depth clear without clipping a second wall.
  const point=([d,x],k)=>[d+k*.148,x+.083*s]
  const n=units[i+1][0]-k
  const entry=(Math.min(n-1,Math.floor(n*(o?.entry??.502)))+.5)/n
  const l=point(a,1),r=point(b,-1)
  marketRow.push([s<0?58766:58641,a[0],b[0],-a[1],'',label||'',kind,paint,{
   edge:s<0?[...l,...r]:[...r,...l],flat:true,builtRoom:true,market:true,height:3.574,signY:2.783,
   street:(s<0?'North':'South')+' Market Street',room:4.393,unlisted:!label,blade:false,noNumber:true,
   ...o,entry
  }])
 }
}


export function streetEdge(s,i){
 const d=quay(s,i)[0]
 return [d,s<0?(d<=96?-45.07-.18*d/96:-45.25+1.99*(d-96)/67.75):59.107-d*.00541]
}
export const arcades=s=>(s<0?northShops:southShops).filter(row=>row[1]===null&&!row[2]).map(([i])=>i+1)
export const alley=1.735
export function openArcades(data){
 const [X,Z,a]=marketAxis,u=Math.cos(a),v=Math.sin(a)
 function project([d,x]){return [X+d*u-x*v,Z+d*v+x*u]}
 for(const s of [-1,1]){
  const lot=data.buildings[s<0?58766:58641]
  if(!lot||lot.retired)continue
  const bay=quay(s,1)[0]-quay(s,0)[0],half=alley/bay
  const out=lot.footprints=[]
  let from=0
  for(const i of [...arcades(s),46+half]){
   const end=i-half
   const points=[quay(s,from),quay(s,end),streetEdge(s,end)]
   if(s<0&&streetEdge(s,from)[0]<96.22&&streetEdge(s,end)[0]>96.22)points.push([96.22,-45.25])
   points.push(streetEdge(s,from))
   out.push(points.map(project))
   from=i+half
  }
  const D=quay(s,0)[0]
  out.push((s<0?[[-2.045,-28.943],[-2.045,-42.45],[D,-42.45],[D,-28.943]]:
   [[-1.542,41.91],[-1.542,55.809],[-.82,55.809],[-.82,59.109],[D,59.109],[D,41.91]]).map(project))
 }
}
