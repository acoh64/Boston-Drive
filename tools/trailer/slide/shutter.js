import {AdditiveBlending,Camera,FramebufferTexture,HalfFloatType,Mesh,NoBlending,
 PlaneGeometry,Scene,ShaderMaterial,WebGLRenderTarget} from 'three'

// Expose the actual 3D scene (including bones, lens and leaves) over a short
// shutter. Read the game's normal antialiased canvas so the plaza's bespoke
// probe and display shaders keep the same colors as in the single sample.
// Only two image buffers, regardless of the number of temporal samples.
export function shutter(renderer,render){
 const {width,height}=renderer.domElement
 const sample=new FramebufferTexture(width,height)
 const sum=new WebGLRenderTarget(width,height,{type:HalfFloatType,depthBuffer:false})
 const scene=new Scene(),cam=new Camera()
 const vertexShader='varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const plane=new PlaneGeometry(2,2)
 const integrate=new ShaderMaterial({
  uniforms:{image:{value:sample},weight:{value:1}},
  transparent:true,depthTest:false,depthWrite:false,blending:AdditiveBlending,
  vertexShader,fragmentShader:'varying vec2 at;uniform sampler2D image;uniform float weight;void main(){gl_FragColor=vec4(pow(texture2D(image,at).rgb,vec3(2.2))*weight,1.);}'
 })
 const develop=new ShaderMaterial({
  uniforms:{image:{value:sum.texture}},
  depthTest:false,depthWrite:false,blending:NoBlending,vertexShader,
  fragmentShader:'varying vec2 at;uniform sampler2D image;void main(){gl_FragColor=vec4(pow(texture2D(image,at).rgb,vec3(1./2.2)),1.);}'
 })
 const quad=new Mesh(plane,integrate)
 quad.frustumCulled=false
 scene.add(quad)
 const supported=renderer.extensions.has('EXT_color_buffer_float')
 return {
  expose(time,draw){
   if(!supported){draw(time);return}
   const clear=renderer.autoClear
   const samples=time<2.25?11:5
   const span=1/84
   quad.material=integrate
   integrate.uniforms.weight.value=1/samples
   for(let i=0;i<samples;i++){
    renderer.setRenderTarget(null)
    renderer.autoClear=clear
    draw(time+((i+.5)/samples-.5)*span)
    renderer.copyFramebufferToTexture(sample)
    renderer.autoClear=false
    renderer.setRenderTarget(sum)
    // The game can leave a sky-color clear active when entering this scene.
    // Overwrite every pixel on the first pass instead of inheriting it.
    integrate.blending=i?AdditiveBlending:NoBlending
    render.call(renderer,scene,cam)
   }
   renderer.autoClear=clear
   renderer.setRenderTarget(null)
   quad.material=develop
   render.call(renderer,scene,cam)
  },
  dispose(){
   for(const asset of [sample,sum,plane,integrate,develop])asset.dispose()
  }
 }
}
