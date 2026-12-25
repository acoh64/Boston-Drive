import {DoubleSide,BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,PlaneGeometry,
 ShaderMaterial,Vector3,MathUtils} from 'three'
import {tip} from './performance.js'

// Round contact patches follow the actual bones, thinning and broadening
// when a limb is in the air. The plaza's key light supplies the cast shadow.
export function contacts(scene,root){
 const shade=scene.children.find(m=>m.geometry?.parameters?.width===1.7&&m.geometry.parameters.height===1.45)
 const actor=root.children.find(m=>m.isSkinnedMesh)
 // The reflective steel uses the game's own probe shader, not shadow maps.
 // Give it a moving soft contact below the rider without touching the probe.
 const steel=scene.getObjectByName('Open chute').material
 steel.uniforms.rider={value:root.position}
 steel.fragmentShader='uniform vec3 rider;\n'+steel.fragmentShader.replace(
  'gl_FragColor=vec4(col,1.);',
  'vec3 offset=world-rider; col*=1.-.77*exp(-dot(offset,offset)*11.); gl_FragColor=vec4(col,1.);')
 steel.needsUpdate=true
 // Center the existing key's shadow frustum over the landing as well as
 // the launch. Move light and target together to preserve the sun angle.
 const key=scene.children.find(m=>m.isDirectionalLight&&m.castShadow)
 key.target.position.copy(tip.center)
 key.position.add(tip.center)
 actor.castShadow=true
 const plane=new PlaneGeometry(1,1).rotateX(-Math.PI/2),patches=[]
 function add(bone,p,width,alpha){
  const material=new ShaderMaterial({
   uniforms:{strength:{value:alpha}},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 at;void main(){at=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 at;uniform float strength;void main(){gl_FragColor=vec4(.034,.014,.026,strength*exp(-dot(at,at)*20.));}'
  })
  const mesh=new Mesh(plane,material)
  scene.add(mesh)
  patches.push({mesh,bone:actor.skeleton.getBoneByName(bone),point:new Vector3(...p),width,alpha})
 }
 add('Pelvis',[0,-.05,0],1.54,.53)
 add('Pelvis',[0,-.06,.06],.74,.63)
 add('Spine',[0,-.042,.148],.63,.83)
 for(const s of [-1,1])add('Spine',[s*.146,-.038,.123],.38,.8)
 add('Spine',[0,.17,.105],.93,.53)
 add('Spine',[0,.398,.104],.96,.6)
 add('Head',[0,.15,.02],.91,.52)
 for(const s of [-1,1]){
  add('Shoulder '+s,[0,-.09,0],.61,.6)
  add('Elbow '+s,[0,-.02,0],.4,.63)
  add('Palm '+s,[0,0,0],.37,.86)
  add('Thigh '+s,[0,-.13,.056],.67,.52)
  add('Calf '+s,[0,-.21,.051],.45,.47)
  add('Sneaker '+s,[0,-.043,.068],.4,.89)
  add('Sneaker '+s,[0,-.083,-.122],.44,.78)
 }
 return t=>{
  if(shade)shade.visible=false
  for(const {mesh,bone,point,width,alpha} of patches){
   mesh.visible=t>-.2
   if(!mesh.visible)continue
   mesh.position.copy(point).applyMatrix4(bone.matrixWorld)
   const h=Math.max(0,mesh.position.y-.041)
   mesh.position.y=.0035
   mesh.scale.setScalar(width+h*1.65)
   mesh.material.uniforms.strength.value=alpha*MathUtils.smoothstep(t,-.2,-.045)*Math.exp(-5.35*h)
  }
 }
}

// Loose sycamore leaves match the folded diamonds scattered on the apron.
// Several gusts from the sliding body, each leaf tracing its own flip.
export function leaves(scene,act){
 const geo=new BufferGeometry()
 geo.setAttribute('position',new Float32BufferAttribute([-1,0,0,-.3,.1,-.63,1,0,0,-.3,.1,.63,.2,.27,0],3))
 geo.setIndex([0,1,4,1,2,4,2,3,4,3,0,4])
 geo.computeVertexNormals()
 const motes=[]
 for(let i=0;i<18;i++){
  const r=k=>.5+.5*Math.sin(157*(i+1)*(1+k)*.12793)
  const at=act.hit+.028+.039*i
  const base=act.pose(at).com.clone().addScaledVector(tip.right,(i%2?1:-1)*(.15+.26*r(3)))
  const mesh=new Mesh(geo,new MeshStandardMaterial({color:[0xb45e25,0xe1a841,0xa7541c,0x8d4922][i%4],side:DoubleSide}))
  mesh.scale.setScalar(.034+.03*r(5))
  scene.add(mesh)
  const vy=.8+1.93*r(4),dt=2*vy/9.81
  const drift=tip.forward.clone().multiplyScalar(1.41+2.74*r(1)).addScaledVector(tip.right,(i%2?1:-1)*(.72+1.34*r(2)))
  motes.push(t=>{
   const age=Math.max(0,t-at),fly=Math.min(age,dt),p=fly/dt
   mesh.position.copy(base).addScaledVector(drift,(1-Math.exp(-2.9*fly))/2.9+.032*(1-Math.exp(-11*(age-fly))))
   mesh.position.y=.007+fly*(vy-4.905*fly)
   mesh.rotation.set(Math.sin(p*Math.PI)*1.9,r(6)*6.28+p*3.73,(i%3+1)*Math.PI*2*p,'YXZ')
  })
 }
 return t=>{for(const update of motes)update(t)}
}
