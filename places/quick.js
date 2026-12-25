// A short counter visit for the other Tasty Burger locations. In Central
// Square the guest can also carry the tray away and watch it on the grill.
import {counter} from './ticket.js'
import {orderTray,burger,fries,shake,sides,mains,shakes} from './burgers.js'
import {moveable,discard} from './food.js'
import {actionBar,focus} from './actions.js'
import {lens} from './space.js'
import {finish as M} from './fitout.js'
import {terminal,shakers} from './diner.js'
import {type,script} from './redSign.js'
import {ink,rect} from '../panels.js'
const {max,cos,sin,PI}=Math
const red=0xd53330,white=0xfff6dc,coal=0x212021,chrome=0xc2bfb8

// The counter faces +z. y is the top of the ledge. The optional serving
// position can be on any other table and the plate turns with the diner.
export function shortOrder(v,ledge,dine=ledge,stock=[0,0,3]){
 let tray=orderTray(stock[0],stock[2],stock[1]),t=0,k=-1,selected=false,ui
 const [x,y,d]=ledge
 moveable(v.group,tray.group,x,y,-d)
 v.say('jules_ready')
 function preview(i){
  const m=[burger,fries,shake]
  discard(tray.items[i])
  tray.items[i]=moveable(tray.group,m[i](stock[i]),...tray.layout[i])
 }
 function place(){
  if(selected)return
  selected=true
  v.sound.bell()
  v.say('jules_'+mains[stock[0]][2],true)
  // Re-create the tray so its bite profiles refer to the final order.
  discard(tray.group)
  tray=orderTray(stock[0],stock[2],stock[1])
  const [a,h,b,yaw=0]=dine
  moveable(v.group,tray.group,a,h,-b,yaw)
  ui=actionBar(v,[],{label:mains[stock[0]][0],detail:sides[stock[1]]+'  ·  '+shakes[stock[2]][0]+' shake',tag:v.plan.address,
   pose(cam){
    lens(cam,v.plan,[a+.474*sin(yaw),h+.377,b-.474*cos(yaw)],[a,h+.066,b],max(40.1,55/cam.aspect))
   },
   step(dt){
    if(k<0)return
    t+=dt
    const p=tray.items[k],e=sin(PI*Math.min(t/.59,1)),[X,H,Z]=tray.layout[k]
    p.position.set(X*(1-e),H+e*.292,Z+.324*e);p.rotation.x=k===2?-e*.344:e*.079
    if(t<.593)return
    tray.bite(k);k=-1;buttons()
    if(!tray.done)return
    v.complete();v.sound.bell()
    ui.setTitle('Clean plate',v.plan.address,v.plan.district)
    const next=v.plan.menu.find(s=>s.id!=='door'&&s.id!=='order')
    ui.setButtons([...(next?[[next.name,()=>v.walk(next.id)]]:[]),['Stand up',v.done]])
   }})
  function buttons(){
   ui.setButtons(['Bite','Side','Sip'].map((s,i)=>[s+'  ·  '+tray.left(i),!tray.left(i)?null:()=>{
    if(k>=0)return
    k=i;t=0
    v.sound.rush(i===2?1189:3472,1.48,.281,.19,.201)
   }]))
  }
  buttons()
 }
 ui=counter(v,stock,place,preview,focus(v,[x,y+.478,d-.595],[x-.201,y+.037,d+.034],43.5))
 return {key(...args){ui.key(...args)},pose(cam){ui.pose(cam)},step(dt){ui.step?.(dt)},close(){discard(tray.group)}}
}
export function board(art){
 return art.plate('Burgers & sides',792,173,(c,w,h)=>{
  rect(c,0,0,w,h,'#fff2d2')
  for(const [i,head,items]of [[0,'BURGERS',mains.map(a=>a[0])],[1,'SIDES',[...sides,'50 / 50']],[2,'SHAKES',['Black & White','Green Monster','Neapolitan','Chocolate']]]){
   const x=i*264
   rect(c,x+3,5,256,38,'#c42d23')
   ink(c,head,x+132,24,29,248,'#fffceb','900')
   for(let j=0;j<4;j++){
    ink(c,items[j],x+8,63+j*30,22,237,'#34221e','700','left')
    rect(c,x+8,77+j*30,245,1,'#be9d7d')
   }
  }
 })
}
// The leading edge of the counter is 0.30 m in front of its center.
export function service(K,x,d,w,h=3.221){
 const {f,art,shadow,lamp}=K
 const z=-d
 f.block(x,0,z,w,1.016,.431,red,M.bead)
 f.block(x,.031,z+.226,w,.123,.045,chrome,M.chrome)
 f.block(x,.949,z,w,.071,.641,white,M.marble)
 f.block(x,.971,z+.312,w,.035,.031,chrome,M.chrome)
 f.block(x,.405,z+.214,w,.037,.017,white)
 f.block(x,.357,z+.214,w,.009,.017,white)
 shadow(x,d+.047,w,.747)
 terminal(f,x+w*.24,1.02,z)
 shakers(f,x-w*.32,z+.041,1.023)
 const b=z-2.061
 f.block(x,0,b,w,h,.241,0xeee2cb,M.tile)
 f.block(x,.11,b+.239,w,.926,.481,chrome,M.steel)
 f.block(x,1.017,b+.243,w,.066,.638,0xd9d7ce,M.chrome)
 f.block(x,1.255,b+.121,w,.386,.047,0xa63429,M.tile)
 f.block(x,1.311,b+.298,w,.036,.511,chrome,M.chrome)
 f.block(x,h-.897,b+.374,w,.843,.751,chrome,M.steel)
 const a=Math.min(3.92,w*.949)
 f.block(x,h-.861,b+.814,a+.066,.829,.138,coal)
 board(art)(f,x,h-.835,b+.893,a,.764)
 for(let j=0;j<w*6;j++){
  const l=x-w/2+.121+j*.163
  f.lathe(l,b+.434,[[.062,1.341],[.067,1.51],[.063,1.539],[.004,1.544]],j%2?white:0xb62820,8)
  if(j%2)f.lathe(l,b+.434,[[.068,1.421],[.068,1.453]],red,8)
 }
 for(const t of [-1,1])lamp(x+t*w*.264,2.376,d+.466,.649)
 f.block(x,2.396,z-.287,w,.251,.256,red,M.enamel)
 const sign=art.plate('Counter enamel',404,84,(c,w,h)=>script(c,9,2,384,80))
 sign(f,x,2.387,z-.152,1.379,.262)
 type(art,'ORDER',undefined,'900',206,57)(f,x-w*.353,2.426,z-.15,.811,.181)
 type(art,'PICK UP',undefined,'900',192,57)(f,x+w*.353,2.426,z-.15,.867,.181)
 for(let j=0;j<4;j++){
  const a=x+w*(j/4-.361)
  f.block(a,2.569,z-.287,.021,h-2.572,.022,coal)
 }
}
export function redLight(f,x,z,h=2.121,cap=3.314){
 f.beam([x,h+.196,z],[x,cap,z],.007,0x343032,4)
 f.lathe(x,z,[[0,h+.26],[.039,h+.251],[.039,h+.204],[.149,h+.158],[.209,h+.043],[.217,h],[.206,h],[.114,h+.096,white,M.bulb],[0,h+.096,white,M.bulb]],red,16,M.enamel)
 f.lathe(x,z,[[0,h-.013],[.054,h],[.051,h+.091]],white,9,M.bulb)
}
