import * as T from 'three'
import {batch,dice} from '../architectural.js'
import {sculpture} from '../forms.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {cone} from '../rescue.js'
import {disposeObject} from '../raceMarks.js'

const {min,max,PI,sin,cos,abs}=Math
const orange=0xf46210,amber=0xffa113,white=0xf2f2f1,black=0x1d2128,steel=0xb2bbbd,gray=0x555956,iron=0x404048
const sides=[-1,1]
const pace='900',safety='#ff7124',text='#0f1015'

function printBoards(art,o){
 const sign=art.plate('closed',301,186,(c,w,h)=>{
  rect(c,0,0,w,h,'#f9f9f9',11)
  rect(c,4,4,w-8,h-8,text,9);rect(c,9,9,w-18,h-18,'#fff',6)
  ink(c,'ROAD',w/2,61,65,207,text,pace)
  ink(c,'CLOSED',w/2,132,66,w-41,text,pace)
 })
 const band=art.plate('tape',477,47,(c,w,h)=>{
  rect(c,0,0,w,h,'white')
  for(let i=-1;i<=6;i++){
   const x=i*81
   c.fillStyle=safety;c.beginPath()
   for(const [a,b] of [[0,0],[43,0],[-2,h],[-45,h]])c.lineTo(x+a,b)
   c.closePath();c.fill()
  }
  for(const x of [22,w-22])for(const y of [10,36]){
   rect(c,x,y,4,4,'#626262')
   rect(c,x,y+3,4,1,'#d7d7d7')
  }
 })
 const arrow=art.plate('detour',369,164,(c,w,h)=>{
  rect(c,0,0,w,h,safety,11);rect(c,5,5,w-10,h-10,text,9);rect(c,10,10,w-20,h-20,safety,6)
  ink(c,'DETOUR',w/2,48,61,272,text,pace)
  c.fillStyle=text;c.beginPath()
  c.translate(w/2,112);c.scale(o.turn,1)
  for(const [x,y]of [[-126,-11],[60,-11],[43,-34],[93,-28],[135,0],[93,28],[43,34],[60,11],[-126,11]])c.lineTo(x,y)
  c.closePath();c.fill()
 })
 const via=art.plate('turn',388,86,(c,w,h)=>{
  rect(c,0,0,w,h,'#111920',6)
  rect(c,5,5,w-10,h-10,safety,4)
  ink(c,'VIA '+o.via.toUpperCase().replace(' STREET',' ST').replace(' AVENUE',' AVE'),w/2,h*.52,48,w-35,text,'bold')
 })
 const machine=art.plate('machine',212,72,(c,w,h)=>{
  rect(c,0,0,w,h,'#202930')
  ink(c,'AIR 185',w/2,h*.53,53,w-21,'#f6e7c7','italic 900')
 })
 const paddle=art.plate('paddle',203,203,(c,w)=>{
  function oct(r,col){
   c.beginPath()
   for(let j=0;j<8;j++){
    const a=(j+.5)*PI/4
    c.lineTo(w*.5+r*cos(a),w*.5+r*sin(a))
   }
   c.closePath();c.fillStyle=col;c.fill()
  }
  oct(109,'white');oct(103,'#ad1f27')
  ink(c,'STOP',w*.5,w*.51,59,w-33,'white',pace)
 })
 return {sign,band,arrow,via,machine,paddle}
}

function barricades(B,base,print,o,F){
 for(const s of sides){
  const z=11.171,span=(o.w-.748)*.666
  const f=B.frame(0,0,s,0),{block}=f
  for(let j=-1;j<=1;j++){
   const x=j*span
   for(const k of sides){
    const p=x+k*(span*.5-.184)
    block(p,.022,z,.114,.088,.776,black)
    block(p,.112,z,.072,1.18,.073,white)
    const {oval}=sculpture(B,f)
    oval(p,.148,z-.172,.245,.088,.141,0xb19773,7,4)
    if(j&&j===k){
     block(p,1.28,z,.114,.132,.127,0xd28729)
     oval(p,1.438,z,.118,.124,.043,black)
     const blink=F[j===s?0:1].frame(0,0,s,0)
     sculpture(F[j===s?0:1],blink).oval(p,1.438,z+.028,.101,.101,.033,amber)
    }
   }
   for(let k=0;k<3;k++){
    const height=.273+.396*k
    block(x,height,z+.059,span-.031,.226,.042,white)
    print.band(f,x,height+.003,z+.083,span-.037,.219)
   }
  }
  block(.02,.446,z+.106,1.476,.906,.032,steel)
  print.sign(f,.02,.458,z+.124,1.452,.882)
  if(s===1){
   const x=o.turn*(span*.74)
   block(x,.114,z-.109,.074,2.697,.104,steel)
   for(const y of [1.53,2.43]){
    const sh=y<2?.746:.378
    block(x,y,z+.146,1.684,sh,.046,steel)
    const fn=y<2?print.arrow:print.via
    fn(f,x,y,z+.171,1.675,sh)
   }
  }
  for(const sign of sides){
   for(let j=0;j<6;j++){
    const p=sign*(o.w-.279)
    if(j===0&&s===1&&sign===o.turn)continue
    cone(f,p,.021,10.7-j*1.911,.98)
   }
   cone(f,sign*.684,.024,z+.49)
  }
 }
 // A stop paddle beside the detail officer.
 const x=o.turn*(o.w-.799)
 base.beam([x,.036,11.106],[x,1.531,11.106],.019,steel,9)
 print.paddle(base,x,1.251,11.119,.556,.556)
}

