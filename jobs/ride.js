import * as T from 'three'
import {character} from '../people.js'
import {batch} from '../architectural.js'
import {passenger} from '../passengers.js'
import {suitcase} from '../terminalDeck.js'
import {disposeObject} from '../raceMarks.js'
import {clamp} from '../roads.js'

export function person(seed,options={}){
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:9,emissive:0x1d1b1a})
 const B=batch(T,mat),f=B.frame(0,0)
 passenger(B,f,0,0,0,seed,options)
 if(!options.standing){
  const sign=options.seat===1?-1:1,k=options.size||1
  f.beam([sign*.253*k,.589*k,.016],[-sign*.183*k,.11*k,-.151],.023,0x292b2e,4)
  f.block(-sign*.174*k,.085*k,-.144,.047,.057,.041,0x8e2421)
 }
 return B.mesh(options.name||'Passenger')
}

export function aboard(g,seed,options={},seat=0){
 const rider=new T.Group(),p=g.player
 const [x,y,z]=[[.434,.673,.046],[-.429,.716,1.102],[.432,.716,1.102],[0,.715,1.093]][seat]
 const actor=character(seed,{...options,seat}),guest=actor.root
 guest.position.set(x,y,z)
 rider.add(guest)
 if(options.luggage){
  const b=batch(T,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:18})),f=b.frame(0,0)
  suitcase(f,0,0,0,0xbb3844,.917)
  const bag=b.mesh('Carry-on luggage')
  bag.rotation.x=-Math.PI/2;bag.position.set(.152,.824,2.1);rider.add(bag)
 }
 g.car?.root.add(rider)
 const k=options.unsteady||0
 return {
  guest,rider,
  update(t,speaking=false){
   const {sin,cos}=Math
   actor.update(t,speaking,k)
   guest.rotation.x=.114+clamp(-p.pitch*1.4,-.143,.124)+.017*cos(2*t+seed)+k*.067*sin(3*t+seed)
   guest.rotation.z=clamp(-p.roll*1.8,-.131,.131)+k*.103*cos(t*2.67+seed)
   guest.rotation.y=(speaking?.061:-.026)+k*.063*cos(1.4*t+seed)+.016*sin(1.79*t+seed)
   if(seat===1)guest.rotation.y*=-1
  },
  clear(){disposeObject(rider)}
 }
}
