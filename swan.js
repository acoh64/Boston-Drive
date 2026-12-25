import * as T from 'three'
import {moving} from './daylight/mobility.js'
import {batch,dice} from './architectural.js'
import {sculpture} from './forms.js'
import {passenger} from './passengers.js'
import {townie} from './townie.js'
import {panelAtlas,rect,ink} from './panels.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs,max,min}=Math
const rail=0xb02b1d,red=0xe1482a,green=0x568867,dark=0x416949,tan=0xb56838,wood=0xd69855,iron=0x352e28
const white=0xfcfaf4,under=0xd0ccca,edge=0xeae7df,band=0xc7bfae,navy=0x192d52,brass=0xe0ad48
function hull(B,full){
 const f=B.frame(0,0)
 for(let s of [-1,1]){
  // Copper sheathing wraps two pointed oak pontoons with a slight sheer
  // and upturned ends. Longitudinal seat rails also tie the pair together.
  const a=s*.836
  let prev
  const N=56
  for(let i=0;i<=N;i++){
   const k=i*2/N-1,z=4.572*k,t=min(1,(1-abs(k))*4.36)
   const w=.402*t*(2-t)+.007,l=.524*abs(k)**10
   const y=.242+l*.726
   const arr=[[a-w,y],[a-w-.008,y-.057],[a-w,y-.077],[a-w*.873,-.007+l],
    [a-.556*w,-.194+l],[a,-.24+l],[a+.601*w,-.192+l],[a+.858*w,-.005+l],
    [a+w,y-.071],[a+w+.008,y-.057],[a+w,y],[a-w,y]]
   const q=arr.map(([x,h])=>[x,h,z])
   if(prev){
    for(let j=0;j<q.length-1;j++){
     const C=j<2||j>7?j===10?red:rail:j>2&&j<6?dark:green
     const v=j>2&&j<7?.651:.963
     B.poly([prev[j],q[j],q[j+1],prev[j+1]],C,0,null,[v,v,.979,.98])
    }
    if(i%3===1)f.beam(q[2],q[3],.004,0x355848,4)
   }
   prev=q
  }
  f.block(a,.127,0,.137,.142,7.804,rail)
  f.block(s*1.17,.232,0,.044,.049,7.262,red)
  f.block(.473*s,.208,.016,.067,.069,7.139,rail)
 }
 for(let i=0;i<42;i++){
  const z=-3.506+i*.17
  const w=abs(z)>3.29?1.992:2.294
  f.block(0,.181,z,w,.083,.168,i%3?0xb56b42:0xbc7549)
  if(full)for(let k of [-.974,.974])f.lathe(k,z,[[.008,.263],[.008,.267],[0,.267]],0x726855,5)
 }
 for(let side of [-1,1]){
  const rear=side===1
  for(let j=0;j<22;j++){
   const p=i=>{
    const a=i*PI/22
    return [.836*cos(a),.586+.31*sin(a),side*(4.56+.114*sin(a))]
   }
   f.beam(p(j),p(j+1),.021,brass,8)
  }
  const z=side*(rear?3.99:3.438),h=rear?1.889:1.943
  f.lathe(0,z,[[.084,.189],[.092,.347],[.044,.432],[.034,.596],[.028,h-.116],[.056,h-.108],[.013,h-.087]],rear?red:brass,10)
  f.lathe(0,z,[[.008,h-.112],[.068,h-.077],[.073,h-.023],[.045,h+.011],[0,h+.031]],brass,12)
 }
 // Brass bell above the red frame. A semicircular fan of sewn bunting
 // follows the bow rail, including dark folds and a narrow cream binding.
 f.block(0,1.017,-3.622,2.052,.109,.083,0x8f482e)
 for(const s of [-1,1]){
  f.block(s*.974,.222,-3.622,.109,.802,.093,0x864029)
  f.beam([s*.916,.263,-3.608],[s*.916,.752,-3.233],.014,rail)
 }
 f.lathe(.28,-3.508,[[.092,1.124],[.086,1.159],[.069,1.189],[.037,1.252],[0,1.272]],brass,12)
 for(let j=0;j<52;j++){
  const point=(j,r)=>{
   const a=PI*(j/52)
   return [r*cos(a),1.088-.792*r*sin(a),-3.682+.019*cos(j*3.14159)-.117*sin(a)]
  }
  for(const [a,b,C]of [[.003,.209,navy],[.207,.352,white],[.351,.478,red],[.476,.607,white],[.605,.763,navy],[.759,.9,white],[.899,1.014,rail]]){
   B.poly([point(j,a),point(j+1,a),point(j+1,b),point(j,b)],C,0,null,j%2?.664:1)
  }
  if(j%3===1){
   const [x,y,z]=point(j,.685)
   f.lathe(x,z-.014,[[.022,y-.018],[.023,y+.016]],white,6)
  }
 }
 for(let i=0;i<12;i++)for(let j=0;j<13;j++){
  const point=(i,j)=>[.044*sin(i*.671),1.778-j*.0237+.017*sin(i*1.412),4.001+.05*i]
  B.poly([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],j<7&&i<5?navy:j%2?white:rail)
 }
}
function seats(B,full){
 const f=B.frame(0,0),r=dice(1877)
 for(let i=0;i<6;i++){
  const z=-2.777+.853*i
  const w=2.057
  for(const a of [-1,0,1]){
   const x=.96*a
   for(const k of [-1,1])f.beam([x,.261,z+k*.184],[x,.684,z+k*.138],.025,rail,6)
   f.block(x,.234,z,.053,.06,.541,red)
   f.block(x,.599,z,.046,.083,.472,rail)
   f.beam([x,.574,z+.144],[x,1.143,z+.286],.023,red,6)
   if(a){
    f.beam([x,.546,z-.125],[x,.829,z-.137],.017,red)
    f.block(x,.824,z+.02,.058,.045,.41,red)
   }
  }
  for(let j=0;j<5;j++){
   f.block(0,.658,z-.187+j*.085,w,.041,.074,wood)
   const h=.737+j*.089,D=z+.191+j*.021
   f.block(0,h,D,w,.069,.029,r()>.31?wood:0xbd7a4a)
   if(full)for(let x of [-.913,0,.913]){
    f.beam([x,h+.039,D-.017],[x,h+.039,D+.026],.008,brass,6)
   }
   if(full)for(let k=0;k<4;k++){
    const a=-.881+k*.464,b=r()*.022
    f.beam([a,h+.02+b,D-.017],[a+.16+r()*.319,h+.022+b,D-.017],.0017,tan,3)
   }
  }
  for(let j=0;j<2;j++)f.block(0,.301,z+(j?.165:-.163),1.942,.041,.039,rail)
 }
}
function scallop(B){
 // Wing sections run backward and open out around the seat. Each course
 // of primaries has separately modelled feather tips and overlap.
 const f=B.frame(0,0)
 for(const s of [-1,1]){
  const edgeAt=(t,r)=>{
   const w=.879*(1-max(0,1-t)**2.9)
   const top=1.763-.437*t+.272*sin(PI*t)+.04*cos(49*t)*r**5
   const h=.336+(.022+.356*t*t*t)+r*(top-.333-.247*t*t)
   return [s*(w*(.833+.16*sin(PI*r)+.067*r)*(.86+.147*t)),h,1.881+t*(2.035-.213*r)]
  }
  for(let i=0;i<52;i++){
   const a=i/52,b=(i+1)/52
   for(let j=0;j<10;j++){
    const k=j/10,h=(j+1)/10
    const t=[edgeAt(a,k),edgeAt(b,k),edgeAt(b,h),edgeAt(a,h)]
    B.poly(s===-1?t:t.reverse(),j>0?white:edge,0,null,.874+.124*k)
   }
   const e=edgeAt(a,1),m=edgeAt(b,1)
   f.beam(e,m,.021,white,6)
  }
  for(let k=0;k<5;k++)for(let j=0;j<7;j++){
   const width=.174,X=.091+j*.116+(k%2)*.047
   const Y=.049+k*.156+j*.007
   const p=(a,b,shift)=>{const q=edgeAt(a,b);q[0]+=s*shift;return q}
   const p1=p(X,Y,.008),p2=p(X+.045,Y+.123,.017),p3=p(X+width,Y+.193,.032)
   const p4=p(X+width+.008,Y+.089,.038),p5=p(X+width-.036,Y+.057,.038)
   const p6=p(X+width-.033,Y+.018,.027)
   B.poly([p1,p2,p3,p4],white,0,null,[.899,.944,1,.962])
   B.poly([p1,p4,p5,p6],edge)
  }
  f.beam([s*.082,.729,2.348],[s*.807,.82,3.408],.014,under)
 }
 const {loft,oval}=sculpture(B,f)
 loft('y',[[0,.6,2.073,.112,.131],[0,1.147,2.012,.33,.197],[0,1.491,1.981,.277,.165],
  [0,1.666,2.041,.153,.142],[0,1.827,2.093,.097,.111],[0,1.99,2.156,.084,.096],[0,2.154,2.155,.076,.093],
  [0,2.279,2.092,.068,.085],[0,2.358,1.994,.063,.089],[0,2.422,1.914,.047,.074],[0,2.428,1.888,.011,.031]],white,18)
 oval(0,2.372,1.853,.087,.095,.19,white,18,10)
 oval(0,2.317,1.696,.081,.086,.075,0x282425,14)
 for(let s of [-1,1]){
  oval(.069*s,2.359,1.734,.019,.021,.028,0x272126)
  oval(.085*s,2.363,1.727,.004,.005,.008,white)
 }
 loft('z',[[0,2.158,1.453,.017,.011],[0,2.184,1.486,.05,.026,0x231f20],[0,2.243,1.574,.064,.036],[0,2.294,1.678,.066,.062],[0,2.301,1.705,.051,.045]],red,12)
}

