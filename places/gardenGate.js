import * as T from 'three'
import {site,areaDetail,shrub} from '../publicWorks.js'
import {tMarker} from '../parks.js'
import {bicycle} from '../bicycles.js'
import {ink,panelAtlas,rect} from '../panels.js'
import {batch} from '../architectural.js'
import {floorPlan} from './space.js'
import {type} from './redSign.js'
import {host,cutFront,addStore} from './entry.js'
import {harp} from './causeway.js'

const {abs,PI,hypot,round,min,max,cos,sin}=Math
const slate=0x424549,coal=0x282a2f,iron=0x303338,black=0x1c1d22,edge=0x565c64,wheat=0xd0be9e,cement=0xaba092
const smoke=0x8a979c,steel=0xa9a7a1,white=0xf8f2de,glass=0xcdd7e2
export const north=floorPlan({
 id:'north',name:'North Station',district:'TD Garden',street:'Causeway Street',short:'Causeway St',
 address:'100 Legends Way',boston:true,color:'#ffd34e',x:harp.x,z:harp.z,yaw:harp.yaw+PI,
 y:3.174,pace:4.337,pitch:.126,radius:7.493,range:114,
 outside:[138.064,28.163],exit:[137.944,30.148],start:[137.084,31.635,138.411,69.364],
 limits:[103.113,174.934,29.387,101.02],
 fixtures:[[94,128.754,26.447,87.114],[147.002,178,23.051,87.114],
  [131.133,134.47,42.556,45.768,1],[134.214,143.62,62.227,86.958,1],
  [126.85,130.664,91.312,93.014,1],[144.124,148.14,91.312,93.014,1],
  [111.2,115.366,91.312,93.014,1],[159.485,163.61,91.312,93.014,1],
  [101.003,124.724,97.873,105.31,1],[151.271,177.345,97.873,105.31,1]],
 stations:[
  ['skater','Flying goal',135.585,41.173,132.574,44.33,'trophy'],
  ['steps','Garden escalator',141.252,60.687,141.351,72.51,'look'],
  ['show','Big Night Live',144.549,53.417,148.017,55.963,'song'],
  ['trains','Departures',138.427,95.175,138.247,105.21,'tv'],
  ['plaza','Causeway view',137.261,47.323,135.398,14.205,'seat']
 ],
 via:[[131.578,57.579],[131.355,89.547],[145.623,58.32],[145.173,88.317]]
})
const id=58173
export function stationLot(data,stores,blocks){
 const r=host(blocks,id)
 if(!r)return
 // The survey treats the weather canopy as a solid wall and extends
 // down to the garage. Preserve all three towers. Hollow out just the
 // glazed cut-through, the concourse and the two shop recesses.
 r.trimmed=(x,z)=>north.local(x,z).d<88.444
 cutFront(r,north,128.021,148.251,29.514,53.392,2.24,34.114)
 cutFront(r,north,100.79,176.94,8.872,43.241,1.735,87.165)
 cutFront(r,north,58.767,128.226,5.423,5.153,4.266,32.589)
 cutFront(r,north,148.075,200.071,5.655,7.124,3.158,30.897)
 stores.rows=stores.rows.filter(s=>s[3]!==id)
 for(const [name,no,kind,a,b,d]of [
  ['Hub50House',50,'apartments',58.89,61.2,31.112],
  ['AMC Causeway 13',60,'cinema',61.23,78.01,31.105],
  ['citizenM Boston North Station',70,'hotel',80,88.166,33.447],
  ['Hub Hall',80,'food_court',88.25,103.539,33.385],
  ['Momosan Morimoto',80,'restaurant',103.644,117.731,33.344],
  ['Banners Kitchen & Tap',80,'sports_bar',117.823,127.896,33.268],
  ['Star Market',90,'supermarket',128.214,131.331,35.127],
  ['TD Garden',100,'stadium',131.389,141.076,35.127],
  ['Big Night Live',110,'music_venue',141.411,147.954,35.034],
  ['Verizon',116,'mobile_phone',148.371,155.108,30.251],
  ['100 Causeway',100,'office',155.316,169.495,29.658],
  ['Blank Street Coffee',122,'cafe',171.472,179.691,29.394],
  ['North Station Garage',140,'parking',189.485,199.76,29.081]
 ])addStore(stores,data,id,{name,street:north.street,address:no+' Causeway St',world:north.world},a,b,kind,d)
}
export function gridWall(f,x,y,z,w,h,n,m,c=iron,width=.086,tint=glass,lit=8){
 f.panel(x,y,z,w,h,tint,lit)
 for(let i=0;i<=n;i++)f.block(x+(i/n-.5)*w,y,z+.051,width,h,.129,c)
 for(let j=0;j<=m;j++)f.block(x,y+h*j/m,z+.055,w,width,.117,c)
}
export function highRise(f,l,r,z,h,top,n,rows,c,tone,shade=0x3f4447,div=1){
 const w=r-l,pitch=w/n,rise=(top-h)/rows
 for(let j=0;j<rows;j++){
  const y=h+j*rise
  for(let i=0;i<n;i++){
   const a=l+pitch*(i+.5)
   f.panel(a,y,z,pitch,rise,(3*j+i*7)%10===4?tone:c,8)
  }
  f.block((l+r)/2,y,z+.047,w+.064,j%div===0?.158:.072,.114,shade)
  if(div===1)f.panel((l+r)/2,y+.12,z+.065,w,.334,0x7a8995,8)
 }
 for(let i=0;i<=n;i++)f.block(l+pitch*i,h,z+.119,i%3===0?.085:.05,top-h,.105,shade)
 f.block((l+r)/2,top,z+.095,w+.144,.149,.253,shade)
}
function awning(f,l,r,z,dep=3.78,y=4.646){
 const w=r-l,m=(l+r)*.5,N=round(w/3.433)
 f.block(m,y,z+dep*.5,w,.081,dep,0x677878,8)
 for(let i=0;i<=N;i++){
  const a=l+w*i/N
  f.block(a,y-.255,z+dep*.5,.146,.31,dep,coal)
  f.block(a,y-.307,z+dep*.5,.249,.066,dep,black)
  f.beam([a,y+2.143,z-.058],[a,y+.053,z+dep*.86],.024,iron,5)
  f.block(a,y,z,.103,2.444,.194,iron)
  if(i<N)for(let j=0;j<4;j++){
   const u=a+w/N*(.094+.269*j)
   f.block(u,y+.079,z+dep-.159,.095,.053,.226,steel)
  }
 }
 for(let j=0;j<4;j++)f.block(m,y-.162,z+dep*(.062+j*.311),w,.176,.107,iron)
 f.block(m,y-.21,z+dep,w+.029,.245,.134,black)
 for(let i=0;i<N;i++)f.block(l+w*(i+.5)/N,y-.174,z+dep*.69,.672,.03,.177,0xffcc77,16)
}
function blade(B,f,art,value,x,y,z,w,h,dark=false,accent='#faf7e3'){
 const a=art.plate(value+' vertical',125,675,(c,W,H)=>{
  rect(c,0,0,W,H,dark?'#333232':'#deddd8')
  c.save();c.translate(W*.5,H*.5);c.rotate(-.5*PI)
  ink(c,value,0,0,98,606,dark?accent:'#25292d','900')
  c.restore()
 })
 f.block(x,y,z+w*.5,.193,h,w,slate)
 for(const j of [-1,1]){
  const [X,Y,Z]=f.p(x,y,z+.5*w),[A,,D]=f.p(x,y,z+.5*w+j)
  a(B.frame(X,Z,A-X,D-Z,Y),0,0,.099,w,h)
 }
}
export function highLamp(S,scene,x,z){
 const f=S.ground(x,z)
 f.lathe(0,0,[[.136,-.067],[.126,1.193],[.069,1.287],[.057,3.722],[.132,3.822]],0xcccbc4,10)
 for(let i=0;i<4;i++){
  const a=i*PI/2
  f.beam([0,3.711,0],[.349*cos(a),4.218,.349*sin(a)],.017,0xceccc9)
 }
 f.lathe(0,0,[[0,4.193],[.349,4.229,white,16],[.382,4.271],[.331,4.339],[0,4.38]],0xbebfbb,14)
 S.light(scene,x,z,4.084,0xffdfb2,.758)
 S.post(x,z,.137)
}
function west(B,S,f,art){
 // The residential tower on the west and the hotel behind the food hall.
 const grey=0x676d72
 f.block(69.313,4.636,-33.236,21.423,22.881,4.656,0xb9ac96,5)
 for(let i=0;i<3;i++){
  const x=62.071+i*6.677
  for(let j=0;j<5;j++){
   gridWall(f,x,4.784+4.507*j,-30.775,6.121,4.029,4,1,iron,.079,0xb7c6d0)
   f.block(x,4.623+4.507*j,-30.443,6.298,.584,.576,slate)
  }
  f.block(x-3.196,4.653,-30.416,.389,22.653,.784,coal)
 }
 blade(B,f,art,'AMC  THEATRES',59.233,7.11,-30.799,1.732,13.159,true)
 for(let i=0;i<4;i++)f.block(60.233+i*6.175,27.179,-32.319,1.168,6.412,1.287,0x757778,4)
 f.block(69.106,32.072,-32.883,22.907,1.097,6.772,grey,4)
 highRise(f,58.311,80.018,-30.613,32.963,138.148,14,33,0xd5dfed,0xb4c2cc,grey)
 for(let i=0;i<2;i++)highRise(f,58.511,80.011,-30.819+i*.164,138.129+i*4.802,142.933+i*4.802,14,3,0x918a7b,0x81838b,grey)
 // Cream masonry piers, tall steel sash windows and perforated concert banners.
 f.block(103.922,4.634,-34.025,48.25,22.697,2.088,wheat,5)
 f.block(103.893,22.111,-32.898,48.334,5.157,.321,0x72777a,5)
 f.block(103.896,27.155,-32.821,48.538,.566,.484,slate)
 for(let i=0;i<6;i++){
  const x=83.853+i*7.992
  gridWall(f,x,4.813,-32.579,4.936,9.207,5,6,coal,.081,0xe2e0d8,11)
  gridWall(f,x,16.436,-32.579,4.935,8.355,5,5,coal,.08,0xe1e3df)
  f.block(x,13.996,-32.582,4.951,2.632,.171,edge)
  for(let j=0;j<6;j++)f.block(x+(j-2.5)*.818,14.097,-32.436,.041,2.399,.097,coal)
  for(const s of [-1,1])f.block(x+s*2.491,4.636,-32.519,.181,20.381,.349,coal)
 }
 const bann=art.plate('Banners tower',131,746,(c,w,h)=>{
  rect(c,20,0,w-40,h,'#302d2b')
  for(const [i,l] of [...'BANNERS'].entries())ink(c,l,65,98+i*74,61,74,'#fbefd5','900')
  ink(c,'EST.',65,25,12,63)
  ink(c,'2019',65,44,17,64)
  rect(c,0,578,w,31,'#302d2b')
  ink(c,'KITCHEN & TAP',65,594,14,113)
  ink(c,'BOSTON',65,669,15,67)
  ink(c,'MA',65,693,16,55)
 })
 bann(f,119.866,7.263,-32.651,2.483,14.11)
 highRise(f,80.837,128.219,-45.023,32.9,62.499,16,10,0xcad1d4,0xc4c2be,0x383838,1)
 f.block(104.448,62.266,-45.164,47.765,1.28,.649,0x353639)
 const hotel=type(art,'citizenM','#e34137','900',277,88,'#2a2826')
 hotel(f,124.386,60.982,-44.803,6.486,2.076)
 // An original color study of the tall mural on the return.
 const print=art.plate('Basket of light',266,433,(c,w,h)=>{
  rect(c,0,0,w,h,'#99a5a2')
  for(let i=0;i<530;i++){
   const x=(i*131.519)%w,y=(i*112.671)%h
   c.save();c.translate(x,y);c.rotate(.65*sin(i*.281)-.1)
   rect(c,-4,-8,i%5?3:14,i%4?14:41,['#5e7685','#f5ce5c','#917494','#765478','#8fbea1','#df7c35','#f1ebc9'][i%7])
   c.restore()
  }
 })
 print(f,121.831,32.721,-44.671,12.048,25.906)
 awning(f,59.429,79.875,-30.517,3.668)
 awning(f,79.896,128.081,-32.713,4.594)
}

