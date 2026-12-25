import * as T from 'three'
import {batch,dice} from '../../architectural.js'
import {areaDetail,site,shrub} from '../../publicWorks.js'
import {panelAtlas,ink,rect} from '../../panels.js'
import {tennis} from './plan.js'

const {sin,cos,PI,hypot,abs,min}=Math
const black=0x202421,steel=0x858d8a,red=0x97172d,tan=0xb4aba1,silver=0xa7aaa7,iron=0x273537,brick=0x995844,base=0x864a36,pale=0xd9dcd9
function along(B,x,z,X,Z,h){
 const w=hypot(X-x,Z-z)
 return Object.assign(B.frame(x,z,(X-x)/w,(Z-z)/w,h),{w})
}
function louvers(f,x,y,z,w,h,slats){
 f.block(x,y,z,w,h,.022,0x333a40)
 for(const s of [-1,1])f.block(x+s*w*.5,y-.054,z+.017,.123,h+.126,.097,silver)
 for(let i=0;i<=slats;i++)f.block(x,y+i*h/slats,z+.049,w,.062,.129,i%2?pale:silver)
}
function johnson(B,art,S){
 const plinth=-.477
 // W34. The upper brick box and folded metal roof project over a
 // recessed service arcade along the length of the western wall.
 const F=along(B,76.34,-118.48,129.79,-118.2,plinth)
 const side=along(B,76.39,-210.68,76.34,-118.48,plinth)
 const rear=along(B,130.2,-210.23,76.39,-210.68,plinth)
 const east=along(B,129.79,-118.2,130.2,-210.23,plinth)
 const sign=art.plate('W34',401,64,(c,w,h)=>ink(c,'JOHNSON ATHLETICS CENTER',w/2,h/2,25,w-4,'#fff9ed','bold'))
 for(const f of [F,side,rear,east]){
  const {w}=f
  f.block(w/2,7.271,-.306,w,9.387,.601,brick,2)
  f.block(w/2,16.604,-.131,w,.156,.293,silver,6)
 }
 for(let i=0;i<2;i++){
  const k=i?53.401:0
  const slope=[[k,-82,16.79],[26.557,-82,22.373],[26.557,-10,22.373],[k,-10,16.79]]
  B.poly(slope.map(([x,d,h])=>F.p(x,h,d)),0xc5c7c3,6,[0,0,14,0,14,28,0,28])
  for(const j of [-82,-10]){
   B.poly([F.p(k,16.657,j),F.p(26.557,22.373,j),F.p(26.557,16.635,j)],silver,6,[0,0,9,2,9,0])
   F.block((k+26.557)/2,16.419,j+(j===-10?4.92:-4.92),26.891,.339,10.191,pale,6)
  }
 }
 side.block(46.14,0,-4.916,92.07,7.28,.528,base,2)
 side.block(46.081,7.144,-2.487,92.117,.177,4.941,0xc9c8be,4)
 for(let j=0;j<9;j++){
  const c=5.127+j*10.246
  // A row of chamfered head-high supports under each deep soffit.
  const v=c+4.814
  if(j!==8){
   side.block(v,.021,-1.58,.648,7.178,2.871,brick,2)
   for(const s of [-1,1]){
    B.poly([side.p(v+.331*s,4.51,-.116),side.p(v+s*1.419,7.153,-.116),
     side.p(v+.326*s,7.153,-.116)],brick,2,[0,0,.58,1,0,1])
   }
  }
  side.panel(c,.02,-4.635,9.847,4.16,0x2d3a41,8)
  for(let i=-3;i<=3;i++)side.block(c+i*1.328,0,-4.561,.081,4.46,.141,iron)
  side.block(c,3.191,-4.542,9.926,.071,.194,iron)
  side.block(c,6.917,-2.261,1.427,.073,.242,0xfff4dd,16)
  if(j%3!==2)side.block(c,-.33,-4.077,8.854,1.135,1.124,base,2)
 }
 const service=rear.w-4.696
 rear.block(service/2,-.133,-.416,service,7.424,.854,brick,2)
 for(let j=0;j<5;j++){
  const x=service-4.477-j*9.491
  louvers(rear,x,5.062,.039,8.389,1.988,13)
  rear.block(x-4.569,0,.142,.436,7.247,.349,base,2)
 }
 for(const x of [23.56,33.58]){
  rear.block(x,0,.263,6.884,4.67,.499,brick,2)
  rear.panel(x,.031,.527,4.33,3.915,0x948b81,6)
  for(let k=0;k<9;k++)rear.block(x,.071+.431*k,.542,4.331,.036,.047,0x686664)
  rear.block(x,.078,.663,4.155,.572,.357,iron)
  for(const s of [-1,1])rear.block(x+s*2.591,3.732,.641,.37,.194,.177,pale,16)
 }
 rear.block(service-1.809,-.188,.214,2.14,2.887,.411,iron)
 rear.panel(service-1.809,.098,.425,1.891,2.394,0x1d2427)
 east.block(east.w/2,-.211,-.29,east.w,7.512,.582,base,2)
 F.block(26.734,0,-1.103,53.481,7.297,.646,brick,2)
 for(let j=0;j<10;j++){
  const x=j*5.197+3.174
  F.block(x-2.583,0,-.371,.464,7.464,.79,base,2)
  if(j===6||j===7){
   F.panel(x,.069,-.724,4.862,4.424,0xa0acbe,8)
   F.block(x,.043,-.671,.087,4.373,.072,iron)
   F.block(x,2.491,-.666,4.821,.095,.121,iron)
   F.block(x,4.481,-.084,5.26,.241,2.851,pale,4)
  }else louvers(F,x,4.358,-.77,4.217,1.579,9)
 }
 sign(F,36.861,5.784,.031,9.017)
 const tower=B.frame(121.18,-221.284,1,0,-.58)
 tower.block(0,0,7.5,4.362,12.999,8.566,brick,2)
 tower.lathe(0,0,[[6.631,-.122],[6.631,13.466],[6.661,13.752,pale],[6.51,13.776],[.007,13.776]],brick,35,2)
 for(let j=0;j<6;j++){
  const a=j*.154-.4,b=a+.153,r=6.674
  const f=along(B,121.18+r*cos(a),-221.284+r*sin(a),121.18+r*cos(b),-221.284+r*sin(b),-.591)
  for(let i=0;i<4;i++)f.panel(.5,.827+3.265*i,.002,.609,1.936,0x7c919e,8)
 }
 for(const x of [87.672,91.7,95.727,106.139])S.park(x,-215.609,-.008,x<90?3:x>103?0:2)
}


