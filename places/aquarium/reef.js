import * as T from 'three'
import {dice,batch} from '../../architectural.js'
import {M} from './light.js'
import {windowAngle} from './plan.js'
import {turtle,shark,ray,shoal} from './animals.js'
import {ball,soften} from './forms.js'

const {PI,sin,cos}=Math
export function rock(B,x,y,z,w,h,d,col,k=M.stone,rand=dice(859),n=9){
 let last
 for(const [level,r]of [[0,.74],[.22,1],[.67,.89],[.93,.62],[1,0]]){
  const ring=[]
  for(let i=0;i<n;i++){
   const t=i*PI*2/n,f=r*(.84+.32*rand())
   ring.push([x+w*f*sin(t),y+h*(level+r*.13*(rand()-.5)),z+d*f*cos(t)])
  }
  if(last)for(let i=0;i<n;i++){
   const j=(i+1)%n
   B.poly([last[i],last[j],ring[j],ring[i]],col,k,null,.71+.32*rand())
  }
  last=ring
 }
}
function garden({B,f},detailed){
 const rand=dice(5577),choose=a=>a[Math.floor(rand()*a.length)]
 const orange=[0xf8614a,0xff9955,0xd3477b,0xffc574,0xf17579,0xffc444]
 const colors=[0xe9cd94,0xb38a72,0x976961,0xb5977e,0x95615a,0xbc996c]
 // Each branching fan grows in its own nearly vertical plane.
 function branches(x,y,z,a,h,c){
  const u=B.frame(x,z,cos(a),-sin(a),y)
  function fork(x,y,dir,r,m){
   const X=x+r*sin(dir),Y=y+r*cos(dir)
   const l=m*.011+.009
   B.poly([u.p(x-l,y,0),u.p(x+l,y,0),u.p(X+l*.6,Y,0),u.p(X-l*.6,Y,0)],c,M.coral)
   if(!m)return
   fork(X,Y,dir*.72-.34-rand()*.29,r*(.65+.23*rand()),m-1)
   fork(X,Y,dir*.72+.31+rand()*.42,r*(.64+.22*rand()),m-1)
  }
  fork(0,0,.11,h*.39,detailed?4:3)
 }
 function cluster(x,y,z,a,h,type){
  if(type===0){
   const c=choose(orange)
   for(let j=-1;j<=1;j++){
    const H=h*(.46+rand()*.59),r=H*.167
    f.lathe(x+j*h*.221*cos(a),z-j*h*.221*sin(a),[[.58*r,y],[r,y+H],[r*.73,y+H+.009,0xffd291],[r*.51,y+H*.73,0x512349],[0,y+H*.688,0x251437]],c,7,M.coral)
   }
  }else if(type===1){
   for(let j=0;j<3;j++){
    const H=h*j*.23,r=h*(.76-j*.139)
    f.lathe(x+H*.5*sin(a),z+H*.5*cos(a),[[0,y-.027+H],[r,y+.036+H],[r*.99,y+.053+H,0xffdf95],[r*.5,y+.04+H],[0,y+.009+H]],j%2?0x55b784:0xa7ce66,10,M.coral)
   }
  }else if(type===2)ball(B,x,y,z,h*.65,h*.62,h*.56,choose([0xdee38c,0xc9894a,0xb5ab68,0xc9859f]),M.brain,10,6)
  else branches(x,y,z,a,h,choose(orange))
 }
 // Offset ledges leave a clear swimming lane around the whole tower.
 for(let layer=0;layer<9;layer++){
  const y=.171+layer*.667,r=2.13-layer*.136
  rock(B,0,y-.31,0,r*.94,1.23,r*.98,choose(colors),M.coral,rand,14)
  const n=layer>5?6:10
  for(let i=0;i<n;i++){
   const t=i*2*PI/n+layer*.84+.15*rand()
   const l=r*(.66+.23*rand()),w=.47+.43*rand(),H=.65+.64*rand()
   const x=l*sin(t),z=l*cos(t)
   rock(B,x,y-.28,z,w,H,w*.88,choose(colors),M.coral,rand)
   cluster(x,y+H*.83-.277,z,t,.45+.398*rand(),(i+layer*3)%4)
   cluster(x+w*.7*sin(t),y+.13,z+w*.7*cos(t),t,.28+.41*rand(),(i+2)%4)
  }
 }
 for(let i=0;i<(detailed?92:46);i++){
  const a=i*2.011,r=3.11+rand()*2.696
  const x=r*sin(a),z=r*cos(a),w=.067+rand()*.356
  rock(B,x,.117,z,w,w*.76,w*.92,choose(colors),M.coral,rand,6)
  if(i%3===0)cluster(x,.18+w*.5,z,a,.185+.275*rand(),i%4)
 }
}

