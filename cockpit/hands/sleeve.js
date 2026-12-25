import * as T from 'three'

const {max,min,sin,cos,PI,sqrt}=Math
const gray=0xb5bdc4,shadow=0x767d8a,green=0x077251
const cream=0xfff3d8,gold=0xeeb959,navy=0x152541,ink=0x1b1a26
const silver=0xb8c2ca,black=0x0e1523,ice=0x83b5ba,strap=0x162745
const sat=v=>min(1,max(0,v))
const tau=2*PI
const cell=n=>Math.round(sat(n)*255)
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const at=vec(35,-28,78)
const front=vec(.126,-.513,.848).normalize()
const right=vec(1,0,0).addScaledVector(front,-front.x).normalize()
const up=vec(0,0,0).crossVectors(front,right)
const home=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,front))
export const wrist={at,front}
const faces=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','afgbcd']

// Lift the fabric off the wrist. Rotate the watch toward the thumb as
// Sully does with his hand on the rim. The two arms share the same
// coordinates. The left wrist is mirrored, so draw its dial in reverse.
function knit(left){
 const xyz=[],colors=[],data=[],indices=[]
 function vert(x,y,z,color,shade=1,id=0,rough=.83,metal=0){
  const k=xyz.length/3
  xyz.push(x,y,z)
  colors.push((color>>>16)&255,(color>>>8)&255,color&255)
  data.push(cell(shade),id,cell(rough),cell(metal))
  return k
 }
 function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
 function loop(previous,n,point){
  const base=xyz.length/3
  for(let j=0;j<n;j++){
   const a=tau*j/n
   point(a,cos(a),sin(a))
   if(previous>=0){
    const b=previous+(j+1)%n
    quad(previous+j,b,b+n,base+j)
   }
  }
  return base
 }
 function band(points,color,rough=.78,metal=0,id=0,n=36){
  let previous=-1
  for(const [z,w,h,light=1] of points){
   previous=loop(previous,n,(a,c,s)=>{
    vert(c*w,s*h,z,color,light,id,rough,metal)
   })
  }
 }
 const start=left?29:12
 const cuff=[
  [-8,18,22,.38],[0,26.4,34.3,.71],[2,29,36.5,1],[5,29.6,36.8,.94],
  [7,28.7,36,.74],[8,29.4,36.6,.97],[12,29.9,37.1,.91],[18,31,38,.89],
  [25,32.2,38.7,.95],[30,32.8,39.4,.94],[32,32.8,39.3,.91],
  [34,32.5,39,.72],[36,33.2,39.8,.78],[40,35.7,41.4,.8],[44,38,43,.83]
 ]
 let last=-1
 for(const [d,w,h,l] of cuff){
  last=loop(last,96,(a,c,s)=>{
   const rib=.42*cos(48*a),roll=.83*sin(a+.21*d)+.57*sin(a*3)
   vert((w+rib)*c,(h+rib)*s,start+d+.59*roll,shadow,l*(.942+.057*rib),22,.89)
  })
 }
 // Contrasting lines echo the shoulder of the green and gray pullover.
 function stripe(d,end,w,h,color){
  band([[d-.3,w-.54,h-.54,.66],[d,w,h,.94],[end,w+.19,h+.21],[end+.25,w-.63,h-.59,.7]].map(
   row=>[row[0]+start,...row.slice(1)]),color,.79,0,22)
 }
 stripe(12,13.7,31.11,38.12,gold)
 stripe(14.6,21.1,32.2,39.46,green)
 stripe(21.4,23.7,32.9,39.82,cream)
 // Curved seams and offset creases collect toward the snug cuff and
 // again at the elbow. Keep the silhouette irregular even at a distance.
 last=-1
 const folds=[
  [39,29,.53],[41,38,.57],[45,45,.87],[51,49,1],[56,48,.93],
  [60,44,.68],[63,45,.82],[72,46,.94],[83,50,.97],[86,48,.84],
  [89,47,.79],[95,51,.99],[107,55,1],[117,55,.92],[121,51,.72],
  [124,52,.86],[130,54,1],[149,58,1],[165,58,.96],[178,61,1],
  [210,62,.94],[226,63,.92],[242,60,.76],[248,56,.68],[259,61,.96],
  [271,62,.93],[296,60,.91],[321,41,.87],[335,25,.85],[341,.08,.72]
 ]
 for(const [distance,w,light] of folds){
  const d=distance+max(0,(100-distance)/61)*start
  last=loop(last,44,(a,c,s)=>{
   const strength=sat((distance-38)/42)*sat((326-distance)/21)
   const crease=sin(3*a+.024*d)+.66*sin(5*a-.017*d)+.78*cos(6*a+.05*d)
   const bend=strength*(4.4*sin(2*a+d*.033)+6.1*sin(a+d*.012))
   const ripple=(.61+.73*strength)*crease
   const wash=.924+.034*ripple
   vert(c*(w+ripple),s*(w+2+ripple),d+bend,gray,wash*light,23,.87)
  })
 }
 if(left){
  band([[-4,20,25,.5],[-3,26,32,.89],[1,26.9,33.7,.95],[7,27.2,34,1],[20,27,34,.97],[25,26.8,33.5,.91],[29,24,31,.72],[31,18,24,.3]],strap,.56,.084,24,48)
  band([[-1,26.9,34,.69],[0,27.3,34.4,.98],[1,27.4,34.45,.67]],navy,.49)
  band([[23,27.2,34.32,.63],[24,27.49,34.39,.98],[25,27.03,34,.61]],navy,.49)
 }
 // Rounded rectangle shell and cut glass in the same geometry as
 // the watch band. Local Z runs up from the watch face.
 const marks=[]
 if(left){
  const angle=1.239,ss=sin(angle),cc=cos(angle)
  const face=(x,y,z,...a)=>vert(x*ss+z*cc,-x*cc+z*ss,12-y,...a)
  // x axis runs along the band, y toward the hand.
  function bezel(rings,color,rough,metal,id=25){
   let previous=-1
   for(const [z,w,h,r,shade] of rings){
    previous=loop(previous,32,(a)=>{
     const side=Math.floor(a*4/tau+1e-5),theta=(a*4/tau-side)*PI*.5*8/7+side*PI*.5
     const u=side===0||side===3?1:-1,v=side<2?1:-1
     face(u*(w-r)+r*cos(theta),v*(h-r)+r*sin(theta),z,color,shade,id,rough,metal)
    })
   }
  }
  bezel([[26,13,9,3,.38],[29,23,16,4,.54],[31,24.1,17.9,5,.84],[38.1,23.7,17.5,5,.89],
   [39,21.7,16.8,4,1],[39.3,.1,.1,.06,1]],ink,.53,.21)
  bezel([[38,21.8,16.9,4,.76],[39,21.8,16.9,4,1],[39.8,21.2,16.2,4,.83],[39.8,20.2,15.6,4,.98],[39.3,19.4,14.8,4,.7]],silver,.277,.786)
  bezel([[38.6,20.4,15.8,3,.72],[40.2,20.1,15.3,4,.9],[41.1,19.3,14.7,4,1],[41.2,17.7,11.5,3,.94],[40.2,16.2,10,2,.74]],black,.284,.189)
  bezel([[39.2,18,12,3,.72],[40.8,17,10.8,2,1],[40.98,16,10,2,1],[41.12,.1,.1,.06,1]],ice,.195,.061,27)
  function led(x,y,width,height,color){
   const w=width/2,h=height/2
   const i=face(x-w,y-h,41.26,color,1,26,.64)
   face(x+w,y-h,41.26,color,1,26,.64)
   face(x+w,y+h,41.26,color,1,26,.64)
   face(x-w,y+h,41.26,color,1,26,.64)
   quad(i,i+1,i+2,i+3)
   return i
  }
  for(const y of [-2.3,2.3])led(0,y,1.22,1.49,navy)
  for(let i=0;i<4;i++){
   const x=[10.62,4.27,-4.27,-10.62][i],W=1.22
   for(const [a,b,c,d,id] of [[0,6,4.67,W,'a'],[-2.14,3,W,5.4,'b'],[-2.14,-3,W,5.4,'c'],[0,-6,4.67,W,'d'],[2.14,-3,W,5.4,'e'],[2.14,3,W,5.4,'f'],[0,0,4.67,W,'g']]){
    marks.push([led(x+a,b,c,d,navy),i,id])
   }
  }
 }
 const geo=new T.BufferGeometry(),color=new T.Uint8BufferAttribute(colors,3,true)
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('restGrip',geo.attributes.position)
 geo.setAttribute('color',color)
 geo.setAttribute('cabin',new T.Uint8BufferAttribute(data,4))
 geo.computeVertexNormals()
 let current=-1
 function time(hour){
  const m=Math.round((hour??0)*60)
  if(current===m||!left)return
  current=m
  const value=(Math.floor(m/60)%12||12)*100+(m%60)
  const digits=String(value).padStart(4,' ')
  for(const [index,k,part]of marks){
   const tone=faces[digits[k]]?.includes(part)?navy:ice
   for(let i=index;i<index+4;i++){
    color.array[i*3]=(tone>>>16)&255;color.array[i*3+1]=(tone>>>8)&255;color.array[i*3+2]=tone&255
   }
  }
  color.needsUpdate=true
 }
 return {geo,time}
}

