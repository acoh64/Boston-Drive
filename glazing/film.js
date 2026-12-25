import * as T from 'three'

export const windows={}
for(const id of ['A','B']){
 windows['bwPlane'+id]={value:new T.Vector4()}
 windows['bwProject'+id]={value:new T.Matrix4()}
 windows['bwFrame'+id]={value:null}
 windows['bwRange'+id]={value:null}
}
windows.bwWeight={value:new T.Vector2()}
windows.bwFar={value:new T.Vector2()}
windows.bwInstalled={value:0}

// All glass shares these two views, including mixed scenes with
// illustrated shop windows, furnished 3D displays and residential sash.
// Recover a distance along the specular path from the oblique depth;
// a fixed plane at infinity would make trees move with the viewer.
export const silver=`
uniform vec4 bwPlaneA,bwPlaneB;
uniform mat4 bwProjectA,bwProjectB;
uniform sampler2D bwFrameA,bwFrameB;
uniform highp sampler2D bwRangeA,bwRangeB;
uniform vec2 bwWeight,bwFar;
float bwScore(vec3 p,vec3 n,vec4 plane){
 float sep=abs(dot(vec4(p,1.),plane));
 float turn=dot(plane.xyz,n);
 return (1.-smoothstep(.95,4.2,sep))*smoothstep(.981,.9995,turn);
}
vec3 bwSample(vec3 incoming,vec3 p,vec3 r,float weight,mat4 projection,sampler2D pic,highp sampler2D distanceMap){
 vec4 start=projection*vec4(p,1.);
 vec4 delta=projection*vec4(r,0.);
 vec4 projected=start+delta*clamp(start.w*.64,16.,183.);
 if(projected.w<.05)return incoming;
 vec2 st=projected.xy*(.5/projected.w)+.5;
 // Reproject against the foreground only where the shift is modest.
 // Reject a depth return behind the mirror or beyond its frame.
 float raw=textureLod(distanceMap,st,0.).r*2.-1.;
 float slope=delta.z-delta.w*raw;
 float depth=(raw*start.w-start.z)/max(.00001,slope);
 vec4 nearPoint=start+delta*clamp(depth,.65,max(118.,start.w*3.21));
 vec2 uv=nearPoint.xy*(.5/max(.001,nearPoint.w))+.5;
 vec2 off=uv-st;
 float cond=step(.025,depth)*(1.-smoothstep(.014,.085,length(off)));
 st+=cond*off;
 vec2 edge=min(st,1.-st);
 float blend=weight*smoothstep(.006,.1,min(edge.x,edge.y));
 vec3 color=textureLod(pic,st,0.).rgb;
 return mix(incoming,min(vec3(5.8),color),blend);
}
vec3 bwReflect(vec3 p,vec3 normal,vec3 ray,vec3 base){
 vec3 offset=p-cameraPosition;
 float distance2=dot(offset,offset);
 if(distance2>647.*647.||bwWeight.x+bwWeight.y<.001)return base;
 vec3 N=faceforward(normal,offset,normal);
 vec2 w=bwWeight*vec2(bwScore(p,N,bwPlaneA),bwScore(p,N,bwPlaneB));
 w*=mix(vec2(1.-smoothstep(42.*42.,76.*76.,distance2)),vec2(1.-smoothstep(535.*535.,647.*647.,distance2)),bwFar);
 if(max(w.x,w.y)<.005)return base;
 if(w.x>=w.y)return bwSample(base,p,ray,w.x,bwProjectA,bwFrameA,bwRangeA);
 return bwSample(base,p,ray,w.y,bwProjectB,bwFrameB,bwRangeB);
}
`

const bare='vec3 bwReflect(vec3 p,vec3 normal,vec3 ray,vec3 base){return base;}\n'
export function film(shader){
 if(!windows.bwInstalled.value)return bare
 Object.assign(shader.uniforms,windows)
 return silver
}
