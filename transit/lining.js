import * as T from 'three'
import {random} from '../roads.js'

// Painted steel, glazed tile and the polished rail crown all live in a
// single batch. The second coordinate pair is continuous track stationing,
// so ties, mortar and the tactile blister pattern don't restart on a bend.
export function lining(station,light){
 const size=128,noise=new Uint8Array(size*size),rand=random(378)
 for(let i=0;i<noise.length;i++)noise[i]=rand()*256
 const map=new T.DataTexture(noise,size,size,T.RedFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,
  uniforms:{grain:{value:map},beamPosition:light.position,beamVector:light.direction,litHall:{value:station?1:0}},
  vertexShader:`
    attribute float finishId;
    varying vec3 p,vn,c;
    varying vec2 st;
    varying float tag;
    void main(){
     c=color;p=position;vn=normal;st=uv;tag=finishId;
     gl_Position=projectionMatrix*(viewMatrix*vec4(p,1.));
    }
  `,
  fragmentShader:`
    varying vec3 p,vn,c;
    varying vec2 st;
    varying float tag;
    uniform sampler2D grain;
    uniform float litHall;
    uniform vec3 beamPosition,beamVector;

    float rand(vec2 q){return texture2D(grain,q).r;}
    float lineGrid(vec2 q,float thickness){
     vec2 s=abs(fract(q+.5)-.5),soft=fwidth(q)*.72;
     vec2 t=1.-smoothstep(vec2(thickness)-soft,vec2(thickness)+soft+.0002,s);
     t*=1.-smoothstep(.2,.85,soft);
     return max(t.x,t.y);
    }
    void main(){
     vec3 n=normalize(vn)*(gl_FrontFacing?1.:-1.);
     vec3 eye=cameraPosition-p;
     float distanceToEye=length(eye);
     vec3 view=eye/max(.001,distanceToEye);
     vec3 reflec=reflect(-view,n);
     vec2 loc=vec2(dot(p,vec3(.793,0.,.609)),dot(p,vec3(-.609,0.,.793)));
     vec2 surface=loc+vec2(.374,1.33)*p.y;
     vec2 q=st*2.4;
     float fine=rand(surface*.43)-.5;
     float mottling=rand(surface*.019)-.5;
     float stain=rand(surface*.0035)-.5;
     vec3 base=c*(1.+.17*fine+.086*mottling+.13*stain);
     float metal=0.,sheen=.012;
     if(tag>.5&&tag<2.5){
      vec2 cell=q/(tag<1.5?vec2(.357,.187):vec2(.236,.09));
      cell.x+=.5*mod(floor(cell.y),2.);
      float seam=lineGrid(cell,tag<1.5?.012:.044);
      vec2 id=floor(cell);
      float variation=rand((id+.5)/128.)-.5;
      base*=1.+variation*(tag<1.5?.102:.46);
      base=mix(base,tag<1.5?vec3(.19,.202,.18):vec3(.29,.223,.166),seam*.76);
      if(tag<1.5)sheen=.26;
     }else if(tag>2.5&&tag<3.5){
      vec2 k=q*17.;
      vec2 disk=fract(k)-.5;
      float closeup=1.-smoothstep(.35,1.03,length(fwidth(k)));
      float dots=1.-smoothstep(.19,.225,length(disk));
      base*=1.+dots*closeup*(.136-2.61*disk.y);
      base*=1.-.46*lineGrid(q/vec2(.32,.764),.006);
      sheen=.036;
     }else if(tag>3.5&&tag<4.5){
      base*=1.+.39*fine+.18*mottling+.26*stain;
      base*=1.-.37*lineGrid(q/vec2(2.,4.),.0034);
     }else if(tag>4.5&&tag<5.5){
      vec2 cell=q/.464;
      base*=.93+.124*rand((floor(cell)+.5)/128.)-.52*lineGrid(cell,.009);
      sheen=.32;
     }else if(tag>5.5&&tag<7.5){
      metal=tag>6.5?1.:.55;sheen=.62;
      base*=.89+.2*rand(q*vec2(.04,1.4));
     }else if(tag>8.5&&tag<9.5){
      base*=.86+.17*sin(97.*q.x);
     }else if(tag>9.5&&tag<10.5){
      float tie=1.-smoothstep(.164,.187,abs(fract(q.y/.671)-.5));
      float binder=step(.78,abs(q.x));
      float outer=1.-smoothstep(1.14,1.27,abs(q.x));
      float highlight=rand(vec2(floor(q.y/.671)/128.,.31));
      vec3 ballast=base*(.53+.49*rand(surface*.162)+.657*fine);
      base=mix(ballast,vec3(.124,.104,.093)*(.66+.471*highlight+.22*fine)*(1.-binder*.211),tie*outer);
      base*=1.-.54*exp(-abs(abs(q.x)-.714)*5.);
     }
     // Uniform overhead fluorescents in stations, alternating maintenance
     // lamps through the tube, and a travelling pool from the lead cab.
     float block=dot(loc,vec2(.685,.794))+.321*p.x;
     float roofLight=.5+.5*cos(block*1.119);
     float lum=litHall>.5?.736+.189*roofLight:.087+.26*pow(roofLight,5.);
     vec3 toPixel=p-beamPosition;
     float d=length(toPixel),fwd=dot(toPixel,beamVector);
     float cone=smoothstep(.67,.995,fwd/max(d,.031))*(1.-smoothstep(9.,51.,d));
     float flatLight=.41+.405*max(0.,n.y)+.327*abs(n.x)+.292*abs(n.z);
     vec3 shade=vec3(.984,1.01,1.049)*lum*flatLight;
     shade+=vec3(1.231,1.133,.941)*cone*(1.-.54*litHall);
     float spec=pow(max(0.,dot(normalize(view+vec3(.21,1.,-.13)),n)),16.);
     float band=pow(.5+.5*cos(block+reflec.y*11.53),8.);
     float glint=sheen*(.228*spec+.37*band*pow(max(0.,1.-abs(dot(n,view))),1.67));
     vec3 outputColor=base*shade+vec3(.939,.967,1.)*glint*(lum+.377*cone);
     outputColor+=metal*c*(.115+.285*roofLight+.53*cone);
     if(tag>15.5)outputColor=c*(tag>31.5?1.11:2.95);
     float haze=smoothstep(45.,252.,distanceToEye);
     gl_FragColor=vec4(mix(outputColor,vec3(.0021,.004,.005),haze),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }
  `})
 material.addEventListener('dispose',()=>map.dispose())
 return material
}
