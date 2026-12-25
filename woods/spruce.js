import * as T from 'three'
import {batch,dice} from '../architectural.js'
import {staticTexture} from '../staticBuffers.js'
import {air} from '../atmosphere.js'
import {nightMix} from '../nightState.js'
import {bulbs,jewels,whites,strand,cream} from './strings.js'

const {PI,sin,cos,min,max,floor,hypot}=Math
const tau=PI*2,white=0xfef3dc,cedar=0x72543f,brass=0xe2ac49
const twigShades=[0x476853,0x3b6352,0x4d7158,0x486c56,0x425f4e]
const circle=(a,r,y)=>[r*cos(a),y,r*sin(a)]

// Construct each drooping spray from a central stem, secondary shoots
// and several thousand strokes. Leave space between the ends of shoots.
function frond(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const c=canvas.getContext('2d'),rand=dice(75921)
 function stem(x,y,a,length,rank){
  const u=cos(a),v=sin(a),b=(rand()-.5)*.132*length
  const at=t=>[x+u*length*t-v*b*t*t,y+v*length*t+u*b*t*t]
  const n=[13,8,19][rank]
  c.beginPath()
  for(let i=0;i<=n;i++)c.lineTo(...at(i/n))
  c.strokeStyle=rank?'#9b9e92':'#b19986';c.lineWidth=[5,3.2,1.827][rank]
  c.stroke()
  for(let i=0;i<n;i++){
   const t=(i+rand())/n
   for(const s of [-1,1]){
    const f=(1.128-.719*t*t)*(.818+rand()*.328)
    const dir=a+s*(.819+rand()*.466-t*.54)
    const [x,y]=at(t)
    if(rank<2)stem(x,y,dir,length*(rank?.295:.337)*f,rank+1)
    else{
     const l=8.2+7.4*rand()
     const k=floor(91+164*rand())
     c.beginPath();c.moveTo(x,y)
     c.lineTo(x+cos(dir)*l,y+sin(dir)*l)
     c.strokeStyle='rgb('+k+','+k+','+(k-12)+')'
     c.lineWidth=1.19+rand()*1.632;c.stroke()
    }
   }
  }
 }
 stem(259,485,-PI/2-.03,439,0)
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4
 return staticTexture(map)
}
export function needles(){
 const mat=new T.MeshLambertMaterial({map:frond(),alphaTest:.365,vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'snow on white spruce'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{bdSnow:air.bdSnow,spruceLight:nightMix})
  s.fragmentShader='uniform float bdSnow,spruceLight;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float ice=smoothstep(.58,.831,diffuseColor.g*5.68+vMapUv.y*.135);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.714,.795,.821),bdSnow*ice*.655);
   totalEmissiveRadiance+=diffuseColor.rgb*.235*spruceLight;
  `)
 }
 return mat
}

function plinth(B,f,market,g,q){
 const fence=market?0x7d2031:white
 const r=q.fence,N=market?12:14
 const len=r*2*sin(PI/N),dist=r*cos(PI/N)
 const low=market?.776:.642
 f.lathe(0,0,[[r*.98,-.426],[r*.986,.159],[0,.198,0x4e4639]],cedar,36)
 f.lathe(0,0,[[.706,.132],[.566,.48],[.321,.49],[0,.49,0x262e29]],0x505246,22)
 for(let i=0;i<N;i++){
  const a=tau*i/N
  const u=sin(a),v=-cos(a)
  const k=B.frame(dist*cos(a),dist*sin(a),u,v)
  const n=market?7:9,l=len/n
  for(const y of [.163,low-.207])k.block(0,y,0,len+.042,.104,.073,fence)
  const x=-len/2
  const X=q.x+r*cos(a-PI/N),Z=q.z+r*sin(a-PI/N)
  const y=min(.12,g.height(X,Z)-g.height(q.x,q.z))-.177
  k.block(x,y,.021,.118,low+.204-y,.129,fence)
  k.block(x,low+.146,.021,.148,.053,.144,market?brass:fence)
  k.lathe(x,.021,[[.087,low+.208],[.051,low+.24],[.074,low+.306],[.031,low+.354],[0,low+.363]],market?brass:white,8)
  if(market){
   k.block(0,-.073,0,len,.856,.078,fence)
   for(const t of [.132,.689])k.block(0,t,.051,len,.032,.035,brass)
   for(let j=0;j<8;j++){
    const u=PI*j/4,tip=t=>[cos(u)*t,.429+sin(u)*t,.066]
    k.beam(tip(.04),tip(.211),.009,white,4)
    const v=tip(.143)
    for(const s of [-1,1]){
     const b=u+.893*s
     k.beam(v,[v[0]+.073*cos(b),v[1]+.073*sin(b),.066],.008,white,4)
    }
   }
  }else for(let j=1;j<n;j++){
   const t=(j-n/2)*l,h=low+.027
   k.block(t,.047,.042,.099,h-.029,.043,fence)
   B.poly([k.p(t-.05,h+.017,.065),k.p(t+.05,h+.017,.065),k.p(t,h+.129,.065)],fence)
  }
 }
}

function topStar(B,f,height,market,led){
 const H=height+.703,R=market?.882:.811
 const angle=market?.287:-1.422
 f.beam([0,height-.555,0],[0,H,0],.021,brass,7)
 {
  const a=angle
  const p=(x,y,z)=>[cos(a)*x-sin(a)*z,H+y,sin(a)*x+cos(a)*z]
  for(let k=0;k<10;k++){
   const pt=i=>{
    const r=R*(i%2?.436:1)
    return p(r*sin(i*PI/5),r*cos(i*PI/5),0)
   }
   const x=pt(k),y=pt(k+1)
   for(const side of [-1,1])B.poly([x,y,p(0,0,.174*side)],brass,0,null,k%2?1.188:.795)
   f.beam(x,y,.019,0xffefbb,5)
   for(let t=0;t<9;t++)led.add(...x.map((v,i)=>v+(y[i]-v)*t/9),0xffcc54,1.476,k*.195+t)
  }
 }
 led.add(0,H,0,cream,4.3,.337)
}

function trimmings(group,f,list){
 const geom=new T.SphereGeometry(1,12,9)
 const mat=new T.MeshStandardMaterial({metalness:.632,roughness:.238,envMapIntensity:1.34})
 const decor=new T.InstancedMesh(geom,mat,list.length)
 const M=new T.Matrix4(),C=new T.Color()
 for(const [i,[x,y,z,r,col,h]]of list.entries()){
  decor.setMatrixAt(i,M.makeScale(r,r*h,r).setPosition(x,y,z))
  decor.setColorAt(i,C.setHex(col))
  f.lathe(x,z,[[r*.29,y+r*h*.919],[r*.25,y+r*h+.038],[0,y+r*h+.039]],brass,5)
 }
 decor.name='Gloss baubles · mixed glass sizes'
 decor.receiveShadow=true
 decor.computeBoundingSphere()
 group.add(decor)
}


export function treeDisplay(q,g,green,glow){
 const {x,z,h,market}=q
 const base=g.height(x,z)+(market?.053:0)
 const group=new T.Group()
 group.position.set(x,base,z)
 group.name=market?'Quincy Market · west portico':'Nova Scotia · Tree for Boston'
 const led=bulbs(),rand=dice(market?1937:5789)
 const B=batch(T,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 const f=B.frame(0,0),L=batch(T,green)
 plinth(B,f,market,g,q)
 f.lathe(0,0,[[.363,.192],[.239,1.1],[.151,h*.416],[.052,h*.853],[.014,h]],cedar,11)
 const extent=market?3.441:3.89
 const radius=t=>.123+extent*(1-t)**.822*(.962+.074*sin(t*6.89+.383))
 const rings=market?34:29
 const count=market?911:0
 const balls=[]
 for(let j=0;j<rings;j++){
  const t=j/rings,Y=1.535+(h-1.601)*t
  const n=floor(9+(1-t)*10.377)
  const ray=radius(t)
  const rot=j*2.3998+rand()*.235
  for(let k=0;k<n;k++){
   const a=tau*(k+rand()*.379)/n+rot
   const r=ray*(.791+(market?.277:.348)*rand())
   const y=Y+rand()*.392*(1-.647*t*t*t)
   const drop=(.228+.296*rand())*(.916-t*.69)
   const reach=(r,y,b=a)=>circle(b,r,y)
   const mid=reach(r*.651,y-drop)
   f.beam([0,y,0],mid,.017+(1-t)*.028,cedar,5)
   const m=4+(r*1.637|0)
   for(let i=0;i<m;i++){
    const u=i/(m-1)
    const X=(.121+.77*u)*r,Z=y-drop*(.346+u*.722)+.13*u*u
    for(const side of [-1,0,1]){
     const b=a+side*(.743+.212*rand())
     const length=(.699+radial(r,u))*(.643+.396*rand())*(.72+t*.065)*(1-.664*t**5)
     const lift=(.617*rand()-.18+u*.32)*length
     const c=twigShades[floor(rand()*twigShades.length)]
     const s=rand()*.294
     let prev
     for(let j=0;j<=2;j++){
      const v=j/2,w=(.238+.116*rand())*length
      const at=d=>[cos(a)*X+length*v*cos(b)-d*sin(b)*w,
       Z+lift*v-.146*(1-v)*v+d*(s-.15)+sin(b)*.16*v,
       sin(a)*X+length*v*sin(b)+d*cos(b)*w]
      const lo=at(-1),hi=at(1)
      const l=.449+u*.525+v*.242
      if(prev)L.poly([prev.lo,prev.hi,hi,lo],c,0,[0,v-.5,1,v-.5,1,v,0,v],[prev.l,prev.l,l,l])
      prev={lo,hi,l}
     }
    }
   }
  }
 }
 function radial(r,u){return min(1.134,r*(.572-.312*u))}
 // Follow uneven garland courses, leaving the central stems dark.
 const strings=market?51:43
 const colors=market?whites:jewels
 for(let j=0;j<strings;j++){
  const t=(j+.5)/strings,r=radius(t)
  const n=floor((market?303:224)*(1-t*.924))
  const start=rand()*tau
  let last
  for(let k=0;k<=n;k++){
   const a=start+tau*(k% n)/n
   const v=cos(6*a+j*.761)+.268*sin(11*a)
   const d=r*(.944+.044*sin(4*a+.598*j)+.056*rand())+.177+.221*t
   const y=1.288+t*(h-1.337)+(.18*v+.128*(rand()-.5))*min(1,d)
   const point=circle(a,d,y)
   if(k%3===0){
    if(last&&hypot(point[0]-last[0],point[2]-last[2])<.983)f.beam(last,point,.0053,0x162b1b,3)
    last=point
   }
   led.add(...point,colors[floor(rand()*colors.length)],(market?.571:.753)+rand()*.474,rand())
  }
 }
 for(let i=0;i<count;i++){
  const a=i*2.399963
  const t=(1-Math.sqrt(1-(i+.5)/count))*.971
  const r=radius(t)*(.977+.048*cos(4*a+1.146*t))+.06+.418*t
  const y=1.286+(h-1.329)*t+rand()*.291
  const size=(.049+.11*rand())*(1.051-.388*t)
  const v=circle(a,r,y)
  const shade=[0xd41016,0xefa21a,0xf0c14f,0x92071d,0xf8e8ce,0xe20e08,0xffdd76][i%7]
  balls.push([...v,size,shade,i%13?1:1.656])
  f.beam([v[0],y+size,v[2]],circle(a,r*.812,y+.184+size),.0058,0x525332,3)
 }
 if(count)trimmings(group,f,balls)
 topStar(B,f,h,market,led)
 const lights=strand(led.list,glow).points
 group.add(B.mesh('Pickets, fluted star and wire'),L.mesh('White spruce · winter boughs'),lights)
 return group
}
