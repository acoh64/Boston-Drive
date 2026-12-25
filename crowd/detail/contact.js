import * as T from 'three'

// The broad ambient footprint and both shoe contact patches share the
// existing shadow draw. Their instance order already matches the rows of
// the body pose texture. Coordinates encode the ankle joint in position.y.
function imprint(contrast){
 const pos=[],color=[],indices=[]
 function disk(joint,a,b,count){
  let start=pos.length/3
  function point(x,z,alpha){
   pos.push(x,joint,z)
   color.push(.005,.004,.006,contrast*alpha)
  }
  point(0,0,joint?1.258:.591)
  for(const r of joint?[.45,1]:[1]){
   for(let i=0;i<count;i++){
    const t=i*Math.PI*2/count
    point(a*Math.cos(t)*r,b*Math.sin(t)*r,r===1?0:.686)
    const q=start+1+i,w=start+1+(i+1)%count
    if(!joint||r<1)indices.push(start,w,q)
    else indices.push(q-count,w-count,w,q-count,w,q)
   }
   start+=count
  }
 }
 disk(0,.443,.533,12)
 for(const j of [4,7])disk(j,.129,.239,8)
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(color,4))
 shape.setIndex(indices)
 return shape
}

const feet=`
 if(position.y>.5){
  int joint=int(position.y)*3;
  vec4 x=texelFetch(steps,ivec2(joint,gl_InstanceID),0);
  vec4 y=texelFetch(steps,ivec2(joint+1,gl_InstanceID),0);
  vec4 z=texelFetch(steps,ivec2(joint+2,gl_InstanceID),0);
  float pivot=clamp(1.82*y.z,-1.,1.);
  vec4 shoe=vec4(position.x,-.086,position.z-.054-.12*pivot,1.);
  transformed=vec3(-dot(x,shoe),0.,-dot(z,shoe));
  float grade=dot(vec2(instanceMatrix[0].y,instanceMatrix[2].y),transformed.xz);
  density*=1.-smoothstep(.015,.208,dot(y,shoe)-grade);
 }
`

export function footShadow(texture,contrast,contacts){
 const disk=contacts?imprint(contrast):new T.CircleGeometry(1,14).rotateX(-Math.PI/2)
 if(!contacts){
  const colors=[]
  for(let i=0;i<disk.attributes.position.count;i++)colors.push(.043,.029,.035,i?0:contrast)
  disk.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 }
 const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 shade.customProgramCacheKey=()=>contacts?'Shoe contact':'Crowd shade'
 shade.onBeforeCompile=shader=>{
  if(contacts)shader.uniforms.steps={value:texture}
  shader.vertexShader=(contacts?'uniform highp sampler2D steps;\n':'')+
   'attribute float pedAlpha; varying float density;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ndensity=pedAlpha;'+(contacts?feet:''))
  shader.fragmentShader='varying float density;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=density;')
 }
 return {disk,shade}
}
