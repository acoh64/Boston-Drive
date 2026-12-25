// Decode the cropped, articulated surface prepared by bake.py. All the
// vertex motion, including cheeks and fingers, is evaluated in model space.
import {T} from './rig.js'
export function array(encoded,Type){
 const raw=atob(encoded),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return new Type(bytes.buffer)
}
function atlas({rgba,size}){
 const t=new T.DataTexture(array(rgba,Uint8Array),size,size)
 t.colorSpace=T.SRGBColorSpace
 t.magFilter=T.LinearFilter
 t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true
 t.anisotropy=4
 t.needsUpdate=true
 return t
}

function geometry({p,f,uv,t,targets},skin){
 const faces=array(f,Uint16Array),tex=array(t,Uint16Array),coords=array(uv,Uint16Array)
 const positions=Float32Array.from(array(p,Int16Array),x=>x/50000)
 const g=new T.BufferGeometry(),source=new T.BufferGeometry()
 const key=new Map(),visible=[],st=[],tri=[],points=[]
 for(let i=0;i<faces.length;i+=4){
  for(const j of [i,i+1,i+2,i,i+2,i+3]){
   const id=faces[j]*65536+tex[j]
   if(!key.has(id)){
    key.set(id,visible.length)
    visible.push(faces[j])
    st.push(coords[2*tex[j]]/65535,coords[2*tex[j]+1]/65535)
   }
   tri.push(key.get(id))
   points.push(faces[j])
  }
 }
 source.setIndex(points)
 g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
 g.setIndex(tri)
 function unwrap(a,v=new Float32Array(visible.length*3)){
  for(let i=0;i<visible.length;i++){
   const j=visible[i]*3
   v[i*3]=a[j];v[i*3+1]=a[j+1];v[i*3+2]=a[j+2]
  }
  return v
 }
 function frame(pos,label){
  source.setAttribute('position',new T.BufferAttribute(pos,3))
  source.computeVertexNormals()
  for(const name of ['position','normal']){
   const a=new T.BufferAttribute(unwrap(source.getAttribute(name).array),3)
   if(label&&skin){
    const base=g.getAttribute(name).array
    for(let i=0;i<a.array.length;i++)a.array[i]-=base[i]
   }
   if(label){a.name=label;(g.morphAttributes[name]??=[]).push(a)}
   else g.setAttribute(name,a)
  }
 }
 frame(positions)
 for(const [label,[index,motion]] of Object.entries(targets)){
  const ids=array(index,Uint16Array),d=array(motion,Int16Array),dest=positions.slice()
  for(let j=0;j<d.length;j++)dest[3*ids[Math.floor(j/3)]+j%3]+=d[j]/100000
  frame(dest,label)
 }
 if(skin){
  // Skin on the welded surface so light moves continuously across the
  // UV seams. The lips and fingers have relative expression deltas, kept
  // separate from the moving bind pose to prevent double transforms.
  g.morphTargetsRelative=true
  g.setAttribute('rest',g.attributes.position.clone())
  const dest=positions.slice()
  source.setAttribute('position',new T.BufferAttribute(dest,3))
  g.userData.deform=fn=>{
   fn(positions,dest)
   source.computeVertexNormals()
   for(const name of ['position','normal']){
    const attr=g.attributes[name]
    unwrap(source.getAttribute(name).array,attr.array)
    attr.needsUpdate=true
   }
  }
 }else source.dispose()
 return g
}

