import * as T from 'three'
import {batch} from './architectural.js'
import {panelAtlas,ink,rect} from './panels.js'
import {site,areaDetail} from './publicWorks.js'
import {cone} from './rescue.js'
import {parkFence} from './parks.js'

const {cos,sin,atan2,PI}=Math
const X=-1933.85,Z=-1028.65,a=atan2(-2.9,-27.5)
const black=0x24282b,green=0x18653c,orange=0xf67824,dark=0x343739,brick=0xad5e46,
 concrete=0xd3cabb,cream=0xe8d9ad,white=0xf4f4e6,gold=0xfec422,metal=0x929791
const paper='#fffcf2',evergreen='#10613b',red='#df2825',inkBlack='#18181a'
export function storageLot(data,blocks){
 const b=data.buildings[72259]
 if(!b)return
 // The drive-in door is inset. Leave a recess for pedestrians and the cab.
 const mix=(x,z)=>[X+cos(a)*x-sin(a)*z,Z+sin(a)*x+cos(a)*z]
 b.p.splice(1,0,...[[-2.02,0],[-2.02,-10.4],[2.02,-10.4],[2.02,0]].map(p=>mix(...p)))
 for(const block of blocks)block.rows=block.rows.filter(r=>{
  if(r.id!==72259&&r.id!==72592)return true
  block.nv-=r.nv;block.facets-=r.nf
  return false
 })
}
function blade(S,f,art){
 // Independent white boxes attached to a triangulated steel upright
 // visible from either end of Main Street.
 for(const s of [-1,1]){
  for(const z of [.34,2.02]){
   f.block(s*.154,4.39,z,.064,10.7,.064,black)
   f.beam([s*.15,10.68,-5.6],[s*.15,14.7,z],.045,black)
  }
  f.beam([s*.92,10.12,-2.09],[s*.15,14.71,.03],.049,dark)
  f.block(s*.15,12.7,-1.26,.085,.078,3.42,black)
 }
 const bottom=art.plate('service board',207,149,(c,w,h)=>{
  rect(c,0,0,w,h,paper)
  for(const [i,v] of ['TRAILER HITCHES','BIKE RACKS','SOLD & INSTALLED','UHAUL.COM'].entries()){
   ink(c,v,w/2,22+i*35,i===2?19:27,w-17,i===2?red:inkBlack,'900')
  }
 })
 const symbol=art.plate('roundel',156,156,c=>{
  for(const [r,col] of [[77,paper],[70,'#2a80ba'],[52,paper]]){
   c.beginPath();c.arc(78,78,r,0,2*PI);c.fillStyle=col;c.fill()
  }
  rect(c,46,53,65,9,red);ink(c,'U-HAUL',78,76,23,84,'#112332','900')
  ink(c,'STORAGE',78,97,17,74,inkBlack,'bold')
 })
 f.block(0,4.414,1.314,.494,2.642,2.341,black)
 for(const s of [-1,1]){
  const side=S.F(s*.25,0,0,-s,S.Y(0,0))
  bottom(side,-s*1.314,4.454,0,2.271,1.242)
  symbol(side,-s*1.314,5.712,0,1.34)
  for(let j=0;j<5;j++){
   const ch='LUAHU'[j],y=7.056+1.581*j
   if(s===1)f.block(0,y,1.314,.533,1.559,2.341,dark)
   art.plate('box '+ch,236,159,(c,w,h)=>{
    rect(c,0,0,w,h,paper)
    rect(c,11,h-24,w-22,15,red)
    c.save();c.translate(w/2,77);c.scale(1.21,.894)
    ink(c,ch,0,0,168,151,inkBlack,'1000 168px Arial Black, Arial')
    c.restore()
   })(side,-s*1.314,y+.033,.021,2.263,1.493)
  }
 }
}
function marquee(B,f,art){
 const board=art.plate('diamonds',991,291,(c,w,h)=>{
  rect(c,0,0,w,h,'#efe0ba')
  for(let k=0;k<3;k++)for(let j=-1;j<8;j++){
   const x=w*j/7,y=141*k-66
   c.beginPath();c.moveTo(x,y);c.lineTo(x+70,y+70);c.lineTo(x,y+141);c.lineTo(x-70,y+70);c.closePath()
   c.fillStyle='#e1cca3';c.fill()
  }
  c.beginPath()
  for(let i=0;i<=w;i+=2)c.lineTo(i,231+9*sin(8*PI*i/w+.73))
  c.strokeStyle=red;c.lineWidth=38;c.stroke()
  for(let x=0;x<w;x+=6){
   rect(c,x,0,1,h,'rgba(52,34,28,.22)');rect(c,x+1,0,1,h,'rgba(255,255,238,.21)')
  }
 })
 f.block(0,5.09,.112,27.7,4.122,.46,cream)
 for(const s of [-1,1]){
  const x=s*6.899,words=s<0?'U-MOVE':'U-STORE',pitch=10.792/words.length
  board(f,x,5.1,.346,13.81,4.11)
  for(let i=0;i<words.length;i++){
   const a=x+pitch*(i+.5-words.length/2)
   const ch=words[i]
   const letter=art.plate('letter'+ch,104,124,(c,w,h)=>{
    ink(c,ch,w/2,h*.557,119,w-9,'#22272c','900 119px Arial, sans-serif')
   })
   letter(f,a+.03,7.22,.378,pitch*.812,1.672,0x938166,.4)
   letter(f,a,7.31,.525,pitch*.812,1.672)
  }
  for(let i=0;i<=16;i++)f.block(x+(i-8)*.853,5.13,.35,.016,4.055,.017,0xe5dfc3)
  for(const y of [5.042,9.193])f.block(x,y,.241,13.856,.104,.437,dark)
  for(const u of [3.21,10.59]){
   f.beam([s*u,9.72,.06],[s*u,9.884,1.12],.029,dark)
   f.block(s*u,9.787,1.043,.553,.091,.292,black)
   f.block(s*u,9.766,1.056,.495,.034,.196,0xf0e5c7,16)
  }
 }
 art.plate('number',72,32,c=>ink(c,'844',36,16,30,68,inkBlack))(f,13.16,8.781,.383,.681)
}
function doorBank(f,art){
 const piers=[-13.562,-9.526,-4.521,-2.223,2.223,4.521,9.526,13.562]
 for(const x of piers){
  f.block(x,-.174,-.08,.421,4.591,.533,concrete,4)
  f.block(x,.019,-.079,.505,.311,.622,0x948a7b,4)
  f.block(x,4.057,-.079,.488,.243,.605,0xdccfc0,4)
 }
 f.block(0,4.314,-.015,27.636,.814,.18,brick,2)
 f.block(0,4.251,.018,27.656,.118,.401,concrete,4)
 const inOut=art.plate('entrance',456,57,(c,w,h)=>{
  rect(c,0,0,w,h,evergreen)
  ink(c,'↓    DRIVE-IN ENTRANCE    ↓',w/2,30,41,w-14,paper,'900')
 })
 f.block(0,4.046,.231,4.422,.657,.249,gold)
 inOut(f,0,4.099,.36,4.326,.514)
 const deal=art.plate('yard sign',109,150,(c,w,h)=>{
  rect(c,0,0,w,h,'#e2ff49')
  rect(c,4,4,w-8,48,'#198443');ink(c,'RENT IT',55,27,26,94,paper,'900')
  ink(c,'$19.95',55,78,45,101,inkBlack,'900');ink(c,'IN-TOWN',55,109,17,91,inkBlack)
  rect(c,6,125,97,18,evergreen);ink(c,'ASK INSIDE',55,135,13,88,paper)
 })
 const crest=art.plate('crest',125,125,(c,w,h)=>ink(c,'C',w/2,h*.54,121,106,inkBlack,'900 121px Georgia'))
 const ad=art.plate('storage orange',117,139,(c,w,h)=>{
  rect(c,0,0,w,h,'#ef721f');rect(c,10,9,w-20,8,red)
  ink(c,'U-HAUL',w/2,32,29,w-14,inkBlack,'900')
  ink(c,'SELF',w/2,63,38,w-18,paper,'900')
  ink(c,'STORAGE',w/2,93,26,w-12,paper,'900')
  rect(c,9,111,w-18,19,evergreen);ink(c,'RENT HERE',w/2,122,15,87,paper)
 })
 for(const sign of [-1,1]){
  const x=sign*3.372
  f.block(x,.016,-.381,1.929,4.288,.624,0xe7dfcf,2)
  crest(f,x,2.698,-.05,1.115)
  for(let j=0;j<13;j++){
   let t0=j*PI/13,t1=(j+1)*PI/13
   f.beam([x+.895*cos(t0),3.178+.722*sin(t0),-.049],[x+.895*cos(t1),3.178+.722*sin(t1),-.049],.076,concrete)
  }
  if(sign<0){
   f.block(x,.042,-.022,1.229,2.489,.133,dark)
   f.panel(x,.854,.049,1.02,1.503,0x395052,8)
   f.block(x+.42,1.022,.118,.07,.473,.107,metal)
  }else deal(f,x-.19,.853,-.033,1.111,1.462)
  f.block(sign*1.996,.017,.003,.119,4.074,.27,gold)
  f.block(sign*7.02,-.061,-.061,4.646,.721,.367,brick,2)
  f.block(sign*7.02,3.821,-.09,4.632,.43,.356,concrete,4)
  for(let i=0;i<4;i++){
   const a=sign*(5.297+i*1.142)
   f.block(a,.562,-.174,1.153,3.399,.085,0x9aa5a1,8)
   if(sign<0){
    f.panel(a,.753,-.091,1.014,1.69,i===3?cream:0xd66735,4)
    for(let j=0;j<12;j++)f.panel(a,.809+j*.131,-.071,.934,.02,i===3?white:0x9b3720,0)
   }
   f.block(a-.532,.158,-.075,.104,4.112,.153,black)
   f.block(a+.526,.158,-.075,.074,4.112,.153,black)
   f.block(a,.126,-.056,1.143,.194,.225,black)
   for(const y of [.625,2.543,3.754])f.block(a,y,-.084,1.172,.106,.126,black)
   if(i===1&&sign>0)ad(f,a,.663,.013,.925,1.279)
  }
  const pos=sign*4.143
  for(const side of [-1,1])f.beam([pos,.03,2.24+.318*side],[pos,1.286,2.24],.036,white)
  f.block(pos,.205,2.424,.817,1.153,.052,white)
  deal(f,pos,.254,2.455,.736,1.028)
 }
 f.block(11.553,.014,-.149,3.724,4.353,.272,green)
 for(let j=0;j<3;j++){
  f.block(10.373+j*1.177,.095,.029,1.059,3.974,.092,0x476f67,8)
  f.block(10.373+j*1.177,2.712,.103,1.143,.095,.115,metal)
 }
 ad(f,12.741,.858,.114,.94,1.257)
 f.block(11.897,1.034,.158,.064,.538,.09,white)
 f.block(-11.566,-.08,-.21,3.757,4.465,.264,black)
 for(let j=0;j<41;j++)f.block(-11.561,j*.094,-.055,3.531,.078,.064,j<5?orange:0x353536)
 f.block(-11.547,3.797,.376,3.848,.361,1.279,gold)
 art.plate('load',341,41,c=>{rect(c,0,0,341,41,evergreen);ink(c,'Storage Load / Unload',171,21,31,321,paper,'900')})(f,-11.547,3.797,1.022,2.703,.34)
 const storage=art.plate('storage',50,308,(c,w,h)=>{
  rect(c,0,0,w,h,evergreen)
  for(const [i,v]of [...'STORAGE'].entries())ink(c,v,25,25+i*42,36,43,paper,'900')
 })
 for(const x of [-13.301,-9.815]){
  storage(f,x,1.067,.214,.396,2.498)
  f.lathe(x,.479,[[.091,.01],[.091,1.231],[.071,1.296],[0,1.308]],gold,8)
 }
}
function rental(S,art,x,z,w,h,d,turn=0){
 const f=S.ground(x,z,cos(turn),sin(turn)),p=f.block,t=d/2,box=d-2.66
 const more=h>3.1
 p(0,.574,0,w-.224,.302,d-.119,dark)
 p(0,.796,-1.331,w,h-.796,box,white)
 p(0,2.216,t-1.952,w,h-2.197,1.426,white)
 p(0,.742,t-1.31,2.042,.677,2.522,white)
 p(0,1.361,t-1.901,2.06,.863,1.314,0x313f45,8)
 p(0,.476,t-.094,2.193,.217,.253,metal)
 p(0,.666,t-.056,1.368,.68,.19,black)
 for(let i=0;i<5;i++)p(0,.756+.102*i,t+.051,1.21,.032,.043,metal)
 for(const side of [-1,1]){
  p(side*.855,.805,t-.042,.323,.343,.108,0xfefbeb,8)
  p(side*.867,1.12,t-.032,.298,.083,.14,gold)
  p(side*1.148,1.61,t-1.291,.202,.448,.189,dark)
  p(side*1.066,1.613,t-1.298,.302,.044,.079,dark)
  for(const y of [1.418,2.143])p(side*1.027,y,t-1.936,.071,.096,1.386,white)
  for(const v of [t-1.302,t-2.576])p(side*1.023,1.389,v,.073,.838,.065,white)
  p(side*1.008,1.667,t-1.255,.066,.567,.073,white)
  p(side*.667,h-.088,t-1.219,.131,.056,.084,gold)
  for(const s of [t-1.066,-t+1.587]){
   const center=side*1.024
   f.beam([center-side*.278,.398,s],[center+side*.099,.398,s],.398,black,13)
   f.beam([center+side*.101,.398,s],[center+side*.125,.398,s],.211,metal,12)
   p(center+side*.145,.246,s,.013,.307,.308,metal)
  }
  p(side*w*.501,.829,-1.333,.028,.281,box-.061,orange)
  p(side*w*.502,h-.611,-1.348,.027,.096,box-.117,0xc72a24)
  const sideGraphic=art.plate('rent van side',373,144,(c,w,h)=>{
   rect(c,0,0,w,h,paper)
   rect(c,13,4,150,11,red);ink(c,'U-HAUL',89,44,50,151,inkBlack,'900')
   ink(c,'$19.95',90,93,53,141,evergreen,'900')
   rect(c,0,118,w,26,'#e86423');ink(c,'IN-TOWN • ONE-WAY',94,131,18,171,paper)
   rect(c,182,0,191,118,'#3080a9');rect(c,182,74,191,47,'#135575')
   for(let i=0;i<3;i++){
    const m=207+59*i
    c.beginPath();c.moveTo(m,92);c.lineTo(m+32,13+i%2*11);c.lineTo(m+30,92)
    c.closePath();c.fillStyle=paper;c.fill()
    rect(c,m-1,97,47,6,'#e5a452')
   }
  })
  const pt=(y,b)=>f.p(side*(w*.5+.027),y,-1.333-side*b*box*.467)
  sideGraphic.face([pt(1.118,-1),pt(1.118,1),pt(h-.135,1),pt(h-.135,-1)])
 }
 art.plate('rent van',284,64,(c,w,h)=>{
  rect(c,13,1,w-26,11,red)
  ink(c,'U-HAUL',w/2,39,55,w-19,inkBlack,'900')
 })(f,0,2.36,t-1.233,w-.267,more?.554:.427)
 for(let i=-1;i<=1;i++)S.post(x-sin(turn)*i*(t-1),z+cos(turn)*i*(t-1),1.072)
}
export function depot(scene,g,mat){
 const B=batch(T,mat),art=panelAtlas(1024,{lit:true}),S=site(B,g,X,Z,a),f=S.ground(0,0)
 const p=f.block
 S.clear((x,z)=>z<2.638&&z>-56&&x<13.893&&x>-52)
 // Rear masonry warehouse, rooftop cap, east wall and setback service bays.
 for(const [x,z,w,d]of [[0,-20.744,27.653,20.566],[-3.264,-44.336,31.896,26.622]]){
  p(x,-.34,z,w,10.688,d,brick,2)
  p(x,10.278,z,w+.103,.176,d+.117,metal,4)
 }
 p(0,4.318,-5.242,27.651,6.012,10.461,brick,2)
 for(const sign of [-1,1])p(sign*7.941,-.292,-5.563,11.75,4.908,10.291,0x704c3c,2)
 for(const [w,h]of [[27.703,10.1],[19.76,10.46],[9.21,11.046]]){
  p(0,8.986,-.352,w,h-8.986,.683,brick,2)
  p(0,h,-.348,w+.171,.137,.835,dark)
 }
 for(const x of [-10.716,4.308,9.393]){
  const z=x===4.308?-17.016:-39.491
  p(x,10.393,z,3.169,1.31,2.643,0xbebfba,4)
  p(x,11.643,z,3.283,.125,2.777,metal)
  for(const u of [-.758,.758])f.lathe(x+u,z,[[.593,11.72],[.593,11.821],[0,11.823]],black,8)
 }
 f.panel(0,.056,-10.439,4.156,4.33,0x161819)
 p(0,-.11,-5.133,4.124,.221,10.419,0x376950,4)
 for(const sign of [-1,1]){
  p(sign*1.841,.103,-5.133,.268,.12,10.713,gold)
  for(let i=0;i<3;i++){
   p(sign*.932,4.179,-1.043-i*3.186,.137,.113,2.688,0xfffded,16)
   p(sign*1.788,.174,-1.924-i*3.124,.118,1.337,.118,gold)
  }
  cone(f,sign*1.674,.11,-.264,.88)
  S.post(sign*1.677,-.258,.147)
  S.light(scene,sign*6.613,.841,8.843,0xfffcdd,1.172)
 }
 S.light(scene,0,-2.861,3.991,0xe1f2ff,1.61)
 S.light(scene,-10.402,1.171,3.58,0xfdfcea,.89)
 const east=S.F(-13.846,0,0,1,S.Y(0,0))
 for(const x of [-4.056,-8.153,-12.262,-16.37]){
  east.block(x,.004,.025,3.724,3.921,.12,dark)
  for(let j=0;j<27;j++)east.block(x,.184+j*.134,.13,3.544,.117,.064,orange)
  east.block(x,.02,.172,3.561,.188,.111,black)
 }
 art.plate('garage wall',601,131,(c,w,h)=>{
  rect(c,0,0,w,h,'#f1e6d2')
  for(let i=0;i<6;i++){
   const d=232*Math.pow(.603,i)
   const x=3+(232-d)/.397
   rect(c,x,0,d-7,h,i%2?'#c5543d':'#d66856')
   for(let j=0;j<15;j++)rect(c,x,j*8.7,d-9,2,'#af4334')
  }
  ink(c,'YOUR STORAGE PLACE',291,70,49,508,'#ffe8d7','400')
 })(east,-9.92,4.31,.147,18.992,4.992)
 doorBank(f,art)
 overflow(S,art)
 if(!g.desktop)bikeMark(S)
 marquee(B,f,art)
 blade(S,f,art)
 S.surface([[-52,.021],[-14,.021],[-14,-31.07],[-19.124,-31.07],[-19.124,-54],[-52,-54]],0x838382,4,.045)
 for(let j=0;j<11;j++){
  const x=-16.06-j*3.392
  S.path(x,-1.12,x,-10.542,.105,white,0,.057)
  if(j===4||j===5||j===1||j===0)continue
  rental(S,art,x-1.646,-5.918+(j%3)*.3,2.429,j%2?3.433:3.084,j%2?8.433:7.13,.063*sin(j))
 }
 for(let j=0;j<5;j++)rental(S,art,-45.55+j*4.36,-29.551,2.51,3.541,9.065,-.284)
 parkFence(S,[[-52,-49],[-52,-.24],[-37.511,-.24]],1.467,.063,black)
 for(const x of [-50.243,-27.431,-17.21]){
  const q=S.ground(x,-1.136)
  q.lathe(0,0,[[.212,-.071],[.18,.58],[.059,.643],[.059,6.934],[0,7.06]],dark,8)
  q.block(0,6.832,-.487,.221,.192,1.151,dark)
  q.block(0,6.81,-.799,.231,.047,.624,0xfff9dc,16)
  S.light(scene,x,-1.973,6.611,0xffedcf,1.4)
  S.post(x,-1.13,.144)
 }
 const root=new T.Group()
 root.add(B.mesh('Main Street · former garage and fleet'))
 art.finish(root,'Cambridge moving and storage')
 return areaDetail(scene,'844 Main Street',X,Z,751,root)
}

