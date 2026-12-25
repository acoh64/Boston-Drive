import {sideKit} from '../../transit/subwayTrack.js'
import {paint as p} from './kit.js'
import {furniture} from './platform.js'
import {busway} from './sullivan.js'
import {curtain,entrance,flag,handrail,lift,stairs} from './structures.js'

const {ceil}=Math
const rust=0x885141,oxide=0xad613d,cast=0x797473,iron=0x494942
const span=[-1,1]

// The Haymarket North extension left space for an express track.
// Community College closes off the adjacent second island. At Sullivan
// the western edge of that island also serves Oak Grove trains.
function siding(k){
 const {path,d,art}=k,R=sideKit(k.B,path,-1)
 const rail=x=>path.offset(x,-1)-8.641
 const b=path.offset(d,-1)-4.32
 for(let a=-92;a<92;a+=4)R.pair(d+a,d+a+4,rail(d+a),rail(d+a+4),true)
 for(let a=-91.72;a<92;a+=.711)k.curve(a,rail(d+a)).detail.block(0,-1.26,0,.225,.054,2.469,0x493f39)
 for(const t of span){
  const end=k.curve(90.7*t,rail(d+90.7*t),0,t)
  end.block(0,-.393,0,.383,.269,2.326,rust)
  for(const q of span){
   end.beam([-.911,-1.177,.718*q],[0,-.263,.718*q],.114,rust)
   end.beam([.669,-1.177,.718*q],[0,-.263,.718*q],.1,rust)
   end.block(-.229,-.353,.718*q,.12,.166,.424,p.safety)
  }
 }
 if(k.stop.id==='sull')return outbound(k,b)
 const f=k.frame(0,b)
 f.block(0,-1.343,0,126.48,1.343,5.428,cast,4)
 f.block(0,-.131,0,126.74,.157,5.472,p.granite,5)
 f.block(0,3.665,0,125.321,.443,5.568,p.concrete,4)
 f.block(0,4.083,0,125.485,.181,5.611,cast)
 f.block(0,3.292,0,125.243,.49,1.271,cast,4)
 for(let j=-8;j<=8;j++){
  const a=7.237*j
  f.block(a,.017,0,.481,3.455,.759,p.concrete,4)
  f.block(a,3.303,0,.471,.369,5.518,p.granite)
  f.detail.block(a,.02,0,.757,.245,.912,p.granite)
  for(const t of span){
   f.detail.block(a,.236,.372*t,.549,3.031,.128,iron)
   f.detail.block(a,2.347,.437*t,.547,.388,.091,rust)
  }
 }
 for(const t of span){
  const g=f.move(0,0,t*2.085,0,t)
  handrail(k,g,126.33)
  for(let j=-3;j<=3;j++)art.hazard(g,j*17.874,.599,.078,.862,.506)
  const side=f.move(62.412*t,0,0,t,0)
  handrail(k,side,4.487)
 }
 const caution=art.label('No boarding','USE OTHER PLATFORM','#191919','#ebb235')
 for(const a of [-49.651,-25.524,19.735,45.107]){
  f.block(a,1.614,0,3.451,.762,.187,p.coal)
  caution(f,a,1.648,.101,3.367,.698)
  for(const t of span)f.detail.block(a+1.372*t,2.349,0,.066,1.089,.068,p.steel)
 }
}

// Active east island, Oak Grove only. The third track remains fenced.
function outbound(k,b){
 const h=3.689
 wing(k,-62.88,-22.383,h,b)
 wing(k,22.383,62.88,h,b)
 const edge=k.frame(0,b-2.527)
 handrail(k,edge,127.562)
 for(let j=-3;j<=3;j++)k.art.hazard(edge,j*17.874,.515,.072,.762,.465)
 furniture(k,{height:h,east:b-.518,names:[-54.971,-35.104,28.196,50.034],
  board:[-49.896,-27.319,31.023,52.893],sets:[-57.324,-33.964,35.047,56.608],finish:p.rail})
}

