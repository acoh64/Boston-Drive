import {pond} from './survey.js'
import {pondY} from './plan.js'
import {turn,hip,label,granite,limestone,iron,brass,patina,ivory,offsetLoop,pavement} from './masonry.js'
import {seasons} from './seasons.js'

const {PI,cos,sin}=Math
const green=0x214841,mint=0x397169,cream=0xf6f0e1,leaf=0x618a73,glass=0xbac8c2

function coping({B,g}){
 const edge=offsetLoop(pond,3.21)
 pavement(g,edge)
 const rings=[[0,-.13],[0,.046],[.053,.072],[.449,.072],[.498,.033],[1.59,.026],[3.21,.021],[3.21,-.079]]
 const colors=[0x989187,0xeadfce,limestone,granite,0xc8bfb2,0xcabfb0,granite]
 const bands=rings.map(([step,y])=>offsetLoop(pond,step).map(([x,z])=>[x,pondY+y,z]))
 for(let i=0;i<pond.length;i++)for(let k=0;k<bands.length-1;k++){
  const j=(i+1)%pond.length,a=bands[k],b=bands[k+1]
  const q=[a[i],a[j],b[j],b[i]]
  B.poly(q,colors[k],4,q.flatMap(([x,,z])=>[x*.55,z*.55]),k===2||k===4||k===5?[.85,.94,1,.973]:1)
  if(i%2===0&&k===2){
   const [x,y,z]=a[i],[X,,Z]=b[i]
   B.poly([[x,y+.002,z],[X,y+.002,Z],[X+.021,y+.002,Z+.009],[x+.021,y+.002,z+.009]],0x756c61)
  }
 }
}

function doors(f,x,z,w,units,y=0){
 f.block(x,y,z,w+.146,2.667,.148,green)
 for(let k=0;k<units;k++){
  const X=x+w*((k+.5)/units-.5)
  f.panel(X,y+.268,z+.088,w/units-.075,1.844,glass,11)
  f.panel(X,y+2.202,z+.088,w/units-.075,.353,glass,11)
  f.block(X,y+.926,z+.11,w/units-.046,.062,.102,green)
  f.block(X+(k%2?-1:1)*(w/(2*units)-.143),y+.883,z+.156,.042,.44,.082,brass)
  f.block(X,y+.081,z+.077,w/units-.073,.154,.032,leaf)
 }
}

function picnic(B,f){
 for(const s of [-1,1]){
  for(const d of [-1,1])f.beam([s*.7,.73,d*.247],[s*.7,.031,-d*.61],.051,green)
  f.block(s*.7,.38,0,.079,.079,1.814,green)
  f.block(0,.452,.751*s,2.086,.059,.303,0x9e6640)
 }
 for(let j=-1;j<=1;j++)f.block(0,.728,.24*j,2.112,.074,.223,0xbc8359)
 const [x,y,z]=f.p(0,.809,0)
 f.beam([0,.791,0],[0,2.765,0],.021,iron)
 for(let i=0;i<8;i++){
  const p=t=>f.p(1.232*cos(PI*t/4),2.299,1.232*sin(PI*t/4))
  const q=p(i),r=p(i+1)
  B.poly([q,r,[x,y+2.044,z]],i%2?0xd8dec9:0x205041)
  B.poly([q,r,[r[0],r[1]-.125,r[2]],[q[0],q[1]-.125,q[2]]],green)
 }
}

