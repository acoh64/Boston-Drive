import * as T from 'three'
import {extras,shades} from '../../crowd/body.js'
import {ink,rect} from '../../panels.js'
import {nightMix} from '../../nightState.js'

export const teamName='MIT Club Tennis'
const {sin,cos,PI,round,sqrt}=Math
const {cap,bun,shorts,tee,shades:sunglasses,beard}=extras
const {accent,coat,legs}=shades
const snow=0xf4f3e8,black=0x151820,red=0x931e34
const players=[
 [0xd99e74,0x412820,cap],[0x874d31,0x251d1a,0],[0xf5c89d,0xb1763f,bun],
 [0x9e5e3f,0x261818,cap|beard],[0xc89269,0x301b12,bun],[0xc28059,0x1a100c,sunglasses],
 [0x60331e,0x241511,0],[0xeba976,0x251610,bun],[0xe8b78e,0x954e25,cap],
 [0xb4714c,0x181719,beard],[0xe6ad87,0x372422,0],[0x995f35,0x291f18,bun],
 [0xd29668,0x302118,cap],[0xefbe8e,0x6b3f2d,bun],[0x733a22,0x201511,cap],
 [0xe3a276,0x211915,0],[0xa96947,0x221310,bun],[0xf1bb98,0x562916,cap|sunglasses],
 [0x76442c,0x241c1a,beard],[0xca8a5b,0x351c14,bun],[0xdf9867,0x211019,0],
 [0xe7bb8f,0x3b2921,cap],[0xc3835b,0x432616,bun],[0xdb9d73,0x191a1d,0]
]
export const required=shorts|tee
export const allowed=required|cap|bun|sunglasses|beard
export function uniform(number){
 const [skin,hair,extra]=players[number],white=number%2===1
 const jersey=white?0xf4f5f3:number%6===4?0x1a263b:0xb1203d
 const piping=white?0xad1334:0xe2e5df
 return {skin,hair,uniform:extra|required,jacket:jersey,pants:white?number%4===1?0x1d2538:0x93233e:number%6?0xf1f0eb:0x222839,
  shoes:number%9===1?0x242f47:0xf3f1eb,accent:piping,hat:number%7/7,
  style:(extra&bun)?.243:.481+.03*(number%11),build:1,phase:0,alpha:1,
  base:0,role:'runner',motion:0,yaw:white?0:PI,teamName,number}
}

