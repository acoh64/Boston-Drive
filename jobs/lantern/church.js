import {panelAtlas,rect,ink} from '../../panels.js'
import {clay,slate,glass,brass,granite,lit} from './finish.js'

const {PI,cos,sin,sqrt,max}=Math
const chalk=0xf7f4ea,white=0xe8e6dc,shade=0xb7b8b4,frame=0x303539,sky=0x505e68
const red=0x9e523e,edge=0x854031,gray=0x9b978c,iron=0x2c3339,crown=0xdcae4d
const beam=(f,x,y,z,X,Y,Z,r=.018,c=white)=>f.beam([x,y,z],[X,Y,Z],r,c,5)

function arch(B,f,x,y,z,R,r,tone,n=18,whole=false,finish=0){
 for(let i=0;i<n;i++){
  const d=(whole?2:1)*PI/n,a=i*d,b=a+d
  const p=(k,v)=>f.p(x+v*cos(k),y+v*sin(k),z)
  const face=[p(a,R),p(b,R),p(b,r)]
  if(r>0)face.push(p(a,r))
  B.poly(face,tone,finish)
 }
}
function light(B,D,f,t,x,y,z,r,h,kind='sash'){
 const shutter=kind==='louver',bell=kind==='bell'
 const surround=bell||kind==='high'?shade:edge
 const col=shutter?0x222d32:bell?0x19252d:sky
 const finish=shutter||bell?0:glass
 const Y=y+h
 const bar=(a,b,d,w,H,m)=>t.panel(x+a,y+b,z+d+.066,w,H,m)
 f.panel(x,y,z+.066,r*2,h,col,finish)
 arch(B,f,x,Y,z+.066,r,0,col,18,false,finish)
 arch(B,f,x,Y,z+.066,r+.088,r,white)
 arch(B,f,x,Y,z+.066,r+.17,r+.088,surround)
 for(const dir of [-1,1]){
  f.panel(x+dir*(r+.043),y,z+.066,.087,h,white)
  f.panel(x+dir*(r+.128),y,z+.066,.084,h,surround)
 }
 for(const side of [-1,1]){
  t.block(x+side*(r+.055),y,z+.061,.082,h,.083,white)
  t.block(x+side*(r+.036),Y-.091,z+.095,.226,.13,.179,chalk)
 }
 arch(D,t,x,Y,z+.084,r+.081,r+.031,chalk)
 t.block(x,y-.111,z+.042,r*2+.414,.132,.239,shade)
 t.block(x,y-.022,z+.073,r*2+.281,.054,.194,chalk)
 if(shutter){
  for(let i=.067;i<h+r-.063;i+=.122){
   const w=sqrt(max(0,r*r-max(0,i-h)**2))
   bar(0,i,.053,2*w,.077,0x717474)
   bar(0,i,.054,2*w,.019,0xaeadad)
  }
  bar(0,0,.064,.065,h+r,white)
 }else{
  const count=bell?8:6,n=bell?10:8
  for(let i=1;i<count;i++)bar((i/count*2-1)*r,0,.056,i===count/2?.049:.023,h,bell?shade:chalk)
  for(let i=1;i<n;i++)bar(0,i*h/n,.059,2*r,i===n/2?.055:.025,bell?shade:white)
  bar(0,h-.031,.067,2*r,.067,chalk)
  for(let k=1;k<10;k++)beam(t,x,Y,z+.127,x+r*cos(k*PI/10),Y+r*sin(k*PI/10),z+.127,.016,bell?shade:white)
  arch(D,t,x,Y,z+.134,r*.484,r*.456,white,12)
 }
}
function roundLight(B,f,y,z,r){
 arch(B,f,0,y,z+.017,r+.17,0,edge,32,true)
 arch(B,f,0,y,z+.027,r+.093,0,white,32,true)
 arch(B,f,0,y,z+.043,r,0,sky,32,true,glass)
 arch(B,f,0,y,z+.055,r*.576,r*.531,white,24,true)
 for(let j=0;j<6;j++){
  const a=PI*j/6,b=cos(a)*r,c=sin(a)*r
  beam(f,-b,y-c,z+.063,b,y+c,z+.063,.02)
 }
}
function entry(B,D,group){
 const f=B.frame(0,0),t=D.frame(0,0)
 const art=panelAtlas(512,{lit:false,brightness:.684})
 const sign=(tag,title,size,tint='#dedacf',text='#302e2b')=>art.plate(tag,tag.startsWith('Welcome')?216:446,size,(c,w,h)=>{
  rect(c,0,0,w,h,tint)
  rect(c,7,7,w-14,h-14,text)
  rect(c,10,10,w-20,h-20,tint)
  title.forEach((line,i)=>{
   const lineHeight=(h-28)/title.length
   ink(c,line,w/2,15+(i+.5)*lineHeight,lineHeight*.8,w-47,text,'bold '+lineHeight*.87+'px Georgia, serif')
  })
 })
 // The upper tablet uses abbreviated modern text to remain readable from
 // the far end of Hull Street. The original church date remains below.
 f.block(0,14.61,.086,4.77,2.713,.193,0x99938b,granite)
 f.block(0,17.32,.081,4.94,.14,.249,gray,granite)
 sign('Signal',['APRIL 18, 1775','TWO LANTERNS','IN THIS STEEPLE','SIGNALED CHARLESTOWN'],239)(f,0,14.708,.212,4.59,2.48)
 sign('Church',['CHRIST  CHURCH   ·   1723'],88)(f,0,6.325,.093,3.35,.632)
 const radius=1.55
 arch(B,f,0,3.46,.047,radius+.242,0,edge)
 arch(B,f,0,3.46,.062,radius+.142,0,white)
 arch(B,f,0,3.46,.084,radius,0,frame)
 arch(B,f,0,3.46,.126,radius-.192,0,sky,24,false,glass)
 for(let i=1;i<14;i++){
  const v=PI*i/14
  beam(t,0,3.46,.157,1.36*cos(v),3.46+1.36*sin(v),.157,.017)
 }
 for(const r of [.44,.89,1.343])arch(D,t,0,3.46,.164,r+.021,r-.021,chalk,24)
 for(const sign of [-1,1]){
  t.block(sign*1.514,.215,.09,.36,3.261,.183,white)
  t.block(sign*1.531,3.349,.125,.551,.228,.267,chalk)
  t.block(sign*1.493,.206,.13,.462,.438,.249,shade)
  t.block(sign*.675,.319,.062,1.338,2.901,.118,0x353d3a)
  for(let j=0;j<3;j++)for(let k=0;k<2;k++){
   const x=sign*(.371+.593*k),y=.466+.923*j
   t.block(x,y,.134,.522,.789,.047,0x222925)
   t.block(x,y+.047,.151,.43,.695,.052,0x414a47)
  }
  t.block(sign*.091,1.418,.18,.079,.334,.061,crown,brass)
  beam(t,sign*.099,1.53,.203,sign*.253,1.53,.223,.028,crown)
  const a=sign*2.739
  t.block(a,2.23,.068,.16,.48,.134,iron)
  t.block(a,2.451,.24,.054,.059,.475,iron)
  t.lathe(a,.403,[[.022,2.59],[.112,2.505],[.253,2.326],[.209,2.284],
   [.161,1.891,0xffc86b,lit],[.19,1.831],[.091,1.811],[.036,1.709]],iron,6)
  for(let i=0;i<6;i++){
   const v=i*PI/3
   beam(t,a+.211*sin(v),2.285,.403+.211*cos(v),a+.16*sin(v),1.86,.403+.16*cos(v),.012,iron)
  }
 }
 t.block(0,3.216,.126,2.76,.263,.167,white)
 for(let i=0;i<3;i++)t.block(0,-.426,.41+.29*i,3.92+i*.22,.731-i*.111,1.129,gray,granite)
 for(const sign of [-1,1]){
  const a=sign*1.913
  for(let j=0;j<3;j++){
   const z=.316+j*.491
   t.block(a,.286-j*.092,z,.043,.926,.043,iron)
  }
  beam(t,a,1.217,.31,a,1.039,1.383,.036,iron)
  // Bulletins on either side of the doors.
  t.block(sign*2.92,.842,.061,1.292,1.099,.135,iron)
 }
 sign('Welcome',['OLD NORTH','CHURCH','SALEM STREET'],123,'#2d3835','#eed196')(t,2.92,.887,.153,1.203,1.01)
 sign('Welcome2',['NORTH END','HISTORIC SITE'],89,'#2d3835','#eed196')(t,-2.92,.887,.153,1.203,1.01)
 art.finish(group,'Salem Street · church tablets')
}

