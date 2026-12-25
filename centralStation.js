import {nightMix} from './nightState.js'
import {batch} from './architectural.js'
import {texture} from './landscape.js'

// Cambridge GIS SubwayHeadhouses, inbound portal between Pearl and Western.
// SAH Archipedia MA-02-017-0001 describes the paired stairs and granite work.
const X=-2349.82,Z=-1243.79,yaw=.908
const {sin,cos,PI}=Math
export const atCentralPortal=(x,z)=>(x-X)**2+(z-Z)**2<6.6**2

export function centralStation(T,scene){
 // The lower half of the sign texture is white for the vertex-coloured metal
 // and masonry. Both signs, the roundel and all of the rails share one draw.
 const map=texture(1024,512,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,1024,512)
  c.fillStyle='#c5142b';c.fillRect(0,0,1024,131)
  const label=(text,size,x,y,w,col='#141619')=>{
   c.fillStyle=col;c.font='bold '+size+'px Helvetica, Arial, sans-serif'
   c.fillText(text,x,y,w)
  }
  c.textAlign='center';label('CENTRAL',119,512,110,790,'#fff')
  c.textAlign='left';label('INBOUND',107,14,233,392)
  label('TO ASHMONT & BRAINTREE',49,425,189,580)
  label('VIA PARK & DOWNTOWN CROSSING',34,426,234,580)
 },false)
 const mat=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'Central station signs v1'
 mat.onBeforeCompile=s=>{
  s.uniforms.uWindowNight=nightMix
  s.fragmentShader='uniform float uWindowNight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   if(vMapUv.y>.44 || (vColor.r>.96 && vColor.g>.94))totalEmissiveRadiance+=uWindowNight*.73*diffuseColor.rgb;
  `)
 }
 const B=batch(T,mat)
 const {block,beam,lathe}=B.frame(0,0)
 const iron=0xbccac0,copper=0x527169,dark=0x222728,red=0xb22532

 // Pink granite curb, flush cap joints, spindles, rolled copper rail and
 // turning handrails. +Z runs southeast along Mass Ave and +X faces traffic.
 for(const side of [-1,1]){
  const x=side*.92
  block(x,.01,0,.275,.065,13.86,0x745952)
  block(x,.075,0,.234,.237,13.86,0xa58175)
  block(x,.312,0,.24,.022,13.86,0x654f49)
  for(let i=-4;i<=4;i++)block(x,.334,i*1.54,.266,.049,1.528,i%2?0xc39888:0xb58f84)
  for(let i=-6;i<=6;i++)block(x,.375,i*1.07,.059,.88,.065,iron)
  for(let i=-48;i<=48;i++)block(x,.474,i*.137,.055,.807,.018,iron)
  for(const y of [.46,.941,1.116,1.254])block(x,y,0,.061,.021,13.38,iron)
  beam([x,1.3,-6.64],[x,1.3,6.64],.055,copper,10)
  for(const end of [-1,1]){
   const z=6.78*end
   beam([x,.383,z],[x,1.17,z],.055,copper,10)
   beam([x,1.15,z],[x,1.31,6.62*end],.056,copper,10)
   beam([x,.396,z],[x,.429,z],.084,iron,9)
   beam([x,.94,z],[side*.739,.94,end*6.67],.026,dark)
   beam([side*.739,.94,end*6.67],[side*.739,.94,end*6.39],.026,dark)
   beam([side*.739,.94,end*6.4],[side*.739,.062,end*4.56],.026,dark)
  }
 }

 // Keep the shared pavement intact. Shortening and shading the visible
 // treads toward the middle suggests both flights descending below grade.
 block(0,-.054,0,2.13,.115,14.24,0x957971)
 block(0,.044,0,1.63,.027,13.81,0x0d1115)
 for(const end of [-1,1]){
  let start=6.82
  for(let i=0;i<20;i++){
   const d=.34-i*.009,y=.142-i*.0034,light=(1-i/21)**2
   block(0,.065,end*(start-d/2),1.62,y-.065,d-.009,0x938880,0,light)
   block(0,y,end*(start-.038),1.602,.007,.043,0xf1a637,0,light)
   start-=d
  }
  const z=5.23*end
  for(const side of [-1,1]){
   block(.806*side,.19,z,.062,2.264,.092,iron)
   beam([.777*side,2.612,z],[.195*side,2.782,z],.012,iron)
  }
  block(0,2.106,z,1.568,.5,.146,iron)
  block(0,2.255,z,1.557,.344,.156,dark)
  for(const s of [-1,1]){
   const p=(x,y)=>[x*s,y,z+s*.08]
   B.poly([p(-.77,2.264),p(.77,2.264),p(.77,2.59),p(-.77,2.59)],0xffffff,1,[0,.5,1,.5,1,1,0,1])
  }
  // Three open rings and a beacon are distinctive above each nameboard.
  for(const [x,r] of [[0,.203],[-.278,.09],[.278,.09]]){
   const point=(i,d)=>[x+d*cos(i*PI/12),2.606+r+d*sin(i*PI/12),z]
   for(let i=0;i<24;i++)B.poly([point(i,r),point(i+1,r),point(i+1,r-.015),point(i,r-.015)],iron)
  }
  lathe(0,z,[[.019,2.605],[.019,2.7],[.035,2.703],[.035,2.753,red],[.001,2.765,red]],dark,8)
 }

 // Two-sided T roundel, with a black rim and raised strokes.
 const mast=B.frame(1.235,.3,cos(.46),-sin(.46))
 mast.lathe(0,0,[[.125,.04],[.125,.186],[.068,.32],[.058,3.22]],dark,10)
 const point=(i,r,d)=>mast.p(r*cos(i*PI/20),3.54+r*sin(i*PI/20),d)
 for(let i=0;i<40;i++){
  B.poly([point(i,.585,-.081),point(i+1,.585,-.081),point(i+1,.585,.081),point(i,.585,.081)],dark)
  for(const s of [-1,1]){
   B.poly([point(i,.585,s*.081),point(i+1,.585,s*.081),point(i+1,.544,s*.092),point(i,.544,s*.092)],dark)
   B.poly([point(i,.544,s*.092),point(i+1,.544,s*.092),point(i,0,s*.092)],0xfffbef)
  }
 }
 mast.block(0,3.625,0,.692,.182,.216,0x121517)
 mast.block(0,3.174,0,.182,.451,.216,0x121517)

 // Replacement bicycle hoops on the surveyed shop side, clearing the lamp.
 for(const z of [-5.96,-4.98,-3.9,-2.92,-2.08,-.6,.25,1.17,2.01,2.93,3.67,4.43,5.21,6.01]){
  const x=-2.01-.043*z
  const arc=i=>[x,.602+.333*sin(i*PI/8),z+.333*cos(i*PI/8)]
  for(let i=0;i<8;i++)beam(arc(i),arc(i+1),.03,red)
  for(const i of [0,8]){
   const a=arc(i)
   beam([x,.044,a[2]],a,.03,red)
   block(x,.044,a[2],.14,.024,.115,dark)
  }
 }
 const mesh=B.mesh('Central • Red Line inbound')
 const {finishId,uv}=mesh.geometry.attributes
 for(let i=0;i<uv.count;i++)if(!finishId.getX(i))uv.setXY(i,.5,.25)
 mesh.geometry.deleteAttribute('finishId')
 mesh.rotation.y=yaw;mesh.position.set(X,0,Z)
 scene.add(mesh)
}