function pavilion(B,S,art){
 const shell=[[22.4,-204.18],[45.9,-203.96],[44.78,-209.96],[33.97,-211.78],[21.71,-209.43]]
 const datum=-.582
 const sign=art.plate('address',159,68,(c,w,h)=>{
  rect(c,0,0,w,h,'#e9e6dd')
  ink(c,'130',33,h*.505,38,59,'#34383a')
  ink(c,'VASSAR ST',106,24,17,84,'#34383a')
  ink(c,'W53',106,44,15,84,'#34383a')
 })
 for(let i=0;i<shell.length;i++){
  const p=shell[i],q=shell[(i+1)%shell.length],f=along(B,...p,...q,datum)
  const w=f.w
  f.block(w/2,.005,-.206,w+.223,4.031,.422,0xb3b5af,6)
  f.block(w/2,3.135,-.069,w+.11,.824,.168,red)
  f.block(w/2,3.97,-.036,w+.34,.156,.479,pale,6)
  for(let t=0;t<w;t+=1.423)f.block(t,.1,.011,.014,3.076,.026,0x737879)
  if(i===2){
   sign(f,1.175,2.079,.032,.931)
   louvers(f,6.176,2.421,.025,1.093,.375,4)
  }
  if(i===0||i===3)for(const x of [w*.321,w*.741]){
   f.panel(x,.03,.032,1.187,2.618,0x707776,4)
   f.block(x+.395,1.116,.066,.122,.074,.086,black)
   f.block(x,2.804,.152,.344,.19,.276,pale,16)
  }
  B.poly([f.p(0,4.124,0),f.p(w,4.124,0),[34,4.117,-207.13]],0xe4e3df,6)
 }
 // Two granite posts at each gate. The east gate leaves the walk into
 // the grounds open. The main Vassar entrance has a double leaf.
 const gate=art.plate('stadium',214,266,(c,w,h)=>{
  rect(c,0,0,w,h,'#513c2c')
  for(const [j,s]of ['HENRY G.','STEINBRENNER',"'27",'STADIUM'].entries())ink(c,s,w/2,40+j*51,22,w-18,'#ebd1a0','bold 25px Georgia')
  ink(c,'M   I   T',w/2,235,17,w-20,'#ebd1a0')
 })
 for(const [x,z,a]of [[51.16,-204.96,2.51],[56.11,-201.08,2.51],[60.408,-212.65,2.913],[50.357,-194.46,3.058],[53.76,-194.65,3.058]]){
  S.post(x,z,.412)
  const f=B.frame(x,z,cos(a),sin(a),S.Y(x,z)-tennis.y)
  f.block(0,-.093,0,.777,2.378,.802,tan,4)
  f.block(0,2.282,0,.811,.078,.858,pale,4)
  B.poly([f.p(-.411,2.367,.42),f.p(.411,2.367,.42),f.p(0,2.491,0)],tan)
  gate(f,0,1.073,.411,.512)
 }
 for(const span of [[21.76,-208.15,15.946,-205.251],[44.77,-209.881,51.16,-204.96],[56.11,-201.08,65.15,-194.34],[71.42,-194.29,53.76,-194.66],[50.35,-194.46,33.16,-194.41],[33.16,-194.41,29.74,-196.59],[29.74,-196.59,16.46,-196.8]]){
  const f=along(B,...span,S.Y(span[0],span[1])-tennis.y)
  for(let x=0;x<f.w;x+=.175)f.block(x,.156,0,.028,1.563,.043,iron)
  for(const y of [.211,1.403,1.641])f.block(f.w/2,y,0,f.w,.058,.068,iron)
 }
}

