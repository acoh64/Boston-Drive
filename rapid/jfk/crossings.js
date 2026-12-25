import * as T from 'three'
import {batch} from '../../architectural.js'
import {interchange} from '../../bowker.js'
import {profile} from '../../decks.js'
import {lamp} from '../../spans.js'
import {redPath} from '../red.js'
import {recordPavement} from '../../ride/pavement.js'

const {max,min,ceil}=Math
const sides=[-1,1],cement=0xb0a89b,ash=0x81786d,steel=0x697677
const key='General Casimir Pulaski Skyway'
const skyway=[[3364,3.59],[3378,3.93,.02],[3451,7.09,.054],[3603,14.388,.011],[3713,14.829],[3873,14.46]]
const columbia=[[1714,4.7],[1732,5.35,.041],[1770,7.12,.052],[1823,10.18,.026],[1874,10.88],
 [1882,10.722,-.053],[1895,9.32,-.122],[1916,6.893,-.101],[1925,6.487,.034],[1939.4,6.996]]
// The two I-93 carriageways, Exit 14 and Columbia Road are all present
// in the street graph. Keep their directed edges, including every merge,
// and put them on decks instead of also paving over the running rails.
export function decksJFK(g,data){
 const r=data.roads
 if(r[13792]?.n!==key||r[13787]?.n!=='Columbia Road'||r[13785]?.p[0][0]!==1884.8)return
 const high=(d,n,x,z)=>profile(skyway,z)
 const low=(d,n,x,z)=>profile(columbia,x)
 const blend=(a,b,t)=>a+(b-a)*profile([[0,0],[1,1]],t)
 // Stay flush until the through movement and the slip road have
 // separated. Otherwise a driver following the circle or Exit 14 can
 // accidentally mount the overpass and encounter its side barrier.
 const express=(d,n,x,z)=>blend(g.height(x,z),high(d,n,x,z),(d-42)/40)
 const circle=(d,n,x,z)=>profile(columbia,max(x,1886+(x-1886)*.96+(3615-z)*.369))
 const ramp=(d,n,x,z)=>blend(low(d,n,x),profile([[3625,9.406],[3655,10.234,.033],[3773,14.54],[3854,14.63]],z),(z-3629)/19)
 const slip=(d,n,x,z)=>blend(high(d,n,x,z),blend(low(d,n,x),
  profile([[3377,3.84],[3482,6.34,.03],[3598,8.525,.024],[3618,9.1]],z),(3599-z)/36),(z-3397)/44)
 const main=interchange(g,r,key,[
  [[13778,13792],6.1,true,false,express],
  [[13793,13776],6.1,false,true,high],
  [[13651,13784],3.14,true,false,(d,n)=>profile([[0,4.63],[77,7.373,.066],[n,14.424]],d)]
 ])
 const cross=interchange(g,r,'Columbia Road',[
  [[13749,13760],5.484,true,false,low],
  [[13739,13772,13761],5.484,false,true,low],
  [[13787],6.609,false,false,low],
  [[13788,13752],5.484,false,true,low],
  [[13729,13789],5.484,true,false,circle],
  [[13657],3.089,false,true,slip],
  [[13785,13794,13783,13672],3.106,false,false,ramp]
 ])
 // The inbound exit and expressway flare from the same node. Either
 // arm can be entered during the first metres before the deck divides.
 for(const b of [main,cross]){
  const wall=b.wall
  b.wall=(x,z,r,walk)=>{
   if(x>1649&&x<1673&&z>3374&&z<3397&&(main.contains(x,z,-r)||cross.contains(x,z,-r)))return false
   return wall(x,z,r,walk)
  }
 }
 g.jfkDecks=[main,cross]
 ;(g.extraDecks??=[]).push(main,cross)
}

function support(g,f,p,y,w){
 // Leave the full right-of-way open below both highway spans, including
 // the Old Colony lead east of the Braintree platform.
 const q=redPath.project(p.x,p.z,13590)
 if(q.distance<12||q.side<0&&q.distance<43||q.d>14258&&q.d<14352&&q.distance<25)return false
 const h=g.nearest(p.x,p.z,s=>s.road!==p.road)
 if(h&&h.d<h.s.w+2.4)return false
 const spread=w>5?2.86:1.38
 f.block(0,-y-.36,0,2.4,.834,2*spread,ash,4)
 f.block(0,-y+.43,0,1.565,y-2.11,spread*1.09,cement,4)
 f.block(0,-1.898,0,2.188,.968,w*1.79,cement,4)
 for(const s of sides){
  f.block(0,-1.036,s*w*.754,.88,.13,.629,0x292c2e)
  f.beam([0,-2.82,s*spread*.276],[0,-1.719,s*w*.68],.572,cement,4)
 }
 g.addPost(p.x,p.z,spread*.629)
 return true
}