function overflow(S,art){
 const y=S.Y(24,0),f=S.F(25,-.398,1,-.016,y)
 const cement=0xb7ab96,shell=0xeee8da
 f.block(0,-.242,-28.741,15.817,4.896,57.268,cement,4)
 f.block(-.06,4.547,-28.742,15.913,19.174,57.16,shell)
 f.block(0,23.698,-28.742,16.166,.326,57.617,white,4)
 for(const x of [-4.72,1.307,6.36]){
  f.block(x,23.918,-14.081+x*1.31,2.134,1.167,2.086,0xa8aaa2,4)
 }
 const roll=art.plate('ribbing',114,263,(c,w,h)=>{
  rect(c,0,0,w,h,'#eeeadd')
  for(let x=0;x<w;x+=6){
   rect(c,x,0,1.5,h,'#beb9ad');rect(c,x+2,0,1,h,paper)
  }
 })
 for(const [section,n] of [[f,3],[S.F(16.944,-29.17,0,1,y),11],[S.F(32.92,-29.228,0,-1,y),11]]){
  const pitch=n===3?5.303:5.218
  for(let j=0;j<n;j++){
   const x=(j-n*.5+.5)*pitch,z=n===3?.017:.018+(section===f?0:.44)
   for(let k=0;k<5;k++){
    const h=4.57+k*3.799
    roll(section,x,h,z,pitch+.004,3.796)
    if(n===3||k===3&&j%3===1){
     section.block(x,h+1,z+.037,1.045,1.688,.088,0x68696a)
     section.panel(x,h+1.049,z+.094,.946,1.558,0x939598,8)
     section.block(x,h+.919,z+.028,1.122,.102,.257,shell)
    }
    section.block(x,h,z,pitch,.107,.093,white)
   }
   section.block(x-pitch/2,4.593,z,.207,19.217,.168,white)
  }
 }
 f.block(.295,.02,-.062,4.524,3.923,.163,dark)
 f.block(.295,3.604,.078,4.609,.449,.227,0xc7c1a8,4)
 for(let j=0;j<44;j++)f.block(.299,.089+j*.081,.045,4.232,.078,.053,0xe1ddd2)
 for(let i of [-3.298,4.52,6.737]){
  f.block(i,-.041,.003,1.147,2.444,.133,0x7b735d)
  f.block(i,.027,.051,1.042,2.232,.083,0xb6a38c,4)
  f.block(i+.412,.894,.11,.118,.055,.09,dark)
 }
 for(let j of [-3.332,-4.778]){
  f.block(j,3.278,.034,.742,.415,.12,metal)
  for(let i=0;i<5;i++)f.block(j,3.29+i*.077,.103,.619,.047,.06,black)
 }
 for(let x of [-5.326,-2.49,-2.026,2.56,3.18,5.73])f.block(x,-.07,.096,.086,1.891,.175,metal)
}
function bikeMark(S){
 const z=x=>3.577-x*.006
 for(const [x,b]of [[-51,-35],[-27,-16],[-14,-9],[-4,4],[19,26]]){
  S.path(x,z(x),b,z(b),1.416,0x85c859,4,.03)
  for(let p=x;p<b-1.2;p+=2.28)S.path(p,z(p)+.975,p+.86,z(p)+.968,.122,white,0,.036)
 }
 for(const [x,b]of [[-35,-27],[-16,-14],[-9,-4],[4,19],[26,34]]){
  for(const k of [.927,1.861])S.path(x,z(x)+k,b,z(b)+k,.122,white,0,.032)
  for(let u=x;u<b-.65;u+=3.225)S.path(u,z(u)+1.84,u+.49,z(u)+.917,.137,white,0,.035)
  const f=S.ground(x+.661,z(x)+1.221)
  f.lathe(0,0,[[.123,.014],[.123,.064],[.048,.086],[.042,.557],[.042,.678,metal],[.04,.892],[0,.902]],white,9)
 }
 for(let x of [-13,-6.9,5.4,11.3])S.line(x-1.121,z(x)-.869,x+1.066,z(x)-.881,.231,.113,.009,gold)
}
