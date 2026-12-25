import * as T from 'three'
import {batch,dice} from '../architectural.js'
import {staticTexture} from '../staticBuffers.js'
import {nightMix} from '../nightState.js'
import {ink,rect,panelAtlas} from '../panels.js'
import {type} from './redSign.js'
import {instanceSet} from '../gardenBeds.js'

// World axes at home plate. First base is east, third is north. Distances
// and collision planes share a single list, including the Triangle.
export const plate=[-1873.947,4.376,862.76]
export const wall=[
 [0,-94.488,11.278],[69.494,-92.277,5.182],[71.563,-89.851,5.182],
 [102.781,-76.328,5.182],[97.055,-64.847,1.524],[114.887,-14.77,1.524],
 [108.76,-6.27,1.402],[92.05,0,1.19]
]
const green=0x336651,dark=0x194438,steel=0x3b7061,light=0x57917a,navy=0x1b3243,chalk=0xf7f3e4,foul=0xffc331
const {cos,sin,hypot,max,min,abs,PI,floor,round,atan2,sqrt}=Math
const foulLine=[[-1.692,-94.481],[-1.41,-59.497],[-15.322,-44.832],[-16.277,.376],[-14.133,8.453],[-8.994,14.057],[0,16.632],[36.548,13.361],[69.893,1.54],[92.05,0]]
const rear=[[-28.2,-92.681],[-29.13,-75.385],[-44.466,-52.267],[-47.42,2.53],[-41.271,24.631],[-24.226,40.523],[3.419,47.641],[44.437,40.732],[80.502,29.13],[102.937,21.13]]
const bleachers=[[0,-101],[69.41,-98.277],[77.299,-97.41],[116.025,-94.474],[126.517,-84.93],[149.147,-25.149],[141.142,-5.422],[102.95,21.13]]
function between(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
function edge(a,b){return hypot(b[0]-a[0],b[1]-a[1])}
function axis(B,a,b,Y=0){
 const w=edge(a,b)
 return B.frame(a[0],a[1],(b[0]-a[0])/w,(b[1]-a[1])/w,Y)
}
function surface(B,a,b,c,d,h,H,tone,tile=0,m=1){
 const width=edge(a,b),len=edge(a,d)
 B.poly([[a[0],h,a[1]],[b[0],h,b[1]],[c[0],H,c[1]],[d[0],H,d[1]]],tone,tile,[0,0,width*.39,0,width*.39,len*.39,0,len*.39],m)
}
function floodlit(m,power=.615){
 const old=m.onBeforeCompile
 m.onBeforeCompile=function(s,r){
  old.call(this,s,r)
  s.uniforms.uParkNight=nightMix
  s.fragmentShader='uniform float uParkNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=uParkNight*diffuseColor.rgb*vec3(.898,1.,.965)*${power.toFixed(3)}
    *(.819+.181*dot(normalize(normal),mat3(viewMatrix)*vec3(.02,.96,.24)));
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=> 'Fenway · park lights '+power
 return m
}
function pitch(group){
 // Paint the warning track, turf pattern and dirt from the actual fence
 // line. Geometry near the batter provides the small, distinct features.
 const el=document.createElement('canvas'),n=2048
 el.width=el.height=n
 const c=el.getContext('2d'),rand=dice(1976)
 const X=-20,Z=-105,S=140
 function path(points){
  c.beginPath()
  for(const [x,z]of points)c.lineTo(x,z)
  c.closePath()
 }
 function line(p,q,w,tint){
  c.beginPath();c.moveTo(...p);c.lineTo(...q);c.lineWidth=w;c.strokeStyle=tint;c.stroke()
 }
 function disc(x,z,r,tint){
  c.beginPath();c.arc(x,z,r,0,2*PI);c.fillStyle=tint;c.fill()
 }
 function surface(pts,tint){path(pts);c.fillStyle=tint;c.fill()}
 const rim=[...foulLine,...wall.slice().reverse()]
 c.scale(n/S,n/S);c.translate(-X,-Z)
 rect(c,X,Z,S,S,'#855340')
 path(rim);c.fillStyle='#995d40';c.fill()
 c.lineWidth=6.7;c.lineJoin='round';c.strokeStyle='#935337';c.stroke()
 c.save();c.clip()
 rect(c,X,Z,S,S,'#498037')
 c.save();c.rotate(PI/4)
 for(let i=-20;i<=20;i++){
  rect(c,5*i,-144,5,297,i%2?'#8baf443b':'#295d2430')
  rect(c,-148,5*i,324,5,i%2?'#98a06625':'#22511f20')
 }
 c.restore()
 const soil='#ad6740',sand='#bf7e52',base=27.432,u=13.04
 c.beginPath();c.arc(u,-u,29.055,-2.195,.623);c.lineTo(-3.944,3.86);c.closePath();c.fillStyle=soil;c.fill()
 line([-2.92,3.5],[base+8.41,3.5],2.33,'#659344')
 const turf=[[1.245,-1.229],[base-1.23,-1.229],[base-1.23,-base+1.22],[1.245,-base+1.22]]
 surface(turf,'#4d862d')
 c.save();c.clip()
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)rect(c,1.216+3.13*i,-1.2-3.13*(j+1),3.13,3.13,(i+j)%2?'#608f32':'#47812b')
 c.restore()
 c.lineWidth=7.25;c.strokeStyle='#9d6142';path(rim);c.stroke()
 c.lineWidth=.281;c.strokeStyle='#723e29';c.stroke()
 for(let i=0;i<4;i++){
  const x=i===0||i===3?0:base,z=i<2?0:-base
  disc(x,z,i===0?4.055:3.45,soil);disc(x,z,i===0?1.909:1.58,sand)
  for(let j=0;j<731;j++){
   const t=rand()*PI*2,d=sqrt(rand())*2.369
   rect(c,x+sin(t)*d,z+cos(t)*d,.077,.051,rand()<.46?'#60271c4a':'#e9c49847')
  }
 }
 line([-3,0],[32,0],2.16,soil);line([0,3],[0,-32],2.16,soil)
 disc(u,-u,2.822,'#805037')
 for(const s of [1,-1]){
  const x=s===1?-8.261:26.058,z=s===1?-26.058:8.261
  line([x,z],s===1?[x,z-4.86]:[x+4.86,z],.087,'#f8f0dc')
  line([x,z],[x-.821,z+.821],.087,'#f8f0dc')
 }
 line([13.716,1.003],[26.838,1.003],.103,'#f6f3e3')
 for(const [a,b]of [[0,-94.49],[92.05,0]])line([0,0],[a,b],.142,'#fff9ea')
 for(let k=0;k<48000;k++){
  const x=X+rand()*S,z=Z+rand()*S
  rect(c,x,z,.048+rand()*.153,.041+rand()*.105,rand()>.5?'#b3bc7b25':'#362b192f')
 }
 c.restore()
 const map=staticTexture(new T.CanvasTexture(el))
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=12
 const geo=new T.BufferGeometry()
 const points=rim.map(([x,z])=>new T.Vector2(x,z))
 const t=T.ShapeUtils.triangulateShape(points,[])
 geo.setAttribute('position',new T.Float32BufferAttribute(rim.flatMap(([x,z])=>[x,0,z]),3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(rim.flatMap(([x,z])=>[(x-X)/S,1-(z-Z)/S]),2))
 geo.setIndex(t.flatMap(([a,b,c])=>[c,b,a]));geo.computeVertexNormals()
 const m=new T.Mesh(geo,floodlit(new T.MeshLambertMaterial({map,side:T.DoubleSide}),.845))
 m.name='Fenway · field grass, dirt & warning track'
 m.receiveShadow=true;group.add(m)
}
function diamond(B){
 const f=B.frame(0,0),b=B.frame(0,0,Math.SQRT1_2,Math.SQRT1_2)
 const x=13.04
 f.lathe(x,-x,[[2.813,.002],[2.775,.022,0x9e5e41],[1.45,.237],[1.142,.291],[.58,.307,0xc38155],[0,.307]],0xb9673c,42,4)
 b.block(0,.307,-18.515,.612,.022,.156,chalk,4)
 for(const [a,z] of [[27.201,-.232],[.232,-27.201],[27.432,-27.432]]){
  f.block(a,.003,z,.453,.064,.453,0xf1e8d0,4)
  f.block(a,.065,z,.423,.014,.431,0xfff7ec)
 }
 for(const s of [-1,1]){
  for(const k of [.361,1.554])b.block(s*k,.007,-.222,.048,.009,1.81,0xede4ca,4)
  for(const k of [-1.096,.677])b.block(.957*s,.007,k,1.181,.008,.046,0xede4ca,4)
  B.poly([b.p(0,.024,0),b.p(.216*s,.024,-.216),b.p(0,.024,-.216)],chalk)
 }
 b.block(0,.011,-.324,.432,.016,.216,chalk,4)
 // Two on-deck circles.
 for(const [a,z] of [[-12.74,-6.92],[5.53,12.7]]){
  f.lathe(a,z,[[1.485,.007],[1.42,.009,chalk],[0,.009,navy]],navy,27)
  for(const k of [-.197,.197]){
   f.block(a+k,.01,z,.336,.013,1.122,0xc52c35)
   f.block(a+k+.121,.01,z+.575,.544,.011,.295,0xb72834)
  }
 }
}
function pennant(f,x,y,z,B,color,flip){
 const h=flip?-.41:.41
 for(let i=0;i<5;i++){
  const a=i*.721,b=a+.73
  const p=(d,u)=>f.p(x+d,y+u-.061*d+.127*sin(d*2.259),z+sin(d*2.1)*h)
  B.poly([p(a,0),p(b,0),p(b,1.793),p(a,1.793)],color,4)
 }
}
function monster(B,art){
 const end=wall[1],len=edge(wall[0],end)
 const f=axis(B,wall[0],end)
 // Keep the original fence line. Recess the structure behind the cladding
 // so the two faces still separate at the press box's viewing distance.
 f.block(len*.5-.844,-1.548,-.391,len+1.724,12.797,.491,0x42735b,4)
 for(let a=-1.567;a<len;a+=1.646){
  f.panel(a+.84,.07,-.018,1.617,10.995,0x4b775e,4,.939+.042*cos(4.68*a))
  f.block(a,.044,.019,.024,11.144,.048,0x325642)
 }
 f.block(len*.5-.844,11.147,-.021,len+1.74,.131,.391,0x536a4f)
 f.block(len*.5-.844,11.254,.02,len+1.742,.051,.293,0xffca47,32)
 f.block(len*.5-.844,11.114,-3.572,len+1.723,.283,6.816,steel)
 for(let j=0;j<4;j++){
  f.block(len*.5-.84,11.349+j*.587,-.717-j*1.239,len+1.761,.113,1.37,0x988e81,4)
  f.block(len*.5-.84,11.349+j*.587,-1.361-j*1.239,len+1.761,.625,.114,dark)
  f.block(len*.5-.84,12.316+j*.587,-.176-j*1.239,len+1.761,.12,.4,steel)
  for(let i=-1;i<len;i+=2.49)f.block(i,11.343+j*.587,-.161-j*1.239,.041,1.061,.062,dark)
 }
 // A hollow reveal around each inset leaves no solid box just behind
 // the paint. A few mm of clearance used to lose entire rows of scores
 // to the depth buffer as the camera moved at the other end of the field.
 function surround(x,y,w,h,rail,color){
  for(const s of [-1,1]){
   f.block(x+s*(w+rail)*.5,y,.092,rail,h,.224,color)
   f.block(x,y+(s===1?h:-rail),.092,w+2*rail,rail,.224,color)
  }
 }
 const board=art.plate('The hand-operated board',1410,222,(c,w,h)=>{
  rect(c,0,0,w,h,'#264838')
  const ivory='#ffefcf',yellow='#edd353'
  const paint=['#264838','#2c4d3f','#234634','#2a483c','#204333']
  for(let j=0;j<2;j++){
   const a=j*705
   rect(c,a,2,3,212,ivory)
   if(j===0){
    for(let k=0;k<=12;k++){
     const x=219+k*39
     if(k<12)ink(c,k<9?k+1:'RHE'[k-9],x,31,27,38,ivory,'700')
     rect(c,x-20,9,1.81,137,ivory)
    }
    for(const [i,t,n]of [[0,'NEW YORK','010020000360'],[1,'BOSTON','10200010 480']]){
     const y=i*45+74
     ink(c,t,a+14,y,28,182,ivory,'900','left')
     // Slide-in number plates, each with a top lip and a little sun fade.
     for(let k=0;k<12;k++){
      const x=219+k*39
      rect(c,x-17,y-20,34,40,'#102c20')
      rect(c,x-16,y-18,32,37,paint[(k*3+i*7)%paint.length])
      rect(c,x-16,y-19,32,1,'#668776')
      ink(c,n[k],x,y,31,32,k>=9?yellow:ivory,'900')
     }
    }
    for(const y of [51,96,141])rect(c,8,y,684,2,ivory)
    for(let i=0;i<3;i++){
     ink(c,['BALL','STRIKE','OUT'][i],63+i*231,175,24,93,ivory,'bold')
     for(let n=0;n<(i===0?3:2);n++){
      for(const [r,col]of [[13,'#133222'],[11,n===0?'#ffcb34':'#142619'],[7,n===0?'#ffe481':'#1c3025']]){
       c.beginPath();c.arc(129+i*231+n*34,174,r,0,PI*2);c.fillStyle=col;c.fill()
      }
     }
    }
   }else{
    ink(c,'AMERICAN   LEAGUE',a+169,23,23,301,ivory,'700')
    ink(c,'NATIONAL   LEAGUE',a+521,23,23,310,ivory,'700')
    for(let k=0;k<8;k++){
     const x=a+23+(k%2)*352,y=65+floor(k/2)*41
     ink(c,['BAL  3     SEA   5','ATL   3     LAD   4','DET  1     CHI   1','STL   2     CIN   0','MIN  7     TB    5','PHI   3     MIL   4','CLE  4     TEX   3','NYM  2     ARI   4'][k],x,y,29,267,ivory,'800','left')
     ink(c,k<4?'F':String(k),x+309,y,28,38,yellow)
     rect(c,x-16,y+19,344,1.38,ivory)
    }
    rect(c,a+350,9,2.3,198,ivory)
   }
  }
 })
 surround(24,1.066,32.6,5.125,.126,dark)
 board(f,24,1.066,.166,32.6,5.125)
 type(art,'3 1 0','#fffcea','bold',153,73)(f,2.31,1.522,.122,2.734,1.015)
 type(art,'3 7 9','#fffcea','bold',153,73)(f,65.506,1.677,.117,2.645,.963)
 type(art,'F E N W A Y   P A R K','#fff4d4','bold 48px Georgia',644,68)(f,26.121,7.802,.136,17.341,1.595)
 type(art,'B O S T O N','#fffbe5','bold',367,61)(f,48.699,7.421,.136,9.885,1.557)
 for(const x of [41.904,42.432])f.block(x,3.867,.221,.067,7.411,.075,green)
 for(let i=0;i<26;i++)f.block(42.163,4.068+i*.277,.223,.53,.038,.081,0x739379)
 surround(56.063,.162,2.59,4.711,.092,0x295540)
 f.panel(56.063,.162,.166,2.59,4.711,0x416b50,4)
 for(const x of [1.73,20,41.89,63.124]){
  f.block(x,12,-5.483,.158,9.746,.166,0xe6e3df)
  pennant(f,x,19.766,-5.483,B,x<8?0xbe3335:x<60?navy:chalk,x>28)
 }
 for(const [i,p]of wall.entries()){
  if(i===0)continue
  const a=wall[i-1],w=edge(a,p),h=a[2]
  if(i>1){
   const f=axis(B,a,p)
   f.block(w*.5,-1.914,-.143,w+.096,h+1.903,.313,i<5?0x36654f:green,4)
   f.block(w*.5,h-.061,.017,w+.147,.086,.166,0xfac542,32)
   for(let x=.014;x<w-.055;x+=1.39)f.panel(x,.02,.019,.026,h-.104,dark)
   if(i===2||i===4||i===6)type(art,i===2?'379':i===4?'420':'380','#fffceb','bold',144,63)(f,i===2?w-.916:i===4?1.32:w*.583,i===6?.393:2.777,.056,1.77,.773)
   if(i===3){
    f.block(w*.5,5.1,-.772,w,6.059,1.334,dark,7)
    type(art,'390','#fffceb','bold',144,63)(f,w*.411,2.854,.054,1.99,.808)
   }
  }
 }
 for(const [i,x,z,h,H]of [[0,...wall[0],19.271],[1,...wall.at(-1),14.53]]){
  const F=B.frame(x,z,1-i,-i)
  F.lathe(0,0,[[.108,0],[.087,H],[0,H]],foul,8)
  for(let j=0;j<3;j++)F.block(.211+j*.267,h,0,.036,H-h,.046,0xffc32f)
  for(let y=h;y<H;y+=.377)F.block(.37,y,0,.77,.037,.046,foul)
 }
}

function dugout(B,art,f,w){
 f.block(w/2,.312,-1.8,w,2.384,.177,0x182422)
 f.block(w/2,2.421,-.76,w,.217,3.731,green)
 f.block(w/2,2.417,1.081,w,.345,.25,steel)
 for(let j=0;j<3;j++)type(art,'B O S T O N     R E D     S O X','#fffdea','900',352,46)(f,(j+.5)*w/3,2.426,1.226,w*.24,.291)
 f.block(w/2,1.384,.907,w,.109,.138,green)
 f.block(w/2,.682,-1.41,w,.165,.574,0x866241)
 f.block(w/2,1.025,-1.62,w,.267,.152,0xad885b)
 f.block(w/2,.248,.904,w,.829,.118,0x255241,7)
 for(let i=0;i<=8;i++)f.block(w*i/8,.292,.934,.079,1.117,.089,green)
 for(const x of [.371,w-.512])f.block(x,.263,-.06,.157,2.312,.186,steel)
 for(const x of [1.358,2.037,w-2.08])f.lathe(x,-.49,[[.217,.313],[.295,.875,0xf37a32],[.329,.875],[.311,.97,chalk],[0,.97,chalk]],0xcf6028,9)
}
function grandstand(B,art){
 const n=foulLine.length
 for(let i=0;i<n-1;i++){
  const a=foulLine[i],b=foulLine[i+1],A=rear[i],C=rear[i+1],w=edge(a,b)
  const f=axis(B,b,a),post=axis(B,C,A),u=edge(A,C)
  const box=i>=2&&i<=6
  const h=i===0?2.012:i===1?1.453:1.073
  f.block(w/2,-1.823,-.131,w+.135,h+1.834,.282,green,4)
  if(i===0){
   // A stepped run of left-field boxes beside the foul pole.
   for(let j=0;j<14;j++){
    f.block(w/2,h+.193*j,-.711-j*.837,w,.237,.85,green)
    f.block(w/2,h+.169+.193*j,-.951-j*.837,w,.394,.197,j<7?0xb33a39:0x245130)
   }
   for(let a=.836;a<w;a+=6.35)f.block(a,h,-.544,.082,1.015,.091,steel)
   f.block(w/2,h+.951,-.558,w,.088,.095,steel)
  }
  f.block(w/2,h,.051,w+.112,.168,.237,steel)
  for(let q=.473;q<w;q+=2.671)f.block(q,.078,.037,.029,h-.082,.063,dark)
  if(i===2||i===6){
   const l=i===6?3.32:6.653
   const [x,,z]=f.p(l,0,1.116),[X,,Z]=f.p(l+20.064,0,1.116)
   dugout(B,art,axis(B,[x,z],[X,Z]),20.064)
  }
  if(i>0){
   const h=q=>1.231+q*(7.269+3.211*q)
   let t=0,prev
   for(let j=0;j<=39;j++){
    t=j/39
    const l=between(a,A,t),r=between(b,C,t)
    if(prev){
     const [p,q,y]=prev
     surface(B,p,q,r,l,y,y,(i>1&&i<8&&j<17)?0x963534:j<19?0x395943:0x334657,4,.803)
     surface(B,l,r,r,l,y,h(t),0x2e3d3e)
    }
    prev=[l,r,h(t)]
   }
   for(let j=0;j<max(1,round(u/12));j++){
    const q=(j+.513)/max(1,round(u/12))
    for(let k=3;k<=37;k+=1){
     const t=k/39,L=between(a,A,t),R=between(b,C,t)
     const v=axis(B,L,R,h(t))
     const width=edge(L,R)
     v.block(width*q,-.249,-.22,.937,.263,.666,0x878883,4)
     if(k===17||k===37){
      const r=axis(B,L,R)
      r.block(width*q,h(t),-.26,.107,1.071,.118,steel)
      r.block(width*q,h(t)+1.016,-.26,.959,.059,.107,steel)
     }
    }
   }
  }
  const J=between(a,A,.595),K=between(b,C,.595),wJ=edge(J,K)
  const awning=axis(B,K,J),roof=axis(B,C,A)
  post.block(u/2,-.721,-.311,u,.967+17.166,.587,dark,7)
  post.block(u/2,15.159,.15,u,1.716,.466,steel)
  if(i===0){
   surface(B,J,K,C,A,14.037,16.834,dark,4)
   continue
  }
  const count=max(1,round(wJ/10.84))
  for(let k=0;k<count;k++){
   const d=(k+.016)/count,l=between(K,J,d),r=between(C,A,d)
   const x=wJ*d
   awning.block(x,6.337,-.267,.226,8.59,.25,dark)
   awning.block(x,13.657,-.484,.52,1.32,.494,steel)
   for(const j of [-1,1])awning.beam([x,13.216,-.267],[x+1.84*j,14.854,-.267],.097,dark,4)
   for(let j=0;j<4;j++){
    const n=between(l,r,j*.25),m=between(l,r,j*.25+.25)
    B.frame(0,0).beam([n[0],14.634+j*.484,n[1]],[m[0],15.117+j*.484,m[1]],.231,green,4)
   }
  }
  surface(B,J,K,C,A,14.91,16.881,0x204334,4)
  awning.block(wJ/2,14.783,-.101,wJ+.062,1.069,.536,steel)
  awning.block(wJ/2,15.81,.044,wJ+.084,.133,.181,0xf0debd)
  if(i===6||i===2)type(art,'F E N W A Y   P A R K','#fffbee','900',439,72)(awning,wJ/2,14.884,.216,12.542,.817)
  const U=between(J,A,.489),V=between(K,C,.489)
  for(let j=0;j<5;j++){
   const t=j/5,x=between(K,V,t),y=between(J,U,t),w=edge(x,y)
   const row=axis(B,x,y)
   row.block(w/2,15.163+j*.351,-.621,w,.753,1.508,0x963735)
   row.block(w/2,15.772+j*.351,-.216,w,.297,.139,0xb43a42,4)
  }
  if(box){
   const bar=axis(B,V,U),v=edge(U,V),c=i===3||i===4||i===5
   bar.block(v*.5,16.21,-2.644,v+.264,5.959,5.371,green,4)
   const n=max(1,round(v/2.1))
   for(let k=0;k<n;k++){
    const x=v*(k+.5)/n
    bar.panel(x,17.452,.065,v/n-.101,2.449,0xbababa,11)
    bar.block(x,20.414,.061,v/n-.116,.765,.053,patinaTone(k),7)
   }
   bar.block(v/2,21.721,-.481,v+.475,.46,3.055,steel)
   for(const j of [17.281,19.041,20.076])bar.block(v*.5,j,.087,v+.063,.133,.204,dark)
   if(c){
    bar.block(v*.5,21.433,-2.137,v*.738,2.036,4.431,green)
    if(i===4)type(art,'FENWAY PARK','#b71f30','900 74px Georgia',663,118,'#f8ecd1')(bar,v*.5,21.952,.113,v*.648,1.203)
   }
   surface(B,U,V,C,A,21.731,21.572,0x8a8e84,4)
  }else{
   surface(B,U,V,C,A,17.041,17.263,0xa19381,4)
   roof.block(u/2,17,-.151,u,.97,.198,steel)
  }
 }
}
function patinaTone(i){return i%2?0x417661:0x406a51}

// The open triangle behind the centre field wall, home and visiting
// bullpens, roof deck and the line of bleachers around the right pole.
function cheapSeats(B,art){
 for(let i=1;i<7;i++){
  const a=wall[i],b=wall[i+1]
  const back=bleachers[i],end=bleachers[i+1]
  const F=i===4||i===5?.199:0
  const h=t=>(i<4?5.24:1.562)+t*(i<4?9.54:11.06)
  if(F){
   surface(B,a,b,between(b,end,F),between(a,back,F),1.461,1.461,0x648439,4)
   const f=axis(B,a,b,1.465),w=edge(a,b)
   for(let j=0;j<2;j++){
    const x=w*(.202+.47*j)
    f.block(x,0,-2.682,6.202,.038,3.252,0x9b643f,4)
    for(const k of [-1,1])f.block(x+.218,.049,-2.71+k*1.226,4.109,.051,.139,0xebdcc7)
   }
   for(let j=0;j<3;j++)f.block(.172+j*w/2,0,-2.79,.142,.81,5.445,green)
   f.block(w*.5,2.384,-4.68,w,1.017,2.036,dark)
  }
  const rows=i>=3&&i<=5?41:i===2?27:20
  const l=between(a,back,F),r=between(b,end,F)
  if(i===4||i===5)surface(B,l,r,r,l,1.443,h(F)+.07,dark,7)
  for(let j=0;j<rows;j++){
   const u=F+(1-F)*j/rows,t=F+(1-F)*(j+1)/rows
   const x=between(a,back,u),y=between(b,end,u),X=between(a,back,t),Y=between(b,end,t)
   surface(B,x,y,Y,X,h(u),h(u),i<=2?dark:green,4)
   surface(B,X,Y,Y,X,h(u),h(t),0x1c302d)
  }
  if(i===1||i===2){
   surface(B,l,r,end,back,h(F)+.81,h(1)+.82,0x1e3e31,4)
  }
  const rafter=axis(B,back,end),w=edge(back,end)
  rafter.block(w/2,-2.917,-.333,w+.158,h(1)+3.537,.814,dark,7)
  for(let a=.862;a<w;a+=2.621)rafter.block(a,h(1)-.12,0,.061,1.22,.061,0x668777)
  rafter.block(w/2,h(1)+1.027,0,w,.074,.065,steel)
 }
 const press=axis(B,[86.05,-95.714],[133.126,-73.898])
 press.block(24.514,12.093,-.217,43,12.056,2.689,dark)
 press.block(24.514,23.898,-.421,43.74,.427,3.8,green)
 const display=art.plate('Scoreboard · Boston',934,263,(c,w,h)=>{
  rect(c,0,0,w,h,'#102837')
  for(let j=0;j<60;j++)rect(c,0,j*5,w,1.5,'#87bdcf37')
  for(let i=0;i<40;i++)rect(c,348-i*1.98,i*7,3,7,'#c62c3a')
  rect(c,5,7,112,242,'#b82b3b')
  c.save();c.translate(60,126);c.rotate(-PI/2);ink(c,'FENWAY',0,0,54,203,'#fff4e7','900 55px Georgia');c.restore()
  for(const [j,name,runs]of [[0,'NY',3],[1,'BOS',4]]){
   ink(c,name,224,76+116*j,48,154,'#fff2d9','900')
   ink(c,runs,401,76+116*j,96,107,'#fff2d9','900')
  }
  ink(c,'BOSTON',689,77,83,350,'#ffedc8','900 84px Georgia')
  ink(c,'RED SOX',695,168,88,377,'#f45154','900 88px Georgia')
  ink(c,'E S T A B L I S H E D    •    1 9 0 1',699,232,19,366,'#fffef0')
  rect(c,120,127,342,2,'#d3b368')
 })
 display(press,24.421,13.388,1.158,40.67,10.156)
 type(art,'W E L C O M E   T O   F E N W A Y','#e9e5da','900',686,63)(press,24.482,12.129,1.167,18.606,1.194)
 const retired=axis(B,[133.906,-8.841],[120.436,12.029])
 retired.block(12.896,12.364,-.631,26.511,3.316,1.281,green)
 for(const [i,n]of [1,4,6,8,9,14,26,27,34,45,42].entries()){
  art.plate('Number '+n,73,73,c=>{
   c.fillStyle='#fff9ec';c.beginPath();c.arc(36.5,36.5,34.45,0,PI*2);c.fill()
   ink(c,n,36.5,36.5,48,52,n===42?'#142a43':'#bd2233','900')
  })(retired,1.58+i*2.181,13.901,.049,1.655)
 }

}
function tower(B,x,z,w,H){
 const ang=atan2(x-36,-41-z),u=cos(ang),v=sin(ang)
 const f=B.frame(x,z,u,v)
 for(let i=0;i<=3;i++){
  const a=(i/3-.5)*w
  f.block(a,H-12,0,.288,12.487,.363,steel)
  f.block(a,H-9,-1.59,.177,8,.264,green)
  f.beam([a,H-9,-1.59],[a,H-1,0],.116,steel)
  if(i<3)for(let j=0;j<2;j++)for(let s=0;s<2;s++){
   f.beam([a+w*s/3,H-j*4.131,0],[a+w*(1-s)/3,H-(j+1)*4.131,0],.107,steel,4)
  }
 }
 f.block(0,H-.238,0,w+1,.286,3.15,0x64736b)
 f.block(0,H,0,w,4.644,.411,0x343f42)
 for(let j=0;j<6;j++)for(let k=.403;k<w;k+=.854){
  const a=k-w*.5,y=H+.105+j*.765
  f.block(a,y,.312,.671,.563,.374,0x9e9c86)
  f.panel(a,y+.039,.511,.581,.481,0xfff7ce,16)
 }
}
export function baseballGrounds(group,mat){
 const ground=new T.Group()
 ground.position.set(...plate)
 group.add(ground)
 // The signs are in local metres as well. Use a separate sheet to avoid
 // applying the plate origin to the street signs.
 const scoreArt=panelAtlas(2048)
 const covered=mat.clone()
 covered.onBeforeCompile=mat.onBeforeCompile
 const B=batch(T,floodlit(covered,.779))
 pitch(ground);diamond(B);monster(B,scoreArt);grandstand(B,scoreArt);cheapSeats(B,scoreArt)
 for(const [x,z,w,h]of [[-30,-81,15,27.34],[-40,-35,17,28.891],[-36,21,17,29.614],[13,41,17,29.24],[66,27,17,27.715],[126,-2,15,24.751],[124,-63,17,26.114]]){
  tower(B,x,z,w,h)
 }
 ground.add(B.mesh('Field, Monster, dugouts, suites and light towers'))
 scoreArt.finish(ground,'Retired numbers, outfield scoreboard, distances and banners')
}

// Sitting figures are one instanced mesh. A tone per instance tints only
// the shirt and cap. Above the roof line the unoccupied seats still read
// as red or blue rows through the crowd.
function geometry(fan){
 const b=batch(T,null)
 function s(a,h,x,y,z,c){
  const w=a*.5,H=h*.5
  const p=(r,d,t)=>[x+r*w,y+t*H,z+d*w]
  b.poly([p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1)],c)
 }
 function tube(x,y,z,w,h,d,c,n){
  for(let j=0;j<n;j++){
   const a=j*2*PI/n,r=(j+1)*2*PI/n
   const q=(a,h,k=1)=>[x+w*cos(a)*k,h,z+d*sin(a)*k]
   b.poly([q(a,y),q(a,y+h,.88),q(r,y+h,.88),q(r,y)],c)
   b.poly([q(a,y+h,.88),[x,y+h*1.071,z],q(r,y+h,.88)],c)
  }
 }
 if(fan){
  tube(0,.301,0,.266,.511,.197,0xffffff,5)
  tube(0,.83,.038,.113,.188,.127,0xcb946d,5)
  tube(0,.996,.039,.13,.086,.138,0xfafffb,5)
  b.poly([[-.09,1,.155],[.09,1,.155],[.08,.982,.243],[-.08,.982,.243]],0xffffff)
  b.poly([[-.155,.38,.013],[.155,.38,.013],[.144,.301,.352],[-.144,.301,.352]],0x2d3f56)
 }else{
  b.poly([[-.234,.307,.214],[.234,.307,.214],[.234,.307,-.173],[-.234,.307,-.173]],0xc9c9c9)
  b.poly([[-.234,.218,-.173],[.234,.218,-.173],[.234,.671,-.237],[-.234,.671,-.237]],0xffffff)
  b.poly([[-.234,.671,-.237],[.234,.671,-.237],[.194,.715,-.246],[-.194,.715,-.246]],0xffffff)
  s(.08,.418,-.223,.202,-.133,0x777775)
 }
 return b.mesh().geometry
}
export function sellout(group){
 const rand=dice(19120420),seats=[],fans=[]
 function row(a,b,height,color,amount=.803,aisles=1,spacing=.51){
  const w=edge(a,b),n=floor(w/spacing),yaw=atan2(b[1]-a[1],b[0]-a[0])
  for(let k=0;k<n;k++){
   if(aisles>0&&abs(((k+.5)/n*aisles%1)-.5)*w/aisles<.568)continue
   const [x,z]=between(a,b,(k+.5)/n)
   if(views.some(([X,Y,Z])=>abs(Y-height)<1.746&&(x-X)**2+(z-Z)**2<1.313))continue
   seats.push([x,height,z,yaw,1,1,1,color])
   if(rand()<amount){
    const size=.861+rand()*.205
    const tint=[0xd12830,0xf4e6ce,0xf7f4ea,0xc6373f,0x173651,0x4d596b,0x263847,0xb72c24,0xe6eee3,0x77adca,0x35598a,0x3b3d43,0x20303f][floor(rand()*13)]
    fans.push([x,height,z,yaw+(rand()-.5)*.73,.844+.167*rand(),size,.819+rand()*.221,tint])
   }
  }
 }
 for(let i=1;i<foulLine.length-1;i++){
  const a=foulLine[i],b=foulLine[i+1],A=rear[i],C=rear[i+1],aisles=max(1,round(edge(between(a,A,.595),between(b,C,.595))/10.84))
  for(let j=1;j<=38;j++){
   if(j===16||j===17||j===33)continue
   const u=j/39,t=(j+.505)/39
   row(between(b,C,t),between(a,A,t),1.24+u*(7.269+3.211*u),i>1&&i<8&&j<17?0xc43a33:j<19?0x447653:0x244369,j>20?.644:.825,aisles)
  }
  for(let j=0;j<5;j++){
   const t=.601+j*.0359
   row(between(b,C,t),between(a,A,t),15.841+j*.351,0xac282e,.874,aisles)
  }
 }
 for(let i=3;i<7;i++){
  const a=wall[i],b=wall[i+1],A=bleachers[i],C=bleachers[i+1],F=i===4||i===5?.199:0
  const n=i<6?41:20
  for(let j=1;j<n;j++){
   const u=F+(1-F)*j/n,t=F+(1-F)*(j+.523)/n
   row(between(a,A,t),between(b,C,t),(i<4?5.249:1.574)+u*(i<4?9.54:11.06),i===6?0xc84845:0x316359,.804,i===4?4:2)
  }
 }
 for(let j=0;j<14;j++){
  const l=axisAtPole(j)
  row(l[0],l[1],2.231+j*.193,j<7?0xb43233:0x315835,.766,4)
 }
 function axisAtPole(j){
  const offset=.48+j*.837
  return [foulLine[1],foulLine[0]].map(([x,z])=>[x-offset,z])
 }
 for(let k=0;k<4;k++)row([-1.22,wall[0][1]-.812-k*1.239],[69.054,wall[1][1]-.812-k*1.239],11.45+k*.587,0x1f5541,.746,4,.773)
 for(const [fan,rows]of [[false,seats],[true,fans]]){
  const m=floodlit(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),.443)
  if(fan){
   const before=m.onBeforeCompile
   m.customProgramCacheKey=()=> 'Fenway · cheering'
   m.onBeforeCompile=(s,r)=>{
    before.call(m,s,r)
    s.uniforms.bdBall=group.userData.cheer={value:0}
    s.vertexShader='uniform float bdBall;\n'+s.vertexShader.replace('#include <color_vertex>',`
     #include <color_vertex>
     if(color.r>.32&&color.b<.3) vColor.rgb=color.rgb*(.58+.81*fract(139.71*instanceMatrix[3].x));
    `).replace('#include <begin_vertex>',`
     #include <begin_vertex>
     transformed.y+=.57*bdBall*fract(8.356*instanceMatrix[3].z)*smoothstep(.03,.38,position.y);
    `)
   }
  }
  instanceSet(group,geometry(fan),m,rows,fan?'Opening day · '+fans.length+' fans':'Seats · '+seats.length,false)
 }
 return [seats.length,fans.length]
}
// Eye and aim coordinates in field metres.
export const views=[
 [-3.582,2.043,8.74,42,4.738,-42,65,'Behind the plate','Third-base side • on-deck circle'],
 [22.114,13.055,-94.73,6.154,4.314,-5.77,65,'Monster seats','Three hundred and ten feet down the left-field line'],
 [105.01,9.364,-53.111,-7.751,6.724,-15.775,62,'Right-field bleachers','Beyond the bullpens'],
 [-29.713,18.74,22.735,55.033,3.466,-53.36,71,'The press box','Over the infield'],
 [56.432,4.387,10.712,9.334,6.844,-42.966,71,'First-base line','Look left toward the Green Monster']
]