export function crossings(scene,g,B,group,mat){
 const pave=g.pavement?.road,surface=batch(T,pave?.mat||mat),tile=pave?.tile||8
 for(const deck of g.jfkDecks||[])for(const arm of deck.all){
  const {w,length:n,entry,exit,ids}=arm,id=ids[0]
  const avenue=deck.name==='Columbia Road'&&w>5,main=w>6&&!avenue,center=id===13787
  const tail=!entry&&!exit&&id===13785
  // Beyond the playable boundary, continue the two visible spans to
  // the far side of the tracks instead of leaving a bare edge in view.
  const lo=id===13793||tail?-128:0,hi=id===13778||id===13651?n+128:n
  function point(d,l,h=0){
   const a=arm.sample(d,l,1.58)
   const y=d<0||d>n?arm.grade(d<0?arm.points[0].x:arm.points.at(-1).x,d<0?arm.points[0].z:arm.points.at(-1).z,d<0?0:n)
    :arm.grade(a.x,a.z,d)
   return [a.x,y+h,a.z]
  }
  let last=-12
  const samples=[lo]
  for(const end of [0,...arm.points.slice(1).map(p=>p.d),hi]){
   const start=samples.at(-1),steps=ceil((end-start)/(id===13729||id===13788?1.861:3.8))
   for(let j=1;j<=steps;j++)samples.push(start+(end-start)*j/steps)
  }
  for(let i=1;i<samples.length;i++){
   const d=samples[i-1],D=samples[i],mid=(d+D)*.5
   const p=arm.sample(mid),y=point(mid,0)[1],rise=y-g.height(p.x,p.z)
   const frame=B.frame(p.x,p.z,p.dx,p.dz,y)
   function strip(l,r,a,b,color,finish=0,gain=1){
    const pts=[point(d,l,a),point(d,r,b),point(D,r,b),point(D,l,a)]
    B.poly(pts,color,finish,[0,0,(r-l+b-a)*.41,0,(r-l+b-a)*.41,(D-d)*.41,0,(D-d)*.41],gain)
   }
   const w0=w+.181
   // Near the circle the outer kerb reaches the ground first. Sample the
   // wheel paths as well as both edges across the change of crossfall.
   const bands=id===13729||id===13788?4:1
   for(let j=0;j<bands;j++){
    const l=w0*(2*j/bands-1),r=l+2*w0/bands
    const pad=[point(d,l,.012),point(d,r,.012),point(D,r,.012),point(D,l,.012)]
    recordPavement(deck,pad)
    surface.poly(pad,pave?0xffffff:0x55585b,0,pad.flatMap(([x,,z])=>[x/tile,z/tile]))
   }
   strip(-w0,w0,-.345,-.345,0x777067,4,.65)
   if(center){
    for(const z of [-.126,.126])strip(z-.069,z+.069,.038,.038,0xf5b329)
   }else if(w>4&&i%3===0){
    for(const z of main?[-1.949,1.949]:[0])strip(z-.069,z+.069,.039,.039,0xe3dfd1)
   }
   for(const s of sides){
    const l=s*w,v=s*w0,a=arm.sample(mid,v,1.52)
    const open=deck.best(a.x,a.z,arm,Infinity)?.gap>-.594||
     entry&&mid<6.5||exit&&mid>n-6.5
    strip(v,v,-.35,.012,cement,4)
    if(rise<1.94){
     strip(v,v,-2.47,-.349,ash,4)
    }else{
     for(const m of w>4?[.254,.855]:[.714]){
      const k=l*m
      strip(k,k,-.939,-.34,steel,6,.733)
      strip(k-.185,k+.185,-.947,-.947,0x4a5352)
     }
     frame.block(0,-.923,l*.856,.085,.58,.257,steel)
    }
    if(open||rise<.34)continue
    const edge=avenue?.865:.316
    strip(l-s*(edge+.073),l-s*(edge-.073),.038,.038,s<0&&!center?0xfac349:0xe7e6dc)
    const walk=avenue&&p.x>1829&&p.x<1879
    if(walk){
     const lip=l-s*.622,outer=l+s*1.487
     strip(lip,outer,.14,.14,0xc9c1af,4)
     strip(lip,lip,.012,.14,0xa9a198)
     strip(outer,outer,-.313,.142,cement,4)
     strip(outer-s*.271,outer,-.308,-.308,ash)
     if(s<0&&p.x>1840&&p.x<1849||s>0&&p.x>1873&&p.x<1879)continue
     strip(outer,outer,1.248,1.339,steel)
     strip(outer,outer,.352,.426,steel)
     frame.block(0,.14,outer,.141,1.197,.136,steel)
     for(let j=0;j<14;j++){
      const t=d+(D-d)*j/14
      B.poly([point(t,outer,.377),point(t+.056,outer,.377),point(t+.056,outer,1.28),point(t,outer,1.28)],steel)
     }
    }else{
     strip(l-s*.166,l-s*.166,.01,.31,cement,4)
     strip(l-s*.166,l-s*.068,.309,.503,0xd3cdc1)
     strip(l-s*.068,l-s*.068,.502,.862,cement,4)
     strip(l-s*.068,v,.861,.861,0xbfb8af)
     strip(v,v,.009,.861,0x9e978e,4)
    }
    if(i%4===0&&!walk)frame.block(0,.859,l,.154,.059,.078,s<0?0xffbe33:0xfbf8cf,32)
    if(i%12===5&&s===1&&mid>8&&mid<n-8&&!walk){
     frame.block(0,.75,l,.267,.426,.251,ash)
     frame.beam([0,.93,l],[0,8.67,l],.084,steel,6)
     frame.beam([0,8.63,l],[0,9.567,l-1.56],.077,steel,6)
     frame.block(0,9.412,l-1.831,.36,.175,1.131,0x505a5d)
     frame.block(0,9.365,l-1.891,.305,.063,.947,0xffefcd,16)
     lamp(scene,frame.p(0,9.346,l-1.89),1.01,0xffda98,y)
    }
   }
   if(rise>3.68&&mid-last>25.13&&mid<hi-5.4&&mid>lo+4){
    const seg=g.nearest(p.x,p.z,s=>s.bridge===deck)
    p.road=seg?.s.road
    if(support(g,frame,p,rise,w))last=mid
   }
  }
 }
 if(g.jfkDecks){
  const road=surface.mesh('Columbia Road and the Southeast Expressway · asphalt')
  road.castShadow=false;group.add(road)
 }
}