// Long cast-concrete wings, fluorescent troffers, steel fascias and
// squared-off beam seats. The stair void interrupts the canopy.
function wing(k,a,b,height,offset=0){
 const m=(a+b)/2,n=ceil((b-a)/6.14),L=b-a
 const w=offset?2.783:k.path.offset(k.d)-1.423
 const f=k.frame(m,offset),d=f.detail
 f.block(0,height,0,L,.378,w*2,p.concrete,4)
 f.block(0,height+.363,0,L+.187,.143,w*2+.108,cast,6)
 f.block(0,height-.21,0,L,.218,1.106,p.smoke,4)
 for(const t of span){
  f.block(0,height-.043,w*t,L,.526,.164,p.smoke,4)
  d.block(0,height+.076,(w+.088)*t,L,.106,.066,rust)
  d.block(0,height-.362,(w-1.272)*t,L,.094,.344,p.steel)
  for(let i=0;i<n*2;i++){
   const x=((i+.5)/(2*n)-.5)*L
   k.strip(f,x,height-.411,(w-1.271)*t,2.161,.065,.275,.273,0xfff3d7)
   for(const q of span)d.block(x+q*.965,height-.293,(w-1.271)*t,.063,.321,.071,p.rail)
  }
  for(let j=0;j<=(offset?3:4);j++)d.block(0,height-.062,(.65+j*.642)*t,L,.068,.064,p.putty)
 }
 for(let j=0;j<=n;j++){
  const x=L*(j/n-.5)
  f.block(x,height-.228,0,.303,.309,2*w,p.granite,4)
  if((j%2&&j!==n)||(k.stop.id==='ccmnl'&&j===n))continue
  f.block(x,0,0,.486,height-.229,.621,p.concrete,4)
  f.block(x,3.053,0,.57,.466,.891,cast,4)
  d.block(x,0,0,.602,.278,.727,iron)
  d.block(x,1.776,0,.502,.312,.641,k.line)
  for(const t of span)d.block(x+.247*t,.292,0,.037,2.696,.163,p.granite)
 }
}

function walls(k){
 const offset=k.path.offset(k.d)
 for(const t of span){
  const b=t>0?offset+2.332:-offset-10.958
  // Ribbed break walls distinguish the two platforms from the highway.
  const f=k.frame(0,b,0,-t),d=f.detail
  f.block(0,-.705,0,127,4.198,.111,p.granite,4)
  for(let j=0;j<56;j++){
   const x=(j-27.5)*2.262
   d.block(x,-.701,.116,.174,4.212,.142,p.smoke,4)
   for(let q=-2;q<=2;q++)if(q)d.block(x+q*.437,-.581,.076,.087,4.043,.073,p.concrete)
  }
  f.block(0,3.209,.062,126.99,.206,.185,p.concrete,4)
  for(const x of [-51,-31,-10,12,33,52]){
   f.block(x,1.557,.219,4.617,.73,.115,p.coal)
   k.art.blade(f,x,1.591,.284,4.547,.661)
  }
  for(let j=0;j<5;j++)d.block(0,-.338+j*.117,.212,126.831,.067,.081,j===1?rust:iron)
 }
}

function shelter(k,a){
 const f=k.curve(a,0)
 f.block(0,0,0,6.441,2.777,.525,p.granite,4)
 f.block(0,2.757,0,6.663,.241,.911,p.iron)
 for(const t of span){
  const g=f.move(0,0,.265*t,0,t)
  for(let j=-11;j<=11;j++)g.detail.block(.273*j,.101,.017,.116,2.63,.076,p.concrete,4)
  g.block(0,1.759,.075,6.398,.873,.081,k.line)
  k.art.blade(g,0,1.98,.124,5.945,.479)
  g.detail.block(0,1.43,.063,6.424,.088,.085,p.iron)
  const title=k.stop.id==='sull'?'Busway':'Austin Street'
  k.art.label('Escalator & Stairs   •   '+title)(g,0,1.118,.12,4.441,.367)
  g.detail.block(0,.273,.236,4.927,.294,.427,p.granite)
  for(let i=-1;i<=1;i++)g.detail.block(i*1.578,.54,.261,1.52,.079,.45,p.putty)
 }
}

