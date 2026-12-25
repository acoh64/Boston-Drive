// The four headhouses above the underground garage. These replace
// featureless city blocks without changing any of the door setbacks.
import {site} from '../publicWorks.js'
import {ink,rect} from '../panels.js'
import {turn,hip,limestone,granite,iron,pavement} from './masonry.js'

const {cos,sin,PI}=Math
const green=0x31544a,blue=0x66878a,oxide=0x758177
const marble=0xbdb7aa,seal=0x27403d

function signs(art){
 return art.plate('Common Garage',489,79,(c,w,h)=>{
  rect(c,0,0,w,h,'#792524')
  rect(c,6,6,h-12,h-12,'#244062')
  ink(c,'P',h*.51,h*.504,53,48,'#fff7df')
  ink(c,'BOSTON COMMON GARAGE',(h+w)/2,h*.538,0,w-h-23,'#fdf3da','bold 31px Arial')
 })
}

function bay(B,f,sign,w,d,door,octagon=false){
 const q=turn(B,f,0,d)
 const n=octagon?1:3,l=(w-.343)/n
 for(let j=0;j<n;j++){
  const x=(j+.5-n/2)*l
  q.block(x-l/2,-.254,-.019,.419,3.478,.412,limestone,4)
  q.block(x-l/2,-.275,-.019,.529,.887,.516,granite,4)
  q.block(x-l/2,2.863,-.019,.535,.244,.546,marble,4)
  const open=door&&j===(n-1)/2
  if(!open){
   q.block(x,-.321,-.051,l-.289,1.054,.221,marble,4)
   q.block(x,.734,-.052,l-.241,.101,.266,limestone)
  }
  const y=open?-.137:.821
  q.panel(x,y,.007,l-.335,3.063-y,octagon?0x89a4aa:blue,11)
  for(const s of [-1,1])q.block(x+s*l*.425,y,.062,.062,3.014-y,.072,seal)
  q.block(x,2.274,.053,l-.361,.113,.079,green)
  q.block(x,y,.072,.075,2.97-y,.097,seal)
  if(open){
   sign(q,0,2.477,.248,octagon?3.376:3.483,.491)
   for(const s of [-1,1]){
    q.block(s*.136,.991,.137,.028,.415,.091,granite)
    q.block(s*.551,1.025,.103,.906,.068,.073,green)
   }
  }else if(!octagon){
   for(let i=1;i<=5;i++)if(i!==3){
    const X=x+(i-3)*l*.143
    q.block(X,.828,.039,.035,2.166,.044,green)
   }
   q.block(x,1.117,.041,l-.375,.064,.053,green)
  }
 }
 q.block(0,3.065,-.08,w+.176,.276,.613,granite,4)
 q.block(0,3.329,-.033,w+.304,.121,.743,limestone)
}

function square({B,g,scene},sign,x,z,a,w,d,doors){
 const C=site(B,g,x,z,a),f=C.ground(0,0)
 f.block(0,-.411,0,w-.111,3.656,d-.111,seal)
 for(let i=0;i<4;i++){
  const q=turn(B,f,0,0,i*PI/2)
  const open=doors.includes(i)
  const depth=(i%2?w:d)/2
  bay(B,q,sign,i%2?d:w,depth,open)
  if(open)C.light(scene,-sin(i*PI/2)*(depth+.25),cos(i*PI/2)*(depth+.25),2.181,0xffe4b6,.237)
 }
 hip(B,f,w+.957,d+.957,3.567,1.271,oxide,green,.073,1.072)
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[u*(w*.5+.904),v*(d*.5+.917)])
 C.surface(corners,0xb8ae9f,5,.024,2.691)
 pavement(g,corners.map(p=>C.world(...p)))
}

function octagonal({B,g,S,scene},sign){
 const x=660.88,z=-93.85,f=S.ground(x,z)
 const q=turn(B,f,0,0,.003)
 q.lathe(0,0,[[4.856,-.729],[4.856,3.41]],seal,8)
 for(let j=0;j<8;j++){
  const a=PI*(j+.5)/4,r=turn(B,q,0,0,a)
  bay(B,r,sign,3.975,4.621,!(j%2),true)
  r.block(0,4.263,2.092,1.786,.642,.071,seal)
  r.panel(0,4.292,2.134,1.642,.576,0x9aadad,11)
  r.block(0,4.297,2.14,.061,.583,.043,iron)
  r.beam([0,5.561,0],[.956,4.944,2.319],.031,green)
 }
 q.lathe(0,0,[[5.562,3.399],[5.562,3.494,green],[2.131,4.455],[2.089,4.887,green],
  [2.49,4.891],[2.528,4.994,green],[.108,5.571]],oxide,8)
 for(const s of [-1,1])S.light(scene,x+s*1.887,z+s*4.482,2.674,0xffe4c9,.32)
 const edge=Array.from({length:8},(_,i)=>[x+7.344*cos(i*PI/4),z+7.344*sin(i*PI/4)])
 S.surface(edge,0xb9b2a8,5,.023)
 pavement(g,edge)
}

export function garages(ctx){
 const sign=signs(ctx.art)
 square(ctx,sign,600.55,-241.29,-.401,8.841,8.877,[2,3])
 square(ctx,sign,523.19,-208.53,-.367,8.176,8.461,[2,3])
 square(ctx,sign,566.17,-84.25,-.409,9.187,9.301,[0,1])
 octagonal(ctx,sign)
}