function east(B,S,f,art){
 const top=38.283,l=148.23,r=199.932,w=r-l,x=(r+l)*.5
 // The tower and the older warehouse-style podium have different axes.
 const p=S.F(l,-29.824,.99975,.0221,north.y)
 p.block(w*.5,5.094,-.73,w,33.223,1.144,coal)
 p.block(w*.5,13.866,.016,w+.267,.926,.466,slate)
 const n=13
 for(let i=0;i<n;i++){
  const a=w*(i+.5)/n
  for(let j=0;j<6;j++){
   const base=14.744+3.791*j
   const tint=(i*7+3*j)%8===4?0xc4c3b6:0xb0c4cd
   gridWall(p,a,base,.112,w/n-.702,3.28,4,3,0x232831,.055,tint)
   p.block(a-.5*w/n,base,.243,.824,3.479,.626,j===5?edge:0xb17b64,4)
   p.block(a-.5*w/n,base+.018,.548,.93,.119,.069,slate)
  }
 }
 for(let j=0;j<=6;j++)p.block(w*.5,14.248+j*3.789,.008,w+.239,.503,.802,slate)
 for(let i=0;i<=3;i++){
  const a=(i+.5)*3.968
  for(let j=0;j<2;j++)gridWall(p,a,4.542+4.678*j,.166,3.418,3.435,4,3,coal,.067,smoke)
  p.block(a-1.981,4.439,.336,.634,9.586,.236,edge)
 }
 gridWall(p,32.868,4.612,.564,37.727,9.246,24,2,coal,.09,0xabb9bc)
 // X and K bracing spans over the retail openings and the vehicle bays.
 for(let i=0;i<10;i++){
  const a=14.166+3.766*i
  for(const z of [.883,1.233])p.beam([a,i%2?13.726:4.853,z],[a+3.777,i%2?4.853:13.726,z],.262,iron,4)
  p.beam([a,i%2?13.726:4.853,1.307],[a+3.777,i%2?4.853:13.726,1.307],.073,slate,4)
 }
 p.block(13.757,4.871,1.262,13.077,8.979,.279,0x232429,7)
 type(art,'1 0 0','#888c92','200 247px Arial',394,280)(p,13.757,5.152,1.409,12.542,8.434)
 for(let i=0;i<21;i++)p.block(7.426+.631*i,5.001,1.417,.029,8.791,.071,0x33373b)
 blade(B,p,art,'RAPID7',24.814,13.625,.438,2.122,9.112)
 type(art,'RAPID7','#f57c32','bold italic',263,57)(p,24.496,4.524,4.325,4.214,.948)
 awning(p,.404,33.411,.219,3.998)
 // Open transfer floor where the glass tower cantilevers over the street.
 p.block(w*.5,37.993,-6.322,w+.048,1.079,12.608,edge)
 for(let i=0;i<7;i++)p.block(w/6*i,38.071,-.612,.884,6.223,1.082,slate)
 p.block(w*.5,44.093,-1.332,w+.273,.633,6.41,0x7c4c36,4)
 for(const [u,v,z,base,end,panes,floors] of [[0,12.073,1.412,44.637,81.64,9,9],[12.024,w+.046,1.508,44.637,81.653,27,9],
  [0,14.063,3.733,83.611,123.086,11,10],[14.081,w+.04,.897,81.584,123.177,27,10],[.199,w+.096,.941,123.195,147.804,34,6]]){
  highRise(p,u,v,z,base,end,panes,floors,0xb6c9df,0xa4b2cb,0x353c46)
  p.block((u+v)*.5,base-.73,z-2.597,v-u+.069,.761,5.327,0x4b4444)
 }
 for(let q=0;q<5;q++){
  const a=1.188+2.662*q
  p.block(a,81.229,1.566,.36,2.344,.291,coal)
 }
 const verizon=type(art,'verizon','#fffdf5','900 65px Arial',296,77)
 verizon(p,3.783,3.369,.815,3.755,.812)
 const logo=type(art,'✓','#eb283d','bold',74,74)
 logo(p,5.693,3.701,.871,.603,.621)
 const cafe=type(art,'B L A N K   S T R E E T','#fff5d7','800 37px Arial',463,47,'#162a27')
 cafe(p,28.14,3.42,.911,4.97,.541)
 for(const [a,s] of [[37.683,'L O A D I N G'],[46.892,'P A R K I N G']]){
  p.block(a,3.727,.314,9.29,.881,.696,black)
  type(art,s,'#eac573','bold',316)(p,a,3.783,.672,3.41,.661)
  for(let i=0;i<4;i++)p.block(a+3.915,3.954,-1.587-i*1.068,.246,.052,.613,0xffdaa1,16)
  p.block(a-4.539,-.359,-1.381,.663,4.417,3.917,coal)
  p.block(a,.027,-4.867,9.142,3.919,.199,black)
  for(let j=-3;j<=3;j++){
   p.block(a+j,.042,-4.732,.017,3.679,.021,slate)
   p.block(a+j,.337,-4.703,.336,.109,.071,0xf7d589,16)
  }
  for(const s of [-1,1]){
   const b=a+s*3.992
   p.block(b,-.386,-1.918,.656,1.337,5.397,cement,4)
   p.block(b,.922,-2.111,.702,.077,5.713,steel)
  }
 }
 p.block(46.711,3.066,1.118,7.722,.521,.364,steel)
 for(let s of [-1,1]){
  p.block(46.711+s*3.576,.304,1.114,.294,2.972,.212,steel)
  p.block(46.688+s*3.098,2.61,1.308,.214,.191,.082,s===1?0x53ef5d:0xff4322,16)
 }
 p.block(46.732,2.572,1.103,6.894,.041,.246,0xd8b554)
 type(art,'NORTH STATION GARAGE','#151716','900',572,53)(p,46.72,3.094,1.317,6.995,.481)
 f.block(205.13,4.991,-32.558,11.722,33.188,.557,0xac6750,2)
 for(let i=0;i<6;i++)gridWall(f,205.211,6.238+i*5.283,-32.219,8.499,4.017,9,3,iron,.096)
}
function signwork(f,art){
 const left=f
 const tenant=(txt,a,y,z,w,h,c='#faf8e6',face='700',paper=null)=>{
  type(art,txt,c,face,417,86,paper)(f,a,y,z,w,h)
 }
 f.block(83.428,3.336,-32.497,8.447,.937,.174,iron)
 tenant('citizen',82.952,3.58,-32.402,2.053,.592)
 tenant('M',84.461,3.556,-32.402,.723,.631,'#ff3b33','900')
 const hall=art.plate('Hub Hall',382,98,(c,w,h)=>{
  ink(c,'H U B',78,48,52,139,'#fff')
  ink(c,'H A L L',302,48,52,149,'#fff')
  for(const s of [-1,1]){
   const x=185+s*12
   const t=s===1?'#29915c':'#e54d2a'
   rect(c,x-6,19,13,58,t);rect(c,x+min(0,23*s),19,24,12,t)
   rect(c,x-6+18*s,19,11,37,t)
   rect(c,x+min(0,21*s),66,21,11,t)
  }
 })
 hall(left,96.412,4.327,-27.858,5.928,1.098)
 tenant('m o m o s a n',109.684,4.272,-27.879,5.011,.825,'#fff','400')
 tenant('M O R I M O T O',109.684,4.103,-27.882,3.161,.413)
 // A continuous loop with seven lobes sits over the ramen sign.
 let old
 for(let i=0;i<=66;i++){
  const a=2*PI*i/66,r=.506+sin(a*7)*.122,b=1.02+.076*cos(2*a)
  const p=[109.684+r*b*cos(a),5.611+r*sin(a),-27.823]
  if(old)f.beam(old,p,.022,white,5)
  old=p
 }
 tenant('BANNERS',123.829,4.434,-27.924,4.293,.985,'#fff8eb','bold 78px Impact,Arial')
 tenant('KITCHEN & TAP',123.829,4.101,-27.926,3.159,.433)
 const cinema=type(art,'amc','#fff8fb','bold',184,111,'#c52f30')
 cinema(f,67.081,3.24,-30.291,1.62,.993)
 tenant('CAUSEWAY 13',70.098,3.481,-30.223,3.926,.544)
}
function gateway(B,f,art){
 const l=127.896,r=148.457,x=(l+r)/2,w=r-l
 // Perforated steel rather than a solid panel. Check sightlines from
 // Canal Street and from the far end of the passage under the canopy.
 const near=-30.781,far=-34.854,a=9.524,b=29.862
 for(const z of [near,far]){
  for(let i=0;i<=6;i++){
   const q=l+i*w/6
   f.block(q,a,z,.226,b-a,.279,iron)
   for(let j=0;j<6;j++){
    const y=a+j*(b-a)/6
    if(i!==6&&i%2===0)f.beam([q,y,z],[q+w/6,y+(b-a)/6,z],.073,black)
    if(i!==6&&i%2)f.beam([q+w/6,y,z],[q,y+(b-a)/6,z],.073,black)
    if(z===near){
     f.beam([q,y,z],[q,y,far],.141,slate,4)
     f.beam([q,y,z],[q,y+(b-a)/6,far],.081,slate)
    }
   }
  }
  for(let j=0;j<=6;j++){
   const y=a+j*(b-a)/6
   f.block(x,y,z,w+.327,j===0?.57:.211,.272,coal)
   f.block(x,y-.095,z+.114,w+.344,.053,.163,edge)
  }
 }
 for(let i=0;i<7;i++){
  const u=l+i*w/6
  f.block(u,29.641,-32.785,.237,.396,4.434,slate)
  for(const x of [u-.134,u+.132])f.block(x,a,near+.131,.074,b-a,.099,0x505156)
 }
 const letters='NORTHSTATION'
 for(let i=0;i<letters.length;i++)for(const j of [0,1]){
  const a=x+(i-5.5)*1.414+(i>4?.435:-.435)
  const w=letters[i]==='I'?.797:1.499
  type(art,letters[i],j?'#fffbe9':'#171716','500',153,198)(f,a+j*.063,13.163+j*.082,near+.317+j*.127,w,2.211)
 }
 for(const j of [0,1]){
  const col=j?'#f6bc31':'#151922'
  for(const [i,letter] of [...'GARDEN'].entries())type(art,letter,col,'900',208,183)(f,x-5.536+i*2.813,27.936+.165*j,near+.322+.112*j,2.718,2.977)
 }
 const td=art.plate('green square',261,217,(c,w,h)=>{
  rect(c,0,0,w,h,'#46ab54')
  ink(c,'TD',132,119,152,226,'#fff','bold')
 })
 td(f,x-8.692,27.638,near+.546,3.171,3.229)
 for(const q of [l,r]){
  f.block(q,-.218,-34.371,.693,29.407,.856,coal)
  f.block(q,9.258,-32.479,.594,.721,4.731,iron)
 }
}

