import {frameInfo} from './cut.js'
import {overlay} from './plates.js'

const {width,height,list,mode,secret,vertical,duration}=window.plan
const post=(dest,body,tick='')=>fetch(dest,{method:'POST',body,headers:{'x-key':secret,'x-tick':String(tick)}})
function canvas(){
 const c=document.createElement('canvas')
 c.width=width
 c.height=height
 return c
}
const vertex='#version 300 es\n'+
 'void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0),0.,1.);}'
const fragment=`#version 300 es
precision highp float;
uniform vec2 res;
uniform vec4 lens;
uniform float t;
uniform float duration;
uniform int style;
uniform sampler2D source;
uniform sampler2D ink;
uniform sampler2D nextPlate;
uniform float dissolve;
out vec4 frag;

float grain(vec2 pos){
 vec3 p=fract(vec3(pos.xyx)*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float luma(vec3 c){return dot(c,vec3(.222,.707,.071));}
vec3 samplePlate(sampler2D plate,vec2 uv){
 vec2 dim=vec2(textureSize(plate,0));
 vec2 px=(uv-.5)*vec2(1.,res.y/res.x)*lens.z;
 float a=lens.w;
 vec2 st=lens.xy+mat2(cos(a),sin(a),-sin(a),cos(a))*px*vec2(1.,dim.x/dim.y);
 // A small four-tap lens filter keeps the bridge cables and lettering stable.
 vec2 w=.235*lens.z*dim.x/dim/res.x;
 vec2 w2=w*vec2(-1.,1.);
 vec3 filtered=(texture(plate,st+w).rgb+texture(plate,st+w2).rgb+
   texture(plate,st-w).rgb+texture(plate,st-w2).rgb)*.25;
 vec3 body=texture(plate,st).rgb;
 return mix(body,filtered,.78);
}
// Rack focus across the two lights. Each plate is defocused independently,
// so window mullions cannot read as reflections across the incoming grille.
vec3 focus(sampler2D src,vec2 uv,float amount,float span) {
 if(amount<.006)return samplePlate(src,uv);
 vec2 size=vec2(textureSize(src,0));
 float rad=span*size.x*amount;
 float level=log2(max(1.,rad*.62));
 vec3 c=textureLod(src,uv,level).rgb*2.;
 // Two rotated rings of taps approximate a circular aperture.
 for(int i=0;i<12;i++){
  float phi=6.2831853*(float(i)+.24)/12.;
  vec2 offset=vec2(cos(phi),sin(phi))*(i%2==1?.51:1.)*rad/size;
  c+=textureLod(src,uv+offset,level).rgb;
 }
 return mix(samplePlate(src,uv),c/14.,smoothstep(0.,2.,rad));
}
vec3 matchLights(vec2 d,float z){
 // These angles are measured from the two lenses, not display pixels.
 // Counter the last few centimetres of the approach to the steeple.
 float span=res.y>res.x?.22037:.13472;
 float home=smoothstep(.0,.425,z);
 float u=clamp((77.+z*29.)/95.,0.,1.);
 float correction=.997*4.146/(4.146+9.*pow(1.-u,2.));
 vec2 windowUV=.5+d*mix(1.,correction,home)-vec2(0.,.0024*home);
 vec2 bulbs=vec2(abs(d.x)/span-1.,d.y*res.y/(res.x*span));
 float r2=dot(bulbs,bulbs);
 float outOfFocus=smoothstep(.035,.56,z);
 float arriving=1.-smoothstep(.45,.935,z);
 vec3 window=focus(source,windowUV,.24*outOfFocus,span);
 vec3 street=focus(nextPlate,.5+d,.18*arriving,span);
 float before=1.-smoothstep(.055,.57,z);
 float after=smoothstep(.432,.972,z);
 vec3 col=window*before+street*after;
 float sweep=1.-before-after;
 // A blue-black pause under the ringing tail of the march. The two
 // pools of light float free, cool and shrink to the size of the lenses.
 float h=smoothstep(.225,.834,z);
 float r=mix(.263,.096,h);
 vec3 gold=mix(vec3(1.,.64,.18),vec3(1.,.86,.59),h);
 vec3 light=gold*(.47*exp(-r2*3.85)+.88*exp(-r2/(r*r*2.25)));
 light+=vec3(1.,.99,.83)*.94*exp(-r2/(r*r*.68));
 light+=gold*.135*exp(-abs(bulbs.y)*39.-abs(bulbs.x)*1.78);
 return col+sweep*(vec3(.033,.046,.081)+light);
}
void main(){
 // The first row read back by GL is the first row of the raw FFmpeg input.
 vec2 uv=gl_FragCoord.xy/res,d=uv-.5;
 float radius=dot(d,d);
 vec3 col=dissolve>0.?matchLights(d,dissolve):samplePlate(source,uv);
 float y=luma(col);
 float noise=grain(floor(gl_FragCoord.xy)+floor(30.*t)*vec2(1921.11,317.9))-.5;
 if(style==1){
  // An uneven pool of warm light over the engraved plates.
  vec2 l=d+vec2(.09*sin(.88*t),.075*sin(1.2*t)-.008);
  float light=1.078-.42*dot(l,l)+.007*sin(t*5.2);
  col=(mix(vec3(y),col,1.10)-.37)*1.102+.371;
  col*=light*vec3(1.033,1.005,.968);
  col+=vec3(.012,.026,.044)*(1.-y);
  col*=1.-.175*smoothstep(.131,.475,radius);
 }else if(style==2){
  // Darken the contemporary skyline around the in-engine steeple.
  float building=1.-smoothstep(.035,.178,abs(d.x));
  float light=smoothstep(.45,.819,uv.y)*(1.-building);
  col=mix(vec3(y)*vec3(.94,1.,1.18),col,.81);
  col*=mix(1.,.14,light);
  col=col*(1.041-.68*radius)+vec3(.005,.014,.037);
  col*=1.+.028*sin((uv.y+.42*uv.x)*1700.);
 }else{
  // Stay close to the grade of the game, keeping detail in shaded interiors.
  col=(mix(vec3(y),col,1.055)-.39)*1.051+.394;
  col+=vec3(.009,.012,.018)*(1.-y)+vec3(.009,.004,-.012)*y;
  col*=1.-.135*smoothstep(.068,.487,radius);
  if(style==3){
   float start=res.y>res.x?10.8:20.8;
   float v=1.-smoothstep(start,start+2.5,t);
   col*=1.-v*(.09+.37*radius);
  }
 }
 vec4 top=texture(ink,uv);
 col=mix(col,top.rgb,top.a);
 col+=noise*(style==1?.038:(style==2?.027:.008));
 float exposure=smoothstep(.0,.46,t)*(1.-smoothstep(duration-.59,duration-.065,t));
 frag=vec4(clamp(col*exposure,0.,1.),1.);
}
`
async function play(){
 await document.fonts.ready
 const gl=canvas().getContext('webgl2',{alpha:false,depth:false,antialias:false,powerPreference:'high-performance'})
 if(!gl)throw Error('WebGL 2 unavailable')
 const c=canvas().getContext('2d',{willReadFrequently:false})
 const shader=(type,src)=>{
  const p=gl.createShader(type)
  gl.shaderSource(p,src)
  gl.compileShader(p)
  if(!gl.getShaderParameter(p,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(p))
  return p
 }
 const program=gl.createProgram()
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex))
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment))
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const uniform=name=>gl.getUniformLocation(program,name)
 const [time,style,lens,dissolve]=['t','style','lens','dissolve'].map(uniform)
 gl.uniform2f(uniform('res'),width,height)
 gl.uniform1f(uniform('duration'),duration)
 for(const [j,key] of ['source','ink','nextPlate'].entries()){
  gl.uniform1i(uniform(key),j)
  gl.activeTexture(gl.TEXTURE0+j)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 }
 const bytes=new Uint8Array(width*height*4)
 const upload=asset=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,asset)
 const decode=async file=>{
  const item=new Image()
  item.src=file
  await item.decode()
  return item
 }
 // Decode at most one shot ahead. A repeated still needs a single upload.
 const frameAt=i=>frameInfo(i,mode==='cover',vertical)
 let file='',next=decode(frameAt(list[0]).file)
 for(const [index,i] of list.entries()){
  const f=frameAt(i)
  if(f.file!==file){
   const pixels=await next
   gl.activeTexture(gl.TEXTURE0)
   upload(pixels)
   const mips=!!f.incoming||typeof f.source==='string'||Math.max(width,height)<1550
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
   if(mips)gl.generateMipmap(gl.TEXTURE_2D)
   file=f.file
  }
  if(index+1<list.length){
   const following=frameAt(list[index+1]).file
   if(following!==file)next=decode(following)
  }
  gl.uniform1f(dissolve,f.cross||0)
  if(f.incoming){
   gl.activeTexture(gl.TEXTURE2)
   upload(await decode(f.incoming))
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   gl.generateMipmap(gl.TEXTURE_2D)
  }
  const scale=Math.max(width,height)/1920
  c.setTransform(scale,0,0,scale,0,0)
  c.clearRect(0,0,1920,1920)
  const data=overlay(c,f,mode==='poster'||mode==='cover')
  gl.activeTexture(gl.TEXTURE1)
  upload(c.canvas)
  gl.uniform4fv(lens,data.lens)
  gl.uniform1i(style,data.style)
  gl.uniform1f(time,f.t)
  gl.drawArrays(gl.TRIANGLES,0,3)
  gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
  const err=gl.getError()
  if(err!==gl.NO_ERROR||gl.isContextLost())throw Error('Lost frame '+i+', GL error '+err)
  if(!(await post('rgba',bytes,i)).ok)throw Error('Encoder stopped at '+i)
 }
}
play().catch(e=>post('problem',String(e)+'\n'+e.stack))
