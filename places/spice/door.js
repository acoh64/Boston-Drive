import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas} from '../../panels.js'
import {vinyl} from './paint.js'

export function entrance(v,K){
 const leaf=new T.Group(),B=batch(T,K.opaque),G=batch(T,K.glazing),art=panelAtlas(512)
 const f=B.frame(-.52,0),iron=0x211f1f,steel=0xc0bcb6
 f.block(0,.042,0,1.056,.171,.086,iron)
 for(const s of [-1,1]){
  f.block(.484*s,.096,0,.09,2.077,.089,iron)
  for(const y of [.812,1.141])f.beam([-.381,y,.021*s],[-.381,y,.127*s],.016,steel,12)
  f.beam([-.381,.811,.127*s],[-.381,1.143,.127*s],.016,steel,12)
  f.lathe(-.38,.121*s,[[0,1.132],[.018,1.132],[.013,1.151],[0,1.152]],steel,11,3)
  f.block(.38,2.08,.077*s,.249,.06,.073,0x6e655b)
 }
 f.block(0,2.071,0,1.049,.081,.098,iron)
 f.block(0,1.054,-.072,.935,.059,.066,iron)
 G.frame(-.52,0).panel(0,.208,-.001,.897,1.887,0x8f9593)
 vinyl(art)(f,0,.562,.012,.698,1.132)
 leaf.position.set(.52,0,-1.05)
 const page=B.mesh('546 · pivot door'),panel=G.mesh('546 · front door glass')
 page.castShadow=panel.castShadow=false
 leaf.add(page,panel);art.finish(leaf,'Door lettering')
 v.group.add(leaf)
 let left=0
 function open(h=1.376){
  if(left<=0&&v.current)v.sound?.tone?.(2192,.029,.721)
  left=h
 }
 return {open,step(dt){
  const p=v.g.onFoot
  if(!v.current&&p){
   const q=v.plan.local(p.x,p.z)
   if(Math.abs(q.a)<.86&&q.d> -1.42&&q.d<1.25)left=.291
  }
  leaf.rotation.y+=((left>0?1.163:0)-leaf.rotation.y)*(1-Math.exp(-dt*(left>0?7.1:3.05)))
  left-=dt
 }}
}
