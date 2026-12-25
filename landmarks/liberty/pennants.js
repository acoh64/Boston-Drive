import {ink,rect,panelAtlas} from '../../panels.js'
import {air} from '../../atmosphere.js'

const {sin,cos,PI}=Math
const brass=0xb29962
function stars(c,w,h){
 rect(c,0,0,w,h,'#f7f3e9')
 for(let i=0;i<13;i+=2)rect(c,0,i*h/13,w,h/13,'#b6212f')
 rect(c,0,0,w*.4,h*7/13,'#182954')
 c.fillStyle='#fff'
 for(let j=0;j<9;j++)for(let k=0;k<6-j%2;k++){
  const x=(k*2+1+j%2)*w/30,y=(j+1)*h*7/130
  c.beginPath()
  for(let l=0;l<10;l++){
   const t=PI*.2*l,r=h*(l%2?.014:.031)
   c.lineTo(x+r*sin(t),y-r*cos(t))
  }
  c.fill()
 }
}
function liberty(c,w,h){
 rect(c,0,0,w,h,'#f7f2e3')
 ink(c,'T H E',w/2,h*.272,26,w*.8,'#543a25')
 ink(c,'L I B E R T Y',w/2,h*.465,51,w*.864,'#482f21','normal 63px Georgia')
 ink(c,'H O T E L',w/2,h*.693,27,w*.714,'#543a25')
}
// Inclined staffs, tied hoists, enough stiffness at the seam to keep
// the stripes straight when the free corner rolls back in the breeze.
export function banner(V,q,x,k){
 const {f}=q
 f.block(x,3.718,.081,.491,.445,.171,brass)
 f.beam([x,3.863,.173],[x,6.338,3.218],.043,brass,10)
 f.lathe(x,3.218,[[0,6.246],[.079,6.315],[.067,6.383],[0,6.423]],brass,9)
 const flags=V.flags??=panelAtlas(1024,{lit:true})
 const a=flags.plate('pole'+k,470,288,k>0?liberty:stars)
 function at(u,v){
  return f.p(x-(k<0?1.05:-1.265)*u+.123*sin(7*u+1.84*v),6.171-.843*v-(k<0?1.81:1.455)*u*u+.091*sin(4*u)*v,3.041-1.074*v+(k<0?.641:.633)*u)
 }
 for(let j=0;j<32;j++){
  const s=j/32,t=(j+1)/32
  a.strip([at(s,1),at(t,1),at(t,0),at(s,0)],s,t)
 }
}
export function animate(V){
 const files=V.flags.finish(V.group,'Liberty · flagstaffs')
 for(const mesh of files){
  const {geometry:g,material:m}=mesh
  const uv=g.attributes.uv,edge=new Float32Array(uv.count)
  for(let i=0;i<uv.count;i++){
   const local=(i>>2)%32
   edge[i]=(local+([1,2].includes(i%4)?1:0))/32
  }
  const attr=new uv.constructor(edge,1)
  g.setAttribute('loose',attr)
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{windSpeed:air.bdWind,flutter:air.bdDrift})
   s.vertexShader='attribute float loose; uniform vec2 windSpeed,flutter;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase=dot(flutter,vec2(.979,-.733))+position.z*.231;
    float flap=sin(8.4*loose-phase*1.751+position.y*2.12);
    float bow=sin(4.11*loose-phase*.913+position.y*.34);
    float force=smoothstep(1.,5.56,length(windSpeed));
    transformed.z+=loose*(.116*flap+.348*bow-.151*force);
    transformed.x+=loose*(.094*bow+.058*flap+.22*force);
    transformed.y+=loose*(.071*flap+.128*bow+.31*force);
   `)
  }
 }
}
