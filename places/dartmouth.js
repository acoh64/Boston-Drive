import * as T from 'three'
import {batch} from '../architectural.js'
import {ink,rect,panelAtlas} from '../panels.js'
import {areaDetail,site,bench} from '../publicWorks.js'
import {tDisc} from '../parks.js'
import {mailbox} from '../santarpios.js'
import {type,script,mark} from './redSign.js'
import {floorPlan} from './space.js'
import {addStore,cutFront,host} from './entry.js'

const {sin,cos,PI,max,min}=Math
const angle=Math.atan2(24.8,9.1)
const concrete=0xc9bfa9,beige=0xc4baa8,brick=0xae684c,blue=0x292632,steel=0xbab9b6,black=0x242228,oak=0x985333
const base=5.406,white=0xfffcf6
const bay=5.275

export const backBay=floorPlan({
 id:'backbay',range:81,name:'Tasty Burger',address:'145 Dartmouth St',street:'Dartmouth Street',district:'Back Bay Station',
 short:'Dartmouth',boston:true,x:-63,z:742.2,yaw:-angle,y:base,color:'#dc694f',
 outside:[6.551,-1.062],start:[6.661,1.179,10.094,3.401],exit:[6.565,.834],
 limits:[6.288,25.399,.69,5.177],
 fixtures:[[7.585,10.003,0,1.82,1],[10.275,10.941,0,1.256],[11.123,15.197,0,1.818,1],
  [5.788,6.702,2.16,5.711,1],[6.337,9.286,4.491,5.87,1],
  [9.198,16.785,3.918,6.04,1],[15.284,16.484,0,1.764],
  [16.274,20.326,0,2.168,1],[19.177,26.002,3.681,6.111,1],
  [20.218,26.279,.114,2.214,1],[23.76,26.541,2.038,3.638,1]],
 floor(x,z){const {a}=this.local(x,z);return base+.168*min(1,max(0,(a-16.765)*2.813))},
 stations:[
  ['order','Order to go',11.824,3.407,11.878,4.617,'burger'],
  ['view','Window seat',8.84,2.106,8.838,.54,'seat'],
  ['tv','Catch the game',20.856,3.219,20.814,5.215,'tv']
 ]
})
export function backBayStore(stores,data,blocks){
 const id=58174,r=host(blocks,id)
 if(!r)return
 cutFront(r,backBay,-49.234,-27.503,8.734,5.98,1.421)
 cutFront(r,backBay,-28.006,-5.43,16.932,12.03,2.61)
 cutFront(r,backBay,-5.64,.159,8.796,5.46)
 cutFront(r,backBay,-.01,26.447,7.456,7.605)
 addStore(stores,data,id,backBay,5.805,25.76)
}
function pier(f,x,width=1.392,z=-.326){
 f.block(x,-.747,z,width,1.291,.809,blue,2)
 f.block(x,.48,z,width,2.554,.809,brick,2)
 for(const h of [.777,.918,1.441,1.524,1.926])f.block(x,h,z,width+.009,.071,.818,blue,2)
 f.block(x,3.014,z,width,.756,.813,concrete,4)
}
// Recessed, half-round reveals in the concrete spandrels.
function arcade(B,f,x,y=3.63,w=bay,z=0,h=3.777){
 const r=w*.331,top=y+h-.41,bot=y+.855
 const uv=[0,0,1,0,1,1,0,1]
 f.block(x,y,z-.431,w,h,.513,beige,4)
 for(const j of [-1,1]){
  f.block(x+j*(w*.249+r*.5),bot,z-.126,w*.499-r,h-.855,.252,concrete,4)
  f.block(x+j*(w*.499-.021),bot,z,.044,h-.855,.047,0xafa38a)
  f.block(x+j*(w*.416),bot+.084,z,.031,h-1.321,.026,beige)
 }
 f.block(x,top,z-.113,2*r,.415,.226,concrete,4)
 f.block(x,y,z-.114,w-.014,.857,.226,concrete,4)
 for(let i=0;i<20;i++){
  const X=j=>x-r*cos(j*PI/20),Y=j=>bot+r*.917*sin(j*PI/20)
  const p=(j,a,d=z)=>f.p(X(j),a,d)
  B.poly([p(i,Y(i)),p(i+1,Y(i+1)),p(i+1,top),p(i,top)],concrete,4,uv)
  B.poly([p(i,Y(i),z-.186),p(i+1,Y(i+1),z-.186),p(i+1,Y(i+1)),p(i,Y(i))],0x857f76,4,uv)
 }
 f.block(x,y+h-.093,z-.22,w,.132,.48,0x65686a)
}
function tasty(B,S,f,art){
 for(let i=0;i<6;i++)pier(f,i*bay,i===0?1.153:1.337)
 for(let i=0;i<5;i++)arcade(B,f,(i+.5)*bay)
 f.block(13.199,3.721,-3.878,26.44,.24,7.22,beige)
 const canopy=16.128
 f.block(canopy,3.772,.401,21.037,.919,.99,0xbdb8af,4)
 f.block(canopy,3.762,.438,21.067,.077,1.018,0xc2342a)
 f.block(canopy,3.811,.941,21.021,.028,.019,0xff3930,16)
 const l=art.plate('Brushed letters',602,128,(c,w,h)=>{
  for(const [d,t,col]of [[13,13,'#473a36'],[9,11,'#a99f9d'],[5,8,'#fffdf9']])script(c,14,4+d,573,104,'both',col,t)
 })
 l(f,8.471,3.712,.98,4.91,1.041)
 for(let i=1;i<5;i++){
  const x=bay*(i+.5),s=x-1.996
  for(const n of [0,1,2]){
   f.block(x+(n-1)*1.978,0,-.188,.056,3.732,.082,steel)
  }
  for(const y of [.437,2.827,3.676])f.block(x,y,-.187,3.98,.072,.121,steel)
  f.block(x,-.264,-.334,3.979,.619,.394,steel,4)
  const k=i===1?s+.564:i===4?x+1.38:null
  if(k){
   f.block(k,-.073,-.13,1.168,.209,.241,steel)
   f.block(k,2.673,-.114,1.164,.154,.138,steel)
   for(const j of [-1,1])f.block(k+j*.536,0,-.113,.078,2.787,.133,steel)
   f.block(k,.971,-.066,.997,.057,.181,steel)
   f.beam([k-.257,.941,.06],[k-.257,1.413,.06],.019,0xe8e6da,8)
   mark(art,true)(f,k,1.385,-.014,.741)
  }
  if(i===1||i===4)f.block(x,-.218,.047,4.514,.207,.945,0xb2a899,4)
  f.block(x,1.052,-.142,3.947,.025,.027,0xe0dbcd)
  f.lathe(x,.651,[[0,3.739],[.11,3.739,0xffe8c3,16],[.121,3.775]],black,12)
 }
 type(art,'145','#fffbf1','bold',133,65)(f,5.193,1.876,.102,.416,.218)
 const blade=S.F(26.188,.763,0,1,base)
 blade.block(0,2.893,0,1.617,.49,.103,black)
 for(const s of [-1,1])mark(art)(S.F(26.188,.763,0,s,base),0,2.875,.062,1.586)
 // A narrow patio runs along the bar end. The grade falls towards
 // Columbus, lifting the terrace slightly above the sidewalk.
 f.block(21.384,-.388,1.631,9.537,.556,3.316,concrete,4)
 for(const [a,c,x,d]of [[16.661,.037,16.661,3.267],[16.661,3.267,26.147,3.267],[26.147,3.267,26.147,.04]]){
  const n=Math.ceil(Math.hypot(x-a,d-c)/.153)
  f.beam([a,1.225,c],[x,1.225,d],.032,black)
  f.beam([a,.261,c],[x,.261,d],.02,black)
  for(let j=0;j<=n;j++){
   f.block(a+(x-a)*j/n,.159,c+(d-c)*j/n,.026,1.113,.026,black)
   if(j%5===0)S.post(a+(x-a)*j/n,c+(d-c)*j/n,.11)
  }
 }
 for(let j=0;j<4;j++){
  const x=17.966+j*2.311
  f.lathe(x,1.819,[[.204,.174],[.176,.218],[.034,.236],[.034,.829],[.361,.831],[.367,.883],[0,.884]],0x393638,12)
  for(const s of [-1,1]){
   const k=x+s*.567
   f.block(k,.627,1.852,.46,.036,.426,0x272726)
   for(const q of [-1,1]){
    for(const m of [-1,1])f.block(k+q*.191,.173,1.852+m*.182,.034,.48,.034,0x313133)
    f.block(k+s*.231,.613,1.852+.17*q,.021,.491,.023,black)
   }
   f.block(k+s*.222,.871,1.846,.024,.24,.426,black)
  }
 }
 S.tree(18.8,3.713,.811,0x92ad45,.019)
 S.post(18.8,3.713,.144)
}

