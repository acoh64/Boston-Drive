import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {clockString} from './panels.js'
import {board} from './gauges.js'

// Mount to the real diagonal gripper. Its jaws and feet are part of the
// dashboard and remain in the car even when the phone is pocketed.
export function mountPoint(){
 const right=new T.Vector3(.985,0,.173).normalize(),up=new T.Vector3(.039,.974,-.221).normalize()
 const out=right.clone().cross(up).normalize()
 up.crossVectors(out,right)
 const basis=new T.Matrix4().makeBasis(right,up,out)
 return {origin:new T.Vector3(.117,1.219,-.609),out,basis}
}
export function phone(group,nav,g){
 const {origin,out,basis}=mountPoint(),body=new T.Group()
 body.position.copy(origin).addScaledVector(out,.033)
 body.quaternion.setFromRotationMatrix(basis)
 body.name='Mounted navigator';body.visible=false
 group.add(body)
 function frame(x,y,z,w,h,d,r,color,m=.57){
  const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r),new T.MeshStandardMaterial({color,roughness:.35,metalness:m}))
  o.position.set(x,y,z);body.add(o)
 }
 frame(0,0,0,.077,.157,.0105,.005,0x76736d)
 frame(0,0,.003,.076,.156,.006,.003,0x141619,.216)
 frame(-.039,.036,0,.0018,.025,.0038,.0008,0xa7a59e)
 frame(.039,.032,0,.0018,.02,.0038,.0008,0xa7a59e)
 const {map,c}=board(360,768)
 const glass=new T.Mesh(new T.PlaneGeometry(.071,.151),
  new T.MeshBasicMaterial({map,alphaTest:.49,toneMapped:false}))
 glass.position.z=.00624;body.add(glass)
 const mini=document.getElementById('mini')
 let visibility=null,prev=-Infinity
 const palette=['#fff','#90f0fd','#ffca48','#9ebfc3','#0b1727']
 function text(value,x,y,h,w,color=0,align='center'){
  c.textAlign=align;c.textBaseline='middle';c.font='bold '+h+'px Barlow,Arial'
  c.fillStyle=palette[color];c.fillText(value,x,y,w)
 }
 function box(x,y,w,h,r,color){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function show(){return visibility??nav.hasRoute()}
 function toggle(){return visibility=!show()}
 function paint(d,now){
  if(!(body.visible=show())||now-prev<95)return
  prev=now
  const target=nav.destination(),head=target?nav.direction()||'Keep going':nav.road()
  c.clearRect(0,0,360,768)
  c.save()
  c.beginPath();c.roundRect(0,0,360,768,24);c.clip()
  box(0,0,360,768,0,'#101e30')
  c.drawImage(mini,-30,171,420,420)
  box(0,0,360,182,0,target?'#106654':'#153f56')
  text(clockString(g.weather.hour),48,28,26,71)
  box(114,8,132,34,17,'#050809')
  for(let i=0;i<4;i++)box(266+9*i,29-5*i,6,8+i*5,2,'white')
  box(310,18,30,17,3,'white');box(312,20,26,13,2,'#127c61')
  box(312,20,22,13,2,'white')
  text(target?'DIRECTIONS':'FREE DRIVE',20,81,23,290,1,'left')
  text(head||'Boston',20,132,44,316,0,'left')
  text(target?target[2]||'Destination':g.radio?.enabled?'The Rotary   ·   98.1':'Boston Drive',180,617,36,325,0)
  box(18,664,324,3,1,'#375060')
  text(Math.round(d.speed)+' MPH',21,704,32,116,2,'left')
  text(target?nav.road():'Trip  '+d.miles.toFixed(1)+' mi',338,704,27,185,3,'right')
  box(118,748,124,5,3,'#dee7ee')
  c.restore()
  map.needsUpdate=true
 }
 return {paint,toggle,body}
}
