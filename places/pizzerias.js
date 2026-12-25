import * as T from 'three'
import {floorPlan} from './space.js'
import {fitout,finish as M} from './fitout.js'
import {taps,seat,redExit,terminal,flatDoor,canLight,fireBottle,pint} from './diner.js'
import {emberBed,backbar,longBar,framed,snapshots,molding,ceilingFan,airCon,telly,liquor,woodChair} from './saloon.js'
import {type} from './redSign.js'
import {hangPhotos,boothPhotos} from './santarpios/gallery.js'
import {jukebox} from './stereo.js'
import {screens} from './sports.js'
import {patron} from './patrons.js'
import {charcoal} from './charcoal.js'
import {eatPie,ovenShift} from './pie.js'
import {actionBar,focus,selection} from './actions.js'
import {ink,rect} from '../panels.js'
import {sculpture} from '../forms.js'

const {sin,cos,PI,round}=Math
const mahogany=0x542916,black=0x211715,tan=0xf0c172,trim=0x794122,ivory=0xffedcf,silver=0xc5beb5,red=0xbe2721,gold=0xd89647
// Plan follows the Thacher tangent. The glass entry is set into the curve
// rather than in the middle of either straight storefront.
export const regina=floorPlan({
 id:'regina',name:'Pizzeria Regina',district:'North End',address:'11½ Thacher St',street:'Thacher Street',
 boston:true,x:1484.4948,z:-1264.0224,yaw:.03224688243525392,y:3.711,color:'#d82a25',short:'Thacher St',
 outside:[9.44,-1.16],start:[7.432,2.501,4.864,6.95],exit:[7.458,2.456,8.389,1.486],
 limits:[.592,10.234,.747,11.73],
 fixtures:[
  [6.874,12,0,2.154],[8.06,12,0,2.643],[8.933,12,0,3.156],[9.88,12,0,3.978],
  [-.1,4.078,0,2.687,1],[4.025,5.747,0,2.084,1], // front booth and wait station
  [-.1,3.168,3.094,12.5],[3.025,4.167,3.528,9.934,1], // bar and stools
  [5.209,7.626,3.905,7.519,1],  // long table
  [8.664,12,3.554,14,1],[0,8.849,9.983,13],[7.256,8.39,9.714,11]
 ],
 stations:[
  ['order','Order pizza',8.311,4.76,9.538,4.76,'pizza'],
  ['oven','Oven shift',5.919,9.458,5.919,10.694,'bag'],
  ['tv','Watch the game',4.49,5.441,1.21,5.58,'tv'],
  ['box','Jukebox',7.711,9.168,7.843,10.34,'song'],
  ['booth','Window seat',3.967,2.918,2.63,1.6,'seat']
 ],via:[[4.713,8.55],[4.817,3.243],[8.17,3.587],[8.221,8.274],[6.273,3.009]]
})
export const santarpios=floorPlan({
 id:'santarpios',name:'Santarpio’s Pizza',district:'East Boston',address:'111 Chelsea St',street:'Chelsea Street',
 boston:true,x:3265.9,z:-2082.2,yaw:-2.2636758690727126,y:2.893,color:'#bc3823',short:'Chelsea St',
 outside:[5.94,-1.93],start:[5.944,1.502,8.334,5.305],exit:[5.946,1.419,5.95,0],
 limits:[.522,13.054,.774,20.981],fixtures:[
  [0,4.978,0,2.878,1],[6.995,14,0,3.047],
  [0,2.319,3.343,14.681,1],[3.741,6.176,4.428,10.391,1],
  [7.201,7.686,4.073,12.879],[9.773,14,3.487,14.501],[9.012,10.133,4.296,14.3,1],
  [0,4.693,12.321,12.842],[6.888,14,12.38,13.077],
  [0,2.358,13.017,14.734],[0,2.427,17.614,22],
  [3.621,6.116,14.296,19.588,1],[6.781,14,12.84,16.167],
  [7.145,14,15,22],[0,4.819,19.461,22.16],[0,14,20.526,22.16]
 ],
 stations:[
  ['grill','Charcoal grill',8.641,3.537,8.985,1.793,'bag'],
  ['order','Order pizza',2.748,6.293,1.114,6.293,'pizza'],
  ['bar','Sit at the bar',8.635,9.467,11.761,9.467,'seat'],
  ['phone','Pay phone',6.226,12.076,7.289,12.21,'phone'],
  ['booth','Back room',3.196,18.621,1.235,18.567,'seat'],
  ['gallery','Sports wall',6.396,17.035,6.991,17.035,'trophy']
 ],via:[[6.51,3.486],[8.204,3.628],[6.66,10.967],[3.082,11.33],[5.66,13.587],[2.993,13.612]]
})
// Porcelain side plates, rolled cutlery, a fluted glass oil bottle, grated
// cheese and flake jars, steel napkin dispenser and blue plastic cups.
function tableware(f,x,y,z,east=false,side=1){
 const c=east?0x2a6286:0x623b2d
 f.block(x,y,z,.118,.112,.126,silver,M.chrome)
 f.block(x,y+.113,z,.087,.003,.027,black)
 for(let i=0;i<4;i++)f.block(x-.03+i*.021,y+.114,z-.009,.022,.016+i*.006,.014,ivory)
 for(const k of [-1,1]){
  const a=x+.135*k
  f.lathe(a,z,[[.029,y],[.035,y+.012],[.034,y+.114],[.032,y+.121,silver,M.chrome],[.034,y+.139,silver,M.chrome],[0,y+.141,silver,M.chrome]],k>0?0xaa3617:0xffe597,9,M.enamel)
  f.lathe(a,z,[[.036,y+.016],[.036,y+.027]],0xf3e3d9,9,M.chrome)
 }
 const a=x-side*.019,b=z+.106
 f.lathe(a,b,[[.034,y],[.041,y+.011],[.039,y+.163],[.015,y+.209],[.013,y+.268],[.014,y+.288,0x8b3922],[0,y+.289,red]],0xb6a746,9,M.enamel)
 for(let i=0;i<(east?4:2);i++){
  const h=y+.015*i
  f.lathe(x+.077,b,[[.027,h],[.04,h+.113],[.038,h+.12],[.033,h+.117],[.025,h+.035]],c,9,M.enamel)
 }
}
function plates(f,x,y,z,n=1){
 for(let i=0;i<n;i++){
  const a=y+i*.011
  f.lathe(x,z,[[.065,a],[.107,a+.021],[.105,a+.026],[.071,a+.012],[.064,a+.008],[0,a+.009]],ivory,14,M.enamel)
 }
}
function cover(f,x,y,z,s){
 plates(f,x,y,z)
 f.block(x+.143*s,y+.001,z,.048,.013,.151,ivory)
 for(let j=-1;j<=1;j++)f.block(x+(.142+j*.011)*s,y+.014,z,.006,.003,.168,silver,M.chrome)
 f.block(x+.138*s,y+.015,z-.064*s,.016,.003,.032,silver,M.chrome)
}
function booth(K,x,d,east=false,use=false,reverse=false){
 const {f,shadow}=K,z=-d,w=1.551,C=east?0x32221a:0x5c301c,A=east?0x583523:0x7b4522
 shadow(x,d,1.483,1.752,.576)
 for(const k of [-1,1]){
  const b=z+k*.604
  f.block(x,.003,b,w-.144,.397,.402,C,M.bead)
  f.block(x,.388,b,w,.064,.511,A,M.oak)
  f.block(x,.45,b-k*.144,w,.014,.199,C,M.oak)
  f.block(x,.27,b+k*.235,w,1.041,.063,C,M.bead)
  f.block(x,1.285,b+k*.235,w+.011,.056,.079,A,M.oak)
  for(let m=0;m<3;m++)f.block(x,.478+m*.224,b+k*(.158+m*.024),w,.219,.051,C,M.oak)
  for(const s of [-1,1]){
   f.block(x+s*.733,.251,b+k*.195,.057,1.066,.093,A,M.oakZ)
   f.block(x+s*.739,.211,b,.053,.187,.454,C,M.oakZ)
  }
 }
 f.block(x,.014,z,.637,.057,.339,0x2d2826)
 for(const k of [-1,1])f.block(x+.248*k,.05,z,.046,.668,.181,black)
 f.block(x,.706,z,1.494,.062,.729,east?C:silver,east?M.oak:M.chrome)
 f.block(x,.751,z,1.472,.018,.719,east?0xc07c42:red,east?M.oak:M.enamel)
 const s=(east?-1:1)*(reverse?-1:1)
 tableware(f,x+s*.526,.771,z-.11,east,s)
 if(!use)for(const k of [-1,1])cover(f,x-.28*s,.773,z+k*.197,k)
}

