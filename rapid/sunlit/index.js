import {buildNow} from '../../construction.js'
import {kit,place} from './kit.js'
import {platforms,passengers} from './platform.js'
import {airport} from './airport.js'
import {ruggles} from './ruggles.js'
import {mass} from './mass.js'
import {charlestown} from './charlestown.js'
import {assembly} from './assembly.js'

export {reserveStations,shelters} from './layout.js'

const designs={astao:assembly,sull:charlestown,ccmnl:charlestown,masta:mass,rugg:ruggles,aport:airport}
export function buildStations(...args){return buildNow(stationSteps(...args))}
export function* stationSteps(scene,g,mat,networks=g.rapid.other){
 const roots=[]
 for(const network of networks){
  const {path,platformPeople}=network
  for(const stop of path.stops){
   if(!stop.outdoor||!designs[stop.id])continue
   const k=kit(g,mat,network,stop)
   platforms(k)
   designs[stop.id](k)
   platformPeople.set(stop.id,[...passengers(path,stop),...k.seated])
   roots.push(place(scene,k))
   yield roots.length/(1+Object.keys(designs).length)
  }
 }
 return roots
}
