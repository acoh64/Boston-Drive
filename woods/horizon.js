import * as T from 'three'
import {distanceFog} from '../daylight/distance.js'
import {air} from '../atmosphere.js'
import {random} from '../roads.js'

const {PI,sin,cos,floor,min,max,ceil,hypot}=Math
const pitch=88,N=6*pitch,k=pitch/12

// Orthographic projections of the same nine tree structures seen from
// the pavement. Four bearings plus mirrored backs. Store wood separately,
// so leaf-off silhouettes still have the right branches. No image assets.
export function skyline(layers){
 const pixels=new Uint8Array(N*N*4),rng=random(62437)
 let origin=0
 function disc(x,y,r,bark=false,depth=0,light=1){
  const X=k*(6+x),Y=k*y,R=k*r
  const x0=max(0,floor(X-R)),x1=min(pitch-1,ceil(X+R))
  const y0=max(0,floor(Y-R)),y1=min(pitch-1,ceil(Y+R))
  for(let i=y0;i<=y1;i++)for(let j=x0;j<=x1;j++){
   const a=(j+.5-X)/R,b=(i+.5-Y)/R
   const d=1-a*a-b*b
   if(d<-.01)continue
   const m=origin+(i*N+j)*4
   if(bark){
    pixels[m]=max(pixels[m],min(255,floor(65+312*d)))
    continue
   }
   const seed=rng()
   if(.647*d+seed<.543)continue
   const h=121+depth*21+27*d
   if(h<=pixels[m+3])continue
   pixels[m+1]=255
   pixels[m+2]=min(255,floor((113+55*d+35*b+41*seed)*light))
   pixels[m+3]=min(255,h)
  }
 }
 for(let form=0;form<9;form++){
  const fine=layers[form*2].mesh.geometry
  const geo=layers[form*2+1].mesh.geometry
  const {position:p,bough:flags,speck}=geo.attributes
  for(let sector=0;sector<4;sector++){
   const tile=4*form+sector
   origin=(floor(tile/6)*pitch*N+(tile%6)*pitch)*4
   const u=cos(PI/4*sector),v=sin(PI/4*sector)
   for(const {points,radii} of fine.userData.scaffold){
    for(let j=1;j<points.length;j++){
     const a=points[j-1],b=points[j]
     const n=ceil(k*a.distanceTo(b)*1.48)
     for(let l=0;l<=n;l++){
      const t=l/n,s=1-t
      disc((a.x*s+b.x*t)*u-(a.z*s+b.z*t)*v,a.y*s+b.y*t,max(.093,.034+radii[j-1]*s+radii[j]*t),true)
     }
    }
   }
   for(let j=0;j<p.count;j++){
    if(flags.getW(j))continue
    const x=.5*(p.getX(j)+p.getX(j+3)),z=.5*(p.getZ(j)+p.getZ(j+3))
    const y=.5*(p.getY(j)+p.getY(j+3))
    const r=.71*hypot(x-p.getX(j),z-p.getZ(j),y-p.getY(j))
    disc(x*u-z*v,y,r,false,x*v+z*u,speck.getX(j+1))
    j+=3
   }
  }
 }
 const map=new T.DataTexture(pixels,N,N)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

const vertex=`
 attribute vec4 root;
 uniform vec2 closeRange;
 uniform float maxNear;
 attribute vec4 trait;
 uniform sampler2D arbPalette;
 uniform float bdSeason,bdSnow,bdDark,bdOvercast,bdTwilight;
 uniform vec3 bdSun;
 varying vec2 sampleAt;
 varying vec3 leaf,bark;
 varying float evergreen;
 varying vec3 vViewPosition;
 #include <fog_pars_vertex>
 vec4 treeHue(float i){
  return texture2D(arbPalette,vec2((i+.5)/8.,(trait.z+.5)/32.));
 }
 void main(){
  vec2 offset=root.xz-closeRange;
  if(dot(offset,offset)<=maxNear||dot(offset,offset)>3460000.){
   gl_Position=vec4(2.,2.,2.,1.);return;
  }
  vec2 toEye=normalize(cameraPosition.xz-root.xz);
  vec2 right=vec2(toEye.y,-toEye.x);
  float seed=trait.y;
  float rel=atan(toEye.x,toEye.y)-seed*61.953;
  float bearing=mod(floor(rel*1.27323954+.5),8.);
  float tile=trait.w*4.+mod(bearing,4.);
  vec2 corner=.5+.5*position.xy;
  if(bearing>3.5)corner.x=1.-corner.x;
  sampleAt=(vec2(mod(tile,6.),floor(tile/6.))+corner)/6.;
  vec3 p=root.xyz+vec3(right.x,0.,right.y)*(1.5*root.w*position.x);
  p.y+=(position.y+1.)*.6*trait.x;
  evergreen=step(7.5,trait.w);
  vec3 tint=treeHue(1.).rgb;
  if(bdSeason<.5){
   vec4 bloom=treeHue(5.);
   tint=mix(treeHue(0.).rgb,bloom.rgb,bloom.a*(.69+.25*seed));
  }else if(bdSeason>1.5){
   vec3 amber=mix(treeHue(2.).rgb,treeHue(3.).rgb,smoothstep(.396,1.,seed));
   tint=mix(tint,amber,smoothstep(.024,.519,seed+.09));
  }
  float y=.5+.5*position.y;
  tint=mix(tint,vec3(.721,.779,.802),evergreen*bdSnow*y);
  float day=clamp(.46*bdSun.y+.33*dot(toEye,bdSun.xz)+.5,.14,1.);
  vec3 key=mix(vec3(1.09,1.,.871),vec3(1.35,.684,.364),bdTwilight);
  vec3 scatter=vec3(.321,.401,.47)+key*day*(.96-.709*bdOvercast);
  vec3 ambient=mix(scatter,vec3(.093,.121,.182),bdDark);
  leaf=tint*ambient*(.448+.741*y)*(.854+.259*seed);
  bark=treeHue(4.).rgb*ambient*(.326+.48*y);
  vec4 mvPosition=viewMatrix*vec4(p,1.);
  vViewPosition=-mvPosition.xyz;
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }
`
const fragment=`
 uniform sampler2D outline;
 uniform vec3 bdSun;
 uniform float bdSeason;
 varying vec2 sampleAt;
 varying vec3 leaf,bark;
 varying float evergreen;
 varying vec3 vViewPosition;
 #include <fog_pars_fragment>
 void main(){
  vec4 q=texture2D(outline,sampleAt);
  float leaves=q.g*max(evergreen,step(bdSeason,2.5));
  if(max(q.r,leaves)<.273)discard;
  vec3 color=mix(bark,leaf*(q.b/max(.28,q.g)),smoothstep(.115,.52,leaves));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
  ${distanceFog.replaceAll('bsSun','bdSun')}
 }
`


// Immutable source data. Cull before sampling the palette and use the
// identical horizontal cut in the main pass, mirrors and water reflection.
export const modelRange=258
export function distant(scene,g,layers,trees,arbPalette){
 const center=new T.Vector2()
 const outline=skyline(layers)
 const mat=new T.ShaderMaterial({
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...air,
   arbPalette,outline:{value:outline},closeRange:{value:center},maxNear:{value:modelRange**2}},
  vertexShader:vertex,
  fragmentShader:fragment,fog:true,side:T.DoubleSide,forceSinglePass:true
 })
 const base=new T.PlaneGeometry(2,2)
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',base.attributes.position)
 geo.setIndex(base.index)
 const roots=new T.InstancedBufferAttribute(new Float32Array(trees.length*4),4)
 const traits=new T.InstancedBufferAttribute(new Float32Array(trees.length*4),4)
 for(let i=0;i<trees.length;i++){
  const p=trees[i]
  roots.setXYZW(i,p.x,g.height(p.x,p.z),p.z,p.radius)
  traits.setXYZW(i,p.h,p.seed,p.kind,p.form)
 }
 geo.setAttribute('root',roots)
 geo.setAttribute('trait',traits)
 geo.instanceCount=trees.length
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Urban forest · Distant banks'
 mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
 mesh.renderOrder=71
 scene.add(mesh)
 return {center,mesh,outline}
}