function groundFloor(B,S,art){
 const R=S.F
 // Each canopy covers an actual recess with lit ceiling, doors, shelves,
 // posters and a different layout behind a shared tinted storefront sheet.
 const bays=[
  [58.861,61.053,30.79,'access'],[61.123,79.728,30.8,'AMC'],[79.78,87.725,32.656,'hotel'],
  [87.776,95.457,32.656,'hall'],[95.467,103.562,32.656,'doors'],[103.591,111.569,32.656,'hall'],
  [111.601,119.5,32.656,'hall'],[119.563,127.891,32.656,'bar'],
  [148.331,155.382,29.51,'phones'],[155.453,161.743,29.378,'access'],[161.777,171.663,29.184,'lobby'],[171.672,181.59,28.939,'coffee']]
 // Returns around the two outside corners of the recessed podium.
 for(const [a,d,w]of [[58.736,30.664,.619],[79.832,30.749,.606],[128.099,32.808,.651],[148.1,29.521,.584],[181.808,28.975,.881]]){
  const q=S.ground(a,-d)
  q.block(0,-.252,-2.833,w,5.918,5.871,iron,4)
  q.block(0,-.091,.159,w+.021,.387,.133,black)
  q.block(0,.326,.118,w+.021,3.821,.115,slate)
 }
 for(const [l,r,d,kind]of bays){
  const x=(l+r)/2,w=r-l,y=S.Y(x,-d),n=max(2,round(w/1.374)),step=w/n
  const f=R(x,-d,1,0,y)
  for(const s of [-1,1])f.block(s*(w-.376)*.5,-.276,-.814,.443,5.204,2.243,kind==='hall'?slate:iron,kind==='hall'?5:4)
  f.block(0,4.178,-1.526,w,1.397,4.064,coal)
  f.block(0,-.261,-1.376,w,.295,3.094,0x967f6f,4)
  f.block(0,-.223,-2.974,w,4.549,.247,kind==='hall'?0x91634b:0x443a37,2)
  if(kind==='access'){
   for(let i=0;i<4;i++)f.block(0,4.078,-2.995+i*.963,w-.699,.044,.087,0xffdf9d,16)
   continue
  }
  f.block(0,3.676,.033,w,.702,.269,black,4)
  f.block(0,2.884,.1,w,.089,.198,iron)
  for(let i=0;i<=n;i++){
   const a=(i-n*.5)*step
   f.block(a,.032,.079,.079,3.709,.182,black)
   if(i===n)break
   const door=i===Math.floor(n*.5)||i===Math.floor(n*.5)-1
   const u=a+step*.5
   if(door){
    for(let q of [0,1.038,2.614])f.block(u,q,.152,step,.089,.182,black)
    f.block(a+step/2+(i===Math.floor(n*.5)?-.376:.376),.911,.261,.043,.846,.043,steel)
    f.block(u,.046,-2.872,step-.231,2.714,.359,0x231b16)
   }else{
    f.block(u,.001,-.034,step,.176,.348,coal)
    f.block(u,1.117,-.379,step,.066,.748,0x423024)
    for(let j=0;j<3;j++){
     const q=.69+j*.55
     f.block(u,q,-2.373,step,.049,.374,0x654932)
     f.block(u,q-.033,-2.195,step-.142,.024,.038,0xffd697,16)
     if(kind==='bar'||kind==='hall'||kind==='coffee')for(let k=0;k<8;k++)
      f.block(a+.14+k*.144,q+.053,-2.277,.101,.244+.042*((k+3*i+j)%4),.097,[0xdfbd77,0x773824,0x394638,0x291922][(i*k+j)%4])
     else if(kind==='phones')for(let k=0;k<4;k++)f.block(a+.25+k*.254,q+.05,-2.338,.12,.224,.121,0x9ab2d9,16)
    }
   }
   if((i+1)%2===0)f.block(u,3.829,-1.31,.496,.05,.227,kind==='AMC'?0xfeb8a2:0xffd390,16)
   f.panel(u,3.097,.171,step-.186,.436,i%2?0x394047:0x303138,7)
  }
  if(kind==='AMC'){
   for(let i=0;i<3;i++){
    const x=[-7.376,5.41,7.051][i]
    const poster=art.plate('Cinema '+i,170,267,(c,W,H)=>{
     rect(c,0,0,W,H,['#2d394b','#683932','#303e48'][i])
     for(let j=0;j<7;j++){
      c.fillStyle=['#cf7333','#eab772','#4e718d'][i]
      c.beginPath();c.arc(85+sin(j*4.29)*33,44+21*j,26,0,2*PI);c.fill()
     }
     ink(c,['EASTBOUND','ASHMONT','THE FOG'][i],85,211,47,156,'#ffe6ab','900')
     ink(c,'A   B D   F I L M',85,248,12,132,'#ffefe3')
    })
    f.block(x,.358,-.11,1.584,2.517,.184,black)
    poster(f,x,.473,.021,1.474,2.328)
   }
  }
 }
}
function skyway(S,B,f,art){
 // Atrium roof. Portal frames and diagonal tension bracing repeat
 // along the passage, with a single halo suspended from each.
 for(const s of [-1,1]){
  const side=S.F(s>0?148.261:127.892,0,0,s,north.y)
  for(let i=0;i<7;i++){
   const a=-s*(37.619+7.47*i)
   for(let j=0;j<5;j++){
    const h=j===0?5.012:4.376
    gridWall(side,a,5.051+j*4.58,.392,7.382,h,6,4,slate,.067,j%2?0xb8b9a9:0xd6d7d7,11)
    side.block(a,9.031+j*4.589,.425,7.594,.614,.78,j===0?0x424449:coal)
   }
   side.block(a+s*3.622,4.915,.472,s<0?1.832:.731,23.461,.845,s<0?wheat:0xa96d59,s<0?5:2)
  }
 }
 f.block(138.12,28.147,-60.518,20.234,1.114,53.827,0xaac1d1,8)
 for(let i=0;i<10;i++){
  const d=35.576+5.355*i
  for(let s of [26.421,27.933])f.block(138.136,s,-d,20.121,.235,.197,iron)
  for(let j=0;j<13;j++){
   const a=128.134+j*1.549
   f.beam([a,j%2?26.482:27.971,-d],[a+1.549,j%2?27.971:26.482,-d],.062,iron,5)
  }
  f.beam([128.325,26.478,-d],[147.804,27.913,-d-5.368],.056,black)
  if(i%2===0){
   for(let k=0;k<3;k++)f.beam([138.1,26.541,-d],[138.1+cos(k*2.094)*2.59,17.014,-d+sin(k*2.094)*2.59],.018,black)
   f.lathe(138.11,-d,[[2.539,17.146],[2.546,17.033],[2.708,17.033,0xffeaa8,16],[2.704,17.142],[2.539,17.146]],iron,36)
  }
 }
}
function pavement(scene,S,B,f,art){
 S.clear((a,z)=>a>55.832&&a<200.615&&z< -24.429&&z> -35.186)
 const pts=[[56,-24.82],[197.64,-24.455],[200.274,-28.483],[197,-31.883],[175,-29.422],[148,-30.214],[147.211,-34.716],[112,-34.172],[59.371,-31.129]]
 S.surface(pts,0xada89f,4,.086,1.24)
 S.path(56,-24.882,196.119,-24.455,.241,0xd5cfc2,4,.094)
 for(let i=0;i<46;i++){
  const u=56+i*3.124
  S.path(u,-24.891,u,-(u<128?31:28.93),.023,0x777570,0,.088)
 }
 for(const x of [64.631,74.166,84.534,99.61,116.563,124.938,154.582,168.859,182])highLamp(S,scene,x,-25.882)
 for(const x of [72.298,86.575,97.39,112.178,119.697,125.541,150.992,162.691,178.342]){
  const b=S.ground(x,-26.682)
  b.block(0,.016,0,2.11,.483,1.145,0x343331,4)
  b.block(0,.434,0,2.181,.108,1.217,iron)
  for(let j=0;j<4;j++)shrub(B,b,(j-1.5)*.466,.474,0,.809,.538,j%2?0x72912d:0x96a83f,j*9,4)
  for(const dx of [-.617,.615])S.post(x+dx,-26.682,.536)
 }
 for(const x of [59.586,76.141,78.008,89.958,100.692,103.489,107.856]){
  const q=S.ground(x,-26.417,.917,.399)
  q.block(0,.029,0,1.669,.431,.714,0xbab0a0,4)
  q.block(0,.457,0,1.568,.047,.649,cement,4)
  S.post(x,-26.417,.506)
 }
 for(let x of [69.227,93.246,106.201]){
  const rack=S.ground(x,-26.463,.36,.933)
  for(const s of [-1,1])rack.block(s*.369,.023,0,.055,.837,.055,slate)
  rack.beam([-.369,.86,0],[.369,.86,0],.035,slate)
  bicycle(B,rack,.018,.108,.117,x<90?0x746056:0x4b7094)
 }
 for(let i=0;i<10;i++){
  const x=128.844+2.076*i
  const b=S.ground(x,-26.338)
  b.block(0,.062,0,.362,1.169,.361,iron,4)
  b.block(0,1.221,0,.386,.044,.383,slate)
  S.post(x,-26.338,.25)
 }
 tMarker(S,art,148.783,-28.216,-1,0,4.244)
 tMarker(S,art,183.29,-26.781,-1,0,4.073)
 for(const x of [129.072,146.84])S.light(scene,x,-33.22,5.184,0xffd79b,1.148)
}
export function causewayHub(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,north.x,north.z,-north.yaw),f=S.F(0,0,1,0,north.y)
 const group=new T.Group(),art=panelAtlas(2048,{lit:true})
 west(B,S,f,art);east(B,S,f,art)
 gateway(B,f,art);signwork(f,art)
 groundFloor(B,S,art);skyway(S,B,f,art)
 pavement(scene,S,B,f,art)
 group.add(B.mesh('TD Garden · North Station portal, Hub Hall and 100 Causeway'))
 art.finish(group,'Hub on Causeway · channel letters and banners')
 const {x,z}=north.entrance
 areaDetail(scene,'North Station and the Hub',x,z,322,group)
}
