import * as T from 'three'
import {serving,moveable} from '../food.js'
import {lens} from '../space.js'
import {actionBar} from '../actions.js'
import {ink} from '../../panels.js'
import {highTops} from './plan.js'
import {pouring,goal,recipes} from './pour.js'

const {sin,cos,PI,min}=Math
const [x,d]=highTops[0],top=1.058,angle=2.242
const focus=(a,y,z)=>[x+a*cos(angle)+z*sin(angle),top+y,d+a*sin(angle)-z*cos(angle)]
const black=0x25242c,metal=0xc9bdb2,gold=0xcb854a
function hardware(){
 const m=serving('SOJUba · tabletop dispenser'),{f}=m
 m.box(288,392,44,0,22,black,0,21)
 m.box(274,378,35,20,5,metal,0,21)
 m.box(186,149,25,24,4,black,0,114)
 for(let j=-6;j<=6;j++)f.block(j*12,28,115,4,2,123,0x967469)
 f.lathe(0,-59,[[106,25],[106,37,metal],[93,53,black],[82,73,gold],[79,182,black],
  [97,187,metal],[97,219,black],[88,227,gold],[0,227,black]],black,44)
 f.lathe(0,-59,[[0,658],[94,658],[97,667,gold],[97,685,black],[78,698],[51,709,metal],
  [22,719,black],[0,719]],black,44)
 for(let i=0;i<8;i++){
  const a=i*PI/4+.393
  f.beam([93*sin(a),213,-59+93*cos(a)],[93*sin(a),664,-59+93*cos(a)],1.82,metal,9)
 }
 f.beam([0,201,5],[0,201,127],12,metal,18)
 f.lathe(0,113,[[5,183],[6,179],[9,187],[11,198],[14,204],[16,207],[12,223],[0,226]],metal,24)
 f.lathe(0,113,[[5,219],[6,245],[11,252,black],[12,306,black],[9,313,gold],[0,314,gold]],metal,24)
 for(const z of [46,87,100])f.beam([0,201,z],[0,201,z+6],15,gold,16)
 f.lathe(0,113,[[.01,28],[41,28],[41,33],[37,36],[0,36]],0xbcc7ca,40)
 f.lathe(0,113,[[42.7,162],[43,164],[40,164,0xeae7de]],0xb6d2cf,40)
 for(let i=1;i<=9;i++){
  const h=201+i*47
  f.block(-33,h,32,9+10*(i%2),2,3,0xf6eccc)
  f.block(-13,35+12.67*i,156,6+2*(i%2),1,1,0xfcf6ef)
 }
 // Recessed enamel maker's plate and original bar mat.
 m.patch(144,91,0,23.7,-56,(c,W,H)=>{
  c.fillStyle='#182525';c.fillRect(0,0,W,H);ink(c,'FENWAY',W*.5,H*.5,75,W*.91,'#f7cd80')
 })
 return m.finish()
}

function glass(root){
 const uniforms={flavor:{value:new T.Color()},levels:{value:new T.Vector4()},flow:{value:new T.Vector3()}}
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
  vertexShader:`
   varying vec3 n,eye;varying vec2 st;
   void main(){
    n=normalMatrix*normal;st=uv;
    vec4 v=modelViewMatrix*vec4(position,1.);
    eye=-v.xyz;gl_Position=projectionMatrix*v;
   }
  `,fragmentShader:`
   varying vec3 n,eye; varying vec2 st;
   uniform vec3 flavor,flow;uniform vec4 levels;
   float h(vec2 a){return fract(85.117*sin(56.45*a.x+125.337*a.y));}
   void main(){
    vec3 N=normalize(n);float r=abs(dot(N,normalize(eye)));
    vec3 ray=reflect(-normalize(eye),N);
    float k=flow.x;
    float y=st.y;
    float tone=flow.y;
    float a=st.x*6.2831853;
    float wiggle=sin(a*3.+k*13.)*.508+sin(a*5.-8.*k)*.492;
    bool upper=levels.w>.5;
    float line=upper?levels.y:levels.x+wiggle*flow.z;
    float meniscus=pow(max(0.,1.-r),3.);
    float caustic=.83+.16*sin(18.*a+sin(y*35.2+a*2.))+.07*cos(y*61.+23.*a);
    vec3 milk=mix(flavor,mix(flavor,vec3(1.,.88,.65),.17),r)*(.68+.55*y)*caustic;
    float shade=.13+.76*smoothstep(-.005,.002,line-y);
    float rim=max(pow(max(0.,1.-abs(ray.x-.163)),31.),.64*pow(max(0.,1.-abs(ray.x+.63)),27.));
    vec3 RGB=mix(vec3(.46,.59,.64),milk,step(y,line));
    vec2 pos=vec2(st.x*47.,st.y*(upper?72.:21.)-k*2.53);
    pos.y-=h(vec2(floor(pos.x),0.))*k;
    vec2 cell=floor(pos);
    vec2 w=fract(pos)-.5;
    float bead=(1.-smoothstep(.044,.118,length(w)))*step(.695,h(cell));
    RGB+=vec3(.27,.34,.28)*bead*step(y,line);
    float foam=1.-smoothstep(.002,upper?.014:.027+tone,abs(y-line));
    RGB+=vec3(.3,.42,.31)*foam*step(.009,line);
    if(!upper){
     float dist=abs(st.y-levels.z);
     float band=1.-smoothstep(.018,.028,dist);
     RGB=mix(RGB,vec3(.007,.038,.046),band);
     RGB=mix(RGB,vec3(.08,1.,.82),1.-smoothstep(.0055,.012,dist));
     shade=max(shade,band);
    }
    RGB+=vec3(.482,.653,.654)*(rim+meniscus*.83);
    gl_FragColor=vec4(RGB,min(1.,shade+.48*rim+.42*meniscus));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `})
 function vessel(jug){
  const m=mat.clone()
  const shape=jug?new T.CylinderGeometry(.089,.089,.431,50,1,true):new T.CylinderGeometry(.0425,.039,.128,50,1,true)
  const glass=new T.Mesh(shape,m)
  glass.position.set(0,jug?.4425:.1,jug?-.059:.113);glass.renderOrder=jug?2:5
  glass.name=jug?'Chilled fruit tower':'Glass · mint target band'
  root.add(glass)
  return m.uniforms
 }
 const cup=vessel(false),jug=vessel(true)
 mat.dispose()
 const shine=new T.MeshBasicMaterial({color:0x9ada6d})
 const pour=new T.Mesh(new T.CylinderGeometry(.0042,.0035,1,16),shine)
 const disk=new T.Mesh(new T.CircleGeometry(1,42),shine)
 disk.rotation.x=-PI/2
 root.add(pour,disk)
 return s=>{
  const fill=min(1,s.glass)
  shine.color.setHex(s.color)
  const high=.036+.128*fill,h=.179-high
  pour.scale.set(Math.sqrt(s.flow),h,Math.sqrt(s.flow));pour.position.set(0,high+h/2,.113)
  pour.visible=s.flow>.012
  disk.visible=fill>.002
  disk.position.set(0,high,.113);disk.scale.setScalar(.0383+.0028*fill)
  for(const u of [jug,cup]){
   u.levels.value.set(fill,.931-.098*s.used,s.target,+(u===jug))
   u.flow.value.set(s.t,s.head,s.ripple)
   u.flavor.value.copy(shine.color)
  }
 }
}

