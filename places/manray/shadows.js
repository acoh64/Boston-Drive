import * as T from 'three'

// Shared soft contacts under the moving crowd, bar rails and stool feet.
// The ellipses stop just above the floor so they cannot climb the walls.
export function shadows(group){
 const geo=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 patchUV;
   void main(){
    patchUV=uv*2.-1.;
    gl_Position=projectionMatrix*(modelViewMatrix*(instanceMatrix*vec4(position,1.)));
   }
  `,
  fragmentShader:`
   varying vec2 patchUV;
   void main(){
    float r=dot(patchUV,patchUV);
    float ao=(1.-smoothstep(.04,1.,r))*(.23+.62*exp(-7.*r));
    gl_FragColor=vec4(.006,.003,.008,ao);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `})
 const disk=new T.InstancedMesh(geo,mat,128)
 disk.frustumCulled=false
 disk.name='ManRay · contact shadows'
 disk.instanceMatrix.setUsage(T.DynamicDrawUsage)
 group.add(disk)
 let n=0,base=0
 const m=new T.Matrix4()
 function shade(a,d,y,w,l){
  m.makeScale(w,1,l);m.setPosition(a,y,-d)
  disk.setMatrixAt(n++,m)
 }
 for(const [x,d,width,count,alt] of [[-5.005,14.787,12.618,9,.003],[5.681,18.89,6.454,4,.003],[10.268,7.08,7.783,5,.015]]){
  for(let j=0;j<count;j++){
   const a=width*((j+.5)/count-.5)
   if(x<9||Math.abs(a)>.48)shade(x,d+a,alt,.67,.69)
  }
  shade(x+(x<0?-1.19:1.19),d,alt,1.83,width*.78)
 }
 for(const x of [-4.611,4.611])shade(x,23.22,.003,1.39,1.48)
 for(const [x,d]of [[6.34,2.478],[6.34,4.117],[6.34,5.827],[6.61,11.769]])shade(x,d,.015,.776,.683)
 base=n
 return people=>{
  n=base
  for(const p of people){
   if(p.alpha<.1||p.role!=='dance'&&p.role!=='watch')continue
   shade(p.x,p.d,.004,.613*p.alpha,.56*p.alpha)
   shade(p.x,p.d-.25,.005,.413*p.alpha,1.21*p.alpha)
  }
  disk.count=n
  disk.instanceMatrix.needsUpdate=true
 }
}
