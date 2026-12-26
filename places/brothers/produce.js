import * as T from 'three'
import {random} from '../../roads.js'
import {finish as M} from '../fitout.js'
import {ink,rect} from '../../panels.js'
import {charcoal} from './lettering.js'
import {steel,walnut,iron,chrome,ash,black,white,oak,lettering,sign} from './room.js'
import {tilts} from './plan.js'
const {PI,cos,sin}=Math

// The food, flower heads and pastries all share one instanced geometry.
// Bake contact falloff and the cool rim from the overhead fixtures into
// the unit shape so they keep their color when the exterior goes dark.
export function stillLife(group){
 // Cull by counter instead of pushing every fruit and flower through
 // the GPU while the camera is facing a single shelf or looking outside.
 const bins=new Map()
 function piece(x,y,z,w,h,b,col,angle=0,lean=0){
  const key=Math.floor((x+4.72)/8)*8+Math.floor(-z/9.37)
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push([x,y,z,w,h,b,col,angle,lean])
 }
 function finish(){
  const unit=new T.SphereGeometry(1,8,5),norm=unit.getAttribute('normal')
  const light=[]
  for(let i=0;i<norm.count;i++){
   const x=norm.getX(i),y=norm.getY(i),z=norm.getZ(i)
   const rim=Math.max(0,.84*y-.427*x+.33*z)
   const base=.24+.33*(y+1)+.29*rim+.21*rim**7
   light.push(base,base*.977,base*.904)
  }
  unit.setAttribute('color',new T.Float32BufferAttribute(light,3))
  const material=new T.MeshBasicMaterial({vertexColors:true})
  const o=new T.Object3D(),tone=new T.Color()
  for(const rows of bins.values()){
   const mesh=new T.InstancedMesh(unit,material,rows.length)
   let i=0
   for(const [x,y,z,w,h,b,col,angle,lean] of rows){
    o.position.set(x,y,z);o.scale.set(w,h,b);o.rotation.set(0,angle,lean,'YXZ');o.updateMatrix()
    mesh.setMatrixAt(i,o.matrix)
    mesh.setColorAt(i,tone.setHex(col));i++
   }
   mesh.name='Brothers · fruit, cut flowers and kitchen displays'
   mesh.computeBoundingSphere()
   group.add(mesh)
  }
  bins.clear()
 }
 return {piece,finish}
}

