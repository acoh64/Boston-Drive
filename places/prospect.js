import * as T from 'three'
import {batch} from '../architectural.js'
import {site} from '../publicWorks.js'
import {panelAtlas} from '../panels.js'
import {mark,type,counterSign,doorHours,counterArt} from './redSign.js'
import {central as room} from './central.js'

const iron=0x25272b,white=0xe6e4df,concrete=0xdedbd7,metal=0x999792
const {PI,sin,cos}=Math
function office(f,x0,n,w,depth=0){
 f.block(x0+n*w/2,4.441,depth-.58,n*w,1.394,1.221,white,4)
 f.block(x0+n*w/2,8.56,depth-.583,n*w,1.416,1.229,white,4)
 f.block(x0+n*w/2,9.891,depth,n*w,.071,.134,metal)
 for(let i=0;i<n;i++){
  const a=x0+w*i
  f.block(a,4.43,depth-.46,.116,5.508,.98,0xbfbdb8,4)
  if(i&&i<n)f.block(a,5.63,depth-.42,.628,3.21,1.06,white,4)
  f.block(a+w/2,5.754,depth-.402,w,2.902,.24,iron)
  for(let j=0;j<6;j++){
   const k=a+w/6*(j+.5)
   f.panel(k,5.889,depth-.266,w/6-.043,2.611,0xbec1c2,(3*j+i)%4?8:11)
   const blind=.18+((j+i*2)%5)*.291
   f.block(k,8.446-blind,depth-.235,w/6-.056,blind,.023,(j+i)%5?0x747572:0x605e5e,7)
  }
  f.block(a,5.74,depth-.261,.566,2.86,.55,white,4)
  for(const y of [5.335,9.284])f.block(a+w/2,y,depth+.033,w,.018,.019,0x827e77)
  for(let j=0;j<6;j++){
   const x=a+w/6*(j+.5)
   f.block(x,4.403,depth-.624,w/6-.019,.057,1.275,0xc9c5ba)
   if(j===2||j===5){
    f.lathe(x,depth-.68,[[0,4.375],[.068,4.375,0xfff2d7,16],[.096,4.382],[.096,4.402]],metal,12)
   }
  }
 }
 f.block(x0+n*w,5.75,depth-.161,.546,3.03,.512,white,4)
}
function posts(f,from,count,w){
 for(let i=0;i<=count;i++){
  const x=from+w*i
  f.block(x,-.617,-.537,.55,5.077,1.395,concrete,4)
  f.block(x,-.615,-.628,.62,5.064,1.476,white,4)
  f.block(x,-.623,-.681,.622,.649,1.552,0xb7b6b4,4)
  for(let j=0;j<3;j++)f.panel(x,1.4*j+.3,.114,.618,.005,0x85827c)
 }
}
function slot(f,a,b,n){
 for(let i=0;i<=n;i++){
  const x=a+(b-a)*i/n
  f.block(x,.008,-1.19,.062,4.47,.115,iron)
 }
}
function windows(f,a,b,n){
 slot(f,a,b,n)
 f.block((a+b)*.5,-.645,-1.25,b-a,.711,.26,concrete,4)
 for(const x of [a,b])f.block(x,0,-1.19,.089,4.48,.155,iron)
 f.block((a+b)*.5,.043,-1.19,b-a,.079,.123,iron)
 f.block((a+b)*.5,4.342,-1.19,b-a,.105,.136,iron)
}
function entry(f,art){
 const x=-1.637
 f.block(x,2.25,-1.168,2.131,.138,.19,iron)
 for(const sign of [-1,1]){
  const a=x+sign*.538
  for(const i of [-1,1])f.block(a+.462*i,.026,-1.169,.119,2.222,.116,iron)
  f.block(a,2.08,-1.165,1.058,.167,.116,iron)
  f.block(a,.001,-1.164,1.044,.296,.116,iron)
  for(const z of [-1.117,-1.236]){
   const u=x+sign*.176,t=z> -1.2?.081:-.081
   for(const y of [.979,1.211])f.beam([u,y,z],[u,y,z+t],.0183,iron,8)
   f.beam([u,.979,z+t],[u,1.211,z+t],.0189,iron,8)
  }
  f.block(a,1.014,-1.187,.927,.059,.095,metal)
 }
 mark(art)(f,x,2.56,-1.147,1.981,.668)
 type(art,'23 Prospect Street','#fff','bold',342,45)(f,x,2.346,-1.141,1.056,.119)
 doorHours(art)(f,x+.538,1.238,-1.161,.487)
}
export function prospect(scene,g,mat){
 const B=batch(T,mat),art=panelAtlas(1024)
 const S=site(B,g,room.x,room.z,-room.yaw),f=S.F(0,0,1,0,room.y),side=S.F(0,0,0,-1,room.y)
 S.clear((a,z)=>a>-16.3&&a<.72&&z>-.4&&z<4.21)
 const w=7.236
 office(f,-w*5,5,w)
 office(side,0,3,21.073/3)
 posts(f,-w*5,5,w)
 posts(S.F(.911,0,0,-1,room.y),0,3,21.073/3)
 // The two ground-floor planes of the survey end where this curtain wall begins.
 windows(f,-12.175,-2.688,8);windows(f,-.563,-.161,1)
 f.block(-2.681,0,-1.195,.073,4.388,.123,iron)
 f.block(-.562,0,-1.195,.071,4.395,.123,iron)
 f.block(-.181,0,-1.203,.514,4.472,.174,white,4)
 f.block(-1.64,-.546,-1,2.138,.55,.431,concrete,4)
 slot(f,-w*5,-12.175,19)
 f.block((-w*5-12.175)/2,-.745,-1.394,w*5-12.175,5.236,.241,0x82929b,8)
 f.block(-13.22,2.22,-1.162,2.781,.082,.159,iron)
 for(const a of [-30.71,-16.309]){
  f.block(a,2.211,-1.162,2.614,.116,.186,iron)
  f.block(a,0,-1.164,.091,2.214,.175,iron)
  for(const k of [-1,1]){
   f.block(a+k*.59,.114,-1.138,1.063,.139,.134,iron)
   f.block(a+k*.136,.833,-1.109,.035,.594,.113,metal)
  }
 }
 entry(f,art)
 for(const a of [-9.077,-4.541])counterSign(art)(f,a,1.387,-1.156,1.15,.211)
 // Glazed alley elevation between the corner piers.
 windows(S.F(.984,0,0,-1,room.y),1.2,20.945,17)
 side.block(20.966,.014,-.555,.118,4.454,1.38,white,4)
 for(const x of [-1.08,-3.132,-7.095,-10.764])S.light(scene,x,.316,3.548,0xffddad,.697)
 // Curb ramp, steel handrails, concrete landing and a sidewalk sandwich board.
 f.block(-1.522,-.445,-.441,3.042,.434,1.699,concrete,4)
 f.block(-1.522,-.41,.579,3.042,.233,.407,0xaea9a2,4)
 const p=f.p
 B.poly([p(-7.14,-.201,-1.239),p(-7.14,-.201,.407),p(-3,-.014,.407),p(-3,-.014,-1.239)],0xbab7af,4,[0,0,1,0,1,3,0,3])
 f.block(-5.086,-.337,.39,4.179,.217,.061,0x8c8a84,4)
 f.beam([-7.105,.698,.438],[-2.946,.848,.438],.021,metal,9)
 for(let i=0;i<4;i++){
  const x=-2.965-i*1.38
  f.beam([x,-.32,.438],[x,.853-.05*i,.438],.02,metal,9)
 }
 f.beam([-.32,.884,-1.174],[-.32,.884,.51],.021,metal,9)
 for(const x of [-.445,-.308])f.beam([x,.884,-.005],[x,.884,.466],.019,metal,9)
 const k=S.ground(-6.85,.38,.857,-.515)
 for(const s of [-1,1])k.block(s*.296,.176,0,.044,.969,.063,iron)
 k.block(0,.161,0,.667,.089,.42,iron)
 counterArt(art)(k,0,.25,.034,.58,.885)
 const i=S.ground(-8.415,1.887)
 i.lathe(0,0,[[.126,.01],[.111,3.57],[.063,6.261]],0xaaa9a3,12,4)
 i.beam([0,5.86,0],[0,6.95,1.337],.061,metal)
 i.beam([0,6.95,1.337],[0,7.12,2.175],.051,metal)
 i.block(0,7.086,2.147,.232,.117,.571,iron)
 for(const [y,t]of [[2.745,'TOW ZONE'],[2.32,'NO STOPPING'],[1.68,'LOADING ONLY']]){
  i.block(0,y,.129,.41,.363,.026,white)
  type(art,t,y<2?'#2e3033':'#ae2635','bold',162,55)(i,0,y+.151,.147,.393,.126)
  i.panel(0,y+.059,.149,.317,.027,0xc13d34)
 }
 S.post(-8.415,1.887,.11)
 const rack=S.ground(-10.924,1.866)
 rack.lathe(0,0,[[.091,0],[.087,.143],[.036,.193],[.036,1.121],[0,1.143]],0xdb4143,11)
 for(let j=0;j<22;j++){
  const t=k=>[.276*cos(k*PI/11),.731+.276*sin(k*PI/11),0]
  rack.beam(t(j),t(j+1),.019,0xc6353f)
 }
 for(const x of [-5.026,-14.789,-19.593]){
  const r=S.ground(x,1.852)
  r.block(0,.016,0,1.16,.152,.977,0x544136,4)
  r.lathe(0,0,[[.254,.151],[.288,.215],[.142,.737],[.09,.739]],0x295641,9)
  S.tree(x,1.852,.572,0x8eb854,.019)
 }
 // Show distant glass until the actual seating and kitchen load.
 const fallback=batch(T,mat)
 for(const [b,x,size] of [[fallback.frame(room.x,room.z,Math.cos(room.yaw),-Math.sin(room.yaw),room.y),-6.032,12.237],
  [fallback.frame(room.x,room.z,-Math.sin(room.yaw),-Math.cos(room.yaw),room.y),11,20]]){
  b.panel(x,.011,-1.255,size,4.381,0x839899,11)
 }
 const far=fallback.mesh('Prospect · distant glazing')
 const lod=new T.LOD()
 lod.add(far)
 lod.update=cam=>{
  const p=cam.matrixWorld.elements
  far.visible=(p[12]-room.entrance.x)**2+(p[14]-room.entrance.z)**2>54**2
 }
 scene.add(lod,B.mesh('Prospect Street · Central Square · white precast arcade'))
 art.finish(scene,'Central Square · Tasty Burger lettering')
}
