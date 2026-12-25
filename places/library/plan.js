import {floorPlan} from '../space.js'

// Same datum, bearing, door and eight exterior treads as copleyLibrary.js.
// Local x increases towards Boylston, depth increases towards the courtyard.
const {abs,atan2,cos,sin,PI,hypot,min,max}=Math
const angle=atan2(-64.4,176.2),c=cos(angle),s=sin(angle)
export const floorY=7.14,axis=7.73,radius=6.48,apse=26.74
export const mainRun=[14.02,21.94],turn=[2.15,4.31],upperRun=[21.94,17.32]
export const stairY=3.74,turnY=4.76
export const desks=[]
for(const side of [-1,1])for(let i=0;i<8;i++)for(const row of [-1,1]){
 desks.push({x:side*(2.52+i*2.955),d:axis+row*2.99,side,row,i,n:desks.length+1})
}
function threshold(a,d){
 if(d>0||d< -7.986||abs(a)>13.21)return
 for(let i=7;i>=0;i--)if(-d<7.9165-.629*i&&abs(a)<13.21-.205*i)return -.156*(7-i)
}

const spec={
 id:'library',name:'Boston Public Library',district:'Back Bay',
 address:'700 Boylston St',street:'Dartmouth Street',short:'Dartmouth St',
 x:-192.8-28.714*c-53.169*s,z:434.4-28.714*s+53.169*c,y:4.712,yaw:PI/2-angle,
 outside:[0,-3],start:[0,3.01],pitch:.146,exit:[0,1.76,0,0],leave:'Exit to Dartmouth St',
 color:'#65d6ae',longWalk:true,pace:3.32,radius:5.95,range:12,threshold,
 tag:'Bates Hall, marble lions & Lost Volumes',upstairs:'Bates Hall  ·  Boston Public Library'
}
function mirror(fixtures,l,r,t,b,low=false){
 fixtures.push([l,r,t,b,low],[-r,-l,t,b,low])
}
const lobby=[]
for(const d of [5.71,9.94])mirror(lobby,1.86,3.27,d-.73,d+.73)
mirror(lobby,2.15,7.9,13.27,19.72)
mirror(lobby,2.15,4.54,19.71,21.94)
mirror(lobby,7.093,7.9,19.71,21.94)
const lower=floorPlan({...spec,limits:[-7.47,7.47,1.69,25.27],fixtures:lobby,
 stations:[
  ['lions','Marble lions',0,23.54,-3.1,20.63,'look'],
  ['mosaic','Zodiac floor',-4.14,6.96,0,7.32,'star']
 ]})

const furniture=[[-4.54,4.54,16.69,21]]
mirror(furniture,7.47,34,13.36,21)
mirror(furniture,1.06,7.5,13.36,14.79)
mirror(furniture,7.093,7.5,16.69,21)
for(const {x,d} of desks)furniture.push([x-1.215,x+1.215,d-1.868,d+1.868,true])
for(const [start,end] of [[1.8,6.53],[8.93,13.66]])mirror(furniture,25.86,26.96,start,end)
for(const sign of [-1,1])for(let j=0;j<7;j++){
 const d=axis+sign*j*.801
 const boundary=apse+Math.sqrt(max(0,5.42**2-((j+1)*.801)**2))
 const end=d+sign*(j===6?.863:.802)
 mirror(furniture,boundary,34,min(d,end),max(d,end))
}
const upper=floorPlan({...spec,limits:[-32.17,32.17,2.13,20.28],fixtures:furniture,
 stations:[
  ['bates','Bates Hall',0,axis,-25,axis,'look'],
  ['hunt','Lost Volumes',0,10.72,2.52,10.72,'trophy'],
  ['read','Read a book',-2.52,8.36,-2.52,10.72,'seat'],
  ['clock','Oak clocks',23.66,axis,26.42,axis,'look']
 ]})
const floors=[lower,upper]
for(const [i,f] of floors.entries())for(const p of f.menu)p.level=i
const menu=[...upper.menu.slice(0,2),lower.menu[0],...upper.menu.slice(2,-1),lower.menu[1],lower.door]

// Both side flights have a short overlap between the two walk meshes.
// Keep the return path on the nearer flight, even from the middle of a step.
function levelAt(a,d,old=0){
 if(abs(a)>=turn[1]&&d>18&&d<21.94)return d<20?1:0
 return old
}
const ramp=(x,[a,b])=>min(1,max(0,(x-a)/(b-a)))
function height(a,d,level){
 const x=abs(a)
 if(level&&d<=upperRun[1])return floorY
 if(d<=mainRun[0])return 0
 if(x<=turn[0])return ramp(d,mainRun)*stairY
 if(x<turn[1])return stairY+ramp(x,turn)*(turnY-stairY)
 return turnY+ramp(d,upperRun)*(floorY-turnY)
}
function floor(X,Z,level=0){
 const {a,d}=lower.local(X,Z)
 return spec.y+height(a,d,level)
}
function between(a,d){
 return d>mainRun[0]&&d<mainRun[1]&&(abs(a)<=turn[0]||d>upperRun[1])||
  d>=mainRun[1]&&abs(a)>turn[0]&&abs(a)<turn[1]
}
function climbing(a,d,target){
 if(d>=mainRun[1])return abs(target.a)-abs(a)
 return abs(a)<=turn[0]?target.d-d:d-target.d
}
function route(from,to){
 const i=from.level||0,j=to.level||0
 const path=(a,b,k)=>floors[k].route(a,b).map(p=>p.level==null?{...p,level:k}:p)
 if(i===j)return path(from,to,i)
 let best=[],minCost=Infinity
 for(const side of [-1,1]){
  const a=5.93*side
  const gates=[20.19,19.81].map((d,level)=>({...lower.world(a,d),level}))
  const first=path(from,gates[i],i),last=path(gates[j],to,j)
  if(!first.length||!last.length)continue
  const candidate=[...first,gates[j],...last]
  let prev=from,cost=0
  for(const p of candidate){cost+=hypot(p.x-prev.x,p.z-prev.z);prev=p}
  if(cost<minCost){minCost=cost;best=candidate}
 }
 return best
}
export const plan={...lower,menu,route,floors,floor,levelAt,between,climbing,
 flight:{run:mainRun[1]-mainRun[0],rise:floorY},above:floorY,
 free:(a,d,eye=false,i=0)=>floors[i].free(a,d,eye)}
