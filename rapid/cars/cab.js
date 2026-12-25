import * as T from 'three'
import {batch} from '../../architectural.js'
import {rect,ink} from '../../panels.js'
import {disc,line,roundel} from './decals.js'
import {black,seal,dark,steel,tin,cream,chrome,coach,glow,grille,rod,signs,stockView} from './layout.js'

const {min,max,round,PI,cos,sin}=Math
const charcoal='#171a19',paper='#f3f1d6',amber='#ffcd4b',green='#84e6ac'
const blackface='#090d0f'
const mph=2.236936
function screw(c,x,y){
 disc(c,x,y,6,'#121616');disc(c,x,y-1,4,'#92948e')
 line(c,[[x-2,y-3],[x+2,y+1]],1.5,'#333638')
}
function frame(c,x,y,w,h){
 rect(c,x,y,w,h,'#111414',8)
 rect(c,x+2,y+2,w-5,h-6,'#545956',6)
 rect(c,x+3,y+5,w-7,h-8,'#2c302e',6)
 for(const i of [x+13,x+w-13])for(const j of [y+15,y+h-15])screw(c,i,j)
}
function legend(c,text,x,y,h,w,color=paper){
 ink(c,text,x,y,h,w,color,'bold '+h+'px monospace')
}
const white='#fffdf6',glass='#09151e'
function carDoors(c,x,y,w,h,on){
 rect(c,x,y,w,h,on,3)
 rect(c,x+2,y+2,w-4,h-4,glass,2)
 const step=(w-4)/4
 for(let j=0;j<4;j++)rect(c,x+3+j*step,y+4,step-2,h-8,on,1)
}
function direction(c,x,y,size){
 line(c,[[x-size,y],[x+size,y]],4,white)
 line(c,[[x,y-size],[x+size,y],[x,y+size]],4,white)
}

