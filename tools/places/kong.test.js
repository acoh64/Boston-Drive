import assert from 'node:assert/strict'
import {venues} from '../../places/index.js'
import {mixers} from '../../places/platter.js'
import {counterControls,visit} from './counter.js'
import {disposeObject} from '../../raceMarks.js'
counterControls()
const {v,room,open,close,step,press}=visit(venues.find(q=>q.id==='kong'))
const children=v.group.children.length
const digit=n=>press('Digit'+n)
const text=k=>v.ui.layer.firstChild.querySelector(k).textContent
const label=()=>text('strong'),detail=()=>text('p')
for(let n=1;n<=3;n++){
 open('order')
 digit(n);step()
 const count=Number(detail().split(' ')[0])
 assert(count>=3)
 for(let j=0;j<count;j+=3){digit(2);step(.747)}
 assert.equal(v.stamps,n)
 close()
 assert.equal(v.group.children.length,children)
}
open('fortune')
digit(1);step(.5);step(.55)
assert.equal(v.stamps,4)
open('bowl')
for(let i=0;i<3;i++){digit(1);step(1.14)}
assert.equal(v.stamps,7)
open('bar')
digit(1)
for(let i=0;i<3;i++){
 const pick=mixers.findIndex(x=>detail().includes(x.toLowerCase()))
 assert(pick>=0)
 const seconds=[.61,.74,.82][i]/(.342+i*.095)
 const choice=[(pick+1)%3,pick,pick][i]
 digit(choice+1);step([seconds,.19,5.2][i])
 if(i!==2)press('Space')
 assert.equal(label(),['Wrong flavor','Top it up','Too much'][i])
 digit(1);digit(pick+1);step(seconds)
 assert(detail().includes('Stop now!'))
 press('Space');step(.7)
}
assert.equal(label(),'All three tables served')
assert.equal(v.stamps,8)
close()
assert.equal(v.group.children.length,children)
room.dispose()
disposeObject(v.group)
console.log('Hong Kong · all three sharing platters, cookie, fruit bowl and all punch station retries')
