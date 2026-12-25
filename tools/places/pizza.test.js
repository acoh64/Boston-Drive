import assert from 'node:assert/strict'
import {venues} from '../../places/index.js'
import {northEnd,eastBoston,pizza} from '../../places/pie.js'
import {counterControls,visit} from './counter.js'
import {disposeObject} from '../../raceMarks.js'
counterControls()
const hz=60
for(const east of [false,true]){
 const id=east?'santarpios':'regina'
 const {v,open,close,press,step,room}=visit(venues.find(q=>q.id===id))
 const tick=n=>{for(let i=0;i<Math.round(n*hz);i++)step(1/hz)}
 const key=i=>press('Digit'+i)
 const menu=east?eastBoston:northEnd
 for(const recipe of menu){
  const pie=pizza(recipe,east)
  assert.equal(pie.slices.length,8)
  for(const s of pie.slices){
   const mesh=s.children[0]
   assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
   assert.equal(mesh.material.uniforms.doneness,pie.heat)
   assert(mesh.material.fragmentShader.includes('smoothstep(.18,.85,doneness)'))
  }
  disposeObject(pie.root)
 }
 const size=v.group.children.length
 for(const q of v.plan.menu.slice(0,-1)){
  if(['order','oven','grill','phone'].includes(q.id))continue
  open(q.id);tick(.28);close()
 }
 open('order')
 key(4);key(2);key(1);tick(.927)
 key(3);tick(.93)
 assert.equal(v.stamps,1,'packing a pizza earns the stamp')
 close();assert.equal(v.group.children.length,size)
 open('order');key(1)
 for(let j=0;j<8;j++){key(1);tick(.714)}
 assert.equal(v.stamps,2,'finishing the pizza')
 close();assert.equal(v.group.children.length,size)
 if(east){
  open('grill')
  press('Space')
  for(let i=0;i<6;i++)key(1+i%3)
  assert.equal(v.stamps,2,'underdone')
  key(1);press('Space')
  const rates=[.19,.271,.155]
  const at=rates.flatMap((speed,i)=>[1,2].map(k=>[Math.round(k*hz/speed),i+1]))
  for(let n=0;n<839;n++){
   step(1/hz)
   for(const [j,i]of at)if(j===n)key(i)
  }
  assert.equal(v.stamps,3,'all six turns')
  close()
  let said
  v.say=s=>{said=s}
  open('phone')
  for(let i=0;i<3;i++){
   key(1);key(4)
   assert(/^(rosie|mick)_/.test(said))
   for(let j=1;j<=3;j++){
    key(j)
    if(said==='joey_right')break
   }
   assert.equal(said,'joey_right')
  }
  assert.equal(v.stamps,4)
 }else{
  open('oven')
  const title=()=>v.ui.layer.firstChild.querySelector('strong').textContent
  for(let j=0;j<3;j++){
   const i=northEnd.findIndex(([name])=>title().startsWith(name))
   assert(i>=0)
   key((i+1)%4+1)
   key(i+1)
   if(j===0){
    tick(.884);press('Space')
    tick(2.11);assert.equal(title(),'Too soon')
    press('Space');tick(10.18)
    assert.equal(title(),'Burnt edge')
    press('Space')
   }
   tick(.739+[5.4,4.75,3.8][j]*([.862,1.079,.984][j]-.092))
   assert.equal(title(),'Pull it now')
   press('Space');tick(1.7)
  }
  assert.equal(title(),'Rush over')
  assert.equal(v.stamps,3)
 }
 close()
 assert.equal(v.group.children.length,size,'removed dishes and cooking equipment')
 room.dispose()
 disposeObject(v.group)
}
console.log('Eight pizzas, both dining options, oven timing & retries, grill and telephone orders')
