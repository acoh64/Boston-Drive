import * as T from 'three'
import {site,areaDetail,shrub} from '../publicWorks.js'
import {batch} from '../architectural.js'
import {stonework} from '../stonework.js'
import {ink,rect,panelAtlas} from '../panels.js'
import {gilded,windowUnit,upper,cornice} from './elevations.js'

const {abs,cos,sin,PI,hypot}=Math
const iron=0x26302f,steel=0x686e6c,rock=0xa1978f,black=0x252828,white=0xe7dfce
const angle=Math.atan2(115,5.99)
function treeBox(B,S,x,z,scale,k){
 const f=S.ground(x,z)
 S.tree(x,z,scale,[0x869f3d,0xeba543,0x9da555,0x89aa41,0xd88232][k%5])
 const w=1.683,b=.867
 f.block(0,-.071,0,w,.128,b,0x403427,4)
 const {curve}=stonework(B)
 for(const side of [-1,1]){
  const Z=b*.497*side
  f.block(0,.093,Z,w,.023,.023,iron)
  f.block(0,.372,Z,w,.023,.023,iron)
  for(let j=-3;j<=3;j++){
   const X=w*j/7
   curve(f,X,.383,Z,.11,.012,iron,{steps:7})
   f.block(X-.114,.033,Z,.018,.344,.016,iron)
  }
  for(const y of [.096,.371])f.block(side*w*.494,y,0,.022,.021,b,iron)
  for(let j=-2;j<=2;j++)f.block(side*w*.495,.007,j*b*.244,.019,.372,.019,iron)
  if(k%2===0)shrub(B,f,side*.48,.07,.12,.426,.291,0x5a723c,k,4)
 }
}
function dial(S,art,x,z,face){
 const f=S.ground(x,z,face,0)
 const {block,beam,lathe}=f
 lathe(0,0,[[.087,0],[.061,.123],[.041,.186],[.041,1.259],[.072,1.304]],steel,6)
 block(0,1.176,0,.494,.061,.047,iron)
 const plate=art.plate('meter',96,113,(c,W,H)=>{
  rect(c,0,0,W,H,'#4b656c')
  rect(c,3,1,W-6,30,'#304c61');ink(c,'2 HR',48,14,22,57,'#f7f7e3')
  rect(c,11,39,74,26,'#1b2227')
  rect(c,18,77,63,11,'#a6b5b3')
  rect(c,51,96,14,5,'#db5040')
 })
 for(const j of [-1,1]){
  block(j*.132,1.18,.013,.182,.296,.166,0x566361)
  beam([j*.132,1.481,-.069],[j*.132,1.481,.09],.104,steel,10)
  plate(f,j*.132,1.293,.106,.169,.211)
 }
 S.post(x,z,.082)
}
function light(B,S,scene,x,z,arm=0){
 const f=S.ground(x,z),{lathe,beam}=f
 const r=arm?5.843:3.548
 lathe(0,0,[[.152,-.094],[.154,.264],[.109,.458],[.081,.63],[.064,1.177],[.052,r],[.137,r+.119],[.115,r+.226],[0,r+.238]],iron,9)
 if(arm){
  const d=arm
  const pt=t=>[0,r+.127+.304*sin(PI*t),1.413*d*t]
  for(let i=0;i<10;i++)beam(pt(i/10),pt((i+1)/10),.037,iron,6)
  beam([0,r-.203,0],[0,r+.349,d*.911],.019,iron)
  lathe(0,d*1.413,[[.028,r-.388],[.154,r-.26,0xfff4d3,16],[.142,r-.143],[.196,r-.116],[.057,r+.072],[0,r+.126]],iron,12)
  S.light(scene,x,z+d*1.413,r-.344)
 }else{
  const y=r+.184
  lathe(0,0,[[.119,y],[.221,y+.529,0xffefd1,16],[.247,y+.541],[.224,y+.589],[.041,y+.779],[.057,y+.822],[.01,y+.902]],iron,6)
  for(let i=0;i<6;i++){
   const dx=cos(i*PI/3),dz=sin(i*PI/3)
   beam([dx*.117,y,dz*.117],[dx*.22,y+.571,dz*.22],.017,iron,4)
  }
  S.light(scene,x,z,y+.179,0xffce86,.651)
 }
 S.post(x,z,.143)
}
function pharmacy(B,S,art,scene){
 const base=S.Y(-231.547,-14.376)
 const plan=[[-241.22,-34.678],[-234.983,-21.477],[-232.911,-16.743],[-231.532,-13.513],[-230.524,-11.636],[-229.48,-10.365],[-225.119,-10.381],[-225.063,-34.537]]
 const limestone=0xcbb698,brick=0xa65e49,emerald=0x2f4944
 const mid=S.F(-230,-26,1,0,base)
 for(let i=0;i<plan.length;i++){
  const [x,z]=plan[i],[X,Z]=plan[(i+1)%plan.length],w=hypot(X-x,Z-z)
  const f=S.F((x+X)/2,(z+Z)/2,(X-x)/w,(Z-z)/w,base)
  const {block,panel}=f
  const face=i<=5
  block(0,-.409,-.199,w+.048,5.845,.416,brick,2)
  if(face){
   for(const y of [.22,3.597,5.231])block(0,y,.043,w+.152,y>4?.358:.132,.254,limestone,5)
   block(0,5.589,.055,w+.135,.091,.299,rock)
  }
  if(i<4){
   const n=i===0?5:i===1?2:1
   for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    block(x,0,.071,w/n-.143,3.493,.162,limestone,5)
    windowUnit(f,x,.717,.203,w/n-.525,2.468,limestone,{frame:emerald,sashes:2,divide:.772,reflect:0xcee1d7})
   }
   if(i===0){
    gilded({signs:art},f,'♥ CVS pharmacy',.837,3.977,.205,9.486,1.041,'#fff7eb','bold')
    S.light(scene,-238,-25,3.592,0xffefcb)
   }
   if(i===1){
    block(0,.036,.22,2.991,3.288,.303,emerald)
    for(const s of [-1,1])panel(s*.703,.286,.382,1.256,2.391,white,11)
    block(0,3.393,.326,4.091,.242,.794,limestone)
   }
  }
  const a=S.F(x,z,1,0,base),b=S.F(X,Z,1,0,base)
  B.poly([a.p(0,5.419,0),mid.p(0,5.419,0),b.p(0,5.419,0)],steel,4)
 }
 // The brick plaza has a short vent, grates and a blue curbside box.
 const f=S.ground(-237.338,-13.597,.83,-.557)
 f.lathe(0,0,[[.71,.011],[.72,.761],[.758,.786],[.698,.815],[.138,.831],[.131,1.151],[0,1.164]],emerald,17)
 f.block(2.529,.067,0,.904,.011,1.132,iron)
 for(let k=0;k<13;k++)f.block(2.107+.071*k,.078,0,.019,.011,1.134,steel)
 f.block(1.71,.081,-4.348,.798,.847,.667,0x20386a)
 f.beam([1.313,.902,-4.348],[2.107,.902,-4.348],.333,0x223968,16)
 f.block(1.711,1.051,-4.022,.588,.084,.024,black)
 f.block(1.714,.594,-3.993,.446,.267,.019,white)
 S.post(-237.338,-13.597,.714)
 S.surface([[-247.342,-27.926],[-242.881,-33.889],[-227.061,-10.069],[-225.129,-5.728],[-245.718,-5.63]],0xad7256,2,.036,1.66)
}

