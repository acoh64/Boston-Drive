import * as T from 'three'
import {batch} from '../../../architectural.js'
import {staticGeometry} from '../../../staticBuffers.js'
import {bindings,stacks} from './bindings.js'
import {materials,buildBatch} from './light.js'
import {imprints} from './imprints.js'
import {shell as storey,staircase} from './shell.js'
import {cases,display} from './cases.js'
import {patron} from '../../patrons.js'
import {plan} from './plan.js'

// Build on first entry. Keep this local to the room group so leaving and
// re-entering from a different street camera never changes the floor mesh.
export function buildRoom(v){
 const shell=new T.Group()
 shell.name='Brattle · three floors of books'
 v.group.add(shell)
 const {material,contact}=materials(bindings()),paper=imprints(v.g?.brattle?.chart)
 const glass=batch(T,new T.MeshBasicMaterial({transparent:true,opacity:.135,
  depthWrite:false,side:T.DoubleSide,vertexColors:true}))
 const bindingsByFloor=[]
 const floors=Array.from({length:3},(_,i)=>{
  const floor=new T.Group()
  floor.name=['West Street sales floor','General books & prints','Rare Book Room'][i]
  shell.add(floor)
  buildBatch(floor,material,floor.name,b=>{
   storey(b,paper,i)
   cases(b,paper,i)
   display(b,paper,glass,i,(...args)=>contact(i,...args))
  })
  const spines=new T.Group()
  spines.name='Brattle · bound volumes'
  bindingsByFloor.push(spines)
  floor.add(spines)
  stacks(spines,i,material)
  return floor
 })
 buildBatch(shell,material,'two staircases',b=>staircase(b,paper))
 const vitrine=glass.mesh('Brattle · glazed case')
 vitrine.receiveShadow=vitrine.castShadow=false
 staticGeometry(vitrine.geometry)
 floors[2].add(vitrine)
 for(const mesh of paper.finish(shell))staticGeometry(mesh.geometry)
 const cashier=patron({group:floors[0],plan,g:v.g||{}},3611,4.194,3.922,1.732,{
  name:'Brattle · bookseller',standing:true,size:1.009,build:.926,style:'denim',
  coat:0x334957,skin:0xdba578,hair:0x3d251f,bun:true,long:true,fringe:true,tee:0x9c4f35})
 shell.updateMatrixWorld(true)
 return {step(dt=0,t=0){
  const foot=v.g?.onFoot,level=foot?.level||0
  const {a,d}=foot?plan.local(foot.x,foot.z):{a:0,d:0}
  const inside=v.current&&a<5.4&&d>.91
  // Keep walls, signs and stairwells visible across the openings. Only
  // cull the individual shelf bindings hidden by the floor slabs.
  for(const [j,f] of bindingsByFloor.entries()){
   const nearStairs=d>6.82&&Math.abs(level-j)<2
   f.visible=!inside||level===j||nearStairs
  }
  cashier.root.visible=inside&&!level
  if(cashier.root.visible)cashier.step(dt,t,d<5.85&&a>-.1)
 }}
}
