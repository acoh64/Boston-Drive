// New England Holocaust Memorial, Carmen Park. See tools/shops/memorial.md.
// Local x looks east toward Union Street. Negative depth follows the path
// toward Hanover Street. Fit a common line through the six covered footways.
import {batch,dice} from './architectural.js'
const x0=1463.38,z0=-795.015,run=Math.hypot(10.785,30.945)
const u=30.945/run,v=-10.785/run
const height=54*.3048,level=height/6,half=1.045
const steel=0x81918f,edge=0xb5c4bb,black=0x21262a,granite=0x38393d
export const memorialVisit={x:x0-v*7.3,z:z0+u*7.3,yaw:Math.atan2(-v,u),pitch:.108,fov:60}

export function nearMemorial({x,z}){
 const across=u*(x-x0)+v*(z-z0),along=v*(x-x0)-u*(z-z0)
 return Math.abs(across)<5&&along> -11&&along<run+11
}

// At close range the etched columns resolve into tiny, irregular marks.
// They deliberately never form a simulated list of prisoner numbers.
function glazing(T){
 const sheet=document.createElement('canvas')
 sheet.width=512;sheet.height=768
 const c=sheet.getContext('2d'),rand=dice(649)
 const sky=c.createLinearGradient(0,0,512,51)
 for(const [i,color] of [[0,'#61938abb'],[.045,'#a5d6ca69'],[.18,'#a9d0c953'],[.75,'#78abb261'],[.96,'#b2dad474'],[1,'#375f69cc']])sky.addColorStop(i,color)
 c.fillStyle=sky;c.fillRect(0,0,512,768)
 for(let i=0;i<24;i++){
  const x=24+i*19.6
  c.fillStyle='#c7f1e92a';c.fillRect(x-1,16,.6,736)
  for(let j=0;j<192;j++){
   c.fillStyle=j%6?'#f1fdf078':'#cee1d959'
   for(let k=0;k<7;k++)c.fillRect(x+k*2.24,16+j*3.83+rand()*.57,.65+rand()*.88,1.2+rand()*.85)
  }
 }
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.MeshStandardMaterial({map,transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide,roughness:.19,metalness:.22})
 m.forceSinglePass=true
 return m
}
function inscriptions(T){
 const sheet=document.createElement('canvas')
 sheet.width=1024;sheet.height=512
 const c=sheet.getContext('2d'),rand=dice(1995)
 c.fillStyle='#302f34';c.fillRect(0,0,1024,512)
 for(let i=0;i<26000;i++){
  c.fillStyle=i%2?'#adaaae47':'#14151d84'
  c.fillRect(rand()*1024,rand()*512,rand()*1.98,1.15)
 }
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#dedad1'
 c.font='32px Georgia, serif'
 c.fillText('NEW ENGLAND HOLOCAUST MEMORIAL',512,64,856)
 c.fillStyle='#e7e3da9a'
 // Suggest the typesetting on the granite tablets without inventing text.
 for(const j of [122,206,275]){
  for(let k=0;k<5;k++){
   const end=k===4?612+rand()*201:925
   for(let x=92;x<end;){
    const w=6+rand()*34
    c.fillRect(x,j+k*10,w,2+rand());x+=w+4
   }
  }
 }
 c.clearRect(0,360,1024,152);c.fillStyle='#eceae0';c.font='75px Georgia, serif'
 c.fillText('R E M E M B E R',512,409)
 c.fillText('זכור',512,480)
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.3})
}
function mist(T){
 // The columns of steam over the grates are faint even from inside.
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:{value:0}},
  vertexShader:`
   varying vec2 at;
   void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
   varying vec2 at;uniform float time;
   void main(){
    float y=at.y;
    float a=at.x-.5+sin(y*7.-time)*(.037+.052*y);
    float wind=.73+.15*sin(y*10.-time*2.)+.1*sin(a*24.+y*18.-time*3.);
    float haze=(1.-smoothstep(.04,.49,abs(a)))*(1.-smoothstep(.08,.95,y));
    gl_FragColor=vec4(.85,.917,.951,.153*haze*wind);
    #include <colorspace_fragment>
   }
  `
 })
 m.forceSinglePass=true
 return m
}