// A single monochrome screen print. Project onto each side of the actual
// moving, pleated tee, with the correct reading direction on the front.
function transfer(){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=512
 const c=canvas.getContext('2d')
 rect(c,0,0,768,512,'#000')
 ink(c,'MIT',384,187,372,604,'#fff','900 372px Arial, sans-serif')
 rect(c,94,327,580,9,'#fff')
 ink(c,'Club Tennis',384,406,126,719,'#fff','bold')
 const tex=new T.CanvasTexture(canvas)
 tex.anisotropy=8
 tex.name=teamName+' · varsity transfer'
 return tex
}
export function print(mat){
 const logo=transfer(),skin=mat.onBeforeCompile
 mat.customProgramCacheKey=()=> 'duPont · practice shirt'
 mat.addEventListener('dispose',()=>logo.dispose())
 mat.onBeforeCompile=shader=>{
  skin(shader)
  shader.uniforms.clubPrint={value:logo}
  shader.uniforms.courtLight=nightMix
  shader.vertexShader='varying vec4 jersey;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   jersey=vec4(position.xy,position.z,bindInfo.x<.5&&bindInfo.y==3.?1.:0.);
   #include <project_vertex>
  `)
  shader.fragmentShader='uniform sampler2D clubPrint; uniform float courtLight;varying vec4 jersey;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(jersey.w>.9){
    vec2 uv=vec2(jersey.x*sign(jersey.z),jersey.y-.282)/vec2(.305,.215)+.5;
    float printCoverage=texture2D(clubPrint,uv).r;
    vec3 pigment=diffuseColor.g>.18?vec3(.415,.009,.034):vec3(1.,.981,.906);
    diffuseColor.rgb=mix(diffuseColor.rgb,pigment,printCoverage*smoothstep(.034,.065,abs(jersey.z)));
   }`).replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*vec3(.51,.553,.598)*courtLight;
    #include <opaque_fragment>
   `)
 }
}

// Millimetres relative to the grip. A regulation-length frame, a split
// throat, real crossed strings and a grommet strip along the head.
export const sweetSpot=.434
export function cut(rows){
 // Stop the tee at the waistband during wide split steps.
 rows.splice(0,4,[0,-33,0,181,146,.62],[0,-28,0,202,151,.84],[0,-12,0,198,149,.91],[0,10,0,189,144,.92])
}
export function clothing({select,section,strand,sharp,mid,n,m}){
 select(0)
 section([[0,-114,0,81,91,.62],[0,-84,2,171,121,.74],[0,-49,1,186,131,.93],[0,-12,0,173,128],[0,11,0,165,118],[0,24,2,158,115,.77]],legs,n+2)
 select(14)
 const h=sweetSpot*1000,segments=sharp?34:mid?20:14
 const hoop=(j,r=9)=>[140*cos(2*PI*j/segments),h+177*sin(2*PI*j/segments),0,r,r*1.154]
 section([[0,-84,0,3,3],[0,-82,0,24,25],[0,-73,0,23,23],[0,-64,0,19,21],[0,98,0,18,19],[0,119,0,14,16,1,black]],snow,m)
 for(const s of [-1,1])strand([[0,99,0,15],[s*31,179,0,12],[s*71,267,0,10],[s*105,317,0,9]],black,m)
 if(mid)for(let j=0;j<9;j++)strand([[-17,-54+17*j,9,1.2],[0,-50+17*j,20,1.2],[17,-46+17*j,10,1.2]],0xb7ada4,4)
 const rows=Array.from({length:segments+1},(_,j)=>hoop(j,10))
 strand(rows,black,m)
 strand(rows.slice(0,round(segments*.239)+1).map(([x,y])=>[x,y,0,10.9,12.3]),0xd5353d,m)
 strand(rows.slice(round(segments*.297),round(segments*.479)).map(([x,y])=>[x,y,0,10.9,12.3]),accent,m)
 const weave=sharp?8:mid?6:3
 for(let j=0;j<2;j++){
  const a=j?140:177,b=j?177:140,N=weave+j
  for(let k=0;k<N*2;k++){
   const t=(k+.5)/N-1,u=t*b,w=sqrt(1-t*t)*a
   const xy=s=>j?[s*w,u+h,1.12,sharp?1.097:1.628]:[u,h+s*w,-.81,sharp?1.125:1.547]
   strand([xy(-1),xy(1)],0xcccbb4,3)
  }
 }
 for(const s of [-1,1]){
  const leg=s<0?2:5,A=s<0?8:11
  select(A+1)
  section([[0,-218,0,36,39],[0,-207,0,39,42],[0,-164,0,46,47],[0,-158,0,44,46,1,accent]],snow,m)
  select(leg+1)
  section([[0,-373,5,55,58],[0,-281,8,58,66],[0,-273,8,58,68,1,red],[0,-264,8,59,69],[0,-257,8,60,70,1,red],[0,-249,8,60,70]],snow,m)
  select(leg+2)
  if(mid)for(const d of [-1,1])strand([[d*54,-22,-18,5],[d*64,-44,-33,6],[d*58,-43,-102,3]],accent,4)
  select(leg)
  strand([[s*79,-299,-11,6],[s*96,-211,-21,6],[s*101,-77,-29,6]],accent,5)
  select(A)
  section([[0,-159,0,71,78],[0,-149,0,72,79,1,coat],[0,-141,1,69,78],[0,-131,1,63,73,1,coat]],accent,m)
 }
}