function trailer(B,f,F,o){
 const x=-o.turn*1.153,z=6.201
 const {block,beam}=f,{loft}=sculpture(B,f)
 block(x,.427,z,1.917,.16,2.16,black)
 block(x,.558,z,1.889,.198,1.837,orange)
 block(x,.656,z,.887,.516,1.034,orange)
 block(x,.756,z+.521,.642,.272,.023,black)
 block(x,.776,z+.542,.466,.226,.021,iron)
 beam([x,.51,z-.432],[x,.38,z-2.672],.062,steel,7)
 for(const s of sides){
  const u=s*.94+x
  for(const a of sides){
   block(u,.031,z+a,.264,.041,.255,black)
   block(u,.047,z+a,.056,.763,.052,steel)
  }
  block(u,.457,z,.337,.194,.952,orange)
  loft('x',[[u-.119,.346,z,.002],[u-.117,.346,z,.331],[u+.117,.346,z,.344],[u+.118,.346,z,.01]],black)
  loft('x',[[u-.133,.346,z,.003],[u-.127,.346,z,.173],[u+.127,.346,z,.173],[u+.133,.346,z,.004]],steel)
  block(x+s*.807,.529,z,.082,2.021,.099,iron)
  beam([x+s*.807,.66,z-.936],[x+s*.807,2.049,z],.033,steel)
 }
 block(x,1.581,z,2.517,1.351,.212,0x15191b)
 block(x,1.626,z+.109,2.419,1.257,.024,0x0b0e14)
 block(x,2.927,z,2.498,.081,.703,gray)
 for(let i=-4;i<=4;i++)block(x+i*.264,3.011,z,.243,.014,.66,0x0f253a)
 function bulb(j,k,group){
  const X=x+o.turn*j*.251,Y=2.238+k*.249
  loft('z',[[X,Y,z+.118,.109],[X,Y,z+.226,.104],[X,Y,z+.227,.089]],black)
  sculpture(F[group],F[group].frame(0,0)).oval(X,Y,z+.214,.082,.082,.024,0xffbc23,10,4)
 }
 for(let j=-4;j<=4;j++)bulb(j,0,j<-1?0:j<2?1:2)
 for(const a of sides)for(let k=1;k<3;k++){
  bulb(4-k,a*k,2)
  bulb(-k,a*k,1)
 }
}


