import {bounds} from '../../roads.js'

const {abs,atan2,hypot,floor}=Math

// Survey coordinates are relative to the center of the stopped train.
// a increases towards Forest Hills or Bowdoin. b points to the right
// looking in that direction. Door normals point out toward the sidewalk.
// Solid rectangles exclude bridges, open bus bays and station forecourts.
export const plans={
 astao:{
  doors:{
   foley:[-74.14,26.79,-1,.026,.222],
   revol:[57.27,30.17,0,1,.262]
  },
  bodies:[[-73.96,-49.48,21.3,32.86,12.42],[52.83,61.65,13.06,30.03,10.74]]
 },
 sull:{
  doors:{main:[-1.77,-28.03,0,-1,.257]},
  bodies:[[-10.24,8.12,-27.92,-15.25,6.07]],
  clear:[[-49,85,-74,-14]]
 },
 ccmnl:{
  doors:{main:[70.73,-22.84,0,-1,.243]},
  bodies:[[64.3,76.17,-22.72,-15.67,5.41],[61.72,66.05,-30.42,-29.906,1.74]],
  clear:[[48,78,-53,-14]]
 },
 masta:{
  doors:{
   corridor:[-92.94,4.11,1,0,.152],
   main:[-61.92,3.82,-1,0,.217],
   side:[-45.9,-9.33,0,-1,.186]
  },
  bodies:[[-105.73,-93.07,1,10.66,6.64],[-61.8,-26.95,-9.22,8.94,9.78],
   [-61.88,-36.2,8.93,16.85,8.96],[-62.22,-43.84,16.78,81.28,21.04],
   [-63.76,-61.68,7.336,10.45,6.22],[-54.647,-51.171,-11.485,-9.18,5.86],
   [62.071,65.83,-14.74,-9.448,2.987],[62.071,65.83,9.448,14.74,2.987],
   ...[21.97,26.401,33.936,41.324,48.493,55.558,62.821,69.511,79.133].map(b=>[-63.549,-61.71,b-1.714,b+1.714,21.216])],
  clear:[[-65,-23,-13,19],[-109,-92,-2,13]]
 },
 rugg:{
  doors:{
   buses:[7.65,-35.953,1,0,.213],
   columbus:[8.87,-89.55,0,-1,.204],
   forsyth:[-56.85,24.7,0,1,.227],
   track2:[-282.48,-32.56,0,-1,.135],
   upper:[-36.73,17.27,0,1,.208]
  },
  bodies:[[-62.41,-48.65,10.11,24.56,11.42],[-48.68,-27.2,10.11,17.14,12.33],
   [-27.2,7.16,10.11,16.07,11.3],[-6.41,7.5,-40.66,-7.98,16.24],[-6.41,7.5,-57.69,-48.161,15.89],
   [-6.41,7.5,-69.34,-66.394,15.51],[-43.108,-33.784,-32.033,-29.283,7.89],
   [-35.674,-25.941,-52.64,-49.412,7.36],[-33.133,-30.269,-34.117,-31.415,8.88],
   [-10.67,-7.73,-52.656,-49.533,8.33],[84.89,89.014,-2.794,1.737,4.628],
   [1.56,14,-89.4,-70,7.46],[-285.47,-279.56,-32.45,-26.22,4.48],[-292.279,-285.47,-27.34,-27.073,3.459],
   [-279.56,-262.609,-27.34,-27.073,3.459],[-66.679,-46.952,22.466,24.552,9.753]],
  clear:[[-65,18,-70,25],[-96,-65,-67,-39],[-95,-64,9,26],
   [18,47,-63,-29],[47,105,-48,-35],[18,104,14,26]]
 },
 aport:{
  doors:{
   bremen:[-17.89,17.76,0,1,.248],
   buses:[16.77,-40.42,0,-1,.252]
  },
  bodies:[[-28.81,-8.7,8.18,17.62,8.02],[-8.7,14.4,8.21,13.64,6.46],
   [6.92,26.79,-40.3,-18.42,7.2],[-8.12,22.11,-18.42,-8.12,8.91]],
  clear:[[-33,30,-41,20]]
 }
}
export function site(path,stop){
 const {x,z,d}=stop,{dx:u,dz:v}=path.sample(d)
 const y=path.level(d)+path.layout.platformHeight
 const at=(a,b)=>[x+a*u-b*v,z+a*v+b*u]
 function local(X,Z){return [(X-x)*u+(Z-z)*v,(Z-z)*u-(X-x)*v]}
 function door(key){
  const [a,b,na,nb,pitch]=plans[stop.id].doors[key]
  const [x,z]=at(a,b)
  return {x,z,pitch,yaw:atan2(u*na-v*nb,v*na+u*nb)}
 }
 return {path,stop,x,z,d,u,v,y,at,local,door,plan:plans[stop.id]}
}