const verge=x=>-214.07-.163*(x+19.56)
function campusPaths(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,tennis.x,tennis.z,-tennis.yaw),rand=dice(7236)
 const sand=0xc8bdac
 const edge=(x,d)=>[x,verge(x)+d]
 // The two narrow paths either side of the separated bike lane have
 // light granite pavers here. Retain the underlying markings and lane.
 for(let x=-130;x<130;x+=5.23){
  const d=x< -22?7.903:x<-17?8.14:8.356,w=x< -22?9.765:10.916
  S.surface([edge(x,d),edge(x+5.23,d),edge(x+5.23,w),edge(x,w)],sand,5,.131,2.9)
 }
 S.surface([[-91,-195.608],[-43.741,-203.301],[19.339,-213.427],[20.506,-192.37],[6.592,-190.52],[-43.639,-190.931],[-47.729,-187.151],[-91,-186.744]],0x706e69,4,.066,3.156)
 // A zebra crossing with a green cycle crossing and a second short
 // pedestrian crossing of the buffered lane behind the curb.
 const pt=(x,z)=>[53.011+x*.9869+z*.161,verge(53.011)-x*.161+z*.9869]
 function bar(x,a,b,w,col,lift){
  S.surface([pt(x-w/2,a),pt(x+w/2,a),pt(x+w/2,b),pt(x-w/2,b)],col,4,lift)
 }
 for(let i=0;i<11;i++){
  const a=-4.01+i*.813
  bar(1.277,a,a+.465,3.841,0xe4dfce,.034)
 }
 for(const x of [-.698,3.254])bar(x,-4.018,4.579,.114,0xdddcc8,.036)
 bar(-1.592,-4.018,4.579,1.696,0x70a965,.032)
 bar(1.277,6.527,8.199,4.476,0x555964,.027)
 for(let j=0;j<3;j++)bar(1.277,6.461+j*.615,6.788+j*.615,3.431,0xe4dfce,.038)
 S.surface([[76.49,-209.32],[110.74,-209.34],[110,-224.49],[74.33,-218.659]],0x888986,4,.09,4.51)
 for(const p of [[[46,-213.51],[72,-218.31],[71.69,-194.89],[53.7,-189.89],[46.496,-203.14]],
 [[15.798,-210.2],[45.46,-212.061],[50.36,-194.46],[18,-194.49]],[[-1.81,-203.88],[19.84,-207.57],[22.654,-193.766],[0,-191.738]]]){
  S.surface(p,sand,5,.097,2.718)
 }
 for(let i=0;i<9;i++){
  const x=51.519+1.763*i,z=verge(x)+11.451
  S.ground(x,z).lathe(0,0,[[.097,-.092],[.092,.861],[.082,.922],[.004,.938]],silver,9)
  S.post(x,z,.088)
 }
 for(const [l,r,h]of [[18.26,47.882,11.808],[66.48,72.312,13.352]]){
  for(let a=l;a<r;a+=.78){
   const z=verge(a)+h+rand()*.359
   shrub(B,S.ground(a,z),0,0,0,1.392,.58+rand()*.276,a%1>.5?0x788f3c:0x456732,a*.743,4)
  }
  S.line(...edge(l,h-.82),...edge(r,h-.82),.146,.226,-.035,tan,4)
 }
 for(const [x,d,r]of [[68.93,14.117,.924],[67.26,24.511,.834],[48.34,13.662,1.124],[34.229,11.622,.979],[23.985,11.556,.831],[14.875,11.396,1.108],[5.081,11.634,.883],[-77.264,11.766,.927],[-93.38,11.928,.849],[-107.372,11.31,1.031],[-119.371,11.121,1.03]])S.tree(...edge(x,d),r)
 for(const x of [-85.491,-48.785,-18.276,16.273,38.419,58.911,92.407]){
  const z=verge(x)+5.715
  const f=S.ground(x,z,.987,-.161)
  f.block(0,-.107,0,.127,5.224,.128,0x667174)
  f.beam([0,5.083,0],[0,5.291,-1.466],.051,steel)
  f.beam([0,4.768,0],[0,5.168,-.802],.032,steel)
  f.block(0,5.254,-1.569,.359,.119,.956,iron)
  f.block(0,5.231,-1.569,.292,.036,.781,0xffedcd,16)
  S.light(scene,x,z,5.248)
 }
 const group=new T.Group()
 group.add(B.mesh('Vassar Street · stadium walk and apron'))
 areaDetail(scene,'Vassar Street',...S.world(14,-198),318,group)
}
export function vassar(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,tennis.x,tennis.z,-tennis.yaw),art=panelAtlas(512,{lit:true,pack:true})
 const group=new T.Group()
 group.position.set(tennis.x,tennis.y,tennis.z);group.rotation.y=tennis.yaw
 johnson(B,art,S)
 pavilion(B,S,art)
 group.add(B.mesh('W34 and 130 Vassar Street'))
 art.finish(group,'Steinbrenner entrance')
 areaDetail(scene,'Johnson Athletics Center',...S.world(85,-169),343,group)
 campusPaths(scene,g,mat)
}