// Two differently aligned brick walks from the Public Garden to the T.
// Each block stops at the side street. Leave the historic pub's tree well
// alone, including its parking signs and its original short iron lamp.
export function charlesWalk(scene,g,mat){
 const B=batch(T,mat),art=panelAtlas(),group=new T.Group()
 const C=site(B,g,454.8,-253,Math.atan2(85,34)),U=site(B,g,354,-505,angle)
 C.clear((x,z)=>x> -273&&x< -6&&abs(z)<11.79||x> -193&&x< -175&&z>11&&z<29)
 U.clear((x,z)=>x> -245&&x<6&&z<11.78&&z> -11.86&&!(x< -185&&x> -218&&z<0)||x< -228&&x> -247&&z< -10&&z> -33)
 function walk(S,intervals){
  for(const [x,X,a,b,side=0] of intervals)for(const s of [-1,1]){
   if(side&&s!==side)continue
   const Z=5.511*s,d=10.071*s
   S.surface([[x,Z+a],[X,Z+b],[X+.413,d+b],[x-.409,d+a]],0xaa705d,2,.024,1.582)
   S.path(x,Z+a,X,Z+b,.185,0xb4b1a8,5,.033)
  }
 }
 walk(C,[[-266.52,-191.762,1.334,.88],[-173.114,-95.661,-.38,.082],[-82.721,-53.248,.051,-.032],[-46.962,-6.195,-.051,.069]])
 walk(U,[[-240.682,-217.46,-.19,-.12,1],[-212.059,-109.893,-.07,.09],[-98.719,-34.696,.063,-.127],[-22.358,2.913,-.09,.36]])
 const fixtures=(S,dir,offset,lamps,trees,meters,k)=>{
  let i=0
  for(const x of lamps){
   const z=offset(x)+dir*5.997,arm=(++i+k)%3?0:-dir
   light(B,S,scene,x,z,arm)
   const [u,v]=S.world(x,z)
   const angle=S===U?Math.atan2(115,5.99):Math.atan2(85,34)
   const custom=g.streetGarlands??=[]
   custom.push({x:u,z:v,a:(dir<0?0:PI)-angle,y:S.Y(x,z),item:{name:'gas'}})
  }
  for(const x of trees)treeBox(B,S,x,offset(x)+dir*6.273,.621+.085*sin(x),k+i++)
  for(const x of meters)dial(S,art,x,offset(x)+dir*5.821,dir)
 }
 const shift=x=>x< -190?.909+(-191-x)*.007:x< -109?(x+111)*.005:.009
 fixtures(C,-1,shift,[-258,-237,-210,-193,-168,-144,-117,-99,-76,-57,-39,-13],[-249,-226,-199,-155,-134,-105,-68,-34,-18],[-262,-254,-242,-230,-218,-205,-161,-149,-142,-121,-109,-72,-61,-43,-25,-10],1)
 fixtures(C,1,shift,[-262,-244,-227,-205,-171,-147,-124,-104,-81,-56,-44,-19],[-252,-234,-215,-193,-165,-151,-137,-112,-65,-29,-11],[-258,-247,-239,-221,-210,-200,-156,-143,-119,-102,-75,-69,-37,-23],2)
 fixtures(U,-1,()=>0,[-233,-179,-156,-133,-112,-96,-78,-51,-36,-18,-1],[-188,-170,-144,-128,-84,-68,-44,-10],[-185,-175,-164,-150,-138,-122,-116,-92,-73,-60,-49,-14,-5],3)
 fixtures(U,1,()=>0,[-239.2,-221,-205,-185,-167,-146,-118,-97,-76,-59,-38,-20,-3],[-236,-201,-179,-155,-133,-87,-68,-51,-14],[-210,-197,-191,-175,-160,-152,-139,-126,-93,-81,-72,-62,-46,-17,-9],4)
 pharmacy(B,U,art,scene)
 ends(B,U,scene)
 group.add(B.mesh('Charles Street | Brick walks, tree wells and gaslights'))
 art.finish(group,'Charles Street | Meters and pharmacy')
 return areaDetail(scene,'Charles Street | Beacon to Cambridge',...C.world(-252,0),454,group)
}