export function uniform(side,pivot,paint,radius){
 const left=side<0
 const {geo,time}=knit(left)
 const fore=new T.Mesh(geo,paint)
 fore.name=left?'Sully · left watch and sweater':'Sully · right sweater'
 pivot.add(fore)
 const axis=vec(),guide=vec(),flex=new T.Quaternion(),elbow=vec()
 function aim(angle,release,tick,hour){
  const c=cos(angle),s=sin(angle)
  const shoulder=219+7*side,altitude=-36
  fore.position.set(radius+release*5,0,release*4).add(at)
  axis.set(shoulder*c+altitude*s,altitude*c-shoulder*s,396).sub(fore.position)
  const span=axis.length()
  axis.divideScalar(span)
  // Two-link arm with the elbow bent downward and just outboard.
  const along=(span*span+269**2-281**2)/(2*span)
  const across=sqrt(max(0,269**2-along**2))
  const flare=.207+sin(tick*1.88+side)*.011
  guide.set(flare*c-s,-flare*s-c,0)
  guide.addScaledVector(axis,-guide.dot(axis)).normalize()
  elbow.copy(axis).multiplyScalar(along).addScaledVector(guide,across).normalize()
  flex.setFromUnitVectors(front,elbow)
  fore.quaternion.copy(flex).multiply(home)
  time(hour)
  return flex
 }
 return aim
}
