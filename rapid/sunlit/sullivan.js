import {paint as p} from './kit.js'
import {berth,layover,roadBands} from './transfers.js'

const sides=[-1,1]
const gold='#f7c132',black='#1d2222'
const chalk=0xdeddd2

// The main signed stops are from the Winter 2027 schedule. A6 is
// the arrival bay for terminating buses. A5 is reserved for shuttle use. At A3
// and B1 the bus front door meets the sheltered part of each sidewalk.
const stands=[
 ['A6',-33.9,-34.816,'','Arrivals'],
 ['A5',-10.37,-32.936,'','Shuttle'],
 ['A4',3.02,-32.897,'109','Linden Square'],
 ['A3',16.7,-32.816,'109','Harvard',true],
 ['A2',28.917,-35.103,'85 / 90','Ruggles • Davis'],
 ['A1',42.565,-35.837,'91','Central Sq',true],
 ['B4',-5.881,-50.981,'105','Malden',true],
 ['B3',25.675,-52.391,'95','West Medford|Arlington Ctr'],
 ['B2',70.259,-52.46,'92','Downtown',true],
 ['B1',41.46,-51.991,'93','Downtown',true],
 ['C4',-7.44,-63.827,'89','Davis',true],
 ['C3',26.014,-64.671,'101','Malden'],
 ['C2',52.029,-63.819,'85 / 90','Assembly',true]
]

function paving(k){
 const {band,island,crossing}=roadBands(k)
 // Paved entrances fan out to the berths. The parking aisle beyond
 // platform C and the return loop stay behind the boarding islands.
 const upper=a=>a< -19?-33.521+.195*(a+19):a<8.53?-33.521:-33.521-.116*(a-8.53)
 const asphalt=0x555653
 // Keep the transverse seams on the local grade. The DEM bows
 // several inches above the chord between the two outside curbs.
 const lane=i=>a=>-74.33+(upper(a)+74.508)*i/10
 for(let i=0;i<10;i++)band(-49,85,lane(i),lane(i+1),.046,asphalt,true)
 island(-39,84,upper,4.211)
 island(-29,80,a=>-53.065-.016*a,3.836)
 island(-38,78,a=>-65.726+.004*a,3.674)
 for(let j=0;j<12;j++){
  const a=j*9.163-29.831
  for(const b of [-43.74,-59.927,-71.256]){
   if(a<2&&a+4> -3)continue
   band(a,a+4.079,()=>b,()=>b+.14,.062,chalk)
  }
 }
 // Reflective ladder crossings connect the upper lobby to both
 // lower islands. Leave a gap each time a raised platform intersects.
 for(const [a,b] of [[-48.547,-33.681],[-61.69,-53.529],[-74.09,-66.172]]){
  crossing(-.743,a,b)
 }
}

export function busway(k){
 paving(k)
 for(const stop of stands)berth(k,stop)
 layover(k,11.388,-36.774,1,'109  HARVARD')
 layover(k,36.143,-56.013,1,'93   DOWNTOWN')
 layover(k,-12.76,-68.236,1,'89   DAVIS')
 // Steel awning and return rails at the meeting point of both busways.
 const g=k.frame(-.898,-30.342,k.ground(-.898,-30.342),-1)
 g.block(0,3.491,.091,24.632,.115,4.082,p.pewter,6)
 for(const t of sides){
  g.block(0,3.492,t*2.152,24.698,.261,.208,p.rail,6)
  k.strip(g,0,3.432,t*1.471,22.436,.122,.131,.581)
  g.block(10.98*t,-.343,0,.18,3.861,.177,p.rail)
  g.beam([t*10.98,2.839,0],[t*10.98,3.484,1.568],.072,p.pewter)
 }
 for(const x of [-10.453,-9.032,9.083,10.621]){
  g.detail.lathe(x,2.827,[[.074,-.418],[.073,.886],[.063,.954],[0,.954]],p.ochre,7)
 }
 const sign=g.move(5.762,0,2.228,0,-1)
 sign.block(0,2.593,0,4.423,.763,.138,p.coal)
 k.art.label('Lower busway','B1–B4     •     C2–C4',black,gold,245)(sign,0,2.627,.08,4.329,.69)
 k.art.label('Upper busway','A1–A6     •     Trains',black,gold,245)(sign.move(0,0,0,0,-1),0,2.627,.08,4.329,.69)
}