const varieties=[
 ['Honeycrisp',0xc03622,0xa01a1b,'2.49'],['Bartlett pears',0xb9c04d,0x98ac32,'1.99'],
 ['Cara Cara',0xff9020,0xe6650c,'1.49'],['Lemons',0xffdc39,0xe9c834,'0.89'],
 ['Granny Smith',0x9cc03e,0x759e23,'2.29'],['Roma tomatoes',0xea3818,0xc62416,'1.99'],
 ['Avocados',0x425e28,0x243f1b,'1.79'],['Peaches',0xffac65,0xe86e49,'3.99']
]
function price({f,art},x,z,index){
 const [name,,,cost]=varieties[index]
 const label=art.plate(name,136,82,(c,w,h)=>{
  rect(c,0,0,w,h,'#f6f0d8')
  rect(c,0,0,w,18,'#465832')
  ink(c,'F R E S H   P I C K',w/2,10,11,w-10,'#faf6e3')
  ink(c,name,w/2,34,19,w-8,charcoal)
  ink(c,'$'+cost,w/2,60,28,88,charcoal)
 })
 f.block(x,1.09,z,.017,.281,.019,iron)
 f.block(x,1.25,z,.426,.259,.027,ash)
 label(f,x,1.257,z+.018,.407,.245)
}
function produceTable(K,piece,rand,[x,d,width],id){
 const {f,shadow}=K,z=-d
 shadow(x,d,width+.16,2,.623,.174)
 f.block(x,.025,z,width-.17,.086,1.726,black)
 f.block(x,.091,z,width-.09,.655,1.896,walnut,M.oak)
 const n=Math.round(width/1.26)
 for(const s of [-1,1]){
  const side=K.B.frame(x,z+s*.95,s,0)
  for(let j=0;j<n;j++){
   const a=width*((j+.5)/n-.5),w=width/n
   side.block(a,.103,.008,w-.033,.234,.044,oak,M.oak)
   side.block(a,.245,.048,.215,.039,.054,iron,M.steel)
   side.panel(a,.364,.012,w-.077,.312,black)
   for(let i=-1;i<=1;i++){
    side.block(a+i*.302,.371,.021,.24,.2+.035*cos(i+j),.066,j%2?0x536c81:0x645441,M.felt)
   }
  }
 }
 // Recessed bins, two angled ranks and rear risers.
 for(let j=0;j<n;j++){
  const a=x+width*((j+.5)/n-.5),w=width/n
  const variety=(j+id*3)%varieties.length
  const [,col,shade]=varieties[variety]
  for(const s of [-1,1])for(let k=0;k<3;k++){
   const h=.696+k*.127,D=z+s*(.805-.315*k)
   f.block(a,h-.014,D,w-.023,.136,.316,0x48362c,M.oak)
   for(let row=0;row<2;row++){
    const count=Math.round(w/.186)
    for(let i=0;i<count;i++){
     const X=a+w*((i+.63-row*.19)/count-.5),Z=D+row*.153-.072+rand()*.023
     const r=.086+rand()*.019,yr=variety===1||variety===6?r*1.36:r
     const y=h+.176+rand()*.016
     piece(X,y,Z,r,yr,r,rand()>.64?shade:col,rand(),rand()*.602-.31)
     if(k===2&&i%3===0)piece(X+.034,y+yr*.885,Z,.019,.011,.045,0x425d2f,rand()*PI,.59)
    }
   }
  }
  for(const s of [-1,1])for(let k=0;k<3;k++){
   f.block(a-w/2,.69,z+s*(.805-.315*k),.022,.196+.118*k,.317,0x543621,M.oakZ)
  }
  price(K,a,z,variety)
 }
 for(const s of [-1,1]){
  f.block(x,.69,z+s*.964,width,.187,.044,walnut,M.oak)
  f.block(x,.852,z+s*.966,width,.024,.057,chrome,M.steel)
  const side=K.B.frame(x+width*.502*s,z,0,-s)
  for(let i=0;i<2;i++)side.block(0,.819+.126*i,0,1.243-.591*i,.13,.039,walnut,M.oak)
  side.block(0,.179,0,1.945,.651,.048,walnut,M.oak)
  for(let j=0;j<4;j++)side.block(0,.211+j*.167,.025,1.941,.019,.023,0x563826,M.oak)
  lettering(K.art,'FARM   FRESH',261,55,'#f2e1bf')(side,0,.384,.041,1.364,.246)
 }
}
function flowers(K,piece,rand){
 const {f,B,shadow}=K
 shadow(-2.16,3.86,4.41,1.924,.77)
 f.block(-2.16,.064,-3.86,4.2,.44,1.607,iron)
 for(let k=0;k<2;k++)for(let i=0;i<8;i++){
  const x=.525*i-4.011,z=-3.54-.696*k,y=.433+.228*k
  const col=[0xf6ce41,0xf2a9ac,0xea7245,0xfff7e7,0xd53760,0xff9e24,0xc16894,0xf7f1e0][(i+k*3)%8]
  f.lathe(x,z,[[.165,y-.137],[.217,y+.232],[.226,y+.232],[.228,y+.276],[0,y+.274,0x162111]],k?steel:0x212425,9,M.steel)
  for(let j=0;j<12;j++){
   const a=j*2.4,dx=cos(a),dz=sin(a),r=.083+.187*(j/12)
   const X=x+dx*r,Y=y+.661+rand()*.18,Z=z+dz*r
   f.beam([x+.103*dx,y+.266,z+.103*dz],[X,Y,Z],.007,0x456d27,3)
   for(const side of [-1,1]){
    const h=y+.337+rand()*.169
    B.poly([[x,h,z],[X+.061*dz*side,h+.107,Z-.061*dx*side],[X+.106*dx,h+.176,Z+.106*dz]],side>0?0x65883d:0x315636)
   }
   for(let l=0;l<5;l++){
    piece(X+.049*cos(l*1.257),Y,Z+.049*sin(l*1.257),.05,.042,.043,col,l,rand()*.83)
   }
   piece(X,Y+.025,Z,.041,.035,.041,i%4===0?0x6f4516:0xffc651)
  }
 }
 for(let j=0;j<4;j++){
  const x=-3.881+j*1.114,y=2.811+.331*sin(j*3.7)
  f.beam([x,y+.43,-3.97],[x,4.49,-3.97],.012,black)
  f.lathe(x,-3.97,[[.01,y-.17],[.158,y],[.031,y+.254]],0xffdb88,8,M.bulb)
  for(let i=0;i<9;i++){
   const dy=(i-4)*.092,r=Math.sqrt(.409**2-dy**2)
   f.lathe(x,-3.97,[[r,y+dy],[r,y+dy+.029]],oak,12,M.oak)
  }
  for(let i=0;i<8;i++){
   const angle=i*.7854
   for(let j=0;j<6;j++){
    const p=a=>[x+cos(angle)*.414*sin(a),y+.414*cos(a),-3.97+sin(angle)*.414*sin(a)]
    f.beam(p(j*PI/6),p((j+1)*PI/6),.011,walnut,3)
   }
  }
 }
}
// The west wall is angled to follow the public side of the store. Put
// every vegetable in the frame of its tray, including the lifted leaves.
function greens(K,piece,rand){
 const {B,art,shadow}=K
 const q=B.frame(-24.06,-15.61,.221,-.975)
 q.block(0,.016,.46,8.736,2.496,.828,iron)
 q.block(0,.2,.766,8.711,.243,.924,ash,M.steel)
 q.block(0,.417,.449,8.612,1.745,.997,black)
 q.block(0,2.08,.594,8.814,.439,1.31,walnut,M.oak)
 q.block(0,2.143,1.265,8.723,.292,.052,black)
 q.block(0,2.042,1.116,8.58,.039,.242,0xfffcde,M.bulb)
 for(const s of [-1,1])q.block(4.36*s,.04,.674,.077,2.337,1.322,steel,M.steel)
 lettering(art,'O R G A N I C   G R E E N S',435,49,'#f2f0d7')(q,0,2.189,1.297,3.637,.188)
 const rows=[
  [0x5a882e,0x7aaa43],[0x819a26,0xb5c75c],[0x39622c,0x224a37],
  [0x6d2a39,0x833745],[0x4b842d,0x8eb553],[0x1b442a,0x39783c]
 ]
 const price=art.plate('green tag',83,36,(c,w,h)=>{
  rect(c,0,0,w,h,'#f6f3dc')
  rect(c,0,0,15,h,'#b7cf49')
  ink(c,'$2.99',47,18,22,56,charcoal)
 })
 for(let i=0;i<6;i++){
  const a=(i-2.5)*1.416
  const [x,,z]=q.p(a,0,.721)
  shadow(x,-z,1.492,1.483,.56,.29)
  for(let tier=0;tier<4;tier++){
   const y=.439+tier*.386,b=1.339-.079*tier
   const colors=rows[(i+tier*2)%6]
   q.block(a,y,b-.152,1.413,.056,.43,ash,M.steel)
   q.block(a,y+.034,b+.026,1.413,.109,.071,iron)
   q.block(a,y+.041,b-.182,1.346,.168,.292,colors[0])
   price(q,a,y+.043,b+.064,.21,.091)
   for(let j=0;j<6;j++){
    const X=a+(j-2.5)*.229,Y=y+.218+rand()*.041
    const [xx,,zz]=q.p(X,Y,b-.069)
    piece(xx,Y,zz,.121,.109,.128,colors[j%2],rand()*3)
    for(const s of [-1,1]){
     const [vx,,vz]=q.p(X+s*.055,Y,b+.04)
     piece(vx,Y+.013,vz,.073,.103,.053,colors[+(rand()>.5)],1.34,s*(.37+rand()*.453))
    }
   }
  }
 }
}
export function produce(K,fruit){
 const rand=random(454),piece=fruit.piece
 flowers(K,piece,rand)
 for(const [i,table] of tilts.entries())produceTable(K,piece,rand,table,i)
 const {f,B,shadow}=K
 sign(K,f,-8.74,-8.22,2.591,'FRESH PRODUCE',3.746,true)
 sign(K,f,-12.36,-12.844,2.493,'EAT DRINK, GO BANANAS',4.679)
 sign(K,f,-2.32,-4.81,2.103,'FLORAL',1.976,true)
 greens(K,piece,rand)
 const row=B.frame(-18.19,-10.6)
 row.block(0,.043,0,5.802,.696,1.236,iron)
 row.block(0,.737,0,5.87,.061,1.34,walnut,M.oak)
 shadow(-18.19,10.6,6.11,1.4)
 for(let i=0;i<16;i++)for(let j=0;j<4;j++){
  piece(-20.942+i*.357,.827+rand()*.06,-10.14-j*.318,.178,.187,.159,i<6?0x679247:i<11?0x45662b:0x744e59,rand())
 }
}
