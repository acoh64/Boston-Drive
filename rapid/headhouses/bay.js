import {clarendon} from './layout.js'
import {quad,doors,metal,bright,ink,frame,led,frost,stone,sides} from '../entrances/kit.js'
import {roundel,word,countdown} from '../entrances/wayfinding.js'
import {fascia,routePanel,blade} from './signs.js'
import {lobby,brick,orange,granite,slate} from './lobby.js'
import {incline} from './south.js'

const {cos,sin,PI}=Math
const timber=0xa46236,endgrain=0x7e472a,concrete=0xbcae99,rail=0x8c396a
// The two signed Dartmouth Street passages already belong to the hall
// in places/dartmouth. Hang the live indicators below its name bands.
function dartmouth(K,p,side){
 const base=5.406,q=K.plane(p,0,0,0,base)
 for(const x of [-1.194,1.194])q.block(x,2.766,-.153,.041,.308,.068,metal)
 q.block(0,2.209,-.147,3.17,.588,.172,ink)
 q.block(0,2.796,-.135,3.221,.041,.232,metal)
 q.block(0,2.179,-.114,3.144,.037,.117,orange)
 countdown(K,q,0,2.204,-.013,2.887)
 const wall=K.plane(p,side*2.093,-.316,0,base)
 wall.block(0,-.517,-.09,.878,3.126,.263,0x384145)
 q.block(0,-.697,-2.116,4.597,.551,3.811,0xa39482,4)
 wall.block(0,.187,-.037,.961,.217,.231,slate)
 wall.block(0,2.586,-.018,.984,.104,.236,bright)
 routePanel(K,wall,0,.724,.112,.768)
 word(K,wall,0,2.088,.095,.761,.268,'Orange Line','#e57a21','#141a22')
 K.light(p,0,3.127,-.765,.367)
}
function brace(K,b,t){
 // Bent laminated trusses. Each rib has a darker soffit, silver shoes
 // and a line of hanger rods ending at bolted steel splice plates.
 function node(i,r,z){
  return [(7.331+r)*cos(i*PI/42),6.301+(7.832+r)*sin(i*PI/42),z]
 }
 for(const z of [.306,1.143]){
  for(let i=0;i<42;i++){
   const a=node(i,0,z),b0=node(i+1,0,z)
   quad(K.B,b,[a,b0,node(i+1,.488,z),node(i,.488,z)],timber,4)
   quad(K.B,b,[a,b0,node(i+1,0,z-.352),node(i,0,z-.352)],endgrain)
   quad(K.B,b,[node(i,.488,z),node(i,.488,z-.352),node(i+1,.488,z-.352),node(i+1,.488,z)],0xb78350)
   if(i%3)continue
   const [x,y]=node(i,.394,z)
   t.block(x,y-.131,z-.138,.131,16.669-y,.169,endgrain)
   t.block(x,y-.235,z+.003,.169,.379,.049,metal)
   for(const h of [-.167,.071])t.block(x,y+h,z+.036,.049,.048,.038,bright)
   if(z>1)t.block(x,y-.184,.489,.176,.173,1.295,metal)
  }
 }
 for(const s of sides){
  for(const z of [.148,.951]){
   b.block(s*7.572,-.961,z,.486,7.302,.354,timber,4)
   b.block(s*7.568,5.928,z,.545,.674,.442,0x837262)
   b.block(s*7.571,-.887,z,.646,2.493,.536,granite,4)
   t.block(s*7.571,1.498,z,.708,.147,.611,metal)
  }
  b.block(s*8.171,-.99,-.491,.583,18.918,2.364,concrete,4)
  b.block(s*8.14,6.067,.08,.779,.526,1.329,stone,4)
 }
}
// Fixed revolving doors with individual glazed wings and two open
// quadrants. Keep the whole drum recessed into the station plaza.
function drum(K,p,x){
 const y=K.level(p,x),{t}=K.pair(p,x,-.169,0,y)
 t.lathe(0,0,[[1.249,-.394],[1.249,.139],[1.177,.187]],0x676664,22)
 t.lathe(0,0,[[1.211,2.514],[1.252,2.558],[1.252,2.795],[1.206,2.816]],frame,22)
 t.lathe(0,0,[[.067,.074],[.067,2.674]],bright,8)
 for(const i of [-1,1]){
  for(let j=-4;j<4;j++){
   const q=r=>[i*1.193*cos(r*PI/16),i*1.193*sin(r*PI/16)]
   const [a,c]=q(j),[u,v]=q(j+1)
   const at=(x,y,z)=>t.p(x,y,z)
   K.G.poly([at(a,.159,c),at(u,.159,v),at(u,2.543,v),at(a,2.543,c)],frost)
   for(const h of [.306,1.119,2.382])t.beam([a,h,c],[u,h,v],.033,metal,5)
   if(!(j%4))t.block(a,.178,c,.073,2.348,.063,bright)
  }
  t.block(i*.844,.161,i*.844,.071,2.336,.061,bright)
 }
 for(let j=0;j<4;j++){
  const f=K.pair(p,x,-.169,.481+j*PI/2,y)
  f.gl.panel(.581,.364,.018,1.087,2.04,frost)
  for(const h of [.167,1.042,2.342])f.t.block(.572,h,0,1.118,h<.2?.217:.09,.073,metal)
  f.t.block(1.111,.213,0,.058,2.179,.092,metal)
 }
}
function concourse(K){
 const p=clarendon,{b,t}=K.pair(p)
 // Wide window between the lower brick side wings on Clarendon.
 b.block(0,-1.119,-.493,p.w,18.867,.586,0x3e4646)
 for(let i=0;i<12;i++){
  const x=(i-5.5)*1.309
  for(let j=0;j<4;j++){
   const y=3.971+3.082*j
   b.panel(x,y,-.18,1.223,2.997,(i+3*j)%7===0?0x949c93:0x768e8e,8)
   t.block(x-.63,y,-.103,.072,3.129,.103,frame)
   t.block(x,y-.078,-.098,1.315,.116,.127,ink)
   if(j%2===1)t.block(x,y+.629,-.114,1.314,.048,.066,metal)
  }
  t.block(x,15.961,-.05,1.12,.527,.193,frame)
  for(const a of [16.007,16.179,16.351])t.block(x,a,.065,1.041,.071,.069,metal)
 }
 brace(K,b,t)
 b.block(0,16.521,-.193,16.769,1.119,3.43,concrete,4)
 b.block(0,17.586,.051,17.187,.23,3.144,metal)
 b.block(0,16.488,1.232,16.315,.052,.117,ink)
 for(const s of sides){
  drum(K,p,s*4.486)
  t.block(s*4.486,2.614,1.047,4.018,.839,.627,frame)
  t.block(s*6.726,.179,.211,.391,3.192,.496,metal)
  word(K,t,s*4.486,2.928,1.384,2.749,.307,s<0?'ORANGE LINE':'COMMUTER RAIL',s<0?'#e67d23':'#7a396c',s<0?'#191a1f':'#fffdf1')
  t.block(s*4.499,3.372,1.131,4.029,.189,.532,s<0?orange:rail)
  K.light(p,s*4.51,3.171,.995,.432)
 }
 doors(K,p,0,.104,4.761,4,{open:2,color:metal})
 t.block(0,2.411,.063,5.211,1.221,.468,frame)
 t.block(0,2.359,.182,4.839,.071,.286,led,16)
 b.block(0,3.523,.242,13.628,1.316,.509,ink)
 b.block(0,4.804,.277,13.893,.156,.699,bright)
 word(K,t,0,3.667,.509,8.49,.976,'BACK BAY STATION')
 for(const s of sides)roundel(K,p,s*5.681,4.231+K.level(p)-K.level(p,s*5.681,.609),.609,.94,0,false)
}
function wing(K,p,s){
 lobby(K,p,{piers:brick,top:ink,shade:.813,bladeSign:false,rail:true,span:3.872,way:'Fares   •   Platforms'})
 const {b,t}=K.pair(p)
 b.block(0,3.998,-1.17,p.w,5.997,2.574,concrete,4)
 b.block(0,9.938,-.871,p.w+.227,.193,3.435,slate)
 b.block(0,3.683,.339,p.w+.247,.184,.733,granite,4)
 for(const x of [-1.572,0,1.572]){
  b.panel(x,4.719,.137,1.343,4.338,0x919695,8)
  for(const a of [-.659,.659])t.block(x+a,4.612,.158,.058,4.543,.117,frame)
  for(const y of [4.68,5.638,7.792,9.047])t.block(x,y,.165,1.386,.058,.142,metal)
  t.block(x,4.557,.145,1.437,.113,.346,stone,4)
 }
 for(const i of sides){
  b.block(i*2.565,.274,-1.12,.354,3.689,2.347,brick,2)
  b.block(i*2.565,.09,-1.043,.375,.77,2.404,slate,2)
 }
 countdown(K,t,0,1.671,-3.391,2.061)
 blade(K,p,2.449*s,3.277,1.229)
}
function mall(K,p){
 const {b,t}=K.pair(p)
 incline(K,p,{piers:0xae765f,wall:0xe3d5b7,tile:2,belt:-1})
 b.block(0,2.758,-.181,p.w-.157,1.219,.368,granite,4)
 b.block(0,3.707,-.481,p.w+.358,.457,2.586,0x695850)
 b.block(0,4.108,-.482,p.w+.444,.183,2.715,0xb99b7d,4)
 t.block(0,3.638,.634,p.w-.315,.067,.155,led,16)
 fascia(K,t,0,2.869,.119,5.819,.62)
 word(K,t,0,3.745,.842,4.519,.291,'COPLEY PLACE    /    UNDERPASS','#554c41','#fef7e1')
 countdown(K,t,0,2.146,-2.536,2.112)
 routePanel(K,K.plane(p,3.433,-.857,PI/2),0,.528,.083,.923)
 blade(K,p,-3.593,3.226,.716)
}
export function backBay(K,E){
 dartmouth(K,E.dartmn,-1)
 dartmouth(K,E.dartms,1)
 wing(K,E.buswayn,1)
 wing(K,E.busways,-1)
 concourse(K)
 lobby(K,E.garage,{rail:true,piers:granite,shade:.889,side:-1,code:'PARKING   /   TRAINS'})
 mall(K,E.underpass)
}
