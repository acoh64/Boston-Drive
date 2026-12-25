import * as T from 'three'
import {batch} from '../../architectural.js'
import {air} from '../../atmosphere.js'
import {roomLight} from '../patrons.js'

export function utensil(name,draw,rough=.357){
 const m=new T.MeshStandardMaterial({roughness:rough,side:T.DoubleSide,vertexColors:true})
 const B=batch(T,m,true)
 draw(B.frame(0,0),B)
 const obj=B.mesh(name)
 roomLight(obj,.778)
 obj.castShadow=false
 return obj
}
// Bright overhead fluorescent strips and a broader key from the front.
// Surface roughness changes across the thin film of oil. Keep specular
// reflections on the dark sauces as well as the lighter cut vegetables.
export function sauce(){
 return new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,uniforms:{noiseImage:air.bdNoise},
  vertexShader:`
   varying vec3 point,n,tint,at;
   void main(){
    vec3 q=position,N=normal;
    #ifdef USE_INSTANCING
     q=(instanceMatrix*vec4(q,1.)).xyz;N=mat3(instanceMatrix)*N;
    #endif
    n=normalMatrix*N;tint=color;
    vec4 p=modelViewMatrix*vec4(q,1.);
    point=p.xyz;at=q;
    gl_Position=projectionMatrix*p;
   }
  `,
  fragmentShader:`
   uniform sampler2D noiseImage;
   varying vec3 point,n,tint,at;
   float spot(vec3 ray,vec3 light,float k){
    float r=max(0.,dot(ray,normalize(light)));
    return pow(r,k)+.34*pow(r,k*.14);
   }
   void main(){
    vec3 v=normalize(-point);
    vec3 N=normalize(n);
    if(dot(N,v)<0.)N=-N;
    vec2 u=at.xz+vec2(.37,.53)*at.y;
    float mark=texture2D(noiseImage,u*1.52).x;
    vec3 fleck=texture2D(noiseImage,u*3.73).xyz;
    N=normalize(N+.092*(fleck-.5));
    vec3 a=normalize(vec3(-.58,.81,.37));
    vec3 b=normalize(vec3(.57,.69,-.71));
    float warm=.32+.78*max(0.,dot(N,a));
    float sky=.084+.349*max(0.,dot(N,b));
    vec3 base=tint*(.767+mark*.441+.116*fleck.y)*vec3(1.076,1.017,.913);
    vec3 ray=reflect(-v,N);
    float wet=.136+.254*mark+.213*pow(1.-max(0.,dot(N,v)),4.);
    float spec=spot(ray,a,113.)+.781*spot(ray,b,77.)+.352*spot(ray,vec3(.22,.83,.54),236.);
    vec3 rgb=base*(vec3(warm)+vec3(.89,1.,1.09)*sky)+vec3(1.,.833,.53)*wet*spec;
    gl_FragColor=vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `})
}
export function morsels(name,draw){
 const B=batch(T,sauce(),true)
 draw(B,B.frame(0,0))
 const m=B.mesh(name)
 m.castShadow=m.receiveShadow=false
 return m
}
export function mist(){
 const material=new T.ShaderMaterial({
  uniforms:{t:{value:0},density:{value:1},noise:air.bdNoise},transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 coord;
   void main(){
    coord=uv;
    vec4 h=modelViewMatrix*vec4(0.,0.,0.,1.);
    h.xy+=(uv-vec2(.5,.0))*vec2(.394,.332);
    gl_Position=projectionMatrix*h;
   }
  `,
  fragmentShader:`
   varying vec2 coord;
   uniform float t,density;
   uniform sampler2D noise;
   float mist(vec2 p){return texture2D(noise,p/256.).x;}
   void main(){
    vec2 q=coord;
    float ramp=smoothstep(0.,.213,q.y)*(1.-smoothstep(.137,1.,q.y));
    q.x+=q.y*.079*sin(t*2.+q.y*3.);
    vec2 p=q*vec2(5.,4.)-vec2(.032,t*1.16);
    float eddy=mist(p+vec2(.18*t,0.));
    p.x+=eddy*.91;
    float cloud=.611*mist(p)+.27*mist(p*2.1)+.119*mist(p*4.31);
    float roll=1.-smoothstep(.081,.444,abs(q.x-.5));
    float a=clamp((cloud-.348)*.92,.031,.47)*ramp*roll;
    gl_FragColor=vec4(1.,.957,.916,a*density);
   }
  `})
 const geo=new T.PlaneGeometry(.426,.338)
 geo.translate(0,.169,0)
 const m=new T.Mesh(geo,material)
 m.name='Wok steam';m.frustumCulled=false
 m.position.y=.106
 m.renderOrder=12
 m.setSteam=(t,d=1)=>{material.uniforms.t.value=t;material.uniforms.density.value=d}
 return m
}
// Contact shading moves with the bowls. The shadow fades to the table
// color inside the glass rather than drawing an opaque dark disc.
export function foot(r,d=.68){
 const mat=new T.ShaderMaterial({
  depthWrite:false,transparent:true,side:T.DoubleSide,uniforms:{opacity:{value:d}},
  vertexShader:'varying vec2 co;void main(){co=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float opacity;varying vec2 co;void main(){gl_FragColor=vec4(.085,.015,.007,opacity*(1.-smoothstep(.164,.496,length(co))));}'
 })
 const m=new T.Mesh(new T.PlaneGeometry(2*r,2*r),mat)
 m.rotation.x=-Math.PI/2;m.position.y=.0018;m.name='Warm contact shadow'
 return m
}
