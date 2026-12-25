// Metres right and back from the shop datum. The two party walls
// drift almost a metre between the street and the far book bin.
const {abs,cos,sin,PI}=Math
export const left=d=>5.45+.035*d
export const right=d=>12.54+.038*d
export const back=19.35
export const shelfDepth=.408,top=2.306
export const cabinet=[
 {side:1,wall:left,from:1.35,to:18.45},
 {side:-1,wall:right,from:1.02,to:17.96}
]
export const width=1.052,depth=.573
// The first two carts face out. The others run along the alley, leaving
// transverse paths between groups and a continuous walk down the middle.
export const trucks=[
 [7.47,.97,5,-.068],[10.63,1.38,3,.081]
]
const turn=PI*.5
for(const [side,rail,d0] of [[1,7.66,2.097],[-1,10.46,2.506]]){
 for(let i=0;i<11;i++){
  const j=trucks.length
  trucks.push([rail+.073*sin(9*j)+.052*i,d0+i*1.177+1.289*Math.floor((i+1)/4),
   i<3?(side>0?5:3):i<7?3:1,side*turn+.031*cos(7*j)])
 }
}
export const finds=[
 {id:'five', a:7.47,d:.013,A:7.47,D:.97,price:5},
 {id:'three',a:10.63,d:.41,A:10.63,D:1.38,price:3},
 {id:'one',  a:9.15,d:12.914,A:trucks[9][0],D:trucks[9][1],price:1}
]
export const readers=[
 [11.57,7.62,-1.53],[7.10,11.58,1.5]
]
// Report physical footprints. Clearance belongs to the game's walker.
export const obstacles=trucks.map(([a,d,,theta])=>{
 const c=abs(cos(theta)),s=abs(sin(theta))
 const x=(width*c+depth*s)*.5,z=(width*s+depth*c)*.5
 return [a-x,a+x,d-z,d+z]
})
for(const {side,wall,from,to} of cabinet)for(let i=0;i<4;i++){
 const t=from+i*(to-from)/4,b=t+(to-from)/4
 const outer=wall(side>0?t:b),inner=wall(side>0?b:t)+shelfDepth*side
 obstacles.push(side>0?[outer,inner,t,b]:[inner,outer,t,b])
}
for(const [a,d] of readers)obstacles.push([a-.217,a+.217,d-.25,d+.25])
obstacles.push([6.11,13.27,18.56,19.34])