// The lights are local to the passenger compartment. A warm streetlamp
// comes from camera left, with cold spill from the queued traffic and a
// red kick from the rear lamps of the player car. Use the animated normals
// for each. A fixed three-dimensional noise field sticks to the skin.
const shade=`
 varying vec3 actorPos;
 #ifdef IS_ARM
   varying vec3 armPos;
   uniform vec3 humerus;
 #endif
 float hash3d(vec3 p) {
   p=fract(p*vec3(.10317,.10304,.09731));
   p+=dot(p,p.yzx+33.31);
   return fract((p.x+p.y)*p.z);
 }
 float textureGrain(vec3 p){
   vec3 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(mix(hash3d(i),hash3d(i+vec3(1,0,0)),f.x),
     mix(hash3d(i+vec3(0,1,0)),hash3d(i+vec3(1,1,0)),f.x),f.y),
     mix(mix(hash3d(i+vec3(0,0,1)),hash3d(i+vec3(1,0,1)),f.x),
     mix(hash3d(i+vec3(0,1,1)),hash3d(i+1.),f.x),f.y),f.z);
 }
 float ovalFall(vec2 p){return exp(-dot(p,p));}
`
const finish=`
 vec3 P=actorPos;
 float side=abs(P.x);
 float grain=textureGrain(P*894.);
 float tone=textureGrain(P*149.);
 vec3 base=diffuseColor.rgb;
 vec3 N=normalize(normal);
 vec3 V=normalize(vViewPosition);
 vec3 K=normalize(vec3(-.58,.73,.73));
 vec3 L=normalize(vec3(.82,.6,-.72));
 float keyLight=smoothstep(-.28,1.22,dot(N,K));
 float sideLight=pow(max(0.,dot(L,N)),1.5);
 float accent=max(0.,dot(N,normalize(vec3(-.72,-.18,.45))));
 float shadow=1.,rough=0.,shine=0.;
 #if defined(IS_HEAD) || defined(IS_ARM)
   base*=vec3(1.06,.97,.91) * (.86+.10*tone+.17*grain);
   rough=.33;
   shine=.068;
 #endif
 #ifdef IS_HEAD
   float brow=smoothstep(-.018,.037,P.y)*smoothstep(-.04,.04,P.z);
   float orbit=ovalFall(vec2((side-.033)/.019,(P.y+.001)/.009))*smoothstep(.045,.07,P.z);
   float beard=(1.-smoothstep(-.096,-.053,P.y-.015*smoothstep(.024,.061,side)+.011*smoothstep(.045,.069,side)))
      * smoothstep(-.160,-.094,P.y)*smoothstep(-.013,.052,P.z);
   float stache=ovalFall(vec2(P.x/.024,(P.y+.060+.008*pow(side/.025,2.))/.005));
   float lips=ovalFall(vec2(P.x/.023,(P.y+.072)/.009))*smoothstep(.085,.10,P.z);
   float hairline=smoothstep(.053,.071,side)*smoothstep(.012,.032,P.z)*(1.-smoothstep(.038,.057,P.z));
   float whiskers=clamp(max(beard,stache)*(1.-lips)+hairline*smoothstep(-.045,-.016,P.y),0.,1.);
   float stipple=textureGrain(P*vec3(783.,462.,663.));
   base*=mix(vec3(1.),vec3(.335,.382,.431)*(.48+.99*stipple),whiskers);
   base*=1.-.29*orbit;
   base*=mix(vec3(1.),vec3(1.,.75,.71),lips*.72);
   // Shade under the bill and the jaw, a warm bounce over the cheekbones.
   shadow=(1.-.66*brow)*(.245+.755*smoothstep(-.139,-.098,P.y));
   base*=mix(vec3(1.),vec3(1.07,.92,.87),ovalFall(vec2((side-.048)/.021,(P.y+.026)/.015)));
   float temple=smoothstep(.045,.066,side)*smoothstep(-.009,.015,P.z)
     *(1.-smoothstep(.036,.044,P.z-.60*max(0.,P.y)));
   float buzz=max(temple,smoothstep(.030,.062,P.y)*(1.-smoothstep(-.041,.015,P.z)));
   base=mix(base,vec3(.031,.018,.012)*(.54+1.12*grain),buzz*smoothstep(-.04,-.015,P.y));
   float crease=abs(P.y+.014-.85*(side-.033)*(side-.033)/.021);
   base*=1.-.19*exp(-crease*1470.)*ovalFall(vec2((side-.032)/.015,(P.y+.014)/.005));
   float nares=ovalFall(vec2((side-.0086)/.004,(P.y+.048)/.0025))*smoothstep(.098,.114,P.z);
   base*=1.-.81*nares;
   float cant=abs(P.x+.00051*sin(P.y*182.));
   float worry=ovalFall(vec2((cant-.006)/.0017,(P.y-.016)/.010)) * smoothstep(.073,.091,P.z);
   base*=1.-.21*worry;
   shadow*=1.-.29*smoothstep(.012,.046,P.y)*smoothstep(.025,.076,P.z);
   // Shade the crease beneath the chin, the contact at the collar and
   // the cap's soft shadow. The screen-right cheek catches cool street light.
   shadow*=1.-.41*ovalFall(vec2(side/.065,(P.y+.133)/.021))*smoothstep(.012,.055,P.z);
   float baseNeck=P.y+.151+.017*(P.z+.025)/.057;
   shadow*=1.-.59*ovalFall(vec2(side/.11,baseNeck/.013));
   shadow*=1.-.28*ovalFall(vec2(side/.041,(P.y+.127)/.037))*smoothstep(.004,.031,P.z);
   shadow*=1.-.30*smoothstep(.001,.041,P.y)*smoothstep(.0,.067,P.z);
   base*=1.-.28*ovalFall(vec2((side-.023)/.015,(P.y+.056-.78*(side-.023))/.0038))
     *smoothstep(.076,.09,P.z);
   shine*=1.-.86*whiskers;
 #endif
 #ifdef IS_ARM
   // Soft contact at the cuff, between the two bones when the elbow
   // flexes and just under the watch. Use the moving hinge for these.
   float upper=dot(armPos,humerus);
   float close=max(length(armPos-humerus*max(.029,upper)),
                   length(armPos-vec3(0.,max(.029,armPos.y),0.)));
   float fold=smoothstep(-.003,.018,min(upper,armPos.y))*
     (1.-smoothstep(.046,.084,close));
   float elbow=exp(-dot(armPos,armPos)*167.);
   shadow=(.62+.38*smoothstep(-.032,.102,armPos.y))*(1.-.63*fold);
   shadow*=1.-.67*smoothstep(.054,.112,upper);
   shadow*=.62+.38*smoothstep(.009,.023,abs(P.y-.221));
   base*=mix(vec3(1.),vec3(1.12,.83,.76),elbow);
   float bumps=textureGrain(P*vec3(302.,191.,453.));
   float hand=smoothstep(.243,.3,P.y);
   base*=vec3(.94,.93,.94)*(.89+.23*bumps);
   // Fine, tapered hairs follow the turning radius. Filter them at
   // wide angles and retain the underlying three-dimensional grain.
   vec3 stroke=vec3(P.x*1140.+P.y*196.,P.y*131.,P.z*1260.+P.y*112.);
   stroke.xz+=vec2(3.7,-2.3)*textureGrain(P*42.);
   float blur=length(fwidth(stroke.xz));
   float hair=smoothstep(.688,.947,textureGrain(stroke));
   hair*=smoothstep(.03,.1,P.y)*(1.-smoothstep(.246,.298,P.y))*(1.-smoothstep(.5,1.7,blur));
   base*=1.-.21*hair;
   float tendons=cos((P.x-P.y*.12)*264.+sin(P.y*84.)*.25)*hand*
     (1.-smoothstep(.339,.37,P.y));
   base*=1.+.115*tendons;
   // Cool nail bed, a narrow free edge and warmer knuckles. These
   // markings live on the rest hand as the finger articulates.
   vec2 bed=abs(vec2((P.x+.002)/.0057,(P.y-.435)/.0063));
   float rim=length(max(bed-.49,0.));
   float nail=(1.-smoothstep(.37,.54,rim))*smoothstep(.001,.0037,P.z);
   base*=1.-.25*exp(-abs(rim-.54)*11.)*smoothstep(.001,.0037,P.z);
   base=mix(base,vec3(.72,.372,.277),.53*nail);
   base+=vec3(.32,.28,.23)*nail*smoothstep(.438,.4409,P.y);
   shine+=.21*nail;
   float joint=ovalFall(vec2(P.x/.016,(P.y-.397)/.007))+
     .62*ovalFall(vec2(P.x/.012,(P.y-.418)/.004));
   float wrinkle=sin(P.y*3031.+P.x*P.x*38900.+tone*3.7);
   base*=mix(vec3(1.),vec3(1.075,.83,.81)*(.955+.074*wrinkle),joint);
 #endif
 #ifdef IS_BROWS
   base=vec3(.039,.018,.009)*(.7+.4*grain);
   shadow=.69;
 #endif
 #ifdef IS_EYE
   // The two fitted corneas are offset from the skeleton in opposite
   // directions. Measure each pupil and glint from its optical centre.
   vec2 iris=P.xy-vec2(signEye*.00136,-.00072);
   base*=vec3(.70,.63,.58);
   base*=.08+.92*smoothstep(.0019,.0031,length(iris));
 #endif
 #ifdef IS_TEETH
   shadow=.23+.36*smoothstep(.053,.095,P.z);
   base*=vec3(1.,.995,.98);
 #endif
 float crest=pow(max(dot(N,normalize(K+V)),0.),mix(96.,27.,rough));
 float edge=pow(1.-max(dot(N,V),0.),3.);
 vec3 local=base*(vec3(.136,.171,.231)+keyLight*vec3(1.28,.956,.70)
   + accent*vec3(.25,.086,.045)+sideLight*vec3(.70,1.06,1.55));
 local+=shine*(.53+.48*grain)*crest*vec3(1.,.80,.63)+.44*edge*sideLight*vec3(.30,.53,.92);
 // Resolve the key and rim here. The actor already has the Highlander's
 // rear-lamp kick. A second city-light pass would make skin glow like a
 // shop window and wipe the eyes out in the night bloom.
 outgoingLight=shadow*(local*.68+.044*outgoingLight);
 #ifdef IS_EYE
   // A broad skin highlight on the cornea would wash out one pupil
   // as the head turns. Keep the eye itself in soft shade under the brim.
   outgoingLight=base*(.24+.32*keyLight+.17*sideLight);
   vec3 cornea=normalize(vec3(iris,max(.0001,P.z-.0058)));
   outgoingLight+=.46*pow(max(0.,dot(cornea,normalize(vec3(-.171,.115,1.)))),590.);
   outgoingLight+=vec3(.047,.061,.085)*pow(max(0.,dot(cornea,normalize(vec3(.169,.096,1.)))),360.);
 #endif
 gl_FragColor=vec4(outgoingLight,diffuseColor.a);
`

