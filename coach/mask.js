import * as T from 'three'

// The camera in the driver's seat and the public street see the same
// moving silhouette. A second compact mesh shares the smaller index
// range and all attributes with the body. No GLTF data is duplicated.
export function silhouette(panel,rig){
 const {geo,count,tail}=panel
 const form=new T.BufferGeometry()
 for(const key of ['position','parts'])form.setAttribute(key,geo.attributes[key])
 form.setIndex(geo.index)
 form.setDrawRange(count,tail)
 form.boundingSphere=geo.boundingSphere
 const flat=new T.ShaderMaterial({
  uniforms:{pivots:{value:rig.M}},colorWrite:false,side:T.DoubleSide,
  vertexShader:`
   attribute vec4 parts;
   uniform mat4 pivots[24];
   void main(){
    vec4 p=pivots[int(parts.x+.5)]*vec4(position,1.);
    gl_Position=projectionMatrix*modelViewMatrix*p;
   }`,
  fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
 })
 const mesh=new T.Mesh(form,flat)
 mesh.name='Highlander · moving shade'
 return mesh
}
