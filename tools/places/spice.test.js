import assert from 'node:assert/strict'
import {counterControls,visit} from './counter.js'
import {venues} from '../../places/index.js'
import {ticket,options,recipes,sizes} from '../../places/spice/menu.js'
import {lines} from '../../dialogueLines.js'
import {station,weighAt,wells} from '../../places/spice/display.js'
import {wok} from '../../places/spice/wok.js'
import {disposeObject} from '../../raceMarks.js'

for(let k=0;k<recipes.length;k++)for(const [size,cost]of sizes.entries())for(const heat of [0,1,2]){
 const draft=ticket()
 assert(!draft.pay())
 draft.preset(k)
 assert(draft.valid&&!draft.pay())
 draft.spice(heat);draft.scale(size)
 assert.equal(draft.cost,cost)
 for(const s of ['noodles','rice','ginger','tea'])draft.toggle(s)
 assert.deepEqual(draft.extras,['rice','tea'])
 draft.gratuity(draft.cost*.18)
 const sum=cost+990+Math.round((cost+990)*.18)+200
 assert(draft.pay(200));assert.equal(draft.total,sum)
 draft.toggle('tea');draft.scale(5);draft.clear(1);draft.gratuity(0)
 assert(!draft.pay(500));assert.equal(draft.total,sum)
}
let surfaces=0
const decorate=wok({poly(points){
 assert(points.flat().every(Number.isFinite));surfaces++
}},97232)
for(const [key]of options[0].concat(options[1])){
 const before=surfaces
 decorate(key,.25,.1,-.3,.691,.24,.1,1)
 assert(surfaces>before,key)
}
counterControls()
const plan=venues.find(a=>a.id==='spice')
const {v,room,open,close,step,press}=visit(plan)
const calls=[]
assert.equal(wells.size,33)
const stop=plan.menu.find(s=>s.id==='drypot')
assert(stop.a<0&&Math.abs(stop.d-station.d)<.05)
assert(plan.route(plan.spawn,stop).length>0)
assert.equal(lines.grill_pot.name,'Mick')
assert.equal(lines.chilli_ask.name,'Fran')
const start=()=>open('drypot')
const key=(...keys)=>keys.forEach(k=>press(typeof k==='number'?'Digit'+k:k))
v.say=k=>{assert(lines[k],k);calls.push(k)}
v.done=close
const tick=t=>{for(let i=0;i<Math.ceil(t*30);i++)step(1/30)}
let run=start()
const page=p=>assert.equal(run.page,p)
const all=e=>[e,...e.children.flatMap(all)]
const label=s=>all(v.ui.layer).some(b=>b.textContent===s)
const toggle=n=>all(v.ui.layer).find(b=>b.tag==='button'&&b.children.find(q=>q.textContent===n)).click()
const resume=state=>{close();tick(2);assert.equal(start(),run);page(state)}
const until=p=>{
 for(let i=0;i<1200&&run.page!==p;i++)step(1/30)
 page(p)
}
const weigh=()=>{
 const {counter,order}=run,bowl=counter.bowl
 until('weigh')
 assert(!counter.busy)
 assert.deepEqual(counter.scoops.map(s=>s.key).sort(),order.pot.sort())
 assert(counter.scoops.every(s=>s.mesh.parent===bowl&&s.mesh.visible&&s.landed))
 for(const scoop of counter.scoops){
  const a=scoop.mesh.instanceMatrix.array
  for(let n=0;n<scoop.mesh.count;n++){
   const [x,y,z]=a.slice(n*16+12,n*16+15)
   assert(Math.hypot(x,z)<.168&&y>0&&y<.22)
  }
 }
 tick(.17)
 assert.equal(counter.pounds,0)
 assert.equal(bowl.position.z,-station.d)
 tick(.952)
 assert(bowl.position.y>weighAt.y&&bowl.position.z<-station.d&&bowl.position.z>-weighAt.d)
 assert.equal(counter.pounds,0)
 until('spice')
 assert.equal(counter.bowl,bowl)
 assert.equal(bowl.position.z,-weighAt.d)
 assert(Math.abs(bowl.position.y-weighAt.y)<.0001)
 assert(counter.ready&&counter.pounds===order.net/100)
}
page('welcome');key('Equal','Equal',4,'KeyE')
page('veg');assert(!run.order.valid)
toggle('Lotus root')
tick(.47)
const lotus=run.counter.scoops[0]
assert(lotus.mesh.visible&&!lotus.landed)
assert(lotus.mesh.instanceMatrix.array[13]>.055)
resume('veg')
tick(.82)
assert(lotus.mesh.visible&&lotus.landed)
toggle('Enoki');toggle('Enoki');key('KeyE')
page('protein');key('Enter');page('protein')
toggle('Lamb');toggle('Beef');toggle('Shrimp');key('KeyE')
page('fill')
assert.deepEqual(run.counter.scoops.map(p=>p.key),['lotus','enoki','enoki','lamb','beef','shrimp'])
resume('fill')
weigh()
assert.equal(run.counter.pounds,2)
assert(label('do you want the spice small medium or large'))
assert(calls.at(-1)==='chilli_ask')
key('Backspace');page('protein')
key('KeyE');weigh();resume('spice')
key(3,2,1,3,4)
assert.equal(run.order.weight,2);assert.equal(run.order.heat,2)
assert.deepEqual(run.order.extras,['rice','tea'])
key(5);page('cook')
tick(3);page('serve')
tick(2.9);page('eat')
assert(!run.counter.area.visible)
assert.equal(run.dish.left,8)
key(4,'ArrowLeft');page('inspect');tick(.5)
key(2,3,1,1,1)
tick(1);assert.equal(run.dish.left,7)
key(2);tick(1.2);key(3,1);resume('eat')
key('KeyC');page('bill');tick(1.6)
page('payment')
key(4)
assert.equal(run.order.tip,1066);assert.equal(run.order.total,6396)
key(6);page('cash');tick(2.4);page('returned')
assert(label('more tip'));assert.equal(calls.at(-1),'chilli_tip')
resume('returned')
key(2,3);page('stamp');tick(1.2);page('paid')
assert.equal(run.order.total,6596);assert.equal(v.stamps,1)
assert(label('PAID'))
key(1)
run=start()
page('welcome')
key(1);weigh();key(1,'Enter');resume('eat')
for(let i=0;i<6;i++){key(1);tick(.97)}
assert.equal(run.dish.left,0)
key(1);resume('payment');key(1,6);resume('returned')
key(1);tick(1.23);page('paid')
assert.equal(run.order.total,2295);assert.equal(v.stamps,2)
assert.equal(calls.at(-1),'chilli_keep')
let again
v.play=station=>{again=open(station.id)}
key(2);assert(again&&again!==run&&!again.order.paid)
run=again
key(4)
toggle('Wood ear');tick(.36);toggle('Wood ear');toggle('Wood ear')
assert.equal(run.counter.scoops.length,0)
toggle('Celtuce');tick(.16);key('KeyC')
assert.equal(run.counter.scoops.length,0)
for(const name of ['Lotus root','Baby bok choy','Enoki'])toggle(name)
key('KeyE')
for(const name of ['Shrimp','Crab stick','Beef','Scallop'])toggle(name)
tick(.15);key('KeyE');until('weigh')
tick(.821);resume('weigh');until('spice')
assert.equal(run.counter.pounds,1.17)
assert.equal(run.order.potPrice,2644)
key(2,4)
assert.equal(run.order.cost,3239);assert.equal(run.order.net,117)
key('Backspace','Backspace')
page('protein')
toggle('Beef')
key('KeyE');weigh()
assert.equal(run.counter.pounds,1.39)
assert.equal(run.order.potPrice,3095)
close();room.leave()
for(const id of ['window','counter','banquet']){
 open(id);tick(.14);close()
}
room.dispose?.();disposeObject(v.group)
console.log('5 Spices House · 81 tickets, 33 pans, one bowl, queued scoops, net weighing, two full meals, check returns, interruptions, replay and seated views')