function display(c,t,id,inset){
 frame(c,3,5,438,284)
 const open=t.opening>.01,at=t.at||open
 const dest=t.destination||'Ashmont',stop=t.stop||dest
 const doors=!open?'ALL DOORS CLOSED':t.side===0?'BOTH SIDES OPEN':t.side<0?'LEFT DOORS OPEN':'RIGHT DOORS OPEN'
 const status=open?amber:green
 const tag=at?'AT':'NEXT'
 rect(c,16,42,411,200,'#747e7a',6)
 rect(c,18,45,407,196,'#040708',6)
 rect(c,23,50,397,185,glass,4)
 const signalRed=c.createLinearGradient(0,50,0,108)
 signalRed.addColorStop(0,'#e31d36')
 signalRed.addColorStop(1,'#b90c25')
 if(!inset){
  disc(c,40,25,5,'#141716')
  disc(c,40,25,3.6,green)
  ink(c,'TRAIN INFORMATION',167,26,19,233,paper,'900')
  legend(c,id,363,26,22,90)
  // Three levels of information stay in the same place as the doors cycle.
  rect(c,23,50,397,58,signalRed,4)
  rect(c,23,97,397,11,signalRed)
  roundel(c,53,79,23)
  ink(c,'RED LINE',85,81,31,137,white,'900','left')
  direction(c,244,79,10)
  ink(c,dest,405,80,33,136,white,'bold','right')
  ink(c,tag,74,148,27,76,amber,'900')
  ink(c,stop,124,148,44,284,white,'bold','left')
  rect(c,36,183,370,2,'#354754')
  for(let j=0;j<6;j++)carDoors(c,36+26*j,199,23,21,status)
  ink(c,doors,406,211,20,204,status,'bold','right')
 }else{
  // In a narrow cab view the outer portion of the desk is naturally out
  // of shot. Leave the six-car diagram there and group text near the speed.
  const center=(inset+420)/2,w=420-inset
  legend(c,id,center,26,22,w-10)
  for(let j=0;j<6;j++)carDoors(c,35,58+29*j,Math.min(116,inset-54),25,status)
  rect(c,inset,50,w,49,signalRed,3)
  const left=center-Math.min(w,174)/2
  roundel(c,left+21,74,17)
  ink(c,'RED LINE',center+18,76,25,w-48,white,'900')
  direction(c,center-Math.min(69,w/2-13),117,7)
  ink(c,dest,center+12,118,26,w-34,white)
  ink(c,tag,center,145,19,w-12,amber,'900')
  if(stop.length>12&&stop.includes(' ')){
   const k=stop.indexOf(' ')
   ink(c,stop.slice(0,k),center,165,21,w-8,white)
   ink(c,stop.slice(k+1),center,186,21,w-8,white)
  }else ink(c,stop,center,176,30,w-8,white)
  ink(c,open?doors:'DOORS CLOSED',center,216,19,w-10,status)
 }
 for(let i=0;i<6;i++){
  const a=34+63*i
  rect(c,a,251,53,27,blackface,5)
  rect(c,a+1,249,50,25,'#535b56',4)
  legend(c,'F'+(i+1),a+26,264,15,35)
 }
}
const glyph=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgcde','abc','abcdefg','abcdfg']
function digits(c,v,x,y,scale,color){
 // Seven-segment modules in the speed repeater.
 const chars=String(round(v)).padStart(2,' ')
 for(let j=0;j<2;j++){
  c.save();c.translate(x+j*51*scale,y);c.scale(scale,scale)
  const on=glyph[Number(chars[j])]
  for(const [k,u,a,w,h] of [['a',6,0,33,7],['b',38,5,7,35],['c',38,44,7,35],['d',6,76,33,7],['e',0,44,7,35],['f',0,5,7,35],['g',6,38,33,7]]){
   rect(c,u,a,w,h,chars[j]!==' '&&on.includes(k)?color:'#292820',2)
  }
  c.restore()
 }
}
function speedPanel(c,t,power){
 const speed=max(0,mph*t.speed),limit=round(mph*(t.limit||0))
 const fast=speed>limit+.8
 const color=fast?'#ff5333':amber
 const x=450
 frame(c,x,5,441,284)
 legend(c,'CAB SIGNAL',751,30,19,173)
 rect(c,x+24,25,172,178,blackface,12)
 for(const a of [-1,1])rect(c,560+82*a,38,2,145,'#303a30')
 digits(c,speed,493,51,1.37,color)
 legend(c,'MPH',560,184,22,77,paper)
 rect(c,669,49,198,105,blackface,4)
 digits(c,limit,685,61,.922,fast?'#ff673e':green)
 legend(c,'LIMIT',815,105,21,79)
 for(const [i,msg] of ['DOORS','BRAKE','POWER'].entries()){
  const active=[t.opening>.01,power<-.05,power>.05][i]
  const a=665+i*69
  rect(c,a,167,64,32,'#171e20',3)
  rect(c,a+2,169,59,27,active?[amber,'#ff653b',green][i]:'#404540',2)
  ink(c,msg,a+31,183,14,55,active?'#271b16':'#a0a49b','900')
 }
 rect(c,471,217,395,28,'#101813',4)
 for(let i=-14;i<=14;i++){
  const lit=i<0?power<=i/14:i>0?power>=i/14:true
  const col=i===0?paper:i<0?i< -10?'#ff4125':'#ff9930':green
  rect(c,664+i*13,222,10,18,lit?col:'#29362e',1)
 }
 legend(c,'BRAKE',527,265,18,107)
 legend(c,'COAST',668,265,18,105)
 legend(c,'TRACTION',809,265,18,105)
}
function airGauge(c,t,power){
 frame(c,899,5,366,284)
 const x=1028,y=148
 for(const [r,col] of [[123,'#0c1011'],[116,'#8a8e82'],[114,'#a7aa96'],[108,'#3c3f34'],[103,'#111915']])disc(c,x,y,r,col)
 function point(v,r){const a=PI*(.76+v/160*1.48);return [x+cos(a)*r,y+sin(a)*r]}
 for(let i=0;i<=80;i++){
  line(c,[point(i*2,i%10?91:84),point(i*2,98)],i%10?1.75:3,paper)
  if(!(i%10))ink(c,String(i*2),...point(i*2,72),15,33,paper,'bold')
 }
 ink(c,'PSI',x,y-32,18,68,paper)
 ink(c,'MAIN RES',x,y+44,12,91,paper)
 ink(c,'BRAKE CYL',x,y+61,12,94,'#ff634e')
 const brake=power<0?min(87,-53*power):t.speed<.04?36:0
 for(const [v,col] of [[126+min(1,power)*4,paper],[brake,'#ff5035']]){
  line(c,[point(v,-17),point(v,82)],5,col)
 }
 disc(c,x,y,12,'#7a8470');disc(c,x,y,7,'#171b18')
 const over=t.speed-(t.limit||0)>.357
 for(const [i,label] of ['SPEED','DOORS','ATC'].entries()){
  const active=[over,t.opening>.01,t.speed>.15&&!over][i]
  const Y=61+i*77
  disc(c,1201,Y,20,'#171a17');disc(c,1201,Y,16,active?[amber,'#ff5831',green][i]:'#393e37')
  if(active)disc(c,1197,Y-6,5,paper)
  legend(c,label,1201,Y+32,14,71)
 }
}