function pavilion({B,S,art,scene,g}){
 const x=766.56,z=-210.02,a=PI+.2473
 const f=S.ground(x,z,cos(a),sin(a))
 const {block,lathe}=f
 const floor=[[-14.963,-5.8],[14.963,-6.6],[15.72,9.456],[-16.609,9.453]].map(([x,z])=>{
  const [u,,v]=f.p(x,0,z)
  return [u,v]
 })
 S.surface(floor,0xb1a99c,5,.016,2.81);pavement(g,floor)
 S.clear((u,v)=>Math.abs(u-765.68)<1.011&&Math.abs(v+215.5)<.951)
 block(0,-.258,0,9.348,3.931,9.343,0xcbbfa4,5)
 block(0,.096,0,9.428,.661,9.429,0xb8aa90,5)
 block(0,.722,0,9.553,.112,9.523,cream)
 // A tall central hall above the two low open vendor wings.
 block(0,3.519,0,9.342,.434,9.586,green)
 block(0,3.882,0,9.614,.14,9.832,ivory)
 block(0,3.959,0,9.932,.143,10.037,mint)
 hip(B,f,10.609,10.61,4.25,3.365,patina,0x39645d,.271,.46)
 lathe(0,0,[[.181,7.56],[.166,7.825],[.041,7.88],[.042,8.573],[.1,8.603],[0,8.717]],brass,10)
 for(const s of [-1,1]){
  const wing=turn(B,f,8.346*s,0)
  wing.block(0,-.254,-.161,7.225,3.19,6.135,0xbdb49f,5)
  wing.block(0,.022,-.164,7.324,.771,6.29,0xa69d87,5)
  wing.block(0,.714,-.154,7.483,.154,6.449,cream)
  wing.block(0,2.763,0,7.477,.214,7.462,green)
  wing.block(0,2.966,0,7.859,.133,7.573,cream)
  hip(B,wing,8.243,8.249,3.227,1.361,patina,0x39645d,.041,.48)
  const side=turn(B,f,12.004*s,0,-PI/2*s)
  for(let k=-1;k<=1;k++){
   side.panel(k*1.775,1.006,.04,1.638,1.567,glass,8)
   side.block(k*1.775,1.811,.056,1.632,.093,.041,green)
  }
  for(let k=-1;k<=1;k++){
   const q=k*3.233
   wing.lathe(q,3.415,[[.252,.027],[.242,.247],[.186,.294],[.139,2.447],[.181,2.539],[.192,2.695],[.261,2.788]],cream,10)
   wing.block(q,2.632,3.413,.505,.142,.495,ivory)
  }
  for(let i=0;i<5;i++){
   const p=1.139*(i-2)
   wing.block(p,.838,2.991,1.107,1.531,.093,green)
   wing.panel(p,.968,3.048,1.017,1.266,glass,11)
   wing.block(p,1.804,3.137,1.103,.047,.064,mint)
  }
  wing.block(0,.946,3.138,5.94,.074,.536,granite)
  wing.block(0,2.262,3.018,6.062,.461,.121,green)
  label(art,s===-1?'FROG POND CAFÉ':'FROG POND',369,55)(wing,0,2.299,3.086,3.507,.393)
  doors(turn(B,wing,0,-3.24,PI),0,.028,4.659,4)
  // A small row of outdoor café tables just beyond either wing.
  for(let i=0;i<2;i++){
   const table=turn(B,f,13.89*s,i*3.39+.063,.089*s)
   picnic(B,table)
   const [X,,Z]=table.p(0,0,0)
   S.post(X,Z,.959)
  }
  for(const u of [-1,1]){
   const X=s*4.386,Z=u*4.683
   block(X,.016,Z,.651,3.544,.503,limestone,5)
   block(X,3.385,Z,.793,.179,.671,ivory)
   block(X,.041,Z,.768,.507,.583,granite)
  }
 }
 for(const back of [false,true]){
  const q=back?turn(B,f,0,0,PI):f
  doors(q,0,4.709,3.931,4)
  for(const s of [-1,1]){
   doors(q,3.086*s,4.713,1.642,2)
   q.block(s*2.11,.026,4.961,.186,2.843,.183,green)
   q.block(s*2.11,2.353,5.09,.205,.331,.156,0xffe2a3,16)
   q.block(s*3.791,2.577,5.026,.081,.51,.069,green)
   q.block(s*3.791,2.587,4.993,.088,.094,.551,green)
  }
  q.block(0,2.797,4.911,8.265,.722,.202,green)
  q.block(0,2.802,4.987,8.283,.079,.13,brass)
  for(let k=-5;k<=5;k++)q.block(k*.699,3.527,5.021,.126,.146,.302,cream)
  label(art,'FROG POND PAVILION',697,75,'#254239','#fff2c5','bold 46px Georgia')(q,0,2.887,5.026,7.294,.598)
  for(let j=0;j<39;j++){
   q.block((j-19)*.259,3.924,5.273,.051,.057,.058,0xffdd8c,16)
  }
 }
 for(const X of [-8.31,0,8.31]){
  const [u,,v]=f.p(X,0,4.99)
  S.light(scene,u,v,2.689,0xffe1b7,.56)
 }
}

export function frogPond(ctx){
 coping(ctx)
 pavilion(ctx)
 seasons(ctx)
}
