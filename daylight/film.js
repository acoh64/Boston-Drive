import * as T from 'three'
import {distanceFog} from './distance.js'
import {roofField,shadeAmbient} from './overhead.js'

// Lift the receiver by a fraction of one local texel, in metres.
// PCF uses the hardware depth compare. Independent offsets are applied
// in atlas texels so the last sample stays in its own scissor rectangle.
const projection=`
#define BS_SOLAR 1
uniform highp sampler2DShadow bsDepth;
uniform mat4 bsWorld[4];
uniform vec4 bsTile[4];
uniform vec4 bsStep;
uniform vec3 bsSun;
uniform vec2 bsPixel;
uniform float bsOn;

float bsWeight(vec3 p){
 vec3 m=abs(p);
 return (1.-smoothstep(.726,.971,max(m.x,m.y)))*step(m.z,.993);
}
float bsRead(vec3 p,vec4 t,float reach){
 vec3 q=vec3(p.xy*t.zw+t.xy,p.z*.5+.5);
 if(reach<.01)return texture(bsDepth,q);
 vec2 d=bsPixel*reach;
 vec2 a=d*vec2(.84,.39);
 vec2 b=d*vec2(-.39,.84);
 float z=texture(bsDepth,q)*1.2;
 z+=texture(bsDepth,vec3(q.xy+a,q.z));
 z+=texture(bsDepth,vec3(q.xy-a,q.z));
 z+=texture(bsDepth,vec3(q.xy+b,q.z));
 z+=texture(bsDepth,vec3(q.xy-b,q.z));
 return z*(1./5.2);
}
float bsShade(vec3 eye,vec3 N){
 // vViewPosition points back to the camera in all Three light models.
 vec3 n=N*mat3(viewMatrix);
 vec3 p=cameraPosition-eye*mat3(viewMatrix);
 float facing=dot(n,bsSun);
 n*=facing>=0.?1.:-1.;
 float slope=sqrt(1.-min(1.,facing*facing));
 vec3 push=n*(.311+1.19*slope)+bsSun*.192;
 vec3 a=(bsWorld[0]*vec4(p+bsStep.x*push,1.)).xyz;
 float A=bsWeight(a),visibility=1.;
 if(A>.0)visibility=bsRead(a,bsTile[0],.954);
 if(A<.999){
  vec3 b=(bsWorld[1]*vec4(p+bsStep.y*push,1.)).xyz;
  float B=bsWeight(b),city=1.;
  if(B>.0)city=bsRead(b,bsTile[1],.829);
  if(B<.999){
   vec3 c=(bsWorld[2]*vec4(p+bsStep.z*push,1.)).xyz;
   float C=bsWeight(c),district=1.;
   if(C>.0)district=mix(1.,bsRead(c,bsTile[2],.756),C);
   city=mix(district,city,B);
  }
  visibility=mix(city,visibility,A);
 }
 // Crossing a parked car's shadow with that of a building can only
 // block the same sun once. A moving caster never lives in bsWorld[0].
 vec3 d=(bsWorld[3]*vec4(p+bsStep.w*push,1.)).xyz;
 float D=bsWeight(d);
 if(D>0.&&visibility>.001)visibility=min(visibility,mix(1.,bsRead(d,bsTile[3],.975),D));
 return visibility;
}
`
const marker='getDirectionalLightInfo( directionalLight, directLight );'
const direct=T.ShaderChunk.lights_fragment_begin.replace(marker,marker+`
  #if UNROLLED_LOOP_INDEX == 0
    if ( receiveShadow && bsOn > .001 && directLight.visible ) {
     float visibilityFromSun=bsShade(vViewPosition,normal);
     directLight.color*=mix(1.,visibilityFromSun,bsOn);
    }
  #endif`)

export function daylightShader(shader){
 shader.fragmentShader=projection+roofField+shader.fragmentShader
  .replace('#include <lights_fragment_begin>',direct)
  .replace('#include <aomap_fragment>',shadeAmbient)
  .replace('#include <fog_fragment>',distanceFog)
}
