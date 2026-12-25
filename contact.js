import * as T from 'three'
export function contact(){
 const n=48,img=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n*2-1,v=(y+.5)/n*2-1
  img[4*(n*y+x)+3]=Math.round(154*Math.exp(-5.4*(u**4+v**6)))
 }
 const map=new T.DataTexture(img,n,n)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
}

// Project the broad contact patch back onto the roadway. A single flat
// plane disappears into the ramp when the wheels straddle a grade break.
export function truckShadow(root,width,length){
 const patch=new T.Mesh(new T.PlaneGeometry(width,length,4,14).rotateX(-Math.PI/2),contact())
 patch.name='Tire contact'
 root.add(patch)
 const a=patch.geometry.attributes.position
 const base=a.array.slice(),v=new T.Vector3(),inv=new T.Quaternion()
 return (height,wet=0)=>{
  patch.visible=wet<.425
  if(!patch.visible)return
  inv.copy(root.quaternion).invert()
  for(let i=0;i<a.count;i++){
   v.fromArray(base,3*i).applyQuaternion(root.quaternion).add(root.position)
   v.y=height(v.x,v.z)+.029
   v.sub(root.position).applyQuaternion(inv)
   a.setXYZ(i,v.x,v.y,v.z)
  }
  a.needsUpdate=true
  patch.material.opacity=1-2.35*wet
 }
}
