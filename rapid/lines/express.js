import {profile} from '../../decks.js'

// Extend the two Zakim approaches, preserving a single collision surface
// along each connected freeway instead of switching by nearest XY. The
// northbound and southbound centrelines substantially overlap on the map.
export function northernExpressway(g,roads,spine,main,rise,ramp){
 if(roads[9163]?.p[0][0]!==-277.1||roads[9179]?.p[0][0]!==-134.5||
    roads[9987]?.p[0][0]!==655.7||roads[9185]?.n!=='Leverett Connector')return
 const lower=[[-2260,5.46],[-2187,8.345,.061],[-2090,12.242],[-1898,12.156],
  [-1455,11.845],[-1150,11.871],[-866,12.537],[-540,12.194],[-391,12.069,.007],[-368,12.46,.041]]
 const upper=[[-2259,5.44],[-2168,11.878,.086],[-2051,19.437],[-1847,19.21],
  [-1455,18.908],[-1150,19.352],[-860,19.593],[-501,19.312],[-387,19.091],[-292,17.44],
  [-252,main(0,0,...spine.point(-252)),.053]]
 function grade(level){
  return (d,n,x,z)=>{
   const k=spine.dist(x,z)
   return k>level.at(-1)[0]?main(d,n,x,z):profile(level,k)
  }
 }
 const down=grade(lower),up=grade(upper)
 // Keep the HOV lane and the slip roads level with through traffic until
 // their barriers have diverged. The existing approaches south of the
 // river retain their exact elevations and surface junctions.
 const link=(d,n,x,z)=>{
  const k=spine.dist(x,z)
  const s=profile([[-1685,1],[-1514,0]],k)
  return s*up(d,n,x,z)+(1-s)*down(d,n,x,z)
 }
 const south=ramp('I-93 South · lower deck',[
  [[9166,9167,9174,9169,9170,9171,9172,9975],6.233,true,false,down],
  [[9971,9974,9923],8.948,false,true,down],
  [[9163,9164,9969],3.029,true,false,down],
  [[9173],3.265,false,false,down],
  [[9165,9168,9175,9979],2.665,false,true,rise(down,0,194)],
  [[9990,9973],5.763,true,false,rise(down,213,0)]
 ])
 const north=ramp('I-93 North · upper deck',[
  [[9918,9988],8.867,true,false,up],
  [[9987,9178,9184,9180,9183,9179,9182],6.226,false,true,up],
  [[9425,9967,9985],5.181,true,false,rise(up,96,0)],
  [[9986,9177],3.076,false,false,up],
  [[9989],5.994,false,true,rise(up,0,218)],
  [[9991,9185,9181],2.658,true,false,rise(link,194,0)],
  [[9176],3.072,false,true,rise(up,0,285)]
 ])
 // The lower deck camera must remain under the transverse girders even
 // when a box truck follows closely or the player orbits over the roof.
 for(const b of [north,south]){
  b.express=true
  b.upper=b===north
 }
 south.chaseLimit=4.134
 return [south,north]
}