function nave(B,D){
 const f=B.frame(0,0),t=D.frame(0,0)
 const x=-.213,wide=16.747,h=11.841,z=-17.605,len=22.578
 f.block(x,-2.369,z,wide+.157,2.627,len+.116,gray,granite)
 f.block(x,.257,z,wide,h-.257,len,red,clay)
 for(const s of [1,-1]){
  const x=s>0?8.16:-8.586
  const a=B.frame(x,z,0,-s),b=D.frame(x,z,0,-s)
  for(let j=-2;j<=2;j++){
   const k=j*4.213
   light(B,D,a,b,k,1.351,0,1.143,2.318)
   light(B,D,a,b,k,6.654,0,1.143,3.147)
   const p=.433+k
   b.panel(p,-.767,.04,1.214,.724,iron)
   for(let m=-2;m<=2;m++)b.panel(p+m*.209,-.768,.071,.029,.721,gray)
  }
  for(let j=0;j<84;j++)b.block(j*.268-11.134,11.784,.172,.135,.193,.274,chalk)
  const corner=s>0?6.178:-6.372
  light(B,D,f,t,corner,1.271,-6.305,.988,2.475)
  light(B,D,f,t,corner,6.648,-6.305,.988,3.213)
  for(let j of [-1,1]){
   const edgeX=s>0?8.137:-8.567
   const a=f.p(edgeX,11.838,z+len*.502*j),b=f.p(.058,18.387,z+len*.502*j)
   B.poly([a,b,f.p(.054,11.831,z+len*.502*j)],red,clay)
   t.beam([edgeX+s*.258,11.921,z+len*.506*j],[.059,18.64,z+len*.506*j],.165,0x686d6e,7)
  }
  const end=d=>f.p(x+.298*s,11.864,d),peak=d=>f.p(.038,18.541,d)
  const back=z-len*.506,front=z+len*.506
  B.poly([end(back),peak(back),peak(front),end(front)],0x50565b,slate)
 }
 for(const [y,w,value] of [[5.378,.202,edge],[5.577,.064,0xc68164],[11.721,.118,shade],[11.973,.11,chalk]]){
  f.block(x,y,z,wide+.194,w,len+.194,value)
 }
}
function steeple(B,D){
 const f=B.frame(0,0),t=D.frame(0,0)
 const center=-4.146
 f.block(0,-1.283,center,8.437,1.533,8.392,gray,granite)
 f.block(0,.235,center,8.32,24.513,8.3,red,clay)
 for(const y of [5.478,11.727,18.554,24.191]){
  f.block(0,y,center,8.533,.245,8.522,edge,clay)
  t.block(0,y+.212,center,8.57,.064,8.576,0xb96e55)
 }
 for(let i=0;i<4;i++){
  const a=cos(i*PI/2),b=-sin(i*PI/2)
  const face=B.frame(0,center,a,b),trim=D.frame(0,center,a,b)
  if(i!==2)light(B,D,face,trim,0,7.357,4.15,1.146,2.355)
  if(i%2)for(const h of [3.136,15.326])roundLight(D,trim,h,4.158,1.147)
  light(B,D,face,trim,0,19.628,4.154,1.161,2.803,'louver')
  for(let k=0;k<31;k++)trim.block((k-15)*.268,24.62,4.188,.131,.205,.231,white)
 }
 // Wood belfry with open balustrades, quoined corners and a second
 // lantern above the first arched stage.
 const box=(y,w,h,tone)=>f.block(0,y,center,w,h,w,tone)
 for(const [y,w,h,c] of [
  [24.49,8.475,.17,shade],[24.745,8.714,.145,chalk],[24.882,8.913,.184,white],
  [25.044,8.641,.236,shade],[25.26,8.801,.085,white],
  [25.332,5.962,7.741,white],[26.448,6.151,.161,chalk],
  [32.14,6.132,.181,shade],[32.316,6.166,.32,white],[32.622,6.353,.116,chalk],
  [32.779,6.607,.171,white],[32.957,6.294,.131,shade],[33.097,6.413,.136,chalk],
  [33.218,5.995,.409,shade],[33.62,5.547,.196,white],[33.803,5.311,.183,shade]
 ])box(y,w,h,c)
 for(let k=0;k<4;k++){
  const a=cos(k*PI/2),b=-sin(k*PI/2),fac=B.frame(0,center,a,b),det=D.frame(0,center,a,b)
  const balusters=(w,d,h,n,scale)=>{
   const gap=2*w/n
   for(let j=1;j<n;j++){
    const x=j*gap-w
    det.block(x,h,d,.064*scale,.823*scale,.064*scale,white)
    det.lathe(x,d,[[.065*scale,h+.138*scale],[.061*scale,h+.321*scale],[.031*scale,h+.574*scale],
     [.073*scale,h+.665*scale],[.063*scale,h+.714*scale]],white,5)
   }
   det.block(0,h,d,w*2,.106*scale,.24*scale,white)
   det.block(0,h+.813*scale,d,w*2,.113*scale,.25*scale,chalk)
  }
  balusters(3.938,4.019,25.321,29,1.154)
  balusters(2.804,2.904,33.193,21,.976)
  light(B,D,fac,det,0,27.203,2.981,1.047,3.23,'bell')
  det.block(0,31.466,3.076,.282,.442,.18,chalk)
  det.block(0,27.03,3.059,2.693,.084,.254,white)
  det.block(0,26.922,3.031,2.502,.109,.189,shade)
  for(let j=0;j<17;j++)det.block((j-8)*.352,32.741,3.122,.148,.119,.217,white)
  for(const dir of [-1,1]){
   det.block(dir*1.693,26.635,3.028,.296,5.468,.148,shade)
   det.block(dir*1.694,26.571,3.109,.286,5.671,.125,chalk)
   for(const h of [26.67,31.922])det.block(dir*1.697,h,3.113,.506,.183,.201,white)
   for(let j=0;j<15;j++){
    const y=26.609+j*.364
    det.block(dir*(j%2?2.748:2.593),y,3,.504+(j%2?0:.297),.333,.121,j%2?white:chalk)
   }
  }
  // Each corner is drawn once.
  for(const [x,y,z,scale] of [[4.012,25.328,4.011,1],[2.863,33.241,2.873,.607]]){
   fac.block(x,y,z,.49*scale,1.238*scale,.49*scale,white)
   det.block(x,y+1.198*scale,z,.617*scale,.132*scale,.617*scale,chalk)
   const profile=[[.232,1.286],[.134,1.645],[.237,1.902],[.213,2.015],[.152,2.079],[.093,2.133],[.116,2.217],[.028,2.473]]
   fac.lathe(x,z,profile.map(([r,v])=>[r*scale,y+v*scale]),white,8)
  }
 }
 // Flat octagon faces look down the main axes. Offset the ring vertices
 // by half a segment to align them with the arched shutters.
 const oct=B.frame(0,center,cos(PI/8),sin(PI/8))
 oct.lathe(0,0,[[2.637,33.955],[2.483,34.304],[2.124,34.59],[2.126,34.773],
  [1.932,34.984],[1.932,38.644],[2.01,38.761],[2.101,38.92],[2.108,39.117],
  [1.957,39.222,shade],[1.695,39.735],[1.52,40.057],[1.347,40.146,shade],
  [1.342,40.503],[1.452,40.687],[1.211,40.752],[.113,55.136],[.204,55.344],[.087,55.703]],white,8)
 for(let i=0;i<8;i++){
  const a=cos(i*PI/4),b=-sin(i*PI/4)
  const q=B.frame(0,center,a,b),v=D.frame(0,center,a,b)
  light(B,D,q,v,0,35.472,1.788,.398,2.168,'louver')
  v.block(.689,35.014,1.775,.136,3.614,.124,chalk)
  beam(v,.461,40.727,1.12,.039,55.132,.113,.032,chalk)
  for(let k=1;k<=15;k++)v.block(0,40.779+k*.854,1.121-.06*k,.917-.042*k,.032,.054,shade)
 }
 // The copper swallowtail and its turned balls above the spire.
 f.lathe(0,center,[[.041,55.595],[.154,55.691],[.291,55.926],[.273,56.115],
  [.153,56.326],[.054,56.411],[.046,57.941],[.109,58.083],[.05,58.218]],crown,12,brass)
 const point=(a,h)=>t.p(a,h,center)
 D.poly([point(0,57.187),point(1.797,57.088),point(1.323,57.402),point(0,57.402)],crown,brass)
 D.poly([point(0,57.402),point(1.323,57.402),point(1.934,57.86),point(0,57.76)],crown,brass)
}
export function oldNorth(B,D,details){
 nave(B,D)
 steeple(B,D)
 entry(B,D,details)
}