function hall(k,college){
 const [a,b]=k.plan.doors.main
 const h=k.ground(a,b),x=college?70.235:-1.057,w=college?11.88:18.361
 const z=college?-9.238:-11.981,D=college?26.947:31.842
 const roof=college?4.271:4.213
 const f=k.frame(x,z,h)
 f.block(0,-.677,0,w,.677,D,p.granite,4)
 f.block(0,-.264,0,w+.173,.267,D+.178,p.concrete,5)
 f.block(0,roof,0,w+.429,.321,D+.532,cast,4)
 f.block(0,roof+.294,0,w+.581,.122,D+.712,p.smoke,6)
 for(const t of span){
  const side=f.move(w*t*.5,0,0,t,0)
  curtain(side,D,roof,{rail:iron,tint:0x707d72,bottom:1.091,step:1.919})
  side.block(0,3.623,.094,D+.166,.707,.26,p.concrete,4)
  for(let j=0;j<6;j++){
   const a=(j/5-.5)*D
   side.block(a,-.096,.115,.476,roof+.082,.366,p.concrete,4)
   side.detail.block(a+.42,.116,.119,.076,3.633,.145,p.pewter)
   side.detail.block(a-.42,.116,.119,.076,3.633,.145,p.pewter)
  }
  k.strip(f,t*w*.276,roof-.152,0,.355,.165,D*.926,.399)
  if(!college){
   k.strip(k.frame(x),0,h-.799,t*2.244,16.768,.13,.266,.816)
   k.strip(k.frame(x),0,h-.799,-9.176+t*1.854,16.768,.13,.266,.816)
  }
 }
 const front=k.gate('main')
 entrance(k,'main',{width:college?10.669:12.714,height:roof,doors:college?4:6,metal:p.rail,shade:1.772,
  board:k.art.face,address:college?'AUSTIN STREET':'UPPER BUSWAY'})
 flag(k,front.move(college?-4.848:-6.998,0,college?2.541:5.198))
 for(const t of span){
  const off=college?5.55:8.082
  front.block(off*t,-.718,-.156,college?.673:3.489,roof+.764,.484,p.concrete,4)
  for(let j=0;j<(college?3:14);j++)front.detail.block(t*((college?5.317:6.436)+j*.238),-.186,.143,.093,roof+.224,.117,p.putty)
 }
 front.block(0,roof-.617,-.021,w,.661,.37,p.concrete,4)
 front.block(0,roof+.021,.048,w,.14,.438,p.smoke)
 curtain(f.move(0,0,D*.5),w,roof,{rail:iron,bottom:.776})
 const rear=f.move(0,0,D*.5)
 rear.block(0,1.737,.136,6.222,.933,.136,p.iron)
 k.art.blade(rear,0,1.793,.216,6.107,.797)
 connection(k,college,h,0)
 if(!college)connection(k,false,h,k.path.offset(k.d,-1)-4.957)
}

// At Sullivan each platform has its own escalator, stairs and lift.
function connection(k,college,h,b){
 const start=college?51.771:-21.616
 stairs(k.frame(start,b),2.037,h,10.417,{moving:true,trim:cast})
 if(!college)stairs(k.frame(21.653,b,0,-1),2.314,h,11.14)
 // The landing and stair hood extend beyond the width of the paid hall.
 const low=college?62.167:-11.207,high=college?64.411:-10.218
 k.frame(0,b).block((low+high)*.5,h-.362,0,high-low,.363,2.67,p.concrete,4)
 if(!college)k.frame(0,b).block(9.234,h-.373,0,2.532,.374,2.438,p.putty)
 const liftAt=college?48.163:-1.144
 lift(k,k.cross(liftAt,b,0,college?-1:1),1.858,h,{metal:p.alum,outer:p.glass})
 if(college){
  const span=k.frame(56.343,-2.277,h)
  span.block(-7.233,-.318,1.52,2.269,.318,3.886,p.putty,4)
  span.block(0,-.318,0,16.111,.318,2.166,p.putty,4)
  span.block(0,2.946,0,16.116,.173,2.288,p.granite,6)
  for(const t of [-1,1])curtain(span.move(0,0,t*1.061,0,t),16.081,2.949,{rail:p.iron,bottom:.313})
 }
 for(const t of college?[-1]:span){
  const x=college?57.994:t*15.416,L=college?12.631:14.154
  const hood=k.frame(x,b)
  hood.block(0,h+2.564,0,L,.278,2.37,p.concrete,4)
  for(const q of span)curtain(hood.move(0,2.182,1.131*q,0,q),L,h+.382,{rail:p.iron,bottom:0})
  for(const q of span){
   hood.block(0,3.278,q*1.132,L,.089,.164,p.enamel)
   k.strip(hood,0,3.187,q*1.168,L,.096,.123,.806)
  }
  const X=college?51.603:t*22.443
  const end=k.cross(X,b,0,t)
  end.block(0,2.389,0,2.488,.547,.144,p.coal)
  k.art.label('Exit   •   '+(college?'Bunker Hill':'Buses'))(end,0,2.413,.085,2.413,.468)
  for(const q of span)end.block(q*1.075,0,0,.113,h+2.577,.143,p.steel)
  curtain(end.move(0,2.941,0),2.257,h-.386,{rail:p.steel,bottom:0})
 }
}