export function memorial(T,scene,g){
 const B=batch(T,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:.27,roughness:.53}))
 const glass=batch(T,glazing(T)),writing=batch(T,inscriptions(T)),vapor=mist(T),fog=batch(T,vapor)
 const {p,beam,block,lathe}=B.frame(x0,z0,u,v)
 const rand=dice(5439)
 function post(a,d,r=.14){
  const [x,,z]=p(a,0,d)
  g.addPost(x,z,r)
 }
 function floor(x,z,w,d,y,col){
  const pt=(i,j)=>p(x+w*i*.5,y,z+d*j*.5)
  B.poly([pt(-1,1),pt(1,1),pt(1,-1),pt(-1,-1)],col)
 }
 function vertical(layer,a,z,b,d,y,h,uv){
  layer.poly([p(a,y,z),p(b,y,d),p(b,y+h,d),p(a,y+h,z)],0xffffff,0,uv)
 }
 // Black granite approach, cut into three central courses and two edge strips.
 for(let i=-2;i<=2;i++){
  for(let k=0;k<47;k++){
   const d=10.68-(k+.5)*(run+21.36)/47
   const w=Math.abs(i)===2?.224:.55
   const x=Math.abs(i)===2?Math.sign(i)*.943:i*.557
   floor(x,d,w,(run+21.36)/47-.006,.003,[0x414346,0x3d4044,0x404045,0x424546][Math.floor(rand()*4)])
  }
 }
 for(let j=0;j<9;j++)floor(0,10.68-(j+.5)*(run+21.36)/9,2.132,(run+21.36)/9+.01,-.011,black)
 for(const s of [-1,1]){
  // Slightly sagging low cable edges, with open access from both ends.
  for(let j=0;j<27;j++){
   const d=10-(run+20)*j/26,x=s*1.147
   block(x,-.053,d,.034,.333,.035,steel)
   if(j){
    const gap=(run+20)/26
    beam([x,.259,d],[x,.186,d+gap/2],.005,black,3)
    beam([x,.186,d+gap/2],[x,.259,d+gap],.005,black,3)
   }
  }
 }
 // The two freestanding, polished granite entry tablets. Small remembrance
 // stones are set individually on their top edges.
 for(const s of [1,-1]){
  const x=-s*1.475,d=s>0?5.13:-run-5.13
  block(x,-.067,d,.23,1.494,3.23,granite)
  block(x,.004,d,.331,.076,3.38,black)
  vertical(writing,x+s*.119,d+s*1.54,x+s*.119,d-s*1.54,.215,1.106,[0,.325,1,.325,1,1,0,1])
  for(let j=-5;j<=5;j++)post(x,d+j*.292,.187)
  for(let i=0;i<26;i++){
   const r=.021+rand()*.039
   lathe(x+(rand()-.5)*.099,d+rand()*3.02-1.51,[[r*.84,1.428],[r,1.428+r*.29],[r*.56,1.428+r*.71],[0,1.428+r*.89]],
    [0xc8bca9,0xd6d6ca,0x959692,0x4c4e53][i%4],6)
  }
  const z=s>0?3.336:-run-3.336
  writing.poly([p(-s*.409,.01,z+s*.086),p(s*.409,.01,z+s*.086),p(s*.409,.01,z-s*.086),p(-s*.409,.01,z-s*.086)],0xffffff,0,[0,s>0?0:.111,1,s>0?0:.111,1,.295,0,.295])
 }
 for(let tower=0;tower<6;tower++){
  const d=-tower*run/5
  // Pits are simulated at surface level, with a three-section metal grate.
  floor(0,d,1.752,2.08,.016,0x121b20)
  for(let i=0;i<48;i++)floor((rand()-.5)*1.58,d+(rand()-.5)*1.952,.012+rand()*.044,.022,.019,0xc98a56)
  for(let i=-33;i<=33;i++)floor(0,d+i*.031,1.681,.014,.025,0x929d99)
  for(let i=-22;i<=22;i++)floor(i*.038,d,.012,2.053,.029,0xa5b4b0)
  for(const x of [-.841,-.281,.281,.841])block(x,.015,d,.023,.017,2.076,steel)
  vertical(fog,-.82,d,.82,d,.043,1.91)
  vertical(fog,0,d-.82,0,d+.82,.043,1.868)
  for(const sign of [-1,1]){
   const a=sign*.927
   for(const s of [-1,1]){
    const z=d+s*.927
    block(a,.007,z,.203,height,.203,steel)
    block(a+sign*.092,.018,z+s*.092,.028,height-.018,.028,edge)
    block(a,.008,z,.227,.06,.227,black)
   }
   for(let i=-4;i<=4;i++)post(sign*.961,d+i*.237)
   for(let k=0;k<6;k++){
    const y=.012+k*level,top=y+level
    // Six side panes, five end panes. Leave the lower ends open to walk.
    vertical(glass,sign*half,d+half,sign*half,d-half,y+.008,level-.016)
    if(k)vertical(glass,-half,d+sign*half,half,d+sign*half,y+.008,level-.016)
    block(a,top-.153,d,.154,.144,1.841,steel)
    block(0,top-.153,d+a,1.841,.144,.154,steel)
    block(a+sign*.108,top-.012,d,.017,.021,2.091,edge)
    block(0,top-.012,d+sign*1.035,2.091,.021,.017,edge)
    for(const s of [-1,1]){
     const h=y+(s===1?level-.171:.164)
     for(const q of [-1,1]){
      // Point fixings sit outside the pane on dark rubber washers.
      for(const [x,z,dx,dz] of [[sign*half,d+q*.929,sign,0],[q*.929,d+sign*half,0,sign]]){
       if(!k&&!dx)continue
       beam([x,h,z],[x+dx*.018,h,z+dz*.018],.036,black,6)
       const face=(dx?x:z),front=face+(dx||dz)*.026
       const pt=(i,j)=>p(dx?front:x+i,h+j,dz?front:z+i)
       B.poly([pt(-.021,-.021),pt(.021,-.021),pt(.021,.021),pt(-.021,.021)],edge)
      }
     }
    }
   }
  }
 }
 const m=glass.mesh('Carmen Park • 132 glass panes')
 m.castShadow=false
 const vap=fog.mesh('Carmen Park • vapor above the grates')
 vap.castShadow=vap.receiveShadow=false
 vap.onBeforeRender=()=>{vapor.uniforms.time.value=performance.now()*.00058}
 const signs=writing.mesh('Carmen Park • granite inscriptions')
 signs.castShadow=false
 scene.add(B.mesh('New England Holocaust Memorial'),m,signs,vap)
}