function groupTable(K,x,d,count,east=false){
 const {f,B,shadow}=K,z=-d
 const w=.94,a=.742*count
 shadow(x,d,1.783,a,.445)
 for(const k of [-1,1]){
  const D=d+k*(a/2-.216)
  f.block(x,.02,-D,.54,.061,.282,black)
  f.block(x,.069,-D,.068,.643,.13,black)
 }
 f.block(x,.703,z,w,.051,a,east?mahogany:silver,east?M.oak:M.chrome)
 f.block(x,.749,z,w-.018,.02,a-.018,east?0xbd723e:red,east?M.oakZ:M.enamel)
 for(let j=0;j<count;j++){
  const Z=z+(j+.5-count/2)*.736
  for(const s of [-1,1]){
   const q=B.frame(x+.684*s,Z,0,-s)
   if(east)woodChair(q,0,0)
   else seat(q,0,0,{color:0x301a13})
   if((j+s)%2===0)cover(q,0,.772,-.39,1)
  }
 }
 for(const k of [-1,1])tableware(f,x,.772,z+k*(a/2-.235),east)
}
function lamps(K,x,d,h,dome=false){
 const {f,lamp}=K,z=-d,H=dome?1.963:2.139
 f.lathe(x,z,[[.077,h],[.071,h-.032],[.021,h-.075],[.009,H+.24],[.051,H+.218],[.063,H+.171]],0x70532d,8,M.chrome)
 if(!dome){
  f.lathe(x,z,[[.062,H+.184],[.122,H+.109],[.103,H+.018],[.066,H],[0,H]],0xffe8c4,8,M.bulb)
  f.lathe(x,z,[[.106,H+.015],[.109,H+.026]],gold,8,M.chrome)
 }else{
  const p=(r,a,y)=>[x+r*cos(a),H+y,z+r*sin(a)]
  for(let i=0;i<16;i++){
   const a=i*PI/8,b=a+.38
   for(const [r,y,R,Y,c]of [[.061,.196,.17,.13,0xffb531],[.17,.125,.234,.041,i%2?0xd06922:0xffbf4e],[.234,.037,.23,-.01,i%2?0x49946b:0xd4691e]]){
    K.B.poly([p(r,a,y),p(R,a,Y),p(R,b,Y),p(r,b,y)],c,M.lit)
    f.beam(p(r,a,y),p(R,a,Y),.0043,black,4)
    f.beam(p(R,a,Y),p(R,b,Y),.005,black,4)
   }
  }
  f.lathe(x,z,[[.211,H+.004],[0,H+.072]],0xffcf71,16,M.bulb)
 }
 lamp(x,H-.077,d,dome?.61:.834)
}
function reginaPatch(art){
 const blues=['#0b2444','#643122','#364741','#201f21','#144867','#293e75','#672024','#282040']
 return art.plate('Donated patches',504,96,(c,w,h)=>{
  rect(c,0,0,w,h,'#e5af66')
  for(let i=0;i<8;i++){
   const x=31+63*i
   const a=i%3===0?'#f4e1ae':'#ffbf37',b=blues[i]
   c.beginPath();c.moveTo(x-30,16)
   c.quadraticCurveTo(x,-6,x+30,16)
   c.quadraticCurveTo(x+31,69,x,86)
   c.quadraticCurveTo(x-31,69,x-30,16)
   c.fillStyle=b;c.fill();c.strokeStyle=a;c.lineWidth=2;c.stroke()
   ink(c,['FIRE','POLICE','EMS','POLICE','BOSTON','POLICE','SQUAD','FIRE'][i],x,22,12,47,a,'900')
   c.beginPath();c.arc(x,48,16,0,2*PI);c.fillStyle=a;c.fill()
   c.beginPath();c.arc(x,48,12,0,2*PI);c.fillStyle='#5d7285';c.fill()
   ink(c,'★',x,48,17,21,'#ffda75')
  }
 })
}
function thacher(K){
 const {B,f,art,lamp,shadow}=K
 const h=2.882
 const floor=[[.106,.267],[5.558,.24],[7.19,.562],[9.029,1.585],[10.312,2.918],[10.658,4.529],[10.839,12.16],[.106,12.16]]
 for(const [y,c,m]of [[.001,0x8c3329,M.tile],[h,0xfff2d1,M.tin]]){
  for(let i=2;i<floor.length;i++){
   B.poly([floor[0],floor[i-1],floor[i]].map(([x,d])=>[x,y,-d]),c,m)
  }
 }
 const r=B.frame(10.614,-4.15,.021,.99978),l=B.frame(.23,-.176,0,-1),a=B.frame(0,0,-1),j=B.frame(7.789,-1.671,-.872,.48951)
 const photo=snapshots(art),patch=reginaPatch(art)
 function walls(q,x,z,w,n){
  q.block(x,-.082,z-.058,w,h+.121,.115,tan)
  molding(q,x,z,w,1.157,mahogany)
  q.block(x,2.746,z+.024,w,.136,.051,ivory,M.oak)
  q.block(x,2.683,z+.05,w,.044,.109,trim,M.oak)
  const m=Math.round(w/1.34)
  for(let i=0;i<m;i++){
   const a=x+w*((i+.5)/m-.5)
   patch(q,a,2.452,z+.013,w/m,.236)
   if(i%3===2)patch(q,a,2.239,z+.012,w/m,.218)
  }
  if(n)for(let k=0;k<n;k++){
   const a=x+w*((k+.5)/n-.5)
   framed(q,a,1.399+.091*sin(k),z,w/n*.864,.63,photo('street',k+round(34*x)))
   if(k%3!==2)framed(q,a-.16,2.091,z,w/n*.391,.253,photo('street',k+1),0x2a1b13)
  }
 }
 walls(r,-3.537,0,8.82,9)
 walls(l,6.004,0,11.94,0)
 walls(f,2.452,-10.498,4.603,0)
 walls(f,8.027,-10.498,1.826,0)
 f.block(5.919,-.018,-11.433,2.675,2.933,.147,tan)
 f.block(5.919,2.73,-10.593,2.529,.189,.895,tan)
 walls(f,9.662,-12.026,2.422,2)
 walls(a,-6.408,.424,1.832,2)
 walls(l,.869,6.766,1.131,0)
 walls(B.frame(8.555,-2.09,-1,0),-.41,0,.983,0)
 walls(B.frame(9.294,-2.47,-.582,.813),-.847,0,2.631,1)
 molding(a,-2.837,1.126,5.385,.658)
 a.block(-2.821,2.309,.856,5.529,.576,.616,tan,M.bead)
 patch(a,-2.495,2.499,1.187,1.164,.194)
 airCon(a,-4.33,2.408,1.176)
 // Inner return of the existing curved vestibule.
 j.block(0,0,0,1.763,2.395,.08,mahogany,M.bead)
 j.block(0,2.238,.04,1.935,.654,.172,tan)
 j.block(0,.027,.082,1.039,2.208,.11,0x692515,M.bead)
 j.block(0,.796,.151,.887,1.322,.081,black)
 j.panel(0,.85,.195,.814,1.185,0x413e38,M.enamel)
 j.block(0,.929,.25,.942,.044,.047,silver,M.chrome)
 j.panel(0,.021,.144,1.016,.253,silver,M.steel)
 redExit(j,art,0,2.341,.151)
 j.block(0,.004,.571,1.51,.013,.891,black,M.felt)
 for(const s of [-1,1])j.block(.79*s,0,.021,.201,2.897,.362,trim,M.oakZ)
 // Painted conduit and square pilasters.
 for(const x of [.461,2.87,5.762,8.845,10.436]){
  f.beam([x,2.821,-1.307],[x,2.821,-10.528],.026,ivory,6)
  for(let j=2;j<11;j+=2)f.block(x,2.777,-j,.11,.102,.11,ivory)
 }
 for(const d of [3.121,7.83]){
  f.block(5.123,2.673,-d,10.013,.208,.232,ivory,M.oak)
  f.block(5.123,2.648,-d,10.013,.04,.268,trim,M.oak)
 }
 for(const d of [3.225,7.909])for(const x of [.385,10.433]){
  f.block(x,.019,-d,.291,2.706,.304,mahogany,M.bead)
  f.block(x,2.566,-d,.386,.078,.389,trim,M.oak)
 }
 // A four-stool rail under the front glass, the bar and the family table.
 f.block(2.228,.708,-1.602,3.426,.072,.834,red,M.enamel)
 f.block(2.228,.709,-2.007,3.446,.036,.053,silver,M.chrome)
 f.block(2.228,.026,-1.311,3.336,.684,.186,trim,M.bead)
 shadow(2.266,1.903,3.522,1.277)
 for(let i=0;i<4;i++){
  const X=1.026+i*.798
  seat(f,X,-2.27,{color:black})
  if(!(i%2))tableware(f,X,.783,-1.449)
 }
 f.block(4.872,.001,-1.468,1.338,1.106,.538,mahogany,M.bead)
 f.block(4.872,1.089,-1.468,1.4,.055,.639,trim,M.oak)
 terminal(f,4.863,1.142,-1.448)
 for(let j=0;j<4;j++){
  const D=4.767+j*1.847
  booth(K,9.683,D,false,!j)
  lamps(K,9.54,D,h)
 }
 groupTable(K,6.423,5.707,4)
 for(const D of [3.644,7.212])lamps(K,6.437,D,h)
 const b=B.frame(0,0,0,-1),m=K.G.frame(0,0,0,-1)
 backbar(K,b,m,6.698,.249,6.493,1.011,2.261,mahogany,4)
 longBar(b,6.548,2.558,6.257,{n:8,handles:5})
 for(const D of [4.141,5.869,7.895,9.294])lamps(K,2.672,D,h)
 for(let i=0;i<8;i++){
  const D=3.81+i*.782
  shadow(3.313,D,.51,.466)
  if(i%3===0)pint(b,D,1.074,2.801)
  if(i%3===1)tableware(b,D,1.072,2.705)
 }
 shadow(2.312,6.567,1.501,6.227,.707)
 for(const [x,d]of [[1.674,2.36],[5.582,2.791],[8.161,2.932],[8.163,7.59],[4.695,5.757],[4.728,9.073],[7.817,9.71],[9.628,11.546]]){
  canLight(f,x,h,-d);lamp(x,2.515,d,.843)
 }
 fireBottle(B,j,-.73,.278)
 return {frames:[telly(b,5.273,2.095,.807,1.329),telly(b,8.48,2.084,.828,1.369)],height:h}
}
function oven(v,K){
 const {f,art,lamp,shadow}=K
 const x=5.919,Y=1.092,z=-10.445
 // A dark refractory brick throat with glazed tile surround. The
 // working surface and the paddle animations share the same height.
 f.block(x,.01,z+.091,2.472,Y-.032,.224,0xd3be9c,M.tile)
 f.block(x,.12,z+.249,1.581,.715,.126,black,M.steel)
 f.block(x,.181,z+.312,1.487,.607,.044,0x513d32,M.steel)
 for(let j=0;j<15;j++)f.panel(x+(j-7)*.083,.321,z+.335,.049,.246,black)
 f.block(x,Y-.071,z-.127,2.414,.07,1.068,0xdfc2a4,M.marble)
 for(const k of [-1,1]){
  f.block(x+k*.957,Y,z+.089,.523,.82,.186,0xc1aa92,M.tile)
  f.block(x+k*.74,Y,z-.278,.146,.728,.882,0x60342a,M.brick)
  f.block(x+k*.919,Y+.24,z+.203,.242,.425,.07,0x181514,M.steel)
  f.lathe(x+.917*k,z+.299,[[.038,Y+.306],[.041,Y+.399],[.037,Y+.415],[0,Y+.427]],0x111213,10)
 }
 f.block(x,Y+.606,z-.279,1.603,.056,.973,0x41261e,M.brick)
 f.block(x,Y,z-.763,1.401,.656,.161,0x56271b,M.brick)
 f.block(x,Y+.637,z+.059,2.429,1.074,.221,0xd9bb95,M.tile)
 f.block(x,Y+.726,z+.169,2.531,.086,.161,0x614a34,M.steel)
 f.block(x,2.535,z+.195,2.603,.23,.79,silver,M.steel)
 for(let j=-11;j<=11;j++)f.block(x+.1018*j,2.556,z+.6,.065,.188,.016,0x38312c,M.steel)
 for(let j=0;j<17;j++){
  const a=(j/17-.5)*PI,b=a+PI/17
  const p=(u,k)=>[x+(.703+.166*k)*sin(u),Y+.223+(.281+.165*k)*cos(u),z+.192]
  K.B.poly([p(a,0),p(b-.006,0),p(b-.006,1),p(a,1)],0x844032+j*65793)
  K.B.poly([p(a,1),p(b,1),[p(b,1)[0],Y+.68,z+.189],[p(a,1)[0],Y+.68,z+.189]],0x5c3720)
  const q=p(a,0),r=p(b,0)
  K.B.poly([q,r,[r[0],r[1],z-.13],[q[0],q[1],z-.13]],0x4b2a1c)
 }
 emberBed(K.B,f,x,Y,z-.562,1.272,.205)
 const coals=new T.Mesh(new T.PlaneGeometry(1.261,.396),new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{t:{value:0}},
  vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   uniform float t; varying vec2 at;
   void main(){
    float x=at.x*83.+2.*sin(at.y*5.+t*2.7);
    float y=at.y;
    float u=.51+.19*sin(x*.27+t*4.2)+.157*sin(x*1.07+t*6.98)+.109*cos(x*2.71-t*7.);
    float a=pow(1.-smoothstep(.03,u,y),1.74);
    gl_FragColor=vec4(1.,.159+a*.495,.026+a*a*.081,a);
   }`
 }))
 coals.position.set(x,Y+.221,z-.54);v.group.add(coals)
 lamp(x,Y+.38,10.336,.626)
 const draw=type(art,'PIZZERIA    REGINA','#9d2015','italic 900 34px Georgia',332,59,'#ffefca')
 draw(f,x,2.097,z+.183,1.482,.307)
 for(const k of [-1,1]){
  const a=x+k*.897,b=z+.258
  f.beam([a,1.667,b],[a,1.667,b+.055],.077,silver,11)
  f.beam([a,1.667,b+.035],[a,1.667,b+.065],.062,ivory,11)
  f.beam([a-.013,1.669,b+.068],[a+.034,1.691,b+.068],.004,black,4)
 }
 const cover=type(art,'Regina','#c2291a','italic 900 36px Georgia',183,48)
 for(const [A,D,n]of [[3.737,10.331,19],[4.234,10.339,9],[1.066,4.271,7],[1.078,3.767,11],[3.252,10.263,23]]){
  if(D>9)f.block(A,.002,-D,.527,1.057,.539,mahogany,M.oak)
  for(let j=0;j<n;j++){
   const a=A+.019*sin(j*71),d=-D+.017*cos(j*11),h=(D<7?1.075:1.058)+j*.043
   f.block(a,h,d,.467,.039,.466,ivory)
   f.panel(a,h+.007,d+.234,.462,.027,red)
   if(j%3===0)cover(f,a,h+.001,d+.235,.213,.038)
  }
 }
 // Vintage tabletop music selector in a floor cabinet beside the pass.
 const xj=7.835,Z=-10.368
 f.block(xj,.012,Z,.787,1.897,.448,mahogany,M.oak)
 f.block(xj,.124,Z+.235,.681,1.699,.126,black,M.enamel)
 for(let j=-6;j<=6;j++)f.block(xj+.04*j,.244,Z+.33,.016,.749,.027,gold,M.chrome)
 for(const k of [-1,1]){
  f.block(xj+k*.333,.113,Z+.305,.057,1.742,.077,0xea3727,M.lit)
  f.block(xj+k*.292,.106,Z+.311,.025,1.769,.089,0xffb138,M.lit)
 }
 f.block(xj,1.352,Z+.312,.514,.52,.061,silver,M.chrome)
 for(let j=0;j<10;j++)f.block(xj+(j-4.5)*.0497,1.171,Z+.345,.039,.086,.066,j%2?ivory:0xd43f19,M.enamel)
 shadow(x,10.397,5.896,.819,.53)
 const box=jukebox(v,f,{x:xj,y:1.611,z:Z+.345,id:'THACHER',eye:[7.683,1.592,9.196],target:[7.53,1.571,10.025]})
 return {step(dt,t,d){coals.material.uniforms.t.value=t;box.step(dt,t,d)},open:box.open,work:()=>ovenShift(v,[x,Y,10.445])}
}
export function northRoom(v){
 const K=fitout(v.group,[.16,10.836,.073,12.07,2.882],{sheet:2048,probe:[4.858,1.563,-5.274],windows:[.926,.167,0,0],grid:.174,warm:0xffdebc,exposure:1.115})
 const {frames,height}=thacher(K)
 const kitchen=oven(v,K),tv=screens(v,frames)
 const fans=[ceilingFan(v,K,5.108,5.445,height),ceilingFan(v,K,6.814,8.608,height)]
 const rita=patron(v,292,1.835,5.465,-1.57,{standing:true,name:'Rita',long:true,bun:true,fringe:true,skin:0xd59368,coat:0xac2822,hair:0x473522,style:'tee',uniform:'REGINA',size:.967})
 const party=[
  patron(v,251,9.445,6.026,0,{coat:0x333c5b,skin:0xb87a52,hair:0x31271d,cap:0x141d2e}),
  patron(v,271,9.609,7.235,PI,{coat:0x748391,skin:0xeeaa7b,hair:0xab7135,style:'denim',size:.942,long:true}),
  patron(v,289,3.396,4.588,1.57,{coat:0xc1673c,skin:0xc68355,hair:0x696560,y:.867,beard:4,build:1.092}),
  patron(v,118,3.401,7.728,1.57,{coat:0x385744,skin:0xde9e7e,hair:0x211811,y:.859,beard:12}),
  patron(v,281,5.731,5.343,-1.57,{coat:0xc2b092,skin:0xa36541,hair:0x2c2419,style:'hood',cap:0x671817}),
  patron(v,287,7.064,5.365,1.57,{coat:0x5c8992,skin:0x985f48,hair:0x291c15,long:true,style:'tee'})
 ]
 K.finishUp('Thacher Street · the original dining room')
 return {enter(){v.say('rita_welcome')},capture:K.capture,dispose:K.dispose,action(id){
  if(id==='order')return eatPie(v,false,[9.527,.775,4.767])
  if(id==='tv')return tv.watch()
  if(id==='box')return kitchen.open()
  if(id==='oven')return kitchen.work()
  if(id==='booth'){
   v.say('rita_line')
   return actionBar(v,[['Order pizza',()=>v.walk('order')],['Play music',()=>v.walk('box')],['Stand up',v.done]],{pose:focus(v,[2.456,1.305,2.329],[3.121,1.176,0],66)})
  }
 },step(dt,t,d){
  tv.step(dt,t,d);kitchen.step(dt,t,d)
  for(const step of fans)step(dt,t)
  if(!v.current&&d>27)return
  rita.step(dt,t,v.current,(v.g.dialogue?.active||'').startsWith('rita_'))
  party.forEach((p,j)=>p.step(dt,t,false,sin(2.34*t+j*3)>.25))
 }}
}
function chelsea(K){
 const {B,G,f,art,lamp,shadow}=K,H=2.84
 const r=B.frame(0,0,0,1),l=B.frame(0,0,0,-1),a=B.frame(0,0,-1)
 const paint=0xe9d3a3,brown=0x482715,wood=0x774429
 const views=hangPhotos(K,r,l,a)
 function wall(q,x,z,w){
  q.block(x,-.032,z-.068,w,H+.076,.134,paint,M.bead)
  molding(q,x,z,w,1.051,brown)
  q.block(x,2.705,z+.008,w,.132,.076,wood,M.oak)
  q.block(x,2.685,z+.031,w,.037,.092,mahogany,M.oak)
 }
 f.block(6.852,-.221,-10.677,13.585,.221,21.012,0xa75c33,M.tile)
 f.block(6.852,H,-10.671,13.616,.15,21.075,0xe3d4b1)
 for(let i=0;i<24;i++)f.block(.054+i*.604,H-.013,-10.662,.018,.015,21.029,0xad9d82)
 for(let i=0;i<18;i++)f.block(6.851,H-.013,-.247-i*1.223,13.634,.014,.017,0xb2a588)
 // Chelsea and Porter glazing are continuous with the exterior.
 wall(r,-10.565,-13.464,20.957)
 wall(l,12.039,.21,6.928)
 wall(l,19.071,.233,4.139)
 wall(l,3.002,.214,1.814)
 wall(l,1.051,.196,.792)
 wall(a,-7.754,.316,1.517)
 wall(a,-.41,.288,.59)
 a.block(-6.931,2.1,.294,13.532,.749,.316,paint,M.bead)
 l.block(6.83,2.016,.207,4.746,.846,.264,paint,M.bead)
 l.block(6.965,0,.284,4.498,.873,.29,wood,M.bead)
 for(const c of [2.735,10.934]){
  const width=c<5?4.273:4.707
  a.block(-c,0,.299,width,.859,.204,wood,M.bead)
  a.block(-c,.841,.342,width,.047,.322,brown,M.oak)
  a.block(-c,1.953,.301,width,.174,.237,brown,M.bead)
  a.block(-c,1.92,.31,width,.062,.331,wood,M.oak)
  for(const k of [-1,1])a.block(-c+k*(width/2-.058),0,.251,.176,2.24,.287,brown,M.oak)
 }
 for(const i of [2.725,6.893,10.925])airCon(a,-i,2.343,.453)
 for(const [q,x]of [[a,-5.94],[l,1.389],[l,16.527]]){
  redExit(q,art,x,2.201,.662)
  q.block(x,.002,.981,1.446,.016,1.154,black,M.felt)
  for(const k of [-1,1])q.block(x+.704*k,0,.425,.141,2.765,.624,0x4f291b,M.oakZ)
  q.block(x,1.098,.692,1.105,.061,.121,silver,M.chrome)
 }
 for(const i of [3.846,12.77]){
  f.block(6.879,2.429,-i,13.165,.422,.384,paint,M.bead)
  f.block(6.879,2.404,-i,13.188,.056,.409,brown,M.oak)
  f.block(6.879,2.782,-i,13.218,.056,.457,wood,M.oak)
 }
 wall(f,2.304,-12.532,4.255)
 wall(a,-2.304,12.748,4.255)
 wall(f,10.242,-12.645,6.528)
 wall(f,3.471,-20.848,6.93)
 wall(r,-16.89,-6.991,8.052)
 flatDoor(f,5.634,-20.828,1.039,brown)
 // A line of dark panels and translucent clerestory panes divides
 // the left-hand dining room from the narrow aisle facing the bar.
 for(let i=0;i<6;i++){
  const d=4.947+i*1.314,z=-d
  f.block(7.456,.004,z,.113,1.254,1.335,brown,M.bead)
  f.block(7.441,1.187,z,.17,.085,1.349,wood,M.oakZ)
  f.block(7.437,1.271,z,.027,.571,1.316,0xe9dbbd,M.enamel)
  K.g.block(7.437,1.275,z,.04,.565,1.315,0x60573c)
  f.block(7.449,1.834,z,.158,.075,1.372,mahogany,M.oakZ)
  f.block(7.449,0,z+.646,.176,1.962,.119,mahogany,M.oakZ)
  for(const k of [-1,1]){
   f.block(7.449+k*.068,.111,z,.036,.046,1.312,wood,M.oakZ)
   f.block(7.449+k*.068,1.101,z,.036,.046,1.312,wood,M.oakZ)
  }
 }
 for(const d of [4.276,12.163])f.block(7.449,0,-d,.193,2.697,.209,brown,M.bead)
 for(let j=0;j<5;j++){
  const D=4.461+j*1.84
  booth(K,1.21,D,true,j===1)
 }
 for(const d of [13.637,18.547])booth(K,1.222,d,true,d>16)
 groupTable(K,3.088,1.649,2,true)
 groupTable(K,4.934,7.381,7,true)
 groupTable(K,4.867,17.061,6,true)
 // Glossy walnut bar below the hanging leaded-glass domes.
 const m=G.frame(0,0,0,1)
 backbar(K,r,m,-7.571,-13.45,9.618,1.024,2.411,brown,5,431)
 longBar(r,-8.056,-10.498,8.431,{top:0x462417,c:0x452818,n:11,turned:true})
 f.block(11.905,.007,-3.741,2.983,1.012,.389,brown,M.bead)
 f.block(11.905,1.019,-3.748,3.175,.046,.553,mahogany,M.oak)
 for(let j=0;j<11;j++){
  const D=4.225+j*.767
  shadow(9.745,D,.578,.571,.577)
  if(j===4||j===8)taps(r,-D,-10.738,1.071,4)
  if(j===2||j===10)liquor(f,10.542,1.072,-D,10)
  if(j%3===0)tableware(r,-D,1.072,-10.296,true)
  if(j%4===1)pint(r,-D,1.072,-10.229)
 }
 shadow(10.795,8.154,1.76,9.761,.79)
 for(let j=0;j<5;j++)lamps(K,10.403,4.763+j*1.776,H,true)
 flatDoor(f,8.461,-12.59,1.081,brown)
 fireBottle(B,r,-3.55,-13.26)
 // A red-leather pair of gloves hangs between the two ranks of bottles.
 gloveCase(K,r,-7.603,-13.058)
 for(const d of [2.63,5.639,9.274,12.054,14.495,17.344,19.867]){
  for(const x of [1.146,4.655,6.217,8.414,12.338]){
   if(d>12.2&&x>6.3)continue
   canLight(f,x,H-.009,-d,.092)
   if(x===4.655||x===1.146)lamp(x,2.632,d,1.253)
   else if(x===8.414&&d<8)lamp(x,2.557,d,1.029)
  }
 }
 return views
}
function gloveCase(K,f,x,z){
 const {oval,loft}=sculpture(K.B,f)
 f.block(x,1.283,z,.748,1.11,.198,black,M.oak)
 f.panel(x,1.352,z+.101,.671,.971,0xd5b989,M.bead)
 for(const s of [-1,1]){
  f.beam([x,2.239,z+.118],[x+.154*s,2.001+s*.04,z+.17],.0042,black,4)
  const a=x+.155*s,b=z+.208,y=1.799+s*.04
  loft('y',[
   [a-.023*s,y-.176,b,.007,.003],[a-.02*s,y-.157,b,.081,.071],[a,y-.094,b,.098,.081],
   [a,y+.006,b,.1,.085],[a,y+.084,b,.082,.064],[a,y+.113,b,.073,.053],
   [a,y+.142,b,.079,.069,0x3c170e],[a,y+.215,b,.077,.066,0x681c14],[a,y+.226,b,.047,.041,0x521914]
  ],0xbd2015,15)
  oval(a-s*.093,y+.012,b+.027,.042,.072,.041,0x931f14)
  f.panel(a,y+.145,b+.071,.091,.057,ivory)
  f.panel(a,y+.159,b+.074,.073,.012,black)
  for(let n=-2;n<=2;n++)f.beam([a+n*.029,y-.119,b+.071],[a+n*.034,y-.058,b+.082],.0017,0x781d17,4)
 }
 type(K.art,'EAST BOSTON  •  BOXING','#35241a','900',318,55,'#d4a35d')(f,x,1.396,z+.127,.468,.091)
}
function backKitchen(K){
 const {f,art}=K
 // The rear oven and pick-up counter face straight down the second room.
 f.block(2.403,.011,-20.067,3.887,1.023,.437,mahogany,M.bead)
 f.block(2.403,1.026,-20.073,4.123,.058,.643,ivory,M.marble)
 f.block(2.396,1.026,-19.761,4.127,.039,.051,silver,M.chrome)
 f.block(2.276,1.007,-20.53,3.673,1.841,.657,silver,M.steel)
 for(let i=0;i<2;i++){
  const y=1.12+.63*i
  f.block(2.18,y,-20.216,2.63,.487,.214,0x1b1918,M.griddle)
  f.block(2.18,y+.039,-20.136,2.45,.411,.067,0x322019,M.brick)
  f.block(2.18,y+.037,-20.09,2.484,.041,.054,0x93371b,M.lit)
  for(const a of [-1,1]){
   f.block(2.18+1.14*a,y+.453,-20.061,.054,.047,.197,black)
   f.block(2.18+1.454*a,y+.16,-20.125,.093,.185,.083,black)
  }
  f.beam([1.033,y+.47,-19.981],[3.322,y+.47,-19.981],.027,silver,9)
 }
 for(let j=0;j<14;j++){
  const a=3.882+.025*sin(j*41.51),y=1.085+j*.042
  f.block(a,y,-19.971,.441,.039,.441,ivory)
  f.panel(a,y+.012,-19.749,.381,.017,red)
 }
 f.block(2.287,2.391,-20.116,3.927,.327,.703,0xafa89d,M.steel)
 type(art,'P I Z Z A','#9d2017','900',260,67,'#fff3dc')(f,2.204,2.413,-19.744,1.211,.267)
 f.block(.941,1.083,-19.965,.632,.283,.245,black)
 type(art,'TAKE OUT','#ffb83d','900',256,78)(f,.942,1.11,-19.83,.566,.193)
 f.block(1.58,2.559,-19.943,2.043,.074,.132,ivory,M.bulb)
}
const calls=[
 ['rosie_call','Two cheese and a sausage & garlic',0],
 ['mick_short','Two sausage & garlic',1],
 ['mick_again','Two cheese and a pepperoni',2],
 ['rosie_short','A cheese and two pepperoni',3],
 ['mick_call','A pepperoni and two sausage & garlic',4],
 ['rosie_again','A garlic and a plain',5]
]
function payphone(v,K){
 const {art,B}=K,f=B.frame(7.283,-11.87,0,1)
 f.block(0,.864,0,.512,.956,.18,black,M.steel)
 f.block(0,1.726,.121,.544,.148,.292,0x181d22,M.steel)
 f.block(0,.911,.114,.381,.86,.188,0x1e2128,M.enamel)
 f.block(0,1.248,.216,.328,.417,.024,silver,M.chrome)
 type(art,'☎    Telephone','#edf9ff','bold',217,53,'#244567')(f,0,1.74,.272,.437,.113)
 type(art,'LOCAL CALLS','#233549','900',167,44,'#eeeada')(f,.046,1.564,.23,.164,.045)
 for(let j=0;j<12;j++){
  const x=.039+(j%3-1)*.059,y=1.477-Math.floor(j/3)*.054
  f.block(x,y,.234,.047,.041,.039,black)
  type(art,'123456789*0#'[j],undefined,'bold',27,34)(f,x,y+.003,.258,.024,.03)
 }
 f.block(-.092,1.031,.23,.117,.129,.018,silver,M.chrome)
 f.panel(-.093,1.063,.241,.08,.066,black)
 f.block(.086,1.674,.213,.106,.039,.041,silver)
 f.panel(.09,1.683,.235,.06,.017,black)
 f.beam([-.165,1.147,.331],[-.165,1.571,.331],.026,black,9)
 for(const y of [1.137,1.546])f.beam([-.165,y,.33],[-.165,y,.214],.06,black,9)
 let p=[-.166,1.097,.322]
 for(let i=1;i<=90;i++){
  const t=i/90,a=-.164+.262*t,b=1.092-.423*sin(t*PI)-.172*t
  const q=[a+.009*cos(i*1.372),b,.283+.009*sin(i*1.372)]
  f.beam(p,q,.006,0x303238,4);p=q
 }
 function open(){
  let index=Math.floor(Math.random()*calls.length),ui,round=0,mistakes=0
  const pose=focus(v,[6.061,1.427,11.627],[7.065,1.278,12.301],71)
  function play(){v.say(calls[index][0],true)}
  function question(){
   const items=[index,(index+1)%6,(index+3)%6],flip=Math.floor(Math.random()*3)
   const rows=items.map((_,j)=>{
    const i=items[(j+flip)%3]
    return [calls[i][1],()=>{
     if(i===index){
      v.say('joey_right',true)
      v.sound.bell()
      round++
      if(round===3){
       v.complete()
       ui=actionBar(v,[['Order a pie',()=>v.walk('order')],['Hang up',v.done]],{label:'Kitchen has all three',tag:'Takeout',detail:mistakes?mistakes+' corrections':'No corrections'})
      }else{
       index=(index+1)%6
       ui=actionBar(v,[['Next call',question]],{label:'Order sent',detail:round+' of 3 calls taken',tag:'Takeout'})
      }
     }else{
      mistakes++;v.sound.click();v.say('joey_wrong',true)
      ui.foot('Check that ticket. Press 4 to hear the call again.')
     }
    }]
   })
   rows.push(['Hear it again',play])
   ui=selection(v,'Takeout line',rows,{blurb:'Listen to the caller or read the caption, then send the right order to the kitchen.',tag:'Call '+(round+1)+' / 3'})
   play()
  }
  v.say('joey_bell',true)
  for(let i=0;i<4;i++)v.sound.tone(831,.121,.123,.1*i,984,'triangle')
  ui=actionBar(v,[['Answer',question]],{label:'The phone’s ringing',detail:'Take three orders for the kitchen.',tag:'Chelsea Street'})
  return {pose,key(...args){ui.key(...args)},close(){v.g.dialogue?.stop();v.sound.click()}}
 }
 return {open}
}
export function eastRoom(v){
 const K=fitout(v.group,[.16,13.624,.193,20.883,2.84],{sheet:2048,probe:[8.691,1.537,-7.119],windows:[.711,.012,0,.312],grid:.161,warm:0xffdcac,exposure:1.071})
 const views=chelsea(K)
 const grill=charcoal(v,K,8.969,1.847),phone=payphone(v,K)
 backKitchen(K)
 const joey=patron(v,274,10.671,1.677,PI*.658,{standing:true,skin:0xd69a77,style:'tee',coat:0x343032,pants:0x3f4046,cap:0xf3eee0,uniform:'PIZZA',beard:7,build:1.104})
 const party=[
  patron(v,361,1.134,7.536,0,{style:'tee',coat:0xbeb559,skin:0xc9855d,hair:0x442923}),
  patron(v,367,1.348,8.774,PI,{style:'denim',coat:0x517792,skin:0xe09162,hair:0x211a16,long:true}),
  patron(v,319,4.288,7.384,-PI/2,{style:'hood',coat:0xc98766,skin:0x915d39,hair:0x28170f,bun:true}),
  patron(v,326,5.622,7.384,PI/2,{style:'tee',coat:0x3e4234,skin:0x854c2b,hair:0x181816,beard:6}),
  patron(v,351,9.754,5.031,-1.57,{style:'hood',coat:0x7c2021,skin:0xd99669,hair:0xdbd7c0,y:.846,beard:11}),
  patron(v,374,9.754,5.805,-1.57,{style:'denim',coat:0x536177,skin:0xe8af88,cap:0x274367,hair:0x29211f,y:.846}),
  patron(v,192,12.294,7.487,PI/2,{standing:true,coat:0x951d1e,skin:0xae6d55,hair:0x402311,long:true,fringe:true}),
  patron(v,402,5.499,15.931,PI/2,{coat:0xa89e75,skin:0xbb815b,hair:0x52311d,beard:7}),
  patron(v,434,4.206,15.931,-PI/2,{style:'tee',coat:0x234037,skin:0xecaf89,hair:0xbd7337,long:true})
 ]
 K.finishUp('Chelsea Street · the bar, booths, grill and second room')
 function sit(id){
  const bar=id==='bar'
  if(id==='booth')v.say('joey_booth',true)
  const items=[['Order pizza',()=>v.walk('order')],['Work the grill',()=>v.walk('grill')],['Stand up',v.done]]
  if(bar)return actionBar(v,items,{pose:focus(v,[9.639,1.489,9.492],[13.131,1.636,7.534],63)})
  return boothPhotos(v,items,focus(v,[1.376,1.256,19.187],[3.612,1.028,15.661],65),views,id==='gallery')
 }
 return {enter(){v.say('joey_welcome')},capture:K.capture,dispose:K.dispose,action(id){
  if(id==='grill')return grill.open()
  if(id==='order')return eatPie(v,true,[1.373,.775,6.301])
  if(id==='phone')return phone.open()
  if(id==='bar'||id==='booth'||id==='gallery')return sit(id)
 },step(dt,t,d){
  grill.step(dt,t)
  if(!v.current&&d>29)return
  joey.step(dt,t,v.current,(v.g.dialogue?.active||'').startsWith('joey_'))
  party.forEach((p,j)=>p.step(dt,t,false,sin(1.73*t+2.891*j)>.173))
 }}
}
