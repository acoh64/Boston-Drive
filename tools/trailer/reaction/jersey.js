import {T} from './rig.js'
import {array} from './surface.js'

// The jersey is one manifold from sleeve to sleeve. Carry the embroidery
// along in material space so it never slides over a fold or the door.
const textile=`
varying vec3 clothPoint;
varying vec3 binding;
float rect(vec2 q,vec2 size){
 vec2 d=abs(q)-size;
 return max(d.x,d.y);
}
float varsity(vec2 p){
 vec2 a=p-vec2(-34.,0.);
 float one=min(rect(a-vec2(0.,49.),vec2(9.,49.)),rect(a-vec2(0.,90.),vec2(23.,7.)));
 one=max(-a.y,min(one,rect(vec2(a.x+12.,a.y+.55*a.x-5.),vec2(10.,8.))));
 vec2 b=p-vec2(40.,0.);
 float two=min(rect(b-vec2(0.,8.),vec2(28.,8.)),rect(b-vec2(-19.,19.),vec2(9.,13.)));
 two=min(two,rect(b-vec2(19.,25.),vec2(9.,20.)));
 two=min(two,rect(b-vec2(0.,89.),vec2(28.,8.)));
 two=min(two,rect(b-vec2(19.,78.),vec2(9.,7.)));
 two=min(two,rect(vec2(.69*b.x-.72*b.y+43.,.72*b.x+.69*b.y-41.),vec2(30.,9.)));
 two=min(two,rect(b-vec2(-19.,79.),vec2(9.,8.)));
 return min(one,two);
}
`
const weave=`
 vec3 ivory=vec3(.99,.926,.788),scarlet=vec3(.67,.027,.028);
 vec3 dye=vec3(.012,.027,.074);
 float n=binding.x,arm=binding.y,w=binding.z;
 float a=fwidth(w)+.0002;
 float band=abs(w-.119);
 float seam=abs(w-.151);
 if(arm>.7){
  dye=mix(dye,ivory,1.-smoothstep(.024-a,.024+a,band));
  dye=mix(dye,scarlet,1.-smoothstep(.012-a,.012+a,band));
  dye=mix(dye,vec3(.005,.014,.04),smoothstep(.143,.147,w));
  dye=mix(dye,ivory,.79*(1.-smoothstep(.001-a,.001+a,seam)));
 }
 float neckWidth=fwidth(n)+.0001;
 dye=mix(dye,ivory,1.-smoothstep(.021-neckWidth,.021+neckWidth,n));
 dye=mix(dye,scarlet,1.-smoothstep(.015-neckWidth,.015+neckWidth,n));
 dye=mix(dye,vec3(.007,.014,.031),1.-smoothstep(.008-neckWidth,.008+neckWidth,n));
 vec2 chest=vec2(clothPoint.x,.598-clothPoint.y)*920.;
 float printed=varsity(chest);
 float px=clamp(fwidth(printed),.42,1.5);
 if(clothPoint.z>.04&&arm<.1){
   dye=mix(dye,scarlet,1.-smoothstep(3.8-px,3.8+px,printed));
   dye=mix(dye,ivory,1.-smoothstep(-px,px,printed));
 }
 float weave=sin(clothPoint.y*2270.)*cos((clothPoint.x+.55*clothPoint.z)*2050.);
 float lint=sin(clothPoint.x*220.)+cos((clothPoint.y-.66*clothPoint.x)*325.);
 float hemline=abs(abs(clothPoint.x)+.36*clothPoint.y-.344);
 float thread=smoothstep(.087,.126,abs(clothPoint.x))*(1.-smoothstep(.0008,.0021,hemline));
 dye*=1.+.087*weave+.036*lint+.64*thread;
 // Sewn binding under the chin. Keep the door-side sleeve round even
 // where the red cloth picks up the taillights of the preceding car.
 float key=max(0.,dot(normal,normalize(vec3(-.51,.59,.64))));
 float edge=max(0.,dot(normal,normalize(vec3(.83,.31,-.41))));
 float ao=(.64+.36*smoothstep(0.,.038,n))*(.35+.65*smoothstep(.345,.549,clothPoint.y+arm*.114));
 ao*=1.-.46*(1.-smoothstep(.048,.12,abs(clothPoint.x)))*smoothstep(.563,.651,clothPoint.y);
 ao*=1.-.33*arm*smoothstep(.115,.162,w)*(1.-smoothstep(-.66,.12,normal.y));
 // The skin blocks most of the key from the inner face of the cuff.
 if(!gl_FrontFacing)ao*=.05+.12*smoothstep(.146,.161,w);
 outgoingLight=dye*ao*.64*(vec3(.134,.19,.31)+key*vec3(.81,.61,.5)+edge*vec3(.31,.51,.91));
 outgoingLight+=ao*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.)*vec3(.019,.041,.072);
 gl_FragColor=vec4(outgoingLight,1.);
`

export function shirt(parent,data){
 const index=array(data.f,Uint16Array)
 const a=array(data.vertices,Int16Array)
 const attr=(offset,delta=0)=>{
  const field=new Float32Array(a.length/4)
  for(let i=0,j=0;i<a.length;i+=12,j+=3){
   field[j]=a[i+offset]/40000
   field[j+1]=a[i+offset+1]/40000+delta
   field[j+2]=a[i+offset+2]/40000
  }
  return new T.BufferAttribute(field,3)
 }
 const g=new T.BufferGeometry(),faces=[]
 for(let j=0;j<index.length;j+=4){
  faces.push(index[j],index[j+1],index[j+2],index[j],index[j+2],index[j+3])
 }
 g.setIndex(faces)
 g.setAttribute('pattern',attr(0,.5))
 const seams=attr(3)
 for(let j=0;j<seams.count;j++)seams.setY(j,seams.getY(j)*2)
 g.setAttribute('seams',seams)
 g.setAttribute('position',attr(9))
 g.computeVertexNormals()
 g.morphAttributes.position=[g.attributes.position]
 g.morphAttributes.normal=[g.attributes.normal]
 g.deleteAttribute('normal')
 g.setAttribute('position',attr(6))
 g.computeVertexNormals()
 const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.94})
 material.customProgramCacheKey=()=> 'twilled-club-shirt'
 material.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 pattern, seams; varying vec3 clothPoint,binding;\n'+
   s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clothPoint=pattern;binding=seams;')
  s.fragmentShader=textile+s.fragmentShader.replace('#include <opaque_fragment>',weave)
 }
 const m=new T.Mesh(g,material)
 m.position.fromArray(data.pivot)
 m.name='Boston • sewn jersey'
 parent.add(m)
 return u=>{m.morphTargetInfluences[0]=u}
}
