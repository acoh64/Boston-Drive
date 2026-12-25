import * as T from 'three'
import {batch,dice} from './architectural.js'
import {site,areaDetail,shrub} from './publicWorks.js'
import {panelAtlas,ink,rect} from './panels.js'
import {lamp} from './spans.js'
const {PI,floor,abs,ceil,cos,sin,hypot,min,max}=Math
const cream=0xc3bfb6,stone=0x998e76,steel=0x8f9389,cap=0xaea99c,green=0x275447,yellow=0xedb147
function posts(art){
 return art.plate('picket',443,136,c=>{
  const iron=c.createLinearGradient(0,0,0,136)
  iron.addColorStop(0,'#23614a');iron.addColorStop(1,'#263b32')
  for(let i=0;i<26;i++){
   const n=17*i+3
   rect(c,n,4,3.1,129,iron)
   rect(c,n,4,.82,129,'#547e70')
  }
  for(let i of [31,55,111]){
   rect(c,0,i,443,5,'#20463e');rect(c,0,i,443,1.7,'#346655')
  }
 })
}
// The double outward-returning head and finned plinth are particularly
// visible above the traffic, along the Back Street retaining walls.
function parkLamp(B,g,scene,p,dual,network=false){
 const {x,z,dx,dz}=p,h=g.height(x,z),f=B.frame(x,z,dx,dz,h)
 f.lathe(0,0,[[.322,-.23],[.321,.127],[.241,.176],[.189,.922],[.141,1.041],[.105,1.087],[.073,9.518],[.104,9.614],[.061,9.727],[0,9.792]],green,8)
 for(let i=0;i<4;i++){
  const t=i*PI/2
  f.beam([.277*cos(t),.126,.277*sin(t)],[.176*cos(t),.878,.176*sin(t)],.038,green,4)
 }
 if(network){
  f.block(0,4.173,.094,.522,1.076,.45,0x496458)
  f.block(0,10.021,0,.109,1.133,.109,0x6b756e)
  f.block(0,10.818,0,.226,1.343,.256,metalGray)
 }
 for(const s of dual?[1,-1]:[1]){
  let y=6.961,d=0
  for(let i=1;i<=7;i++){
   const t=i*PI/14,Y=6.961+1.993*sin(t),D=-s*2.86*(1-cos(t))
   f.beam([0,y,d],[0,Y,D],.067,green,6)
   y=Y;d=D
  }
  f.beam([0,8.948,d],[0,8.948,d-s*.872],.061,green,6)
  f.block(0,8.891,d-.687*s,.437,.188,1.091,metalGray)
  f.block(0,8.812,d-.728*s,.394,.101,.974,0xffedca,16)
  lamp(scene,f.p(0,8.682,d-.732*s),1.31,0xffdeaa,h)
 }
}
const metalGray=0x6d796e
function warning(art,text){
 return art.plate('limit'+text,195,195,c=>{
  c.save();c.translate(97.5,97.5);c.rotate(PI/4)
  for(const [r,t] of [[70,'#e8aa3d'],[66,'#161c1c'],[62,'#ffb536']])rect(c,-r,-r,2*r,2*r,t,7)
  c.restore()
  for(const s of [-1,1]){
   c.save();c.translate(97.5,97.5);c.scale(1,s)
   c.beginPath();c.moveTo(-27,52);c.lineTo(0,79);c.lineTo(27,52);c.fillStyle='#181c16';c.fill()
   rect(c,-10,33,20,21,'#191e18');c.restore()
  }
  ink(c,text,97,100,42,136,'#161b17')
 })
}
function clearance(scene,B,g,q,art,d,s){
 const w=q.path.width?.(d)??q.w
 const {x,z,dx,dz}=q.path.sample(d,s*(w+.201),4)
 const f=B.frame(x,z,-dz,dx,g.height(x,z))
 f.block(0,-.175,0,.064,3.483,.072,0xa2a79d)
 f.block(0,2.016,.021,.082,1.523,.032,metalGray)
 const h=q.high<3.1?'10′–0″':q.high<3.4?'11′–0″':q.high<3.6?'11′–6″':'12′–0″'
 warning(art,h)(f,0,2.039,.065,1.324,1.324,0xffffff,1.14)
}
function motorwaySign(art,first,second,detail,right=false){
 return art.plate([first,second,detail].join(),477,214,c=>{
  rect(c,0,0,477,214,'#264038',11)
  rect(c,3,3,471,208,'#f5f5e6',9)
  rect(c,9,9,459,196,'#006648',7)
  ink(c,first,238,51,57,415,'#fffcf0','600')
  ink(c,second,238,113,51,412,'#fffef5','600')
  if(detail)ink(c,detail,238,175,37,409,'#fffef5','600')
  else for(const a of right?[361]:[102,369]){
   c.save();c.translate(a,171);c.rotate(right?PI*1.268:0)
   rect(c,-7,-22,14,31,'#fbf9f0')
   c.beginPath();c.moveTo(-23,0);c.lineTo(0,23);c.lineTo(23,0);c.closePath();c.fillStyle='#fbf9f0';c.fill()
   c.restore()
  }
 })
}
function boards({B,g,art},a,d,text,side=false){
 const {x,z,dx,dz}=a.sample(d,0,3.4)
 const h=g.height(x,z),f=B.frame(x,z,-dz,dx,h),w=a.width(d)+.996
 for(let i of side?[1]:[-1,1]){
  const k=(side?w+2.11:w)*i
  f.block(k,-.612,0,.799,1.132,.93,0x989488,5)
  f.lathe(k,0,[[.274,.498],[.277,.743],[.178,.828],[.154,7.344],[.167,7.499],[0,7.515]],steel,10)
 }
 const m=w+(side?2.11:0),l=side?-.458*w:-w
 for(let s of [-1,1])for(const t of [-1,1])f.beam([l,6.217+t*.422,s*.258],[m,6.217+t*.422,s*.258],.064,steel,7)
 for(let i=0;i<12;i++){
  const x=l+(m-l)*i/12
  f.beam([x,6.634,.173],[x+(m-l)/12,5.804,-.155],.051,steel)
  f.beam([x,5.804,.173],[x+(m-l)/12,6.634,-.155],.047,steel)
 }
 text.forEach((t,i)=>{
  const a=text.length===1?side?w*.586:0:3.141*(i?1:-1),s=text.length===1?6.803:6.068
  f.block(a,4.985,.436,s,2.784,.119,0x626f69,6)
  motorwaySign(art,...t)(f,a,4.989,.501,s-.027,2.768,0xffffff,1.17)
  for(let l of [-1,1]){
   f.block(a+l*1.836,4.932,1.212,.058,.064,1.711,steel)
   f.block(a+l*1.836,4.929,1.983,.519,.151,.279,metalGray)
   f.block(a+l*1.836,5.07,1.951,.463,.085,.213,0xfff1d9,16)
  }
 })
}
// Pick a side of a through lane, and follow the bends with a W-beam,
// retaining wall, or an open steel fence as appropriate.
function edge(ctx,a,d,D,u,v,style,height=.884){
 const {B,g,wire}=ctx
 const b=a.sample(d,u,4.8),c=a.sample(D,v,4.8),x=(b.x+c.x)*.5,z=(b.z+c.z)*.5
 const n=hypot(c.x-b.x,c.z-b.z)
 if(n<.12||n>9.7)return
 const t=(c.x-b.x)/n,s=(c.z-b.z)/n,h=g.height(b.x,b.z),H=g.height(c.x,c.z)
 const f=B.frame(x,z,t,s,(h+H)*.5)
 function span(l,r,y,Y,col,tex=0,shade=1){
  const p=(i,u,k)=>f.p(i*(n+.032)/2,k+.5*i*(H-h),u)
  B.poly([p(-1,l,y),p(1,l,y),p(1,r,Y),p(-1,r,Y)],col,tex,[0,y,n*.372,y,n*.372,Y,0,Y],shade)
 }
 function capBeam(w,y,h,c,t){
  span(-w,-w,y,y+h,c,t,.844)
  span(w,w,y,y+h,c,t)
  span(-w,w,y+h,y+h,c)
 }
 g.parkway.bar(b,c,style==='steel'?.16:.241)
 if(style==='steel'){
  f.block(-n*.48,-.159,0,.15,.989,.169,steel)
  if(n>3.766)f.block(0,-.083,0,.125,.904,.146,steel)
  for(const e of [-1,1]){
   span(.126*e,.216*e,.398,.493,steel,0,.694)
   span(.216*e,.129*e,.493,.611,cap)
   span(.129*e,.224*e,.611,.712,steel,0,.764)
   span(.224*e,.132*e,.712,.824,cream)
  }
  span(-.139,.139,.824,.827,cap)
  if(floor(d/5)%4===2)f.block(0,.807,0,.056,.122,.109,yellow,32)
 }else if(style==='jersey'){
  capBeam(.348,-.092,.336,stone)
  for(const e of [-1,1])span(.348*e,.179*e,.222,.523,cap,4)
  capBeam(.183,.518,.369,cap,4)
  if(floor(d/4)%3===0)f.block(-n*.4,.881,0,.1,.093,.092,yellow,32)
 }else{
  const w=style==='garden'?.274:.189
  capBeam(w,-.227,height+.223,style==='garden'?stone:cap,5)
  capBeam(w+.051,height-.052,.081,cream,4)
  const high=style==='garden'?.941:1.079
  const p=(i,y)=>f.p(i*n/2,y+.5*i*(H-h),0)
  wire.face([p(-1,height),p(1,height),p(1,height+high),p(-1,height+high)],0xffffff)
  f.block(-n*.499,height-.172-.5*(H-h),0,.087,high+.256,.096,green)
  f.block(-n*.499,height+high+.047-.5*(H-h),0,.136,.047,.122,green)
  span(-.042,.046,height+high+.018,height+high+.018,green)
 }
}
function patch(B,g,a,d,D,u,v,w,W,tone,r){
 const l=a.sample(d,u,4.8),m=a.sample(D,v,4.8)
 function pt(t,offset,dy=.021){
  const x=t.x-offset*t.dz,z=t.z+offset*t.dx
  return [x,g.height(x,z)+dy,z]
 }
 B.poly([pt(l,-w),pt(m,-W),pt(m,W),pt(l,w)],tone,4,[0,0,(D-d)/3,0,(D-d)/3,1.4,0,1.4])
 // Sparse clusters around the posts and broken concrete shoulders.
 const n=min(27,Math.floor((D-d)*w*3.1))
 for(let i=0;i<n;i++){
  const t=r(),k=r()*2-1,q=a.sample(d+(D-d)*t,u+(v-u)*t+k*(w+(W-w)*t),3)
  const x=q.x,z=q.z,y=g.height(x,z)
  const h=.061+r()**1.7*.446,direction=r()*6.28
  for(let j=0;j<4;j++){
   const u=.098*cos(direction+j*1.571),v=.098*sin(direction+j*1.571)
   B.poly([[x-u,y-.052,z-v],[x+u,y-.052,z+v],[x+u*.86,y+h*(.7+.6*r()),z+v*.866]],r()>.35?0x92924b:0x727946,0,null,[.51,.67,1.57])
  }
 }
}


