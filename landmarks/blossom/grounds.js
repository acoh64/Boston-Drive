import {bench,shrub} from '../../publicWorks.js'
import {acorn} from '../../parks.js'
import {bicycle} from '../../bicycles.js'
import {ink} from '../../panels.js'
import {publicSpace} from '../public.js'
import {westEnd} from './plan.js'

const {max,min,cos,sin,PI}=Math
function edge(x){
 return x< -330.7?-7.914+.217*(x+330.7):x< -314.43?-5.797+.13*(x+314.43):-5.797+.0328*(x+314.43)
}
const sat=n=>max(0,min(1,n))
function turf(x,z){
 if(x< -366||x> -250||z< -36)return 0
 const d=edge(x)-z
 const end=sat((x+366)/11)*sat((-x-250)/12)
 if(d<0)return 0
 const bank=sat(d*.197)*sat((10.111-d)*.284)
 const garden=sat((x+297)*.273)*sat((-x-257)*.264)*sat((d-7.15)*.293)*sat((z+36)*.076)
 return (.114+.958*bank+.629*garden)*end
}

function lawn(V,g){
 const {B,S,f}=V
 const cut=(i,j)=>{
  const x=-366+116*i/76,z=edge(x)-(edge(x)+36)*j/24
  return [x,z,S.Y(x,z)+max(.061,turf(x,z))]
 }
 const vertex=([x,z,y])=>f.p(x,y,z)
 for(let i=0;i<76;i++){
  const x=cut(i,0)[0],z=edge(x)
  const [X,Z]=cut(i+1,0)
  S.line(x,z,X,Z,.188,.209,-.07,0xbbb9ae,4)
  for(let j=0;j<24;j++){
   const pts=[cut(i,j),cut(i+1,j),cut(i+1,j+1),cut(i,j+1)]
   const light=pts.map(([x,z])=>.957+.056*cos(x*.32+z*.851)+.033*sin(x*1.091+z))
   B.poly(pts.map(vertex),0x6b863b,4,pts.flatMap(([x,z])=>[x/3.291,z/3.291]),light)
  }
 }
 // The lawn rises behind the curb and flattens again at the tower doors.
 const previous=g.walkY
 g.walkY=p=>{
  const y=previous(p)
  if(p.deck||p.x<433||p.x>544||p.z> -1170||p.z< -1325)return y
  return y+max(0,turf(...S.local(p.x,p.z))-.043)
 }
 S.surface([[-359.064,-35.884],[-251.096,-35.895],[-251.075,-50.974],
  [-296.424,-58.733],[-357.451,-55.529]],0x6a8639,4,.076)
 const plant=(x,z,size,type,yScale)=>{
  S.tree(x,z,size,0x759242,turf(x,z))
  const tree=g.planted.at(-1)
  tree.park=true;tree.nearKind=type;tree.sy=yScale||size
 }
 for(const [x,d,s,k,h]of [[-259.825,4.909,1.12,3,1.214],[-265.17,9.307,.63,17,1.126],
  [-277.97,5.173,1.613,2,1.882],[-282.36,8.721,1.191,1,1.47],[-289.761,3.122,1.32,5,1.53],
  [-302.792,4.191,1.255,4,1.646],[-316.99,3.132,1.58,7,1.906],[-325.013,3.923,1.122,0,1.62],
  [-336.369,2.161,1.652,7,1.963],[-349.141,8.411,1.303,5,1.763],[-359.131,4.247,1.283,2,1.453]])
  plant(x,edge(x)-d,s,k,h)
 for(const a of [[-263.771,-28.126,1.225,10],[-283.696,-28.911,1.881,2],[-292.264,-39.17,1.033,4],
  [-346.51,-36.367,1.79,6],[-355.52,-52.486,1.52,5],[-341.832,-47.388,1.522,13],
  [-335.062,-29.677,1.277,17],[-301.043,-55.161,.971,10],[-261.461,-39.162,1.063,10]])
  plant(...a)
 for(const [l,n,d]of [[-360.93,10,3.426],[-347.41,16,2.751],[-317.38,22,4.478],[-289.98,12,6.641],[-267.16,12,5.679]]){
  for(let j=0;j<n;j++){
   const x=l+.995*j,z=edge(x)-d+.231*sin(4.161*x)
   shrub(B,f,x,S.Y(x,z)+turf(x,z)-.14,z,2.154,1.216+.21*cos(.472*x),j%3?0x455f22:0x496229,x,6)
  }
 }
 // Trunks, bench and the low freestanding neighborhood sign.
 const x=-270.217,z=edge(x)-3.667
 const h=S.Y(x,z)+turf(x,z)
 f.block(x,h-.238,z,3.979,.411,.894,0xa7a49c,4)
 f.block(x,h+.154,z,4.671,.97,.372,0xadbebb)
 f.block(x,h+.082,z,3.607,1.145,.697,0xcdd3c9,4)
 f.block(x,h+1.198,z,3.653,.129,.76,0x96aeae)
 V.art.plate('West End',623,164,(c,w,h)=>{
  ink(c,'T H E   W E S T   E N D',w/2,54,47,w*.905,'#657673','51px Georgia')
  ink(c,'A P A R T M E N T S',w/2,119,29,w*.74,'#637874')
 })(f,x,h+.207,z+.362,3.367,.901)
 for(let j=-9;j<=9;j++){
  const X=x+j*.202,Z=z+.748
  shrub(B,f,X,S.Y(X,Z)+turf(X,Z)-.09,Z,.341,.352+.056*sin(j*4.1),0x567831,j,4)
 }
 for(let j=-2;j<=2;j++)S.post(x+.851*j,z,.517)
 S.light(V.scene,x,z+.944,1.422,0xffe7c7,.482)
 // Connect the Thoreau Path to the existing footbridge return.
 S.path(-357.464,-55.178,-292.33,-53.216,2.62,0xb5a896,4,.147)
 S.path(-292.33,-53.216,-287.152,-39.092,2.62,0xb5a896,4,.147)
 S.path(-287.152,-39.092,-215.504,-42.372,2.55,0xb5a896,4,.147)
 for(const a of [[-340.903,-51.997],[-285.437,-37.061],[-253.691,-42.926],[-215.083,-37.779]])acorn(S,V.scene,...a)
 for(const [x,z]of [[-286.13,-41.487],[-263.462,-42.298],[-240.017,-43.886]])bench(S.ground(x,z))
}


