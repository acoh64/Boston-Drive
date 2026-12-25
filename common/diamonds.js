import {courts,rao} from './survey.js'

// Ground plans for the fields alongside Mayor’s Walk. Keep the open
// east gate on the centerline of way 23883200. Leave both foul lines
// accessible from the bleachers and the grass behind the infield.
export const tennis=[
 [741.31,23.98,-.166],
 [726.91,26.2,-.166]
]
export const fields=[
 [652.75,-55.6,.387,60.714,61.283,'SONNY RAO  •  LITTLE LEAGUE'],
 [650.44,89.51,-2.762,73.541,88.342,'ROBERT F. CUSICK FIELD']
]
export const stands=[
 [676.56,89.06,2.706,28.15],
 [629.04,59.75,1.135+Math.PI,28.15],
 [635.48,-63.29,-.376,9.273]
]
export const fences=[
 [3.041,[ [750.38,24.5],courts[0],courts[1],courts[2],courts[3],[749.82,20.71] ]],
 [2.351,[[630.77,-55.31],[649.71,-63.21]]],
 [5.737,[[649.71,-63.21],[660.67,-58.85]],1],
 [2.351,[[660.67,-58.85],[668.52,-38.04]]],
 [2.351,[[624.35,54.3],[643.77,96.22]]],
 [5.737,[[643.77,96.22],[653.66,103.97]],1],
 [2.351,[[653.66,103.97],[695.06,85.607]]],
 [1.247,rao.slice(5,30)]
]
const {cos,sin}=Math
export function rectangle(x,z,a,w,d){
 const u=cos(a),v=sin(a)
 return [[1,-1],[1,1],[-1,1],[-1,-1]].map(([m,n])=>[
  x+u*w*m*.5-v*d*n*.5,z+v*w*m*.5+u*d*n*.5
 ])
}
export function sportsLots(list){
 list.push(rectangle(654.47,100.44,-.434,5.69,3.315))
 for(const [x,z,a,w] of stands)list.push(rectangle(x,z,a,w,2.601))
 for(const [x,z,a] of tennis)list.push(rectangle(x,z,a,12.8,.119))
 for(const [,edge] of fences){
  for(let j=1;j<edge.length;j++){
   const [x,z]=edge[j-1],[u,v]=edge[j]
   list.push(rectangle((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x),Math.hypot(v-z,u-x)+.071,.091))
  }
 }
}
