import * as T from 'three'
import assert from 'node:assert/strict'
import {counterControls,visit} from './counter.js'
import {venues} from '../../places/index.js'
import {usual,changeRecipe} from '../../places/coffeeOrder.js'
import {orderName,orderDetails,ticketGroups,baked,brew} from '../../places/bakery.js'
import {discard} from '../../places/food.js'

counterControls()
const choices=new Map()
const sizes=ticketGroups.map(x=>x[1].length)
for(let i=0;i<sizes.reduce((a,b)=>a*b);i++){
 let n=i
 const stock=sizes.map(k=>{const v=n%k;n=Math.floor(n/k);return v})
 if(stock[0]>=3&&!stock[1])continue
 const code=orderName(stock)+'   /   '+orderDetails(stock)
 assert(!code.includes('undefined'))
 assert(!choices.has(code))
 choices.set(code,stock)
 for(let k=0;k<5;k++)for(const delta of [-1,1]){
  const q=stock.slice()
  changeRecipe(q,k,delta)
  assert(q[k]>=0&&q[k]<sizes[k]&&(q[0]<3||q[1]!==0))
 }
}
const check=o=>o.traverse(m=>{
 if(!m.geometry)return
 m.geometry.computeBoundingBox()
 assert([...m.geometry.boundingBox.min.toArray(),...m.geometry.boundingBox.max.toArray()].every(Number.isFinite))
})
for(let i=0;i<7;i++)for(let level=0;level<3;level++){
 const snack=baked(i,level)
 check(snack);discard(snack)
}
for(let i=0;i<5;i++)for(const lid of [true,false]){
 const cup=brew([i,1,3,0,7],lid)
 cup.set(.44,.15,-.07);check(cup.root);discard(cup.root)
}
for(const id of ['dot','dunkin','pru','central']){
 const {v,room,open,step,press,camera,close}=visit(venues.find(q=>q.id===id))
 const game=v.g
 game.car={root:new T.Group()}
 game.player.v=game.player.slip=0
 let call
 game.playAt=s=>{call=s}
 room.enter()
 for(const action of v.plan.menu)if(action.id!=='door'){open(action.id);step();close()}
 open('order')
 if(id==='dot'){press('Digit1');press('Digit1')}
 press('Enter');press('Digit2');step(.752);press('Digit3');step()
 const cup=game.toGo
 assert.equal(cup.label,id==='dot'?'Hot coffee':'Iced regular')
 assert.equal(cup.remaining,2)
 assert.equal(v.stamps,1)
 close()
 game.player.v=7
 cup.sip(v.toast);assert(!cup.tilting)
 game.player.v=0
 cup.sip(v.toast);assert(cup.tilting)
 cup.step(camera,.15,true)
 assert(!cup.tilting)
 for(let n=0;n<2;n++){
  cup.sip(v.toast)
  for(let i=0;i<31;i++)cup.step(camera,.1)
  assert.equal(cup.remaining,1-n)
 }
 assert.equal(game.toGo,null)
 assert(!game.car.root.children.length)
 open('run');press('Digit1');close();assert.equal(call,'coffee')
 open('shift');press('Digit1');step()
 press('Enter');step(.111)
 assert(v.ui.layer.firstChild.lastChild.textContent.startsWith('−4s'))
 step(96)
 assert.equal(v.ui.layer.firstChild.querySelector('strong').textContent,'Out of time')
 assert.equal(v.stamps,1)
 open('shift');press('Digit1')
 const actual=usual.slice()
 for(let i=0;i<5;i++){
  step()
  const desire=choices.get(v.ui.layer.firstChild.children[2].textContent)
  assert(desire)
  for(let k=0;k<5;k++){
   for(let j=0;actual[k]!==desire[k];j++){
    assert(j<sizes[k])
    press('Digit'+(k+1));changeRecipe(actual,k,1)
   }
  }
  press('Enter')
 }
 assert.equal(v.ui.layer.firstChild.querySelector('strong').textContent,'Morning rush cleared')
 assert.equal(v.stamps,2)
 close();room.dispose();discard(v.group)
}
console.log('Coffee shops | '+choices.size+' orders, four morning shifts, carryout, parked sips and handoffs')
