import {character} from '../../../people.js'
import {readers} from './layout.js'

export function shoppers(group){
 const cast=readers.map(([a,d,yaw],j)=>{
  const look=j?{skin:0x935539,hair:0x211912,fringe:true,bun:true,long:true,cap:0x294653,
    build:.958,coat:0x6b8269,pants:0x313d46,style:'denim',scarf:0xb86a33,pose:'cup'}:
    {skin:0xd4926f,hair:0x362b24,beard:6,coat:0xa54737,cap:0x282a3a,pants:0x33313a,style:'hood'}
  const size=j?.959:1.027
  const person=character(873+j,{...look,standing:true,name:'West Street · reader',size})
  person.root.position.set(a,.026+.865*size,-d)
  person.root.rotation.y=yaw
  group.add(person.root)
  return {person,yaw}
 })
 return function tick(dt,t){
  for(const [j,{person,yaw}] of cast.entries()){
   const look=.21*Math.sin(t*.417+1.92*j)+.136*Math.cos(t*.906+j)
   person.update(t,false,0,look,dt)
   person.root.rotation.y=yaw+look*.19
   person.face.rotation.x-=.129+.185*Math.sin(t*.882+2.13*j)
  }
 }
}
