import assert from 'node:assert/strict'
import {atViewpoint,parkRoute} from '../../common/directions.js'
import {viewpoints} from '../../common/walks.js'
import {freedomTrail} from '../../common/footways.js'
import {footways} from '../../common/survey.js'
import {trace,follow} from '../../rapid/outing/route.js'
import {distance} from '../../walkSpace.js'

export function checkWalks(g,props,forest){
 const scene=Object.create(g)
 scene.streetProps=props
 for(const id of freedomTrail)assert(footways.some(row=>row[0]===id),'Unknown Freedom Trail segment')
 assert.equal(parkRoute(scene,viewpoints[0],viewpoints[0]),undefined)
 assert.equal(parkRoute(scene,{x:325,z:-108},viewpoints[0]),undefined,'Never cross Charles Street')
 assert.equal(parkRoute(scene,null,viewpoints[4]),undefined)
 let pairs=0,total=0
 for(const a of viewpoints)for(const b of viewpoints){
  assert.equal(atViewpoint(a,b),a===b)
  if(a===b){
   assert(atViewpoint({...a,x:a.x+1.9},b))
   assert(!atViewpoint({...a,x:a.x+2.1},b))
   continue
  }
  const why=a.id+' → '+b.id
  const route=parkRoute(scene,a,b)
  assert(route,why)
  assert.equal(route.goal,b)
  assert.equal(route.crossings.length,0)
  const path=trace(route)
  assert(Math.abs(route.metres-path.length)<.001)
  assert(path.length<2.35*distance(a,b),why+' too indirect')
  for(let d=0;d<path.length;d+=.32){
   const {x,z}=path.sample(d)
   assert(!(g.water.contains(x,z)||g.collides(x,z,.282,null)||props.blocks(x,z,.247)||g.onRoad(x,z,.28)),why+' blocked at '+[x,z])
   for(const tree of g.sightlines.within(x,z,1.5)){
    assert(Math.hypot(x-tree.x,z-tree.z)>tree.r+.275,why+' trunk')
   }
  }
  // Use the real hold-Space guide, including path projection after
  // rounding tight curves and the final turn to face the landmark.
  const face={x:b.x-10*Math.sin(b.yaw),z:b.z-10*Math.cos(b.yaw),pitch:b.pitch}
  const guide=follow(path,face),p={...a}
  assert(!guide.steer(p,true,true)&&!guide.steer(p,false,false))
  for(let i=0;i<path.length*13+180;i++){
   // The HUD, map and E all agree on the last few steps.
   const near=atViewpoint(p,b)
   const state=path.directions(p,b.yaw,undefined,near)
   if(near)assert.equal(state.symbol,'door',why)
   else if(state.gap<.12)assert.notEqual(state.symbol,'door',why)
   const move=guide.steer(p,true,false)
   if(move.end){
    assert(Math.abs(Math.sin(move.heading-b.yaw))<.012)
    assert.equal(move.pitch,b.pitch)
    break
   }
   assert(!move.message,why+' lost the path')
   const d=Math.min(5.22/30,move.distance)
   p.x-=d*Math.sin(move.heading)
   p.z-=d*Math.cos(move.heading)
  }
  assert(distance(p,b)<.15,why+' missed arrival')
  assert(path.directions(p,b.yaw,undefined,true).atDoor)
  pairs++;total+=path.length
 }
 assert(pairs>=90&&forest.length>0)
 console.log('Common directions · '+pairs+' assisted walks · '+Math.round(total)+' m across paths, ponds, fixtures and street boundaries')
}
