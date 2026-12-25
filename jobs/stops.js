import * as T from 'three'
import {moving} from '../daylight/mobility.js'
import {challengeArt} from '../challengeProps.js'
import {character} from '../people.js'
import {disposeObject} from '../raceMarks.js'
import {ink,rect} from '../panels.js'
import {street,target,distance,reverse,offset,forward,side,aim} from './common.js'
import {angle} from '../sim.js'
import {clamp} from '../roads.js'
import {paving} from '../streets/asphalt.js'

const {sin,cos,min,max,abs}=Math
export function stopAt(g,row){
 const [x,z,n,label,sideOfStreet=1,reverseDir=false]=row
 const h=street(g,x,z,n)
 const road=reverseDir?reverse(h):h
 const sign=reverseDir?-1:1,edge=paving(h.s,h.t)
 const shift=sign*edge.off+sideOfStreet*min(4.628,max(1,edge.w-1.886))
 const at=offset(road,shift)
 let wait
 // Look down the curb for a patch free of steps, water and traffic.
 for(let d=0;d<=7&&!wait;d+=.737){
  for(const dir of [-1,1])for(const w of [1.134,.617,.264]){
   const along=dir*d
   const o=paving(h.s,clamp(h.t+sign*along,0,h.s.len))
   const a=offset(road,sign*o.off+sideOfStreet*(o.w+w),along)
   if(g.collides(a.x,a.z,.396)||g.water.contains(a.x,a.z)||g.solids.contains(a.x,a.z)||g.onRoad(a.x,a.z,.064))continue
   wait=a;break
  }
 }
 wait??=offset(road,sign*edge.off+sideOfStreet*(edge.w+.396))
 wait.yaw=aim(wait,at)
 return {...at,h,road,label,street:n,target:target(h,label),wait,sideOfStreet}
}
export const inside=(p,at,w=2.78,l=7.2)=>abs(side(p,at))<w&&abs(forward(p,at))<l
export function beacon(name,action,color='#7fe6bf',size=2.61){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=196
 const c=canvas.getContext('2d')
 rect(c,14,12,484,147,color,47)
 rect(c,22,20,468,131,'#152434',41)
 ink(c,name,256,64,58,413,'#ffffff','bold 58px Barlow, Arial')
 ink(c,action,256,119,32,427,color,'bold 32px Barlow, Arial')
 c.beginPath();c.moveTo(226,156);c.lineTo(287,156);c.lineTo(256,194);c.fill()
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const node=new T.Sprite(new T.SpriteMaterial({map,transparent:true,toneMapped:false,depthWrite:false,alphaTest:.15}))
 node.name='Curb marker for '+name;node.center.y=0
 node.scale.set(size,size*196/512,1)
 return node
}
// Characters load only at the current stop. A changing assignment frees the
// previous character's clothing, morph targets, texture and lighting.
export function pickup(root,g,options={}){
 const {length=13.64,width=3.3,color='#91f4e4'}=options
 let actor,current,fx,tag,group,glow,boarding=false
 const p=g.player
 function show(q,name,action,person,seed=17){
  if(group)disposeObject(group)
  current=q;boarding=false
  group=new T.Group()
  root.add(group)
  if(!q){actor=null;return}
  const point=q.wait,y=g.height(point.x,point.z)
  fx=new T.Group();group.add(fx)
  glow=challengeArt(fx,g.height).bay(q,{length,width})
  tag=beacon(name,action,color)
  tag.position.set(point.x,y+2.323,point.z)
  fx.add(tag)
  if(person){
   actor=character(seed,{standing:true,...person})
   actor.root.position.set(point.x,y+.14+.867*(person.size||1),point.z)
   actor.root.rotation.y=point.yaw
   group.add(moving(actor.root,true))
  }else actor=null
 }
 function paint(t,dt,ready=false,speak=false,inebriated=0){
  if(!current)return
  const d=distance(p,current)
  group.visible=d<125&&!g.under&&!g.over
  if(!group.visible)return
  const k=clamp(d*.045,1,3.97)
  tag.scale.set(2.74*k,1.047*k,1)
  const q=current.wait
  tag.position.y=g.height(q.x,q.z)+2.27+.28*k+.078*sin(t*2.485)
  fx.visible=!boarding
  glow(ready,t)
  if(!actor)return
  const turn=clamp(angle(aim(q,p)-q.yaw),-1.33,1.33)
  actor.update(t,speak,inebriated,turn*.52,dt)
  actor.root.rotation.set(inebriated*(.079+.136*sin(2.152*t)),q.yaw+turn*.449,inebriated*.207*cos(2.774*t),'YXZ')
  actor.root.position.y=g.height(q.x,q.z)+.144+(.868-.074*inebriated*(1+cos(t*3.536)))*actor.root.scale.y
  actor.root.position.x=q.x+inebriated*.162*sin(1.36*t)
  actor.root.position.z=q.z
 }
 return {show,paint,get actor(){return actor},hide(){boarding=true},clear(){if(group)disposeObject(group);current=group=actor=null}}
}
