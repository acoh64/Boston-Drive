// Bolt-up traffic signal assemblies. All model faces point along local +Z.
// Each moving indication shares its mounting height with the daytime glass.
import * as T from 'three'
import {press} from '../traffic/press.js'

const {sin,cos,PI}=Math
const iron=0x262832,black=0x1f2022,steel=0x767973,alu=0xa8a99e
const two=[1,-1]
export const hanging=6.083,standard=4.074,step=.359,walkY=2.528,lensDepth=.273

function paint(model){
 const B=press(false)
 model(B)
 const geo=B.finish()
 // Solid geometry uses RGB. Keep the alpha channel available to vehicles.
 const c=geo.attributes.color,colors=new Float32Array(c.count*3)
 for(let i=0;i<c.count;i++){
  colors[i*3]=c.getX(i);colors[i*3+1]=c.getY(i);colors[i*3+2]=c.getZ(i)
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 return geo
}

function foot(B,w,high,r,h,stem){
 B.block(0,.084,0,w+.097,.217,w+.097,0xb9b4ae)
 B.block(0,.211,0,w,.066,w,0x606161)
 for(const u of two)for(const v of two)B.block(u*w*.407,.263,w*.407*v,.037,.052,.037,0xc5c6c1)
 B.pipe([0,.229,0],[0,high,0],w*.468,stem,8,r*1.43,false)
 B.pipe([0,high-.016,0],[0,high+.042,0],r*1.55,stem,10)
 B.pipe([0,high+.039,0],[0,h,0],r,stem,10,.762*r)
 B.pipe([0,h,0],[0,h+.033,0],.946*r,stem,10)
}
export function standardPole(){
 return paint(B=>{
  foot(B,.371,.47,.089,4.823,0xc3c5c0)
  for(const y of [standard-.526,standard+.526]){
   B.pipe([0,y-.036,0],[0,y+.036,0],.091,steel,9)
   B.block(0,y,.087,.088,.054,.113,steel)
  }
  B.block(0,.889,.082,.065,.193,.021,0x72777b)
 })
}
export function upright(){
 return paint(B=>{
  foot(B,.468,.472,.151,6.557,0xc3c4bb)
  B.block(0,1.591,.14,.144,.308,.027,0x8e8e89)
  for(const y of [1.47,1.71])B.block(0,y,.154,.018,.018,.007,0xcecfc6)
  for(const y of [1.32,4.775,5.857,6.315])B.pipe([0,y,0],[0,y+.049,0],.156-(y*.0035),0x989a95,10)
  B.block(-.121,hanging,0,.226,.548,.328,0x888984)
  for(const y of [hanging-.212,hanging+.212])for(const z of two)B.block(-.251,y,z*.119,.04,.045,.042,0xc2c3be)
 })
}
export function boom(){
 return paint(B=>{
  B.pipe([-.009,hanging,0],[-1.027,hanging+.073,0],.112,0xbebfb9,12,.071)
 })
}
export function walkPole(){
 return paint(B=>{
  foot(B,.286,.395,.057,walkY+.308,0x858580)
  B.pipe([0,walkY-.22,0],[0,walkY+.228,0],.084,0x999999,9)
 })
}
export function bladePost(){
 return paint(B=>{
  B.pipe([0,.042,0],[0,3.412,0],.041,0x969891,10,.037)
  for(const y of [.152,.393,2.684,2.977,3.243,3.337])B.pipe([0,y,0],[0,y+.032,0],.051,alu,8)
  B.pipe([0,3.404,0],[0,3.455,0],.046,alu,8,.025)
 })
}
export function pushButton(){
 return paint(B=>{
  B.block(0,1.046,.077,.102,.237,.133,0x202422)
  B.block(0,1.063,.15,.079,.182,.017,0xffb518)
  B.pipe([0,1.037,.155],[0,1.037,.172],.041,0x403e33,12)
  B.pipe([0,1.037,.176],[0,1.037,.183],.031,0xe8e4d1,10)
  B.block(0,1.12,.164,.021,.013,.013,0xe8320a)
  B.block(0,1.363,.115,.202,.275,.024,0xede7cf)
  B.block(0,1.413,.13,.175,.081,.012,0x303740)
  B.block(0,1.346,.13,.131,.022,.01,0x303740)
  B.block(0,1.32,.13,.145,.009,.012,0x303740)
 })
}


export function walkCase(){
 return paint(B=>{
  B.block(0,walkY,.239,.138,.081,.373,0x464d50)
  for(const y of [walkY-.185,walkY+.185])B.block(0,y,.341,.129,.062,.211,0x3e4145)
  B.block(0,walkY,.478,.756,.421,.181,black)
  B.block(0,walkY,.572,.745,.407,.024,0x484a49)
  B.block(0,walkY,.585,.717,.389,.028,0x14161a)
  for(const i of two){
   B.block(.362*i,walkY,.651,.019,.391,.142,black)
   B.block(.349*i,walkY,.604,.011,.354,.026,0x343637)
  }
  B.block(0,walkY+.19,.672,.751,.022,.189,0x2a2c2e)
  B.block(0,walkY-.19,.607,.732,.026,.067,iron)
 })
}
export function face(){
 return paint(B=>{
  B.block(0,0,.144,.409,1.122,.236,black)
  B.block(0,0,.045,.52,1.241,.035,0x1c2022)
  B.block(0,0,-.043,.098,.704,.254,iron)
  B.block(0,0,-.178,.154,.321,.031,0x3d4340)
  for(const u of two){
   B.block(0,u*.117,-.196,.115,.056,.022,steel)
   B.block(0,u*.592,.061,.274,.031,.032,0x343837)
   for(const j of [-1,0,1])B.block(.199*u,step*j,.198,.018,.122,.116,0x4c4e4d)
  }
  const glass=[0x561c1d,0x553817,0x123931]
  for(let j=0;j<3;j++){
   const y=(1-j)*step
   B.block(0,y,.242,.361,.342,.047,0x2f3333)
   B.pipe([0,y,.253],[0,y,.269],.149,glass[j],16)
   // The visor is a partly open tube so the active glass remains visible
   // from underneath, including the driver's seat close to the crosswalk.
   const visor=(u,v)=>{
    const t=(u*1.335-.166)*PI
    const z=.264+v*(.13+.088*sin(t))
    return [.157*cos(t),y+.157*sin(t),z]
   }
   B.sheet(12,1,visor,0x303437)
   B.sheet(12,1,(u,v)=>{const [x,h,z]=visor(1-u,v);return [x*.961,y+(h-y)*.961,z]},0x16191a)
   B.sheet(12,1,(u,v)=>{const [x,h,z]=visor(1-u,1);return [x*(.961+.039*v),y+(h-y)*(.961+.039*v),z]},0x535255)
  }
 })
}
export function reflective(){
 return paint(B=>{
  for(const i of two){
   B.block(i*.241,0,.078,.039,1.241,.012,0xffc832)
   B.block(0,i*.602,.078,.444,.038,.012,0xffc832)
  }
 })
}
