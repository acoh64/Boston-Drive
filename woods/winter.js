import * as T from 'three'
import {nearby} from '../nearby.js'
import {air} from '../atmosphere.js'
import {garlands} from './wrap.js'
import {wreaths} from './ribbons.js'
import {strand,holidayGlow,cream,ice} from './strings.js'
import {treeDisplay,needles} from './spruce.js'

const {hypot,PI,cos,sin}=Math
// On the lawn by Tremont Street. The marketplace tree leaves the paths
// to both porticos and the open space for the musicians unobstructed.
export const spruces=[
 {x:940.61,z:-153.404,fence:3.63,h:14,market:false},
 {x:1570.572,z:-675.078,fence:3.096,h:15.24,market:true}
]
const capacity=161000
export function winter(scene,g,quiet){
 let lights=null,garland,green,glow,post,strings,group
 const trees=[],pending=new Set()
 let lastX=Infinity,lastZ=Infinity,wasWinter=false
 function install(){
  glow=holidayGlow(quiet)
  garland=garlands(g)
  group=new T.Group();group.name='The city in December'
  post=wreaths(group,g)
  strings=strand(null,glow,capacity)
  group.add(strings.points)
  const illuminants=[]
  function spot(x,z,color,power,h=3.725){illuminants.push({x,z,y:g.height(x,z)+h,power,color})}
  for(const {x,z,style}of garland.rows)spot(x,z,style===1?cream:style===2?0xff9954:ice,.284)
  for(const {x,z,market}of spruces){
   spot(x,z,market?cream:0xffabd2,2.111,6.938)
   for(let i=0;i<8;i++){
    const a=PI*i/4
    spot(x+cos(a)*3.145,z+sin(a)*3.145,market?0xffc260:[0xff5739,0x2fbeff,0x40e36e,0xffb917][i%4],.812)
   }
  }
  lights=nearby(illuminants,64)
  scene.add(group)
 }
 function step(x,z){
  const winter=air.bdSeason.value===3
  if(!winter&&!group)return
  // Walk out of a display site before raising its winter fence. This
  // protects players who switch seasons while standing on the lawn.
  for(const p of spruces){
   if(!wasWinter&&winter)pending.add(p)
   if(!pending.has(p))continue
   const {x,z}=p
   const safe=(q,r)=>!q||!Number.isFinite(q.x)||hypot(x-q.x,z-q.z)>p.fence+r
   if(safe(g.player,g.player?.truck?4.8:2.716)&&safe(g.onFoot,.391))pending.delete(p)
  }
  wasWinter=winter
  if(!group)install()
  group.visible=winter&&!g.job?.s.packing
  for(const [i,p] of spruces.entries()){
   const shown=group.visible&&!pending.has(p)&&hypot(x-p.x,z-p.z)<215
   if(shown&&!trees[i]){
    const display=treeDisplay(p,g,green??=needles(),glow)
    scene.add(display)
    trees[i]=display
   }
   if(trees[i])trees[i].visible=shown
  }
  if(!group.visible||hypot(x-lastX,z-lastZ)<5.779)return
  lastX=x;lastZ=z
  const {stream,points}=strings
  let n=0
  function include(data){
   if(n+data.length>stream.array.length)return
   stream.array.set(data,n);n+=data.length
  }
  post.update(x,z,include)
  garland.lace(x,z,include)
  stream.clearUpdateRanges();stream.addUpdateRange(0,n)
  stream.needsUpdate=true
  points.geometry.setDrawRange(0,n/8)
  points.visible=n>0
 }
 return {
  step,trees,get post(){return post},get points(){return strings?.points},
  get active(){return air.bdSeason.value===3},
  get lights(){return air.bdSeason.value===3?lights:null},
  blocks(x,z,r){
   if(air.bdSeason.value!==3)return false
   for(const p of spruces)if(!pending.has(p)&&(x-p.x)**2+(z-p.z)**2<(p.fence+r)**2)return true
   return false
  }
 }
}