function pilot(B){
 const f=B.frame(0,0)
 f.block(0,.204,2.817,.294,.579,1.574,edge)
 f.block(0,.23,3.334,.307,.176,.926,white)
 f.lathe(0,3.06,[[.114,.66],[.071,1.041],[.171,1.062],[.164,1.118],[0,1.111]],iron,10)
 f.lathe(0,3.06,[[.071,.75],[.075,.999]],under)
 for(let s of [-1,1]){
  f.beam([.133*s,.614,2.17],[.126*s,.78,2.736],.04,white,6)
  f.beam([.162*s,.318,3.156],[.386*s,.364,3.631],.021,under)
  f.beam([.386*s,.364,3.631],[.444*s,.364,4.124],.012,tan,6)
  f.beam([.386*s,.364,3.631],[.164*s,1.292,2.756],.009,wood,6)
  for(let i=0;i<5;i++){
   const h=i*.208
   f.beam([.136*s,1.124,3.141],[.179*s*h,1.284,3.213],.006,iron)
  }
  f.beam([.176*s,1.247,3.16],[0,1.286,3.217],.019,iron,6)
 }
}
function smooth(m){
 const g=m.geometry
 g.deleteAttribute('uv');g.deleteAttribute('normal');g.deleteAttribute('finishId')
 m.geometry=mergeVertices(g,.0003);m.geometry.computeVertexNormals()
 g.dispose()
 return m
}
function blades(mat){
 const B=batch(T,mat),f=B.frame(0,0)
 for(let i=0;i<8;i++){
  const a=i*PI/4,c=cos(a),s=sin(a)
  for(let x of [-.162,.162])f.beam([x,0,0],[x,.431*c,.431*s],.019,iron)
  const p=(x,r)=>[x,r*c,r*s]
  B.poly([p(-.194,.304),p(.194,.304),p(.194,.495),p(-.194,.495)],0x50715c)
 }
 f.beam([-.284,0,0],[.284,0,0],.042,iron,12)
 for(let s of [-1,1]){
  f.beam([s*.236,0,0],[s*.236,s*.154,0],.018,iron,8)
  f.beam([s*.236,s*.154,0],[s*.357,s*.154,0],.028,iron,7)
 }
 const m=B.mesh('Pedal crank and paddle wheel')
 m.position.set(0,.474,2.678)
 return m
}
function paddle(mat){
 const B=batch(T,mat),f=B.frame(0,0)
 f.beam([0,-.357,0],[0,.421,0],.032,dark,8)
 f.beam([-.493,.343,0],[.493,.343,0],.018,rail,6)
 for(const x of [-.022,.022])B.poly([[x,-.349,0],[x,.177,0],[x,.127,.386],[x,-.313,.671]],green)
 f.beam([0,-.331,.664],[0,-.35,0],.024,dark)
 const m=B.mesh('Rope-steered rudder')
 m.position.z=4.113
 return m
}
// The driver sits directly above the wheel. Leave the central two aisles
// open through a few of the rows, as on a lightly loaded afternoon run.
export function swanBoat(active=true){
 const root=new T.Group(),mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:32,specular:0x594839})
 const shell=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:37,specular:0x766651})
 const B=batch(T,mat),sw=batch(T,shell)
 hull(B,active);seats(B,active);pilot(B);scallop(sw)
 root.add(B.mesh('Six varnished oak benches and a twin hull'),smooth(sw.mesh('Painted swan')))
 const wheel=blades(mat),rudder=paddle(mat)
 root.add(wheel,rudder)
 const art=panelAtlas(256),caution=art.plate('seat',215,44,(c,w,h)=>{
  rect(c,0,0,w,h,'#f1e8cc')
  ink(c,'DO NOT STAND',w/2,22,0,203,'#812018','bold 25px Georgia')
 })
 caution(B.frame(0,0),-.705,1.025,-3.575,.412,.089)
 art.finish(root,'Seat notice')
 const people=active?batch(T,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})):null
 const crew=active?townie(T,{pfd:true}):null
 if(people){
  const s=people.frame(0,0)
  for(const [i,x,n,scale,look,pose,cap] of [
   [0,-.69,9,1,.211,'',0x344465],[0,-.145,22,.871,.672],[0,.614,53,1,-.205,'photo'],
   [1,.681,131,.98,-.479,'cup'],[1,.052,123,1.063,.682],
   [2,-.675,25,1.032,-.32],[2,-.035,67,.941,.286,'photo'],[2,.616,13,.972,-.343,'',0xc8443a],
   [3,-.656,53,.947,.233,'cup'],[3,.465,87,1.08,-.209],
   [4,.617,149,.957,-.646],[4,.046,257,1,.532,'cup',0xb18d58],
   [5,-.656,191,.97,.309,'photo'],[5,.124,314,.971,-.575,'',0x765345],[5,.718,137,1.052,-.457]
  ])passenger(people,s,x,.704,-2.777+i*.853,n,{size:scale,gaze:look,pose,cap})
  root.add(people.mesh('Fifteen sightseers'),crew.root)
  crew.root.position.set(0,1.099,3.029)
  crew.sit(0,{crank:0})
 }
 function set(angle,helm,dt){
  wheel.rotation.x=angle;rudder.rotation.y=-.566*helm
  crew?.sit(dt,{turn:helm,crank:angle,heel:-.07*helm,gaze:helm*.54,lean:.063,rowing:true})
 }
 moving(root)
 root.name='Boston Swan Boat'
 return {root,set,crew,wheel,rudder}
}