function forecourt(V,g){
 const {S,B}=V
 S.surface([[-251.446,-11.017],[-217.611,-11.612],[-218.49,-34.274],
  [-211.611,-34.682],[-210.98,-10.318],[-214.911,-1.61],[-249.753,-1.097]],0xb2ac9f,4,.062)
 const hedge=(x,z,X,Z,r)=>{
  S.line(x,z,X,Z,1.534,.324,-.061,0xb1a694,4)
  const n=Math.ceil(Math.hypot(x-X,z-Z)/1.03)
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,c=x+(X-x)*t,d=z+(Z-z)*t
   const f=S.ground(c,d)
   shrub(B,f,0,.229,0,1.517,.883+.087*cos(j*1.4),j%3?0x587730:0x4c672c,j*.301,5)
   if(j%r===1){
    S.tree(c,d,.411,0x4b6831)
    const tree=g.planted.at(-1)
    tree.park=true;tree.nearKind=16;tree.sy=.877+.044*sin(j*42)
   }
  }
 }
 hedge(-248.561,-9.713,-217.65,-9.619,4)
 hedge(-215.303,-12.062,-215.822,-21.615,4)
 hedge(-216.135,-29.083,-216.729,-34.037,5)
 if(!g.dockNetwork){
  // Bicycle dock faces the hospital. Leave a clear strip behind it.
  for(let j=0;j<18;j++){
   const z=-51.234+.852*j,x=-212.283+.039*(z+40)
   const f=S.ground(x,z)
   f.block(0,.05,0,1.095,.088,.802,0x656a6c)
   f.block(.164,.118,0,.231,.696,.191,0x333d45)
   f.block(.174,.749,0,.256,.117,.218,0xafb8bb)
   f.panel(.176,.498,.104,.149,.127,0x2c568a)
   if((j*7)%9<6)bicycle(B,f,-.566,.128,0,0x2572ae,true)
   S.post(x,z,.35)
  }
  const k=S.ground(-212.257,-35.057,.043,.999)
  k.block(0,.051,0,.544,1.982,.264,0x232828)
  k.panel(0,1.148,.147,.414,.593,0x84a6b9,16)
  k.panel(0,.772,.147,.379,.226,0xc0c3b6)
  V.art.plate('Bike station',211,63,(c,w,h)=>ink(c,'BLUEBIKES',w/2,h/2,45,198,'#d2eaf1'))(k,0,1.793,.145,.462,.175)
  k.block(0,2.039,0,.893,.081,.622,0x626773)
  S.post(-212.257,-35.057,.374)
 }
 V.walkers=publicSpace(V,westEnd,g,-229.488,-30.677,96,({guests})=>{
  const {step}=guests([
   [[[-244.768,-41.114],[-214.536,-42.464],[-214.004,-34.896],[-213.547,-26.712],[-217.216,-25.849]],3,1.174],
   [[[-217.144,-26.385],[-213.602,-25.646],[-212.776,-14.629],[-213.574,-5.039],[-220.815,-1.456]],2,1.367],
   [[[-291.705,-51.141],[-287.195,-39.302],[-248.565,-40.873]],2,1.719]
  ],[[-214.208,-44.44,1.371],[-214.441,-46.759,1.612]],{
   height:(x,z)=>S.Y(x,z)+(z< -39&&x< -215?.15:.071),seed:289,name:'West End · cycle dock and courtyard'
  })
  return step
 })
}
export function grounds(V,g){
 lawn(V,g);forecourt(V,g)
}