function woodArch(B,f,x,d){
 const point=(i,s,z)=>f.p(x+(10.055+s)*cos(i*PI/48),5.612+(9.105+s)*sin(i*PI/48),d+z)
 for(let j=0;j<48;j++){
  const quad=(a,b,c,e,color)=>B.poly([a,b,c,e],color,4,[0,0,.64,0,.64,.21,0,.21])
  for(const s of [-1,1]){
   const p=(i,r)=>point(i,r,s*.195)
   quad(p(j,.333),p(j+1,.333),p(j+1,-.333),p(j,-.333),oak)
   quad(point(j,.333*s,-.192),point(j,.333*s,.192),point(j+1,.333*s,.192),point(j+1,.333*s,-.192),0x773a26)
   for(const r of [.226,.169,-.136,-.224]){
    const edge=i=>[x+(10.055+r)*cos(i*PI/48),5.612+(9.105+r)*sin(i*PI/48),d+s*.195]
    f.beam(edge(j),edge(j+1),.011,0x733920,3)
   }
  }
 }
 for(let k=3;k<=45;k+=6){
  const a=k*PI/48,b=x+10.081*cos(a),y=5.691+9.151*sin(a)
  f.block(b,y,d,.157,16.41-y,.279,oak)
  f.block(b,y-.417,d+.215,.176,.896,.063,0xa69884)
  f.block(b,y-.417,d-.221,.181,.832,.052,steel)
 }
}
function trainHall(B,S,f,art){
 const c=-16.813,span=22.281
 for(const x of [c-10.631,c+10.631]){
  f.block(x,-.619,-5.432,1.012,17.84,13.241,concrete,4)
  const s=x<c?1:-1
  f.block(x+s*.536,4.724,-5.656,.267,1.124,13.375,concrete,4)
  const plane=S.F(x+.517*s,.541,0,-s,base)
  const texture=art.plate('Glass block',96,96,(c,w,h)=>{
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const a=i*24,b=j*24,t=(cos(57*i+67*j)+1)*19+92
    rect(c,a,b,24,24,'#473f38')
    rect(c,a+1,b+1,22,22,'#b0bba8')
    rect(c,a+2,b+3,19,19,'rgb('+t+','+(t+8)+','+(t+7)+')',3)
    rect(c,a+3,b+4,9,4,'#d4cebc',2)
   }
  })
  for(let i=0;i<12;i++)for(let j=0;j<10;j++){
   texture(plane,(i+.5)*s,5.916+j,.039,1,1)
  }
  for(let j=0;j<4;j++){
   const z=.165-j*4.165
   f.block(x+.574*s,5.775,z,.216,10.725,.212,black)
  }
 }
 f.block(c,16.651,-5.45,22.716,.37,13.403,concrete,4)
 for(let i=0;i<36;i++){
  const x=c+(i-17.5)*.596
  f.block(x,16.203,-5.414,.177,.477,13.411,0x493d38)
 }
 for(const z of [.729,-4.991,-10.735]){
  f.block(c,16.234,z,22.486,.339,.54,black)
  f.block(c,16.589,z,22.628,.158,.681,0x47433f)
  woodArch(B,f,c,z)
 }
 // Glass is set well back from the ribs. Leave the public concourse open
 // in the game even when the real site has temporary construction fencing.
 f.block(c,-.156,-6.289,21.099,.152,14.691,0xc7bfb3,4)
 f.block(c,-.31,-11.985,20.755,16.858,.26,0x5e584f,4)
 for(let j=0;j<12;j++){
  const x=c+(j-5.5)*1.697
  for(let n=0;n<4;n++){
   f.panel(x,.303+3.683*n,-11.817,1.623,3.584,n===0?0xbd9475:0x879392,n<2?11:8)
   f.block(x-.824,.137+3.681*n,-11.794,.044,3.654,.134,blue)
  }
  f.block(x,3.093,-5.512,1.728,.426,.447,black)
  f.panel(x,3.19,-5.276,1.56,.162,0xf2dbb2,16)
  if(j%2){
   f.block(x-.871,.057,-5.481,3.354,2.936,.138,black)
   for(let q=0;q<3;q++){
    const a=x-.873+(q-1)*1.072
    f.panel(a,.198,-5.395,.979,2.699,0xbeb9ad,11)
    f.block(a,1.122,-5.309,.981,.041,.069,steel)
   }
  }
 }
 // Green-on-black hanging station board and a bank of fare machines.
 f.block(c,3.464,-5.518,20.396,1.179,.503,0x19191a)
 type(art,'Back Bay',undefined,'bold',422,82)(f,c,3.561,-5.237,5.386,.993)
 for(const s of [-1,1]){
  const x=c+s*6.691
  f.panel(x,3.627,-5.251,4.927,.837,s===1?0x99366f:0xe37326)
  type(art,s===1?'Commuter Rail':'Orange Line',undefined,'bold',341,57)(f,x,3.737,-5.218,4.747,.608)
 }
 const disc=tDisc(art)
 disc(f,c-3.572,3.611,-5.237,.911)
 for(const x of [c-8.95,c+7.94,c+8.91]){
  f.block(x,0,-3.881,.946,1.947,.658,0x3b4446)
  f.block(x,1.61,-3.822,.954,.313,.677,0x17645f)
  type(art,'Tickets',undefined,'bold',167,45)(f,x,1.655,-3.471,.844,.21)
  f.panel(x,1.049,-3.539,.647,.454,0xa2d0c6,16)
  f.block(x,.679,-3.489,.659,.234,.174,black)
  f.panel(x,.778,-3.39,.511,.024,0xdcb34d)
 }
 // Suspended graphic panels reflect the events playable in town.
 for(let i=0;i<6;i++){
  const x=c+(i-2.5)*3.007
  f.block(x,5.451,-1.567,2.734,3.208,.108,steel)
  for(const j of [-1,1])f.beam([x+j*.813,8.64,-1.571],[x+j*.813,16.424,-1.571],.014,black)
  const a=art.plate('Dartmouth events '+i,218,254,(c,w,h)=>{
   const k=i%3
   const colors=['#d3b945','#f2c5a3','#95d6df']
   rect(c,0,0,w,h,['#172437','#8c2c29','#1a574d'][k])
   ink(c,'B O S T O N',109,23,19,172,colors[k],'800')
   c.beginPath();c.arc(109,118,68,0,2*PI);c.fillStyle=colors[k];c.fill()
   if(k===2){
    c.fillStyle='#fcf6e8';c.beginPath();c.moveTo(109,58);c.lineTo(109,131);c.lineTo(59,131);c.closePath();c.fill()
    c.fillRect(111,54,4,88);rect(c,57,139,95,16,'#163248',6)
   }else{
    ink(c,k?'B':'T',109,125,108,107,k?'#b53433':'#171824','bold 113px Georgia')
   }
   ink(c,['BACK BAY','FENWAY','SAIL THE CHARLES','RIDE THE T','PLAY BALL','ESPLANADE'][i],109,218,24,192,'#fcf5de','900')
  })
  a(f,x,5.505,-1.494,2.647,3.093)
 }
 for(const x of [-30.819,-2.662]){
  f.block(x,3.824,-2.477,5.59,4.871,5.931,beige,4)
  f.block(x,3.731,-2.247,5.668,.109,5.508,0x8a8474)
  f.block(x,-.541,-5.077,5.591,4.544,.381,black)
  for(let j=0;j<4;j++){
   f.panel(x+(j-1.5)*1.281,.076,-4.872,1.16,2.906,0xbc9778,11)
   f.block(x+(j-1.5)*1.281,.981,-4.814,1.188,.052,.062,steel)
  }
  f.block(x,3.024,.198,5.531,.661,.293,black)
  const title=type(art,'BACK BAY • SOUTH END','#fff4e1','bold',404,48)
  title(f,x,3.141,.357,5.117,.443)
  for(let i=0;i<3;i++){
   const a=x+(i-1)*1.663
   f.panel(a,3.898,.523,1.653,.259,[0xe16e25,0x8d3766,0x204562][i])
   type(art,['Orange Line','Commuter Rail','Amtrak'][i],undefined,'bold',201,36)(f,a,3.922,.536,1.608,.209)
  }
 }
 f.block(2.741,0,-4.79,5.204,3.862,.22,blue)
 for(const a of [1.653,2.767,3.891])f.panel(a,.042,-4.633,1.027,2.948,0x829595,11)
 f.block(-.192,0,-2.641,1.063,3.841,4.671,brick,2)
 f.block(5.198,0,-2.416,1.14,3.868,4.519,brick,2)
 f.block(-41.082,0,-.791,16.231,3.849,.211,beige)
 for(let i=0;i<3;i++){
  const x=-46.487+i*5.308
  arcade(B,f,x,3.604,5.307,-.153,4.927)
  pier(f,x-2.598)
  for(let k=-1;k<2;k++)f.panel(x+k*1.317,.275,-.652,1.253,2.956,0xafb0ab,11)
 }
 pier(f,-33.381)
 f.block(-41.144,2.744,-.294,15.878,.824,.729,0x1a3051)
 type(art,'Eastern Bank','#fff','bold',323,56)(f,-41.141,2.803,.084,4.271,.673)
}

