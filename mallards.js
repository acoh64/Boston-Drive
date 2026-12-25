import * as T from 'three'
import {sculpture,bronze} from './forms.js'
import {batch,dice} from './architectural.js'
import {areaDetail,site} from './publicWorks.js'
import {bed} from './lagoon.js'
import {panelAtlas,ink,rect} from './panels.js'

const {abs,sin,cos,hypot,PI}=Math
const patina=0x574434,bright=0xd49a4d,light=0xf3c477,brown=0x775633,shadow=0x332c23

// Small natural-history studies. Each bird has its own stance, bill angle,
// stride and head direction. The polished surfaces have a much lighter cast
// than the recessed wing edges and the sheltered metal under the breast.
function figure(B,S,x,z,a,size,n,look,pitch,reach,gape){
 const adult=n===0,tone=adult?bright:patina,under=adult?0x97632f:shadow
 const f=S.F(x,z,cos(a),sin(a),S.Y(x,z)+.064)
 function space([X,Y,Z],[u,v,k]=[0,0,0]){
  return {p:(i,h,j)=>{
   const l=i*cos(v)-h*sin(v),m=h*cos(v)+i*sin(v)
   const y=m*cos(k)-j*sin(k),d=j*cos(k)+m*sin(k)
   return f.p(size*(X+l*cos(u)-d*sin(u)),size*(Y+y),size*(Z+l*sin(u)+d*cos(u)))
  }}
 }
 const body=space([0,.392,0],[0,adult?.024:reach*.483,0])
 const {loft,oval}=sculpture(B,body)
 loft('x',[
  [-.68,.178,0,.001,.032],[-.61,.121,0,.052,.102],[-.515,.067,0,.087,.151],
  [-.346,.027,0,.155,.198],[-.213,.001,0,.196,.223],[-.055,-.019,0,.221,.231],
  [.071,-.013,0,.227,.229],[.197,.017,0,.203,.205],[.279,.047,0,.159,.171],
  [.327,.078,0,.11,.124],[.342,.105,0,.033,.058],[.343,.118,0,.001,.001]
 ],tone,adult?24:16)
 for(let s of [-1,1]){
  const wing=sculpture(B,space([-.153,.441,s*.186],[s*.128,-.108,s*(adult?-.162:.231)]))
  wing.loft('x',[
   [-.412,.086,-s*.08,.005,.004],[-.339,.047,-s*.019,.036,.024,under],
   [-.281,.025,s*.008,.069,.035],[-.167,-.012,s*.032,.114,.037],
   [-.024,0,s*.033,.149,.031],[.097,-.006,s*.022,.134,.046],
   [.19,-.01,s*.021,.098,.036],[.254,.008,-s*.024,.009,.007]
  ],adult?0xb98138:0x6c5235,13)
  if(adult||n===2||n===6)for(let j=0;j<4;j++){
   const b=.391-.043*j
   wing.loft('x',[[-b,.071-j*.032,0,.001,.001],[-.291+j*.034,.038-j*.031,s*.033,.02,.029],
    [-.086+j*.034,.056-j*.051,s*.068,.036,.014],[-.049+j*.023,.059-j*.046,s*.057,.01,.003]],adult?j%2?bright:0xc58c42:brown,7)
  }
 }
 const X=.275+reach*.265,Y=(adult?.801:.759)+reach,Z=.08*sin(look)
 const neck=sculpture(B,space([0,0,0]))
 neck.loft('y',[
  [.101,.447,0,.17,.177],[.172,.517,0,.156,.153],
  [.19,.59,Z*.33,.117,.123],[.203,.625+reach*.63,Z*.55,.101,.093],
  [X-.04,Y-.105,Z,.094,.091],[X,Y-.056,Z,.102,.104],
  [X,Y,Z,.089,.081]],adult?0xdda24a:0x705434,17)
 const d=adult?1:1.162
 const head=space([X,Y,Z],[look,pitch,-.069*look])
 const face=sculpture(B,{p:(x,y,z)=>head.p(x*d,y*d,z*d)})
 face.loft('x',[
  [-.164,.004,0,.001,.001],[-.152,.01,0,.066,.062],[-.1,.018,0,.12,.115],
  [-.036,.021,0,.14,.14],[.022,.019,0,.144,.139],[.072,.012,0,.123,.128],
  [.123,.001,0,.087,.099],[.142,0,0,.052,.078],[.157,.004,0,.001,.027]
 ],adult?light:n===4||n===6?0xb28147:bright,18)
 for(let s of [-1,1]){
  face.oval(.074,.044,s*.117,.021,.023,.012,0x9b733e)
  face.oval(.078,.043,s*.126,.013,.015,.008,shadow)
  face.oval(.083,.048,s*.132,.004,.004,.002,light,6,4)
 }
 const tip=adult?.33:.282
 face.loft('x',[[.084,-.016,0,.064,.077],[.141,-.011,0,.041,.077],
  [.179,-.016,0,.029,.069],[tip*.858,-.01,0,.021,.082],[tip,.004,0,.023,.063],[tip+.017,.005,0,.011,.042],[tip+.022,-.001,0,.001,.001]],light,13)
 face.loft('x',[[.083,-.047,0,.039,.069],[.148,-.05,0,.017,.068],[.18,-.056-gape*.233,0,.017,.071],
  [tip-.007,-.035-gape,0,.012,.052],[tip+.006,-.035-gape,0,.002,.01]],adult?bright:brown,12)
 for(let s of [-1,1])face.oval(.184,.006,.036*s,.013,.003,.004,brown,7,4)
 const step=adult?.171:.209
 for(let s of [-1,1]){
  const stride=s*(n%2?1:-1)*step
  const X=stride-.056,Z=.103*s,H=!adult&&n%3===2&&stride>0?.073:0
  const leg=sculpture(B,space([X,0,Z]))
  leg.loft('y',[[0,.026+H,0,.041,.038],[0,.049+H,0,.036,.033],
   [-.022*stride,.094+H,0,.026,.031],[-.368*stride-.074,.176+H*.3,0,.033,.038],
   [-.789*stride,.259,0,.042,.045],[-stride,.331,0,.071,.062]],under)
  for(let j=-1;j<=1;j++){
   const end=.188-.018*abs(j)
   leg.loft('x',[[-.04,.024+H,0,.013,.02],[.028,.022+H,0,.026,.043],
    [.09,.016+H,.04*j,.019,.032],[end-.011,.013+H,.082*j,.017,.021],[end,.009+H,.086*j,.004,.009]],j===0?tone:under,7)
   if(j)B.poly([[.022,.014+H,0],[.185,.01+H,0],[.138,.011+H,.046*j],[.173,.012+H,.086*j]].map(p=>f.p(...p.map((v,i)=>(v+[X,0,Z][i])*size))),under)
  }
 }
}
export const bronzeVisit={x:426.325,z:-165.03,yaw:-1.284,pitch:-.394,fov:57}
export function duckGarden(scene,g,mat){
 const group=new T.Group(),base=batch(T,mat),S=site(base,g,...bed)
 const r=dice(1987)
 const cast=bronze('A mallard and her brood · bronze',group)
 const C=site(cast.B,g,...bed)
 const ducks=[
  [4.324,.427,-.304,1,0,.106,.042,.003,.033],
  [3.041,.33,.044,.486,1,-.019,.158,.044,.014],
  [2.244,.292,.08,.441,2,.016,-.173,-.093,.015],
  [1.239,.273,.073,.429,3,-.561,.293,.051,.027],
  [.144,.128,.209,.429,4,.134,.076,.014,.006],
  [-1.127,-.137,.499,.426,5,.307,.176,.076,.03],
  [-2.312,-.214,-.198,.452,6,-.082,-.016,-.056,.003],
  [-3.463,-.022,-.212,.421,7,-.295,.169,.084,.018],
  [-5.143,.419,-.214,.433,8,.163,.127,-.018,.016]]
 for(const a of ducks){
  figure(cast.B,C,...a)
  S.post(a[0],a[1],a[4]===0?.314:.1)
 }
 const bronzeMesh=cast.finish()
 bronzeMesh.material.roughness=.278;bronzeMesh.material.metalness=.717
 const attr=bronzeMesh.geometry.attributes.color
 for(let i=0;i<attr.count;i++){
  const k=r()>.972?.53:.974+r()*.054
  attr.setXYZ(i,attr.getX(i)*k,attr.getY(i)*k,attr.getZ(i)*k)
 }
 // Individual setts with chamfered tops, slight settlement and moss.
 const color=[0xb69a81,0x918476,0x8f7c71,0x978372,0xa2938a,0xac9789,0xb69f93]
 S.surface([[-6.113,-1.459],[5.66,-1.499],[5.711,1.672],[-6.114,1.714]],0x6b5847,4,.021)
 for(let i=0;i<17;i++){
  const z=(i-7.33)*.169
  for(let x=-5.98+(i%2)*.17;x<5.47;){
   const w=Math.min(5.554-x,.262+r()*.105),h=.041+r()*.019
   const f=S.ground(x+w*.5,z,(1-r()*.006),r()*.038-.019)
   const a=(w-.009)*.5,b=.081
   const top=[]
   const P=[[a,b-.019],[a-.017,b],[-a+.017,b],[-a,b-.019],[-a,-b+.019],[-a+.021,-b],[a-.015,-b],[a,-b+.02]]
   const c=color[Math.floor(r()*color.length)]
   const level=(j,d)=>f.p(P[j][0]*d,h+.011*(d-.931)*-50,P[j][1]*d)
   for(let j=0;j<8;j++){
    top.push(level(j,.931))
    base.poly([level(j,1),level((j+1)%8,1),level((j+1)%8,.931),top[j]],c,0,null,[.55,.55,.911,.88])
   }
   base.poly([top[0],top[7],top[4],top[3]],c,4,[0,.05,0,.232,.433,.232,.433,.05])
   base.poly([top[3],top[2],top[1],top[0]],c)
   base.poly([top[7],top[6],top[5],top[4]],c)
   x+=w
  }
 }
 for(let x of [-5.895,5.623,-2.413])S.ground(x,1.558).lathe(0,0,[[.038,.017],[.031,.467],[.053,.502],[0,.588]],0x252720,7)
 const art=panelAtlas(256)
 const plate=art.plate('public-art',247,155,(c,w,h)=>{
  rect(c,0,0,w,h,'#614e34')
  rect(c,6,5,w-12,h-10,'#ecc88a')
  rect(c,7.5,6.5,w-15,h-13,'#534634')
  ink(c,'MAKE WAY FOR',123,36,0,213,'#ffda90','bold 23px Georgia')
  ink(c,'DUCKLINGS',123,66,0,217,'#ffda90','bold 30px Georgia')
  ink(c,'NANCY SCHÖN',123,109,0,214,'#efcc86','bold 18px Georgia')
  ink(c,'1987',123,132,0,207,'#efcc86','bold 14px Georgia')
 })
 const f=S.ground(5.321,1.113)
 f.block(0,.031,0,.578,.106,.381,0x77664f,4)
 plate.face([f.p(-.269,.139,.164),f.p(.269,.139,.164),f.p(.269,.139,-.164),f.p(-.269,.139,-.164)])
 art.finish(group,'Garden plaque')
 group.add(base.mesh('Granite setts'))
 areaDetail(scene,'Public Garden bronze ducks',bed[0],bed[1],136,group)
 return ducks.length
}
