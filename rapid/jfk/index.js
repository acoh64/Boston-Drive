import * as T from 'three'
import {batch,nightGlass} from '../../architectural.js'
import {areaDetail} from '../../publicWorks.js'
import {panelAtlas} from '../../panels.js'
import {redPath,columbia} from '../red.js'
import {boundary} from './ground.js'
import {crossings} from './crossings.js'
import {approach} from './track.js'
import {signs,clocks} from './signs.js'
import {islands} from './islands.js'
import {hall} from './lobby.js'
import {commuter} from './commuter.js'
import {busway} from './busway.js'

export {decksJFK} from './crossings.js'
export {cutJFK} from './ground.js'

// The municipal surveys include the roofs over the Red Line and the
// commuter ramp as solid buildings. Keep their indices for map lookups.
export function reserveJFK(data,blocks=[]){
 const lots=data.buildings
 for(const [id,x] of [[54729,1841.3],[56120,1875.8]]){
  if(lots[id]?.p[0][0]!==x||lots[id]?.model==null)continue
  for(const block of blocks){
   const i=block.rows.findIndex(r=>r.id===id)
   if(i<0)continue
   const [row]=block.rows.splice(i,1)
   block.nv-=row.nv;block.facets-=row.nf
   for(let j=id;lots[j]?.model===lots[id].model;j++)lots[j].retired=true
   break
  }
 }
}

export function buildJFK(scene,g,mat){
 const group=new T.Group(),B=batch(T,mat)
 crossings(scene,g,B,group,mat)
 if(g.jfkDecks){
  group.add(B.mesh('JFK/UMass · road spans, plate girders and piers'))
  areaDetail(scene,'JFK/UMass · Columbia Road and I-93',1796,3672,1280,group)
 }
 for(const [start,end] of [[columbia,14020],[14020,boundary]]){
  const {x,z}=redPath.sample((start+end)*.5)
  const steel=batch(T,mat),art=panelAtlas(512,{lit:true,pack:true}),root=new T.Group()
  approach(steel,g,art,start,end)
  root.add(steel.mesh('Red Line · Columbia Junction and Old Colony'))
  art.finish(root,'Columbia Junction · fencing and signals')
  areaDetail(scene,'Red Line · Columbia right-of-way',x,z,1070,root)
 }
 const station=new T.Group(),shell=batch(T,mat),art=signs(),timer=clocks(g)
 const glass=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false})
 nightGlass(glass)
 const G=batch(T,glass)
 islands(scene,g,shell,art,timer)
 hall(scene,g,shell,G,art)
 commuter(shell,G,g,art)
 busway(scene,g,shell,G,art)
 const pane=G.mesh('JFK/UMass · concourse and skywalk glazing')
 pane.castShadow=false
 station.add(pane)
 station.add(shell.mesh('JFK/UMass · Ashmont and Braintree platforms'))
 art.finish(station)
 timer.finish(station)
 const detail=areaDetail(scene,'JFK/UMass · station',1884,3718,960,station)
 const update=detail.update
 detail.update=cam=>{update(cam);if(station.visible)timer.update()}
}
