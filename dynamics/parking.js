// Desktop integration check for Snow Emergency. Run the live parking and
// moving-plow logic with the rendered curb profiles and independent struts.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group} from 'three'
import {disposeObject} from '../raceMarks.js'
import {snow} from '../jobs/snow.js'
import {snowGrid} from '../jobs/snowGrid.js'
import {offset} from '../jobs/common.js'
import {rims} from '../streets/rim.js'
import {streetPits} from '../potholes.js'
import {coverPlates} from '../surface/iron.js'
import {physics,spawn} from '../sim.js'

const dt=.01
function attempt(g,seed,q,pulse){
 const p=g.player={dist:0,wheel:0}
 const job=snow(g,p,seed),root=new Group()
 g.onImpact=job.impact
 job.begin({root})
 const {s}=job
 // Let the oncoming plow pass before approaching the open space.
 Object.assign(p,job.start)
 for(let i=0;i<3000&&s.trucks.some(t=>Math.hypot(t.body.x-q.x,t.body.z-q.z)<52);i++)job.step(dt)
 const start=offset(q,-2.493,6.514)
 spawn(p,g.nearest(start.x,start.z,null,true))
 Object.assign(p,start)
 g.locateDeck(p)
 g.ride.reset()
 g.rim.update(p.x,p.z)
 let immersion=0,hit
 for(let i=0;i<548&&!s.done;i++){
  const t=i*dt
  const cmd={turn:t<1.223?-1:t<2.705?1:0,brake:t<pulse,hand:t>=2.705}
  hit=physics(p,cmd,g,dt)
  if(hit)break
  immersion=Math.max(immersion,...g.ride.powder)
  job.step(dt,cmd)
 }
 disposeObject(root)
 if(!hit&&s.done==='win'&&s.near&&!s.bumps&&!s.clips)return immersion
}

export function winterParking(g,scene){
 const b=gunzipSync(readFileSync(new URL('../dist/curbs.bin',import.meta.url)))
 g.weather={snow:1,wet:0}
 g.rim=rims(scene,g,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 g.damageField=streetPits(g)
 g.covers=coverPlates(scene,g)
 const layouts=new Map()
 for(let i=0;i<640;i++){
  const seed=(i*5377)%65536,grid=snowGrid(g,seed)
  const q=grid.bays[grid.answer],key=q.x+','+q.z
  if(!layouts.has(key))layouts.set(key,{seed,q})
 }
 let clean=0,banks=0,peak=0
 for(const {seed,q} of layouts.values()){
  // Same maneuvers as the base game test. Vary just the length of the
  // initial reverse pulse to accommodate grades and curb heights.
  for(const pulse of [1.143,1.09,1.055,1.012,1.17,.99,.96]){
   const depth=attempt(g,seed,q,pulse)
   if(depth===undefined)continue
   if(depth>.01)banks++
   peak=Math.max(peak,depth);clean++
   break
  }
 }
 return {layouts:layouts.size,clean,banks,peak}
}
