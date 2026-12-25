import * as T from 'three'
import {haul,physics} from '../sim.js'
import {vanSize,movingVan} from '../freight.js'
import {truckShadow} from '../contact.js'
import {truckCamera} from '../truckCamera.js'
import {disposeObject} from '../raceMarks.js'
import {jobPanel} from './status.js'
import {storrow} from './storrow.js'
import {dig} from './dig.js'

import {airport} from './airport.js'

import {snow} from './snow.js'

import {coffee} from './coffee.js'

import {movingPro} from './pro.js'

import {lastCall} from './last.js'

import {cake} from './cake.js'

import {lantern} from './lantern/index.js'
import {valet} from './valet/index.js'
import {school} from './school/index.js'

const jobs={lantern,valet,school,cake,last:lastCall,pro:movingPro,coffee,snow,airport,dig,storrow}
export const jobAvailable=id=>!!jobs[id]
export function prepareJob(scene,g,id,audio,place,toast){
 const p=g.player,root=new T.Group()
 const job=jobs[id](g,p)
 const {s}=job
 const van=job.van?movingVan(false,job.cutaway):null
 let panel,driver
 root.name='City challenges · '+id
 if(van){
  van.shadow=truckShadow(van.root,5.18,14.552)
  root.add(van.root)
 }
 function switchStage(at){
  place(at)
  panel?.update(job.info())
 }
 function begin(){
  g.job=job
  driver=document.getElementById('driverName').textContent
  if(job.weather)g.weather.override(job.weather)
  if(van){
   haul(p,vanSize)
   document.getElementById('driverName').textContent='26 ft  ·  Moving truck'
   g.aboard={land:true,engine:true,root:van.root,step:drive,key:()=>false,pose,
    cameras:['Truck camera','Cab seat','Hood camera'],s}
  }
  job.begin?.({root,van,audio,switchStage,toast})
  scene.add(root)
  panel=jobPanel(job)
 }
 function drive(controls,dt){
  if(!s.done&&!s.paused)physics(p,controls,g,dt)
  job.step(dt,controls)
 }
 function pose(cam,dt,camType,follow,look,tilt){
  const drop=job.drop?.(p,follow+look)||0
  truckCamera(cam,g,p,van,s.hit?0:camType,follow,look,tilt,0,drop)
  van.update(p.steer,p.wheel,p.brake,!!(s.hazards&&(s.elapsed%.752<.376)))
  job.camera?.(cam,van,dt)
 }
 function clear(){
  if(van){
   haul(p,null)
   delete g.aboard
  }
  if(job.weather)g.weather.override(null)
  delete g.job
  delete g.raceTraffic
  delete g.reserved
  delete g.noWalk
  g.dialogue?.stop()
  job.clear?.()
  panel?.hide()
  document.getElementById('driverName').textContent=driver
  disposeObject(root)
 }
 function info(dt){
  job.paint?.(dt)
  const row=job.info()
  panel.update(row)
  return row
 }
 return {begin,clear,info,start:job.start,step:job.step,action:job.action,impact:job.impact}
}