function ends(B,S,scene){
 function close(points,base,top,body,cx,cz,hotel){
  const mid=S.F(cx,cz,1,0,base)
  for(let j=0;j<points.length;j++){
   const [x,z]=points[j],[X,Z]=points[(j+1)%points.length]
   const w=hypot(X-x,Z-z),f=S.F((x+X)*.5,(z+Z)*.5,(X-x)/w,(Z-z)/w,base)
   if(j!==0){
    const n=Math.max(1,Math.round(w/3.266))
    if(w<1.722){
     f.block(0,-.318,-.105,w+.24,top+.318,.229,body,2)
     cornice(f,0,top,-.023,w,body,body)
    }else{
     const tone=hotel?0x865753:0xbb9f80
     upper({B,f},{width:w,height:hotel?4.183:3.852},{start:hotel?4.16:3.802,levels:hotel?3:4,n,body,top,sashes:hotel?2:1,shade:tone,cap:tone,size:hotel?.698:.429,depth:.042,lit:hotel?.707:.565})
     f.block(0,-.321,-.153,w+.088,4.534,.39,hotel?0x665249:body,hotel?5:2)
     for(let i=0;i<n;i++){
      const k=w*((i+.5)/n-.5)
      windowUnit(f,k,hotel?.552:.903,.152,w/n*(hotel?.735:.544),hotel?2.925:2.083,tone,{frame:iron,sashes:hotel?2:1})
     }
     if(hotel)for(let i=0;i<=n;i++)f.block(w*(i/n-.5),3.623,.05,.334,9.928,.302,0x7b463f,2)
    }
   }else{
    // The storefront rows supply the street wall. The inner wall fills in
    // the distant view once the rooms have been retired.
    f.block(0,-.375,-4.548,w-.063,top+.334,.138,body,2)
    f.block(0,top-.411,-2.376,w,.395,4.86,steel)
   }
   const a=S.F(x,z,1,0,base),b=S.F(X,Z,1,0,base)
   B.poly([a.p(0,top,0),mid.p(0,top,0),b.p(0,top,0)],0x53575b,4)
  }
  mid.block(0,top+.018,0,3.875,1.328,4.15,0x705750,2)
  for(let i=0;i<3;i++){
   mid.block(-1.084*i,top+.048,2.602,.96,.961,1.023,0xaaa295)
   mid.lathe(-1.084*i,2.602,[[.405,top+1.017],[.405,top+1.056],[0,top+1.056]],iron,9)
  }
 }
 close([[-217.593,9.671],[-240.217,10.289],[-240.204,10.919],[-239.871,12.54],[-238.64,17.984],[-238.861,28.301],[-220.964,28.667],[-217.364,23.56]],S.Y(-231,10.08),14.035,0x8d5146,-229,19,true)
 close([[-253.536,-53.567],[-242.41,-37.054],[-238.682,-39.516],[-241.772,-60.991],[-251.501,-60.208],[-252.968,-57.988]],S.Y(-248,-45.334),16.126,0x9d5841,-246,-52,false)
 // Tapered brick return of the pharmacy, gate and roadside furniture.
 const gate=S.ground(-239.628,-35.542,.956,-.293)
 gate.block(-.149,-.164,-.106,3.742,2.497,.079,0x393335,7)
 for(let j=0;j<23;j++)gate.block(-1.972+j*.16,1.124,.018,.052,1.777,.051,iron)
 for(const y of [.063,1.149,2.175,2.597])gate.block(-.136,y,.023,3.769,.064,.066,black)
 const f=S.ground(-242.602,-6.969)
 f.block(.125,.035,1.227,1.004,.124,.709,rock,5)
 f.block(.125,.159,1.227,.856,1.382,.547,0x454646)
 for(const s of [-1,1])for(let j=0;j<8;j++)f.block(.14+.192*s,1.162+.038*j,1.51,.29,.024,.041,steel)
 f.lathe(3.219,-1.484,[[.236,0],[.211,.394],[.111,.656],[.11,6.164],[.159,6.251],[.079,7.387],[0,7.406]],iron,10)
 f.beam([3.219,6.101,-1.484],[-.726,6.05,-1.484],.058,iron,5)
 f.lathe(-.529,-1.484,[[.058,5.303],[.167,5.377,0xfff0c9,16],[.235,5.663],[.041,5.789],[.042,6.037]],iron,10)
 S.light(scene,-243.17,-8.469,5.432)
 treeBox(B,S,-241.99,-17.767,.734,2)
}
