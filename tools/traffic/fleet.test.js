import assert from 'node:assert/strict'
import {buildCar} from '../../traffic/factory.js'
import {styles} from '../../traffic/spec.js'
import {autoPool} from '../../traffic/pools.js'
import {roadMaterials} from '../../traffic/finish.js'
import * as T from 'three'

const scene=new T.Group(),materials=roadMaterials()
const {abs,hypot}=Math
for(let kind=0;kind<styles.length;kind++)for(const close of [true,false]){
 const spec=styles[kind],{W,L,H,r,z0,z1}=spec
 const {body,glass}=buildCar(kind,close)
 const hubs=new Set()
 let movingGlass=0
 assert.equal(close,!!glass)
 for(const g of [body,glass].filter(Boolean)){
  const {position:P,joint:J,color:C}=g.attributes
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,P.count)
   assert(a.array.every(Number.isFinite))
  }
  assert(g.index.array.every(i=>i<P.count))
  for(let i=0;i<P.count;i++){
   const x=P.getX(i),y=P.getY(i),z=P.getZ(i),pin=J.getW(i)
   assert(abs(x)<W+.23&&y>=-.001&&y<H+(kind===6?.336:.133)&&abs(z)<L+.12,'part outside the vehicle')
   if(pin>0){
    // A stale joint would also rotate the next panel or the entire body.
    assert.equal(g,body)
    const a=J.getX(i),u=J.getY(i),d=J.getZ(i)
    assert(abs(u-r)<.0001&&Math.min(abs(z0-d),abs(z1-d))<.001)
    assert(hypot(y-u,z-d)<=r+.006&&abs(x-a)<r*.75,'wheel attachment escaped its rim')
    hubs.add(a+','+d)
   }
   if(pin===-1){assert(C.getW(i)===-1&&x<0);movingGlass++}
  }
 }
 assert.equal(hubs.size,4)
 if(kind<5||kind===6)assert(movingGlass>1)
 const pool=autoPool(scene,kind,close,5,materials)
 const c={kind,bus:kind===5,door:1,x:8,z:9,damage:.8,rgb:new T.Color(.4,.2,.1),alpha:1,braking:true,d:26,windowUntil:3.1}
 pool.draw(c,new T.Matrix4(),1,false);pool.flush()
 for(const m of scene.children.slice(close?-2:-1)){
  assert(m.visible&&m.count===1)
  const a=m.geometry.attributes
  assert.equal(a.trafficControl.getZ(0),1)
  assert.equal(a.trafficControl.getX(0),26)
  assert.equal((a.trafficImpact||a.windowHit).getW(0),1)
 }
 pool.flush()
 assert(scene.children.every(m=>!m.visible&&m.count===0))
}
console.log('Vehicle models · bounded parts, hubs, independent drivers’ windows and lamp control streams')