function busStop(B,S,f,art){
 for(const i of [-31.5,-10.97,10.95]){
  const r=S.ground(i,5.661)
  r.block(0,-.093,0,.087,6.668,.122,0x37363b)
  r.block(0,6.538,.059,.365,.132,.697,black)
  r.panel(0,6.48,.137,.212,.07,white,16)
  S.post(i,5.661,.091)
 }
 const board=art.plate('Commuter branches',232,283,(c,w,h)=>{
  rect(c,0,0,w,h,'#2a2728')
  for(let i=0;i<4;i++){
   rect(c,6,6+68*i,w-12,65,['#e77d2b','#91346d','#f7f1e2','#f3f0e7'][i])
   ink(c,['BACK BAY','COMMUTER RAIL','MBTA BUSES','AMTRAK'][i],116,39+i*68,27,201,i<2?'#fff9f3':'#16324a',i===3?'italic 900':'700')
  }
 })
 const x=.879,z=5.53,t=S.ground(x,z)
 t.block(0,-.056,0,.115,3.888,.126,black)
 t.block(.469,1.908,0,.903,1.096,.104,black)
 for(const i of [-1,1]){
  const p=S.ground(x,z,i,0)
  tDisc(art)(p,.469*i,3.09,.075,.786)
  board(p,.469*i,1.945,.06,.856,1.012)
 }
 S.post(x,z,.097)
 const trash=S.ground(-8.794,4.733)
 trash.block(0,0,0,1.341,1.151,.711,0x384440)
 for(let i=0;i<2;i++){
  trash.panel((i-.5)*.659,.157,.374,.627,.74,i?0x30755c:0x242d42)
  type(art,i?'RECYCLE':'TRASH',undefined,'700',142,38)(trash,(i-.5)*.659,.637,.384,.564,.145)
  trash.block((i-.5)*.659,.94,.357,.531,.162,.018,0x111111)
 }
 S.post(-8.798,4.732,.477)
 const mail=art.plate('Dartmouth · postal',99,58,(c,w,h)=>{
  rect(c,0,0,w,h,'#e5e6eb');rect(c,6,6,w-12,24,'#184984');ink(c,'U.S. MAIL',49,19,18,78,'#fff')
  for(let i=0;i<3;i++)rect(c,10,34+i*7,68-3*i,3,'#1b457d')
 })
 mailbox(B,{mail},S.ground(10.26,5.239),0,0)
 S.post(10.26,5.239,.293)
 for(const x of [-33.679,-24.992]){
  bench(S.ground(x,1.942),0,0,2.617,0x8f6851,black)
 }
}
export function station(scene,g,mat){
 const plan=backBay,B=batch(T,mat),S=site(B,g,plan.x,plan.z,-plan.yaw),f=S.F(0,0,1,0,base)
 S.clear((x,z)=>x>-48.693&&x<26.54&&z>.023&&z<6.743)
 const group=new T.Group(),art=panelAtlas(1024,{lit:true})
 trainHall(B,S,f,art);tasty(B,S,f,art);busStop(B,S,f,art)
 group.add(B.mesh('Dartmouth Street · station hall and Tasty Burger'))
 art.finish(group,'Back Bay Orange Line, buses and train service')
 areaDetail(scene,'Back Bay · South End',-65,738,219,group)
 for(const x of [-22,-12])S.light(scene,x,-1.683,4.227,0xffeaad,.83)
 for(const x of [6.67,20.886])S.light(scene,x,.618,3.778,0xffecc3,.41)
 const lod=new T.LOD(),D=batch(T,mat)
 site(D,g,plan.x,plan.z,-plan.yaw).F(0,0,1,0,base).panel(15.836,.002,-.376,20.114,3.727,0xb6b4ac,11)
 const cover=D.mesh('Dartmouth Street · far glazing')
 lod.update=cam=>{
  const e=cam.matrixWorld.elements
  cover.visible=(e[12]-plan.entrance.x)**2+(e[14]-plan.entrance.z)**2>63**2
 }
 lod.add(cover);scene.add(lod)
}