// Width increases to the operator's right. Recess a separate display and
// fasteners in the sloped pedestal rather than sticking them to the camera.
function desk(u,v,offset=0){
 return [10.166+v*.073-offset*.9,2.126+v*.151+offset*.43,.386+u*.936]
}
// Intersect the left edge of the default cab view with the desk at the
// lowest text row. Use the lens's actual field of view but a fixed seat
// direction so the display stays physically still while the player looks.
const eye=stockView('cab')
function visibleInset(camera){
 const [x,y,z]=desk(0,.18,.005)
 const half=1/camera.projectionMatrix.elements[0]
 const front=half*cos(eye.pitch)
 const xPart=(x-eye.x)*(front*cos(eye.yaw)-sin(eye.yaw))
 const yPart=(y-eye.y)*half*sin(eye.pitch)
 const edge=eye.z-(xPart+yPart)/(cos(eye.yaw)+front*sin(eye.yaw))
 const clipped=round((edge-z)*1268/.936)
 return clipped<24?0:max(143,min(335,clipped+13))
}
function panel(B,a,b,c,d,depth,tint,finish=coach){
 B.poly([desk(a,b,depth),desk(c,b,depth),desk(c,d,depth),desk(a,d,depth)],tint,finish)
}
function plinth(B,f){
 f.block(10.135,1.18,.836,.39,.866,1.041,0x4a504f)
 f.block(10.018,1.99,.835,.614,.101,1.057,seal)
 f.block(10.035,2.072,.835,.566,.033,1.063,dark,coach)
 f.block(10.277,2.097,.835,.051,.178,1.033,dark,coach)
 panel(B,-.033,-.063,1.033,1.081,0,0x303935)
 for(const s of [-.03,1.03]){
  B.poly([desk(s,-.05),desk(s,1.076),[10.306,2.289,.386+s*.936],[10.306,2.093,.386+s*.936]],dark)
 }
 const lip=desk(-.032,1.047,.014)
 f.block(lip[0]+.049,lip[1],.849,.108,.017,1.021,0x1d2325,coach)
 f.block(lip[0]-.005,lip[1]+.002,.85,.012,.013,1.018,0x414947,coach)
 for(const u of [-.016,.351,.704,1.015]){
  const radius=u>0&&u<1?.004:.01
  panel(B,u-radius,-.011,u+radius,1.014,.006,tin,chrome)
 }
 // Deadman's foot rest, gear cabinet, and the underside of the desk.
 f.block(10.019,1.319,.825,.056,.409,.646,black)
 for(let j=0;j<8;j++)f.block(9.981,1.359+j*.044,.825,.039,.022,.501,slate)
 f.block(9.749,1.235,.829,.291,.059,.638,0x252a2b)
 for(let j=0;j<7;j++)f.block(9.641+.036*j,1.294,.829,.016,.007,.574,steel,chrome)
}
const slate=0x515858

