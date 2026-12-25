import * as T from 'three'
import {ink,rect} from '../../panels.js'
import {utensil} from './cookware.js'
import {money,heats,ingredients} from './menu.js'

const {PI,sin,min,max}=Math
const inkBlack='#292929',red='#981c19'
function print(c,order,marked,stamp){
 rect(c,0,0,512,964,'#fffbee')
 const line=(a,y,b,price=false)=>{
  ink(c,a,29,y,29,333,inkBlack,(price?'bold ':'')+'28px monospace','left')
  if(b!=null)ink(c,b,479,y,31,134,inkBlack,'bold 30px monospace','right')
 }
 ink(c,'5 SPICES HOUSE',256,56,58,463,inkBlack,'bold 57px Georgia')
 ink(c,'546 Massachusetts Avenue',256,111,26,436,inkBlack,'27px monospace')
 ink(c,'CAMBRIDGE   •   CENTRAL SQ',256,148,27,438,inkBlack,'bold 27px monospace')
 line('TABLE 04',211,'GUEST 1')
 line('FRAN',251,'#0546')
 for(const y of [174,287,555,756]){
  for(let j=0;j<32;j++)rect(c,j*14+29,y,9,3,inkBlack)
 }
 line('MALA DRY POT',330,money(order.potPrice),true)
 line('  '+order.netLabel+'   '+heats[order.heat][0].toUpperCase(),375,'')
 for(const [i,k]of order.extras.entries())line(ingredients.get(k)[1],432+52*i,money(ingredients.get(k)[3]))
 line('SUBTOTAL',602,money(order.cost))
 line('TIP',665,marked?money(order.tip):'________')
 line('TOTAL',718,money(marked?order.total:order.cost),true)
 c.strokeStyle=red;c.lineWidth=6
 c.beginPath()
 if(marked)c.ellipse(402,661,96,35,-.057,0,PI*2)
 else c.ellipse(405,716,94,34,-.08,0,2*PI)
 c.stroke()
 if(marked){
  c.beginPath();c.moveTo(45,839)
  for(let i=0;i<145;i++)c.lineTo(52+i*2.6,836-32*sin(i*.46)*(i%32+6)/30+14*sin(i*.31))
  c.strokeStyle='#223d74';c.lineWidth=3;c.stroke()
 }
 rect(c,39,866,443,2,inkBlack)
 ink(c,'BOSTON DRIVE  •  GAME COPY',256,914,27,446,inkBlack,'bold 27px monospace')
 if(stamp){
  c.save();c.translate(307,479);c.rotate(-.197)
  c.strokeStyle=red;c.lineWidth=7;c.strokeRect(-144,-61,288,122)
  ink(c,'PAID',0,11,109,230,red,'bold 115px Georgia')
  c.restore()
 }
}

export function presenter(group,order){
 const check=new T.Group()
 check.name='Table 4 · guest check'
 const book=utensil('Check presenter and pen',f=>{
  const black=0x2a1b1e,brass=0xc99041
  f.block(0,-.005,0,.153,.009,.249,black)
  for(const s of [-1,1]){
   f.block(.073*s,.003,.001,.001,.001,.234,0x775541)
   f.block(0,.003,.119*s,.144,.001,.001,0x775541)
   for(const k of [-1,1])f.block(.07*s,.003,.118*k,.012,.0016,.011,brass)
  }
  f.beam([.061,.011,-.071],[.061,.011,.073],.0046,0x111c38,10)
  for(const y of [-.049,.041,.048])f.beam([.061,.011,y],[.061,.011,y+.0034],.0051,brass,10)
  f.beam([.061,.011,.072],[.061,.011,.079],.001,brass)
  f.block(-.009,.007,-.105,.064,.004,.011,0x977142)
 },.52)
 const paper=document.createElement('canvas')
 paper.width=512;paper.height=964
 const c=paper.getContext('2d'),texture=new T.CanvasTexture(paper)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=8
 const slip=new T.Mesh(new T.PlaneGeometry(.113,.215),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}))
 slip.name='Itemized guest check'
 slip.rotation.x=-PI/2
 slip.position.set(-.009,.006,0)
 check.add(slip,book);group.add(check)
 function mark(signed,paid=false){
  print(c,order,signed,paid);texture.needsUpdate=true
 }
 mark(false)
 // In room coordinates, the book rests at the near corner. A hand
 // tilts it toward the guest. Then the server takes it, looks and
 // pointedly pushes it right back across the table.
 function put(x,y,d,tilt,yaw,roll=0){
  check.position.set(x,y,-d)
  check.rotation.set(tilt,yaw,roll,'YXZ')
  const p=new T.Vector3(.073,.005,-.047).applyQuaternion(check.quaternion).add(check.position)
  return p.toArray()
 }
 const hold=(u=0)=>put(1.196,1.229+.006*sin(u),6.245,1.029,.591,-.208)
 function movement(fraction,back=false){
  const k=min(1,max(0,fraction)),u=k*k*(3-2*k),arc=sin(PI*u)
  const offset=back?.077:.006
  return put(1.196+(.141+offset)*u,1.229+.043*arc-.459*u,6.245-.021*u-.027*arc,1.029*(1-u),.591-.276*u,-.208+.208*u)
 }
 function inspect(u){
  return put(1.106+.09*u,1.229+.002*(1-u),6.675-.43*u,-.756+u*1.785,.591,-.208*u)
 }
 return {check,mark,hold,movement,inspect}
}