// A pierced island at Sullivan: full-height weathering steel, twin
// flanges, transverse seat plates and rows of exposed rivets.
function bent(k){
 const f=k.frame(-37.23),d=f.detail
 f.block(0,.016,0,1.831,.466,1.917,p.granite,4)
 f.block(0,.451,0,1.927,.127,1.974,rust,6)
 f.block(0,.565,0,.412,10.998,1.614,rust,6)
 for(const t of span){
  f.block(0,.573,.819*t,1.446,11.056,.178,rust,6)
  d.block(0,.68,.916*t,1.151,10.891,.033,oxide,6)
  for(const q of span)for(let j=0;j<19;j++){
   d.block(q*.528,.648+j*.173,.95*t,.059,.064,.061,iron)
  }
 }
 for(let j=0;j<5;j++)f.block(0,.639+j*2.343,0,1.211,.108,1.753,rust,6)
 f.block(0,11.376,0,2.104,.461,2.332,iron,6)
 f.block(0,11.807,0,1.945,.741,2.116,rust,6)
}

function campus(k){
 const f=k.gate('main')
 const campus=k.art.label('Bunker Hill','COMMUNITY COLLEGE','#174564','#f9edc5')
 const g=f.move(6.844,.025,7.323)
 g.block(0,-.311,0,4.319,1.944,.489,p.granite,4)
 g.block(0,1.613,0,4.449,.138,.553,p.putty)
 campus(g,0,.383,.251,4.143,1.135)
 // A short, graded steel-railed approach toward the campus. Use DEM
 // heights on each bay rather than the transfer hall's level deck.
 const strip=(a,b,h)=>f.p(a,k.g.height(...k.at(70.73-a,-22.84-b))-k.y-k.ground(70.73,-22.84)+h,b)
 for(let j=0;j<10;j++){
  const a=1.249+j*2.377,b=a+2.377
  k.B.poly([strip(-2.514,a,.041),strip(2.514,a,.041),strip(2.514,b,.041),strip(-2.514,b,.041)],p.putty,5)
  for(const t of span){
   const x=2.514*t
   const h=strip(x,a,.01)[1]-f.p(0,0,0)[1],H=strip(x,b,.01)[1]-f.p(0,0,0)[1]
   f.detail.block(x,h,a,.081,1.144,.083,p.rail)
   for(const y of [.371,.733,1.127])f.detail.beam([x,h+y,a],[x,H+y,b],.043,p.rail,5)
  }
 }
}

export function charlestown(k){
 const college=k.stop.id==='ccmnl'
 const h=college?3.722:3.689
 siding(k)
 walls(k)
 hall(k,college)
 if(college){
  wing(k,-62.2,46.516,h)
  shelter(k,28.496)
  furniture(k,{height:h,names:[-49.11,-27.88,-7.976,14.644,41.012],
   board:[-44.182,-29.728,-4.68,20.629,31.791],sets:[-33.74,-19.624,3.156],finish:p.rail})
  campus(k)
 }else{
  wing(k,-62.88,-22.383,h)
  wing(k,22.383,62.88,h)
  bent(k)
  shelter(k,51.316)
  furniture(k,{height:h,names:[-56.846,-46.941,-29.782,30.47,54.257],
   sets:[-56.731,-32.984,38.191],board:[-56.9,-32.369,31.3,52.13],finish:0x9b6942})
  busway(k)
 }
}