function controller(root,B,f,material){
 f.block(9.949,2.104,1.246,.293,.029,.206,slate,coach)
 f.block(9.946,2.131,1.259,.261,.01,.116,black)
 f.block(9.944,2.139,1.259,.222,.007,.028,0x121619)
 for(let i=-4;i<=4;i++)f.block(9.945+i*.026,2.136,1.191,.004,.007,i===0?.031:.013,cream)
 const lever=batch(T,material,true),handle=lever.frame(0,0)
 handle.lathe(0,0,[[.031,-.061],[.029,.029],[.018,.053],[.016,.157],[.029,.171]],steel,13,chrome)
 rod(lever,[[0,.174,.018],[0,.174,-.069]],.032,0x252725,coach,14)
 rod(lever,[[0,.174,-.064],[0,.174,-.122]],.032,0x1c2122,coach,14)
 handle.block(0,.201,-.057,.021,.014,.103,slate,chrome)
 for(const side of [-.124,.019])rod(lever,[[0,.174,side],[0,.174,side+.009]],.033,steel,chrome,14)
 for(let i=0;i<8;i++)rod(lever,[[0,.174,-.104+i*.013],[0,.174,-.1+i*.013]],.033,0x393e3f,coach,12)
 handle.block(0,.145,-.121,.043,.057,.004,seal,coach)
 const arm=lever.mesh('No. 3 · master controller')
 arm.position.set(9.966,2.12,1.259)
 root.add(arm)
 return power=>{arm.rotation.z=-power*.425}
}