// Install the small number of footprint and sight-line queries in 40 m
// bins. No polygon searches run over the city when driving far from a stop.
export function reserveStations(g,detail,networks=g.rapid?.other){
 if(!networks||g.openStations)return
 const cell=x=>floor(x/40),key=(i,j)=>i+j*8192
 const bins=new Map(),spots=[]
 function add(s,coords,collision){
  const [a,b,l,r,height]=coords
  const p=[s.at(a,l),s.at(b,l),s.at(b,r),s.at(a,r)],box=bounds(p)
  if(collision)g.solids.add({p,...box,height},3.6)
  const row={s,a:a-1.42,b:b+1.42,l:l-1.42,r:r+1.42}
  for(let i=cell(box.l-2.1);i<=cell(box.r+2.1);i++)for(let j=cell(box.t-2.1);j<=cell(box.b+2.1);j++){
   const h=key(i,j)
   if(!bins.has(h))bins.set(h,[])
   bins.get(h).push(row)
  }
 }
 for(const {path,gates} of networks)for(const stop of path.stops){
  if(!stop.outdoor||!plans[stop.id])continue
  const s=site(path,stop)
  for(const bounds of s.plan.bodies)add(s,bounds,true)
  for(const bounds of s.plan.clear||[])add(s,bounds,false)
  for(const gate of gates.entrances){
   if(gate.id!==stop.id||!s.plan.doors[gate.key])continue
   spots.push([gate.x,gate.z])
   const point=s.door(gate.key)
   Object.assign(gate,point)
   spots.push([gate.x,gate.z])
   const [a,b,u,v]=s.plan.doors[gate.key]
   add(s,[a+Math.min(7*u,0),a+Math.max(7*u,0),b+Math.min(7*v,0),b+Math.max(7*v,0)],false)
  }
 }
 if(detail?.subway)detail.subway=detail.subway.filter(([x,z])=>!spots.some(([X,Z])=>abs(x-X)<10&&hypot(x-X,z-Z)<9.5))
 const prior=g.clearFixture
 g.clearFixture=(x,z)=>{
  const rows=bins.get(key(cell(x),cell(z)))
  if(rows)for(const row of rows){
   const [a,b]=row.s.local(x,z)
   if(a>=row.a&&a<=row.b&&b>=row.l&&b<=row.r)return true
  }
  return !!prior?.(x,z)
 }
 g.openStations=true
}

// For weather masks. [first, last, left, right, underside] in the same
// local system. The final number is height above the platform.
export const shelters={
 astao:[[-62.9,-41,-4.19,4.19,9.39],[-41,42,-4.33,4.33,3.76],[42,63,-4.19,4.19,9.39]],
 sull:[[-62.8,-22.38,-3.41,3.41,3.689],[-22.38,-10,-1.13,1.13,8.38],
  [-10,8,-15.9,4.04,5.16],[8,22.38,-1.13,1.13,8.38],[22.38,62.8,-3.41,3.41,3.689],
  [-62.88,-22.38,-11.96,-6.39,3.689],[-22.38,-10,-10.96,-8.68,8.38],
  [8,22.38,-10.96,-8.68,8.38],[22.38,62.88,-11.96,-6.39,3.689]],
 ccmnl:[[-62,46.52,-3.482,3.482,3.722],[47,64,-3.358,1.22,8.42],[64,76,-15.89,4.41,5.312]],
 masta:[[-64,-22,-9.22,9.22,4.54],[-22,49,-5.08,5.08,3.532],[62,66,-9.19,9.19,4.284]],
 rugg:[[-62,-17,-5.3,5.3,3.65],[-17,-6,-2.47,2.47,4.152],[-6,7.45,-9.19,9.19,4.186],
  [7.45,17.25,-2.47,2.47,4.152],[17.25,58,-5.3,5.3,3.65]],
 aport:[[-49,-29,-8.39,-3.59,3.532],[-49,-29,3.59,8.39,3.532],
  [-29,29,-8.39,8.39,9.89],[29,49,-8.39,-3.59,3.532],[29,49,3.59,8.39,3.532]]
}