// Most poles and fences stand a few inches outside of the edge line.
// Omit individual panels where paths, ramps or side roads break the run.
export function parkwayArt(scene,g,mat){
 const pk=g.parkway
 if(!pk)return
 const {wb,eb,ne}=pk,art=panelAtlas(1024,{lit:true}),wire=posts(art)
 const r=dice(185592),S=site(null,g,0,0)
 function good(a,q,side=.283,median=false){
  const {x,z}=q,s=g.nearest(x,z,t=>(!t.bridge||abs(t.bridge.height(x,z)-g.height(x,z))<2.36)&&(!t.road.parkway||!median&&t.road.parkway.dir!==a.dir))
  if(s&&s.d<s.s.w+side)return false
  const p=g.esplanade?.path(x,z,4)
  if(p&&hypot(p.x-x,p.z-z)<p.w+side)return false
  return !g.water.contains(x,z)
 }
 const boardsAt=[
  [wb,285,[['Storrow Dr','West'],['Govt Center','Kendall Sq','½ MILE']]],
  [wb,1043,[['Back Bay','Copley Sq','¼ MILE']]],
  [wb,1297,[['Storrow Dr','West'],['Back Bay','Copley Sq',null,true]]],
  [wb,2078,[['Kenmore Sq','Fenway','½ MILE']]],
  [wb,2658,[['Soldiers Field Rd','Newton'],['Kenmore Sq','Fenway',null,true]]],
  [wb,3174,[['Boston Univ','Cambridge','¾ MILE']]],
  [wb,4456,[['Soldiers Field Rd','Newton'],['Cambridge','Brookline',null,true]]],
  [eb,566,[['Kenmore Sq','Fenway','½ MILE']]],
  [eb,1210,[['Storrow Dr','East'],['Kenmore Sq','Fenway',null,true]]],
  [eb,1841,[['Back Bay','Copley Sq','½ MILE']]],
  [eb,2574,[['Storrow Dr','East'],['Back Bay','Copley Sq',null,true]]],
  [ne,171,[['Storrow Dr','East'],['Govt Center','Kendall Sq',null,true]]],
  [ne,1051,[['North Station','Leverett Circle']]]
 ]
 for(const a of [wb,eb,ne]){
  const start=a===wb?209:a===eb?36:32,end=a===wb?4702:a===eb?2771:1151
  let nextPole=start+37
  for(let section=start;section<end;section+=358){
   const B=batch(T,mat),ctx={g,B,wire,art},group=new T.Group()
   const stop=min(section+358,end),count=ceil((stop-section)/4.625)
   for(let i=0;i<count;i++){
    const d=section+(stop-section)*i/count,D=section+(stop-section)*(i+1)/count
    const mid=(d+D)*.5,w=a.width(d),W=a.width(D),h=(w+W)*.5
    if(a===eb&&d>1466&&d<1671)continue
    const median=a===wb&&(mid>454&&mid<1326||mid>1946&&mid<2700||mid>3338)
    if(median){
     const other=d<1500?ne:eb
     function gap(k){
      const t=a.sample(k),q=other.project(t.x,t.z)
      return min(8.916,max(a.width(k)-.2,.5*(q.distance+a.width(k)-other.width(q.d))))
     }
     const u=-gap(d),v=-gap(D),m=(u+v)*.5
     const check=good(a,a.sample(mid,m),.286,true)
     if(check&&abs(u-v)<1.54){
      const style=d<1500?'picket':'steel'
      edge(ctx,a,d,D,u,v,style,.304)
      if(style==='steel'){
       patch(B,g,a,d,D,u,v,max(.244,-u-w+.119),max(.244,-v-W+.119),0x828144,r)
      }
     }
    }else if(a===wb&&(mid>1399&&mid<1909||mid>2721&&mid<3332)||a!==wb&&(a===ne&&mid>459&&mid<842||a===eb&&mid>1376&&mid<2013)){
     const q=a.sample(mid,-h-.663)
     if(good(a,q,.985))edge(ctx,a,d,D,-w-.538,-W-.538,'steel')
    }
    const wall=a===eb&&(mid>665&&mid<1363||mid>2037&&mid<2691)
    const garden=a===wb&&mid>275&&mid<4620,iron=garden||a===ne
    const sp=wall?2.51:iron?.694:.525,k=h+sp
    const q=a.sample(mid,k)
    const clear=good(a,q,.821)
    if(clear&&!(a===wb&&mid>3283&&mid<3430)){
     const style=wall?'garden':iron?'picket':'steel'
     edge(ctx,a,d,D,w+sp,W+sp,style,wall?1.046:garden?.119:.339)
     if(wall){
      patch(B,g,a,d,D,w+1.312,W+1.312,1.348,1.348,0x82834d,r)
      for(let j=0;j<2;j++){
       const t=a.sample(mid+(j-.5)*2.16,k+.55+r()*.557)
       if(!good(a,t,1.022))continue
       const f=B.frame(t.x,t.z,t.dx,t.dz,g.height(t.x,t.z))
       shrub(B,f,0,.095,0,3.342+r(),2.791+r()*1.971,r()>.5?0x566837:0x50682e,d*.22,5)
       if(r()>.72)S.tree(t.x,t.z,.63+r()*.246,0x9ba44e)
      }
     }
    }
    if(mid>=nextPole){
     const p=a.sample(mid,h+(wall?1.644:1.171),4.1)
     if(good(a,p,.601)&&!pk.low.some(b=>hypot(p.x-b.x,p.z-b.z)<11)&&!boardsAt.some(b=>b[0]===a&&abs(b[1]-mid)<9)){
      parkLamp(B,g,scene,p,false,r()>.882)
      g.addPost(p.x,p.z,.246)
      nextPole=mid+34+r()*7
     }
    }
   }
   for(const [s,d,n] of boardsAt)if(a===s&&d>=section&&d<stop)boards(ctx,a,d,n,n.length===1)
   for(const t of pk.low){
    if(t.path!==a)continue
    const k=t.d-66
    if(k>=section&&k<stop)for(const i of [-1,1])clearance(scene,B,g,t,art,k,i)
   }
   const p=a.sample((section+stop)*.5)
   group.add(B.mesh('Storrow Drive · parkway'))
   areaDetail(scene,'Parkway · railings, lights & overheads',p.x,p.z,585,group)
  }
 }
 art.finish(scene,'Storrow Drive · DCR signs & ironwork')
}