function repave(B,f,labels){
 const {block,beam,lathe}=f,{oval,loft}=sculpture(B,f),rnd=dice(13031)
 const tar=0x212022,gold=0xf4b124
 block(0,.013,.21,5.5,.014,15.14,0x353435)
 for(let i=0;i<62;i++){
  const x=(rnd()-.5)*5.31
  block(x,.027,(rnd()-.5)*6.7,.007+.091*rnd(),.002,4.117+rnd()*4.193,rnd()>.5?0x39383b:0x313133)
 }
 for(const s of sides){
  block(1.754*s,.032,.231,.038,.003,7.473,0xeee7b1)
  block(2.393*s,.041,-5.63,.151,.019,3.601,0x594d3c)
 }
 block(0,.034,.39,1.01,.022,2.897,tar)
 block(.062,.048,.389,.69,.019,2.325,0x100e10)
 block(.296,.067,-2.655,2.412,.058,2.52,0x614136)
 for(const s of sides){
  block(1.141*s+.31,.125,-2.7,.022,.003,2.283,0x999290)
  for(const k of sides)oval(1.085*s+.312,.126,-2.691+k*1.113,.04,.016,.04,iron,7,4)
 }
 // Air hammer runs off a towable diesel compressor.
 const x=.422,z=.553
 lathe(x,z,[[.023,.068],[.028,.34],[.067,.389],[.071,.481],[.092,.519],[.092,.879],[.075,.93],[.074,1],[.014,1.015]],gold,14)
 for(const y of [.453,.879,.933])lathe(x,z,[[.097,y],[.098,y+.028]],iron,14)
 for(const s of sides){
  const Z=z+.137*s
  beam([x,.977,z],[x,.993,Z+.083*s],.03,black,8)
  beam([x,.799,Z*.25+z*.75],[x,.991,Z+.066*s],.014,steel)
 }
 for(let i=0;i<252;i++){
  const x=(rnd()-.491)*2.141,z=(rnd()-.45)*3.03
  const r=(.01+rnd()**2*.076)*(1-Math.abs(x)*.33)
  oval(x,.043+r*.35,z,r*1.441,r*.749,r,[0x624b39,0x483f32,0x2e2d2e,0x373637,0x56555c][i%5],5,3)
 }
 const line=[[x,.82,z],[x-.14,.752,z],[.11,.129,.21],[-.22,.082,-1.11],[-.643,.136,-2.11],[-.14,.139,-3.61],[-.9,.042,-4.7],[-.142,.517,-5.21]]
 for(let j=0;j<line.length-1;j++)beam(line[j],line[j+1],.023,0x8f3022,8)
 const p=-.244,d=-6.449
 block(p,.343,d,1.311,.169,2.204,black)
 block(p,.497,d,1.319,.823,2.088,gold)
 block(p,1.29,d,1.214,.084,1.917,0xf8b72e)
 block(p,.68,d+1.051,.982,.51,.018,iron)
 labels.machine(f,p,.79,d+1.067,.827,.288)
 for(const side of sides){
  const X=p+side*.732
  loft('x',[[X-.09,.356,d,.01],[X-.088,.356,d,.333],[X+.088,.356,d,.341],[X+.089,.356,d,.01]],black,16)
  loft('x',[[X-.121,.356,d,.01],[X-.114,.356,d,.173],[X+.114,.356,d,.173],[X+.121,.356,d,.01]],steel,14)
  block(X,.667,d,.317,.069,.898,gold)
  block(X,.739,d,.028,.487,1.453,black)
  for(let i=-3;i<=3;i++)block(X,.993+.059*i,d,.037,.022,1.347,gray)
  beam([p+side*.512,.44,d-.913],[p,.326,d-2.653],.058,iron)
 }
 block(p,.077,d-2.39,.048,.44,.067,steel)
 for(const [x,z] of [[-2.36,-4.11],[2.24,2.799],[-1.714,-3.86],[2.14,-3.46],[-1.56,2.456]]){
  const d=.151+rnd()*.064
  lathe(x,z,[[d,.023],[d+.017,.088],[d,.18],[d+.031,.516],[d+.031,.563],[d+.015,.599],[d-.021,.608],[d-.061,.582,black],[d-.088,.347,iron]],rnd()<.36?white:orange,12)
  for(const j of [.116,.4])lathe(x,z,[[d+.037,j],[d+.037,j+.041]],white,12)
 }
}

function build(scene,g,o){
 const group=new T.Group()
 const body=new T.MeshStandardMaterial({vertexColors:true,roughness:.657,metalness:.159,side:T.DoubleSide})
 const B=batch(T,body),base=B.frame(0,0),art=panelAtlas(1024,{brightness:.918})
 const print=printBoards(art,o)
 const F=[0,1,2].map(()=>batch(T,new T.MeshBasicMaterial({color:0xffb627,side:T.DoubleSide})))
 barricades(B,base,print,o,F)
 trailer(B,base,F,o);repave(B,base,print)
 group.add(B.mesh('Street repair · compressor, traffic control and fresh asphalt'))
 art.finish(group,'Street repair · notices')
 const bulbs=F.map(b=>b.mesh('Advance arrow and warning lamps'))
 group.add(...bulbs)
 group.name='Street repair · '+o.name
 const y=g.height(o.x,o.z)
 group.position.set(o.x,y,o.z);group.rotation.y=Math.atan2(-o.u,-o.v)
 for(const m of group.children){
  const pos=m.geometry.attributes.position
  const lane=o.at(0,1),across=o.at(1,0)
  const dx=g.height(across.x,across.z)-y,dz=g.height(lane.x,lane.z)-y
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),Y=pos.getY(i)
   const p=o.at(x,z)
   const r=min(1,max(0,(Y-.116)*2.046))
   pos.setY(i,Y+(g.height(p.x,p.z)-y)*(1-r)+(x*dx+z*dz)*r)
  }
  m.geometry.computeBoundingSphere()
 }
 scene.add(group)
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 return {group,step(time){
  for(let j=0;j<3;j++){
   const u=time%.997
   const on=reduced||u>=j*.148&&u<.822
   bulbs[j].material.color.setRGB(...(on?[4.636,1.323,.02]:[.127,.046,.007]))
  }
 }}
}
export function roadCrew(scene,g){
 let current,art
 return (o,x,z,t)=>{
  const event=o?.type==='closure'?o:null
  if(current!==event){
   if(art)disposeObject(art.group)
   current=event
   art=current?build(scene,g,current):null
  }
  if(art){
   art.group.visible=(o.x-x)**2+(o.z-z)**2<265*265
   art.step(t)
  }
 }
}