export function player(data){
 if(data.edition!==3)throw Error('Unexpected actor data')
 const pages=Object.fromEntries(Object.entries(data.pages).map(([k,d])=>[k,atlas(d)]))
 const meshes={}
 for(const [k,d] of Object.entries(data.meshes)){
  const m=new T.MeshStandardMaterial({map:pages[d.material],roughness:.78,envMapIntensity:.08})
  const type=({face:'HEAD',arm:'ARM',brows:'BROWS',teeth:'TEETH'})[k]||'EYE'
  const skin=type==='HEAD'||type==='ARM'
  if(type==='BROWS'){m.side=T.DoubleSide;m.transparent=true;m.depthWrite=false;m.alphaTest=.05}
  if(type==='EYE'){m.alphaTest=.2;m.side=T.DoubleSide}
  m.defines={['IS_'+type]:1}
  if(type==='EYE')m.defines.signEye=k==='eyeL'?'1.':'-1.'
  m.customProgramCacheKey=()=>k+'-driver-5'
  m.onBeforeCompile=s=>{
   s.vertexShader=(skin?'attribute vec3 rest;\n':'')+'varying vec3 actorPos;\n'+
    s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n actorPos='+(skin?'rest':'position')+';')
   if(type==='ARM'){
    s.uniforms.wrist={value:mesh.userData.wrist}
    s.uniforms.humerus={value:mesh.userData.humerus}
    s.vertexShader='uniform mat4 wrist; varying vec3 armPos;\n'+s.vertexShader
     .replace('#include <morphnormal_vertex>','#include <morphnormal_vertex>\n'+
       'objectNormal=mix(objectNormal,mat3(wrist)*objectNormal,smoothstep(.23,.277,position.y));')
     .replace('#include <morphtarget_vertex>','#include <morphtarget_vertex>\n'+
       'transformed=mix(transformed,(wrist*vec4(transformed,1.)).xyz,smoothstep(.23,.277,position.y)); armPos=transformed;')
   }
   s.fragmentShader=shade+s.fragmentShader.replace('#include <opaque_fragment>',finish)
  }
  const mesh=meshes[k]=new T.Mesh(geometry(d,skin),m)
  mesh.name=k
  if(skin)mesh.frustumCulled=false
 }
 return meshes
}