export const species=[
 {name:'Green sea turtle',short:'Myrtle',model:turtle,rate:.17,bearing:0,r:4.08,y:2.68,
  fact:'Myrtle arrived in Boston in 1970. She listens for an underwater rattle at mealtimes.'},
 {name:'Nurse shark',short:'Nurse shark',model:shark,rate:-.226,bearing:2.8,r:4.47,y:1.56,
  fact:'Nurse sharks can rest on the sand. Their whisker-like barbels help them sense food.'},
 {name:'Cownose ray',short:'Cownose ray',model:ray,rate:.289,bearing:-2.95,r:4.01,y:3.82,
  fact:'Those wings are fins. Thousands of cownose rays can travel in one school.'}
]
export function animalMesh(K,builder,name,transparent=false){
 const B=batch(T,transparent?K.clear:K.solid)
 builder(B)
 const shape=B.mesh(name)
 soften(shape.geometry)
 return shape
}
export function reef(K,detailed=true){
 garden(K,detailed)
 const models=species.map(s=>K.add(animalMesh(K,s.model,s.name)))
 for(const [i,name]of ['turtlePosition','sharkPosition','rayPosition'].entries())K.uniforms[name].value=models[i].position
 const rand=dice(11945)
 const schools=[]
 const layouts=[
  [13,4.07,5.43,.2],[15,3.47,3.92,-.243],[16,4.86,.87,.21],
  [14,4.445,4.73,-.142],[11,3.627,2.043,.225],
  [12,3.18,6.236,-.231],[9,4.775,2.673,.182],[10,3.74,.68,-.279],
  [9,3.95,3.48,.31],[10,4.58,5.96,-.194]
 ]
 for(let i=0;i<5;i++){
  const src=animalMesh(K,B=>shoal(B,i),'Reef fish')
  const fish=[]
  for(const [n,r,h,speed]of [layouts[i],layouts[i+5]]){
   const base=rand()*6.28
   for(let j=0;j<n*(detailed?1:.58);j++){
    const size=(i===0?.363:.234)+.186*rand()
    fish.push({angle:base+j*.194,r:r+rand()*.67-.31,h:h+rand()*.49-.214,speed,size})
   }
  }
  const m=new T.InstancedMesh(src.geometry,K.solid,fish.length)
  m.name=['Lookdowns','Blue tangs','Snappers','Blue-green school','Striped reef fish'][i]
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.boundingSphere=new T.Sphere(new T.Vector3(0,3.5,0),7.65)
  K.add(m);schools.push({m,fish})
 }
 const tmp=new T.Object3D()
 function step(t){
  for(const [i,obj]of models.entries()){
   const {r:radius,y,rate,bearing}=species[i],a=windowAngle+bearing+t*rate
   const b=a*2.09+i,r=radius+.185*sin(b)
   obj.position.set(r*sin(a),y+.206*sin(b*1.4),r*cos(a))
   obj.rotation.set((i===2?.593:.14)*sin(a*3.21-.64),a+(rate<0?PI:0),.127*cos(b*1.4),'YXZ')
  }
  for(const {m,fish}of schools){
   for(let i=0;i<fish.length;i++){
    const {r,h,angle,speed,size}=fish[i],a=angle+speed*t+.047*sin(t+i*7.71)
    tmp.position.set(r*sin(a),h+.173*sin(3.87*a+i*2.13),r*cos(a))
    tmp.rotation.set(0,a+(speed<0?PI:0),.084*cos(3.87*a+i*2.13),'YXZ')
    tmp.scale.setScalar(size)
    tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix)
   }
   m.instanceMatrix.needsUpdate=true
  }
 }
 return {step,models}
}
