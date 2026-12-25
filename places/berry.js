import {fitout} from './fitout.js'
import {patron} from './patrons.js'
import {ink,rect} from '../panels.js'
import {berryLogo,slate,universe} from './berryArt.js'
import {berryQueue} from './queue.js'
import {froyo,flavors,toppings} from './froyo.js'
import {sculpture} from '../forms.js'
const {sin,cos,PI,hypot}=Math
const white=0xf6f3ed,ivory=0xffeed2,wood=0xca955c,iron=0x252325,metal=0xb2b1ab
function bow(K){
 const {B,G,f,g,art}=K
 const logo=berryLogo(art)
 const wall=B.frame(3.539,0,0,-1)
 f.block(6.345,-.19,-2.097,5.58,.191,4.482,0xc08f62,13)
 f.block(4.519,-.193,.801,2.139,.194,1.637,0xc08f62,13)
 f.block(5.977,-.193,.507,.849,.194,1.035,0xc08f62,13)
 B.poly([f.p(5.54,.001,1.622),f.p(6.43,.001,1.008),f.p(5.54,.001,1.008)],0xc08f62,13)
 f.block(6.359,2.648,-2.023,5.773,.096,4.231,0xfff1de)
 f.block(4.515,2.385,.826,2.12,.113,1.656,0xfff1de)
 f.block(6,2.385,.51,.892,.113,1.037,0xfff1de)
 B.poly([f.p(5.54,2.39,1.662),f.p(6.43,2.39,1.01),f.p(5.54,2.39,1.01)],0xfff1de)
 f.block(3.471,-.285,-1.367,.169,2.958,6.149,ivory)
 f.block(9.022,-.037,-3.11,.104,2.739,2.804,ivory)
 f.block(6.308,0,-4.194,5.717,2.697,.156,0xf0ecdf,4)
 for(const x of [3.57,9.02])f.block(x,0,-2.125,.048,.166,4.089,wood,1)
 const points=[[3.41,.096],[3.41,1.653],[5.56,1.653],[6.449,1.007],[6.449,.049]]
 for(let i=1;i<points.length;i++){
  const [a,z]=points[i-1],[x,Z]=points[i],w=hypot(x-a,Z-z)
  const bay=B.frame(a,z,(x-a)/w,(Z-z)/w),glass=G.frame(a,z,(x-a)/w,(Z-z)/w)
  bay.block(w*.5,-.381,0,w,.784,.116,white)
  bay.block(w*.5,.365,.014,w,.081,.178,0xf6eee1)
  bay.block(w*.5,2.253,.01,w,.177,.129,white)
  bay.block(w*.5,2.339,.017,w,.051,.161,white)
  for(const s of [0,w])bay.block(s,-.382,0,.092,2.857,.116,white)
  glass.panel(w*.5,.408,-.012,w,1.931,0xbdc3bc)
  bay.block(w*.5,.439,-.161,w,.551,.263,0x7b5735,1)
  bay.block(w*.5,.973,-.144,w,.045,.312,wood,1)
  for(let j=0;j<12;j++)bay.block(w*.5,.424+.046*j,-.028,w,.025,.039,0xe1b781,1)
 }
 f.block(4.492,.403,1.652,.074,1.886,.094,white)
 f.block(5.022,.461,1.648,.886,.566,.067,wood,1)
 slate(art)(f,5.021,.488,1.686,.835,.502)
 f.block(4.146,1.022,1.468,.197,.177,.132,wood,1)
 art.plate('small board',199,154,(c,w,h)=>{
  rect(c,0,0,w,h,'#fff3df');ink(c,'Baked here',99,47,37,170,'#6d4839','bold 39px Georgia')
  ink(c,'Cookies',99,107,44,172,'#934850','italic 43px Georgia')
 })(f,4.146,1.033,1.541,.17,.153)
 art.plate('fresh',456,182,c=>{
  for(const [i,s]of ['From our kitchen','fresh granola, mochi','and cookies'].entries())ink(c,s,228,36+51*i,47,437,'#fffde8','bold 43px Georgia')
 })(f,3.979,1.886,1.697,.865,.347)
 // Hinged dark gray door, closed between orders.
 const D=B.frame(7.501,.132,.998,.067),pane=G.frame(7.501,.132,.998,.067)
 const door=0x666563
 D.block(-.469,-.048,0,.969,.617,.088,door)
 D.panel(-.463,.096,.051,.701,.355,0x777470)
 D.block(-.469,2.129,0,.97,.153,.088,door)
 for(const x of [-.901,-.044])D.block(x,-.052,0,.116,2.325,.087,door)
 pane.panel(-.481,.533,0,.843,1.618,0x879089)
 D.beam([-.863,.768,.102],[-.863,1.122,.102],.021,iron,9)
 for(const y of [.771,1.118])D.beam([-.863,y,.036],[-.863,y,.111],.021,iron,9)
 logo(D,-.471,1.573,.014,.636,.202)
 art.plate('Door lettering',267,282,c=>{
  for(const [j,s]of ['Frozen Yogurt','Ice Cream','Smoothies','Baked Toppings'].entries()){
   ink(c,s,133,37+57*j,36,254)
  }
 })(D,-.478,.927,.014,.698,.591)
 const side=G.frame(9.19,0,0,-1)
 side.panel(1.011,.553,.006,1.512,1.717,0xb5cbd4)
 const window=B.frame(9.166,0,0,-1)
 for(const a of [.231,1.067,1.732])window.block(a,.589,0,.072,1.717,.084,white)
 window.block(.994,.67,0,1.704,.067,.198,white)
 f.block(8.334,-.032,-.015,1.611,2.474,.123,ivory)
 f.block(5.935,.007,-2.675,.824,.011,.905,0x57504a,11)
 // Two wooden stools and the corner wall painting.
 for(const x of [4.151,5.334]){
  f.lathe(x,.934,[[.18,0],[.184,.037],[.053,.112],[.036,.687],[.23,.699],[.227,.758],[0,.758]],wood,21,1)
  K.shadow(x,-.947,.424,.419)
 }
 universe(art)(wall,-.522,.103,.026,2.181,2.174)
 f.block(3.713,.135,1.369,.199,.926,.164,0x554632,1)
 f.lathe(3.714,1.362,[[.072,1.05],[.113,1.201],[0,1.23]],0xae7049,14)
 for(let j=0;j<28;j++){
  const a=j*2.841,h=.197+.146*cos(j*13.142),p=f.p,x=3.706,z=1.345
  B.poly([p(x,1.191,z),p(x+.045*cos(a-.28),1.276,z+.066*sin(a-.28)),
   p(x+.159*cos(a),1.254+h,z+.16*sin(a)),p(x+.045*cos(a+.28),1.276,z+.061*sin(a+.28))],
  [0x485730,0x789147,0x60723e][j%3])
 }
}
function service(K){
 const {f,g,art,lamp,shadow,B}=K
 f.block(6.386,.003,-2.331,5.383,.946,.826,0xebdfb7,5)
 f.block(6.403,.939,-2.277,5.457,.084,.967,wood,1)
 f.block(6.391,.044,-1.904,5.398,.092,.073,0x5f4232,1)
 for(let i=0;i<23;i++){
  const x=3.838+i*.232
  f.block(x,.13,-1.912,.025,.803,.026,white)
 }
 f.block(4.497,.148,-1.866,1.606,.682,.094,metal,15)
 f.panel(4.49,.197,-1.816,1.467,.565,0x422d22)
 for(let j=0;j<6;j++){
  const x=3.897+j*.237
  f.block(x,.201,-1.77,.224,.144,.106,metal,3)
  f.lathe(x,-1.786,[[.097,.308],[.102,.421],[.079,.489],[0,.53]],flavors[j%4][1],12)
 }
 g.panel(4.49,.194,-1.709,1.53,.586,0xbfe2e9)
 lamp(4.493,.66,1.737,.361)
 f.block(8.682,.806,-.997,.607,.171,1.72,wood,1)
 f.block(8.695,.012,-.971,.502,.836,1.668,0xb78b59,2)
 for(let j=0;j<9;j++){
  f.lathe(8.68,-.371-j*.161,[[.061,.985],[.068,1.235],[.052,1.271],[0,1.31]],j%3?0xd8b486:0xc4804c,15)
  for(let k=0;k<4;k++)f.block(8.68,1.073+.039*k,-.302-j*.161,.066,.016,.011,0x984d44)
 }
 shadow(8.703,1.18,.531,2.171)
 // Three lever heads on each of the two stainless machines.
 for(const x of [4.091,4.928]){
  f.block(x,.026,-3.774,.781,1.99,.737,metal,15)
  f.block(x,.786,-3.355,.74,.051,.404,metal,3)
  f.panel(x,.818,-3.38,.631,.717,0x302e2a)
  f.block(x,1.637,-3.375,.677,.283,.041,0x3e4147)
  f.block(x,1.293,-3.273,.537,.294,.246,0x383537)
  for(let j=-1;j<2;j++){
   const a=x+.173*j
   f.beam([a,1.434,-3.148],[a,1.074,-3.035],.017,metal,9)
   f.lathe(a,-3.04,[[0,1.056],[.035,1.076],[.033,1.176],[0,1.201]],iron,12)
   f.lathe(a,-3.191,[[.023,1.21],[.046,1.271],[.041,1.31]],metal,12,3)
   f.panel(a,1.734,-3.351,.134,.087,0x92daef,8)
  }
 }
 const forms=sculpture(B,f)
 for(let j=0;j<4;j++){
  const x=4.032+.434*j
  f.block(x,1.028,-2.384,.373,.106,.327,metal,15)
  f.block(x,1.121,-2.381,.345,.021,.302,toppings[j][1])
  for(let i=0;i<61;i++){
   const X=x+.149*sin(i*5.13),Z=-2.386+.122*cos(i*10.683)
   forms.oval(X,1.142+sin(i)*.016,Z,.02,.024,.015,i%3?toppings[j][1]:[0xffb392,0xa4d077,0x301710,0x418cc4][j],6,4)
  }
  f.beam([x,1.159,-2.346],[x+.091,1.242,-2.673],.007,metal)
  f.block(x,1.149,-2.192,.205,.061,.014,0x363430)
  art.plate(toppings[j][0],211,52,c=>ink(c,toppings[j][0],105,28,35,192))(f,x,1.156,-2.177,.19,.049)
 }
 g.panel(4.754,1.037,-2.178,2.141,.325,0xa8c3cb)
 for(const x of [3.695,5.812])f.block(x,1.024,-2.186,.026,.357,.023,metal)
 f.block(4.748,1.356,-2.193,2.143,.026,.031,metal)
 f.block(7.322,1.023,-2.191,.224,.174,.173,metal,3)
 f.block(7.307,1.187,-2.195,.428,.271,.042,iron)
 f.panel(7.307,1.193,-2.162,.396,.25,0xd9fbe9,8)
 berryLogo(art)(f,7.307,1.259,-2.136,.367,.124)
 for(let j=0;j<4;j++){
  const x=7.807+.216*j
  f.lathe(x,-2.419,[[.048,1.016],[.079,1.157],[.079,1.381-j*.048],[0,1.392-j*.048]],white,18)
  for(let i=0;i<13-2*j;i++)f.lathe(x,-2.419,[[.079,1.127+i*.021],[.083,1.136+i*.021],[.079,1.139+i*.021]],i===0?0xa2c44b:0xe1d8cd,14)
 }
 shadow(6.346,2.311,5.321,.834,.63,.166)
}
function lights(K){
 const {f,art,lamp}=K
 for(const [i,x]of [6.207,7.356,8.505].entries()){
  const menu=[['Frozen yogurt','Original','Matcha','Berry twist'],['Ice cream','Vanilla','Chocolate','Cookies & cream'],['Toppings','Mochi  •  Sprinkles','Cookies','Strawberries']][i]
  f.block(x,1.603,-4.077,1.132,.788,.097,wood,1)
  art.plate('Berry menu '+i,516,366,(c,w,h)=>{
   rect(c,0,0,w,h,'#283331')
   ink(c,menu[0],258,66,65,478,['#fff5a8','#df9ab1','#b8e68a'][i],'bold 61px Chalkboard SE, Georgia')
   rect(c,35,116,450,3,'#ddd3af')
   for(let j=1;j<4;j++)ink(c,menu[j],258,90+j*74,46,482,'#fff8ea','44px Chalkboard SE, Georgia')
  })(f,x,1.64,-4.021,1.062,.717)
  f.block(x,.239,-3.843,1.125,.782,.546,white,4)
  f.block(x,1,-3.845,1.112,.047,.586,metal,15)
  for(let j=0;j<4;j++){
   const x1=x+.243*(j-1.52)
   f.lathe(x1,-3.89,[[.077,1.042],[.081,1.332],[.062,1.39],[0,1.404]],(j+i)%2?0xa26947:0xffddaf,10)
   f.lathe(x1,-3.89,[[.081,1.357],[.082,1.401],[0,1.411]],0xccac8a,10)
   f.panel(x1,1.151,-3.8,.124,.104,white)
  }
  lamp(x,2.391,3.132,.42)
 }
 // A pair of drooping warm light strings across the bay.
 for(const [x,w,n,z]of [[3.676,2.677,10,.566],[3.631,5.343,17,-1.38],[3.634,5.382,14,-2.647]]){
  const y=j=>2.414-.24*sin(j*PI/n)-.078*sin(j*PI*3/n)
  for(let j=0;j<n;j++){
   const a=x+w*j/n,h=y(j)
   f.beam([a,h,z],[a+w/n,y(j+1),z],.005,iron)
   f.lathe(a,z,[[.027,h],[.026,h-.054],[.012,h-.068]],iron,7)
   f.lathe(a,z,[[.013,h-.067],[.025,h-.102],[.013,h-.126],[0,h-.127]],0xffe0ad,10,9)
   if(j%4===1)lamp(a,h-.109,-z,.172)
  }
 }
 for(const x of [4.211,6.684,8.496])lamp(x,2.531,1.067,.361)
}
export function berryRoom(v){
 const K=fitout(v.group,[3.471,9.161,-1.702,4.264,2.68],{sheet:2048,probe:[6.332,1.431,-.778],grid:.227,windows:[1,.61,0,.03],warm:0xffedd1})
 bow(K);service(K);lights(K)
 const line=berryQueue(v)
 const eli=patron(v,491,6.55,3.187,PI,{standing:true,name:'Eli',coat:0x24232e,skin:0xbe825f,hair:0x342220,
  style:'tee',cap:0x34333a,uniform:'BERRY LINE',size:1.058,beard:6})
 K.shadow(6.55,3.184,.494,.447)
 const counter=froyo(v,line)
 K.finishUp('Arrow Street · the scoop shop')
 let visits=0
 return {
  capture:K.capture,dispose:K.dispose,
  step(dt,t,d){
   line.step(dt,t,d)
   eli.step(dt,t,v.current,v.current&&!!v.g.dialogue?.active?.startsWith('eli_'))
  },action(id){return ({sundae:counter.order,view:counter.seat,shift:counter.shift})[id]?.()},
  enter(){v.say(visits++%2?'eli_door':'eli_hey')},get hint(){return counter.hint}
 }
}