function hardware(B,art,f){
 // Driver's stool behind the eye, with paired armrests.
 f.lathe(9.642,.838,[[.191,1.186],[.19,1.211],[.049,1.235],[.047,1.731],[.179,1.746]],dark,12)
 f.block(9.612,1.737,.826,.493,.127,.537,0x25303b)
 f.block(9.407,1.839,.826,.101,.536,.524,0x1b2429)
 for(const s of signs)f.block(9.548,1.992,.826+s*.321,.352,.059,.056,seal)
 const left=B.frame(0,0,1),right=B.frame(0,0,-1)
 // The windshield post sits on the brow. Below it the return runs down
 // the side of the sloped instrument case, clear of the Red Line glass.
 const shoulder=2.311
 f.block(10.26,shoulder,.353,.142,3.122-shoulder,.173,0x707574,chrome)
 f.block(10.198,shoulder,.395,.029,3.122-shoulder,.021,black)
 f.block(10.26,2.068,.309,.142,shoulder-2.068,.085,0x707574,chrome)
 f.block(10.198,2.063,.34,.029,shoulder-2.063,.021,black)
 left.block(9.767,1.947,.307,.679,.728,.043,slate)
 left.panel(9.815,2.303,.333,.24,.229,0x333738,grille)
 left.block(9.491,2.097,.344,.087,.387,.075,dark)
 // Radio handset, ear and microphone caps, coiled cable.
 rod(B,[[9.516,2.487,.371],[9.516,2.435,.415],[9.516,2.211,.415],[9.516,2.16,.371]],.028,black,coach,10)
 for(const y of [2.48,2.166])left.block(9.516,y-.047,.389,.108,.094,.079,black)
 const cable=[]
 for(let i=0;i<=72;i++){
  const a=i*PI/3
  cable.push([9.516+.015*cos(a),2.126-i*.00455,.425+.015*sin(a)])
 }
 cable.push([9.546,1.757,.414],[9.58,1.739,.381],[9.693,1.805,.311])
 rod(B,cable,.005,black,coach,5)
 const red=0xa92523
 const poster=art.plate('Cab plaque',246,143,c=>{
  rect(c,0,0,246,143,'#f9ecd5');rect(c,0,0,246,52,'#b02429')
  ink(c,'OPERATOR',123,27,33,227)
  ink(c,'CHECK PLATFORM',123,80,21,225,charcoal)
  ink(c,'BEFORE CLOSING',123,117,21,225,charcoal)
 })
 poster(left,9.788,2.367,.341,.205)
 f.block(9.928,1.927,1.317,.722,.17,.139,slate)
 right.block(-9.862,2.154,-1.308,.386,.565,.054,dark)
 right.panel(-9.862,2.53,-1.274,.301,.136,tin,grille)
 for(let j=0;j<3;j++){
  right.block(-9.742-.104*j,2.27,-1.269,.078,.119,.025,0x181c1a)
  right.block(-9.742-.104*j,2.298,-1.245,.052,.067,.021,[0x49836f,0xcc8f32,red][j])
 }
 for(let j=0;j<4;j++){
  const z=.406+.084*j
  f.lathe(9.975,z,[[.026,2.105],[.026,2.126],[.017,2.127]],tin,12,chrome)
  f.lathe(9.975,z,[[.016,2.126],[.019,2.146],[.012,2.15],[.001,2.15]],[red,0xd49e37,0x518269,0x50504e][j],10)
 }
 f.lathe(9.882,.43,[[.045,2.104],[.045,2.143],[.028,2.15]],0xedd360,12)
 f.lathe(9.882,.43,[[.024,2.141],[.024,2.17],[.046,2.18],[.044,2.201],[.038,2.21],[.001,2.21]],red,15)
 for(let i=0;i<7;i++){
  const z=.582+.062*i
  f.lathe(9.853,z,[[.019,2.104],[.019,2.125],[.015,2.128]],tin,9,chrome)
  rod(B,[[9.853,2.124,z],[9.853+(i%3?-.021:.021),2.161,z]],.008,steel,chrome)
 }
 f.block(9.868,3.121,.813,.824,.14,1.028,tin)
 f.block(9.737,3.103,.81,.296,.021,.598,0xfffddf,glow)
}

export function cab(root,B,art,material){
 const f=B.frame(0,0)
 plinth(B,f);hardware(B,art,f)
 const move=controller(root,B,f,material)
 const canvas=document.createElement('canvas')
 canvas.width=1268;canvas.height=294
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const screen=batch(T,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 screen.poly([desk(0,0,.005),desk(1,0,.005),desk(1,1,.005),desk(0,1,.005)],0xffffff)
 const panel=screen.mesh('No. 3 · cab signals')
 root.add(panel)
 let shown,train,car,inset=0,lens
 panel.onBeforeRender=(_renderer,_scene,camera)=>{
  if(!train||!camera.isPerspectiveCamera||camera.projectionMatrix.elements[0]===lens)return
  lens=camera.projectionMatrix.elements[0]
  const next=visibleInset(camera)
  if(next===inset)return
  inset=next
  display(c,train,car,inset)
  map.needsUpdate=true
 }
 return (t,index,watch,dt,clock,accel,id)=>{
  const power=max(-1.65,min(1,t.power??accel/1.14))
  const active=!index
  move(active?power:0)
  const update=watch.cam==='cab'
  train=active&&update?t:null
  car=id
  if(!train){inset=0;lens=undefined}
  const mark=active?[id,update,t.destination,t.stop,t.opening>.01?t.side:'x',t.at?.id,
   update?round(t.speed*mph):0,update?round((t.limit||0)*mph):0,update?round(power*14):0,
   update&&t.speed-(t.limit||0)>.357].join('|'):'off'
  if(shown===mark)return
  shown=mark
  rect(c,0,0,1268,294,'#222622')
  if(active){
   display(c,t,id,inset);speedPanel(c,t,power);airGauge(c,t,power)
  }
  map.needsUpdate=true
 }
}