export function tower(v){
 const root=moveable(v.group,new T.Group(),x,top,-d,angle)
 root.add(hardware())
 const display=glass(root)
 const idle=pouring().s
 display(idle)
 return ()=>{
  let game=pouring(),last='',next=0,held=null
  const aim=focus(.003,.309,.011),eye=focus(.314,.437,1.058)
  function hold(ev){
   const button=ev?.currentTarget
   if(button&&ev.pointerId!=null)button.setPointerCapture?.(ev.pointerId)
   if(game.s.state==='aim')v.sound.click()
   game.down()
  }
  const up=()=>game.up()
  const ui=actionBar(v,[],{
   hotkey(key,repeat){
    if(key==='KeyR'&&!repeat){game=pouring();last='';next=0;refresh();return true}
    if(key==='Space'||key==='Enter'||key==='KeyE'||key==='Digit1'){
     if(!repeat&&!held){hold();held=key}
     return true
    }
   },
   step(dt){
    const s=game.s
    const current=s.state
    game.step(dt)
    display(s)
    if(s.flow>.038&&s.t>next){
     v.sound.rush(744+547*s.glass,1.032,.072*s.flow,.172,0,.073)
     v.sound.tone(281+155*s.glass,.013,.107,0,479+200*s.glass)
     next=s.t+.084
    }
    if(current==='pour'&&s.state!=='pour'){
     v.sound.tone(538,.091,.291,0,s.points>64?828:296)
     if(s.state==='done'&&s.total>=goal){v.complete();v.sound.bell()}
    }
    refresh()
   },
   pose(cam){lens(cam,v.plan,eye,aim,45)},
   close(){game.up();display(idle)}
  })
  const meter=document.createElement('div')
  meter.className='towerGauge'
  const actual=document.createElement('i'),final=document.createElement('i'),target=document.createElement('i')
  meter.append(actual,final,target);ui.title.append(meter)
  function refresh(){
   const s=game.s,tag='SOJUba   /   Glass '+(s.index+1)+' of '+recipes.length+'   ·   '+s.total+' pts'
   const end=s.state==='done',holdable=s.state==='aim'||s.state==='pour'
   const mode=s.index+' '+(holdable?'fill':s.state)
   if(last!==mode){
    last=mode
    if(holdable){
     ui.setTitle(s.name+' soda','Hold Space to pour. Release when the white marker meets the mint line. Score '+goal+' across three glasses.',tag)
     ui.setButtons([['Hold to pour',()=>{},'primary'],['Restart',()=>{game=pouring();last='';next=0;refresh()}]])
     const tap=ui.row.firstChild
     tap.firstChild.textContent='Space'
     tap.onpointerdown=hold
     tap.onpointerup=tap.onpointercancel=tap.onlostpointercapture=up
     tap.style.touchAction='none'
     tap.onkeydown=e=>{if(['Space','Enter'].includes(e.code)&&!e.repeat){e.preventDefault();hold()}}
     tap.onkeyup=e=>{if(['Space','Enter'].includes(e.code))up()}
     tap.onblur=up
    }else{
     const delta=s.spill?'Overflow':s.offset===0?'Right on the line':Math.abs(s.offset)+'% '+(s.offset>0?'above':'below')+' target'
     ui.setTitle(end?(s.total>=goal?'On the house':'Try another round'):s.points+' points',
      delta+'   ·   '+s.total+' / 300 pts'+(end?'   ·   '+s.cups.join(' + '):''),tag)
     ui.setButtons([[end?'Play again':'Next glass',()=>{game.advance();refresh()},'primary'],['Window seats',()=>v.walk('wings')]])
    }
   }
   const pct=u=>min(100,100*u).toFixed(1)+'%'
   actual.style.width=pct(s.glass)
   final.style.left=pct(s.glass+s.falling+s.flow*.031*s.rate*(1.061-s.used*.154))
   target.style.left=pct(s.target)
  }
  refresh()
  return {...ui,get state(){return game.s},release:key=>{if(key===held){up();held=null}},reset:()=>{up();held=null}}
 }
}
