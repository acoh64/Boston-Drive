import * as T from 'three'
import {random} from '../../roads.js'
import {nightMix} from '../../nightState.js'
import {staticGeometry,staticTexture} from '../../staticBuffers.js'
import {Metal} from '../rig/metal.js'

export const brand=[8,8,592,132],screen=[620,8,376,296]
export const panel=[8,160,576,254],instruction=[612,322,392,148]
export const solar=[8,430,578,284],pad=[610,490,384,152]
export const stone=[878,668,128,256]
export const plate=[8,740,588,176],map=[620,664,242,336]

function atlas(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d')
 const sky='#48d2fa',blue='#0b73c9',deep='#004d99',navy='#092f54',white='#fff'
 function rect(col,...a){c.fillStyle=col;c.fillRect(...a)}
 function text(str,x,y,size,w,col=white,weight=700){
  c.font=weight+' '+size+'px Arial, sans-serif'
  c.fillStyle=col
  c.fillText(str,x,y,w)
 }
 function circle(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 function paint([x,y,w,h],color,fn){
  c.save()
  c.translate(x,y);rect(color,-4,-4,w+8,h+8)
  c.beginPath();c.rect(0,0,w,h);c.clip()
  fn(w,h);c.restore()
 }
 function wordmark(x,y,k){
  text('BLUE',x-k*.222,y,k*.197,k*.538,sky,900)
  text('bikes',x+k*.277,y,k*.197,k*.45)
 }
 rect(white,0,0,1024,1024)
 c.textAlign='center';c.textBaseline='middle'
 paint(brand,navy,()=>{
  wordmark(297,65,514)
  rect(blue,0,121,592,11);rect(sky,0,121,218,11)
 })
 paint(screen,'#0c2439',()=>{
  rect('#17466b',0,0,376,57)
  wordmark(188,27,181)
  text('Ready to ride?',188,101,37,315)
  text('Choose a bike at any dock',188,148,21,307,'#bfebf4',500)
  rect(sky,41,190,295,63);text('GET STARTED',188,223,28,265,navy,900)
  text('METRO  BOSTON',188,275,15,310,sky)
 })
 paint(panel,blue,()=>{
  for(let i=0;i<10;i++)for(let j=0;j<3;j++){
   const x=i*63,y=j*86
   c.fillStyle=(i+j)%2?'#147dc9':'#0762af'
   c.beginPath();c.moveTo(x,y);c.lineTo(x+63,y);c.lineTo(x+32,y+86);c.fill()
  }
  c.fillStyle=navy;c.beginPath();c.moveTo(0,0);c.lineTo(157,0);c.lineTo(69,255);c.lineTo(0,255);c.fill()
  circle(96,122,50,sky);circle(96,122,40,navy)
  for(let i=0;i<10;i++){
   c.save();c.translate(96,122);c.rotate(i*.62832);rect(white,-3,7,6,30);c.restore()
  }
  text('MASSACHUSETTS',352,116,51,365)
  text('BLUE CROSS   BLUE SHIELD',349,165,22,371,white,600)
  rect(sky,183,71,331,5)
 })
 paint(instruction,'#f8f9f8',()=>{
  rect(deep,0,0,392,43)
  text('RETURNING YOUR BIKE',196,24,25,364)
  text('Push the bike into the dock.',196,73,25,359,navy)
  circle(34,114,12,'#00a36b')
  text('Look for a green light.',217,115,23,309,navy)
 })
 paint(solar,'#b4b9bf',()=>{
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const x=72*i,y=71*j
   rect((i+j)%2?'#20334c':'#263952',x+2,y+2,69,68)
   for(let k=0;k<18;k++)rect('#51617b',x+3,y+4+k*3.64,67,.77)
   for(const a of [23,47])rect('#919eaf',x+a,y+2,1,68)
  }
 })
 paint(pad,deep,()=>{
  wordmark(162,59,267)
  text('METRO  BOSTON',163,119,19,291,sky)
  rect(navy,314,21,46,109)
  for(let i=0;i<3;i++)circle(337,44+i*32,9,i?'#88a1b2':sky)
 })
 paint(plate,navy,()=>{
  wordmark(294,69,431)
  text('METRO   BOSTON   BIKE   SHARE',294,142,24,502,sky,600)
 })
 // A distant board reads as street lines. Close up a local, north-up
 // neighborhood map is drawn from the actual game graph over this panel.
 paint(map,'#ebe9dc',()=>{
  rect(navy,0,0,242,42)
  text('STATION MAP',121,23,22,192)
  for(let j=0;j<3;j++){
   c.save();c.translate(120,167);c.rotate((j-1)*1.13)
   for(let k=-7;k<=7;k++)rect('#ffffff',k*31,-194,6,388)
   c.restore()
  }
  c.save();c.translate(111,172);c.rotate(.326);rect('#6cbddd',-186,-31,461,45);c.restore()
  for(let i=1;i<24;i++)circle((i*53)%222+7,44+(i*123)%246,4,blue)
  rect(blue,0,302,242,34);text('METRO BOSTON',121,319,15,221)
 })
 paint(stone,'#bcb7ad',(w,h)=>{
  const rng=random(714)
  for(let j=0;j<2600;j++)rect(j%2?'#fff8ed39':'#171c2318',rng()*w,rng()*h,rng()*2.44,.62+rng()*1.11)
  for(const x of [1,w-2])rect('#554f49',x,0,1,h)
  rect('#eee8dc',3,0,1,h);rect('#605e5a',0,0,w,1)
  rect('#847f76',0,h-2,w,2)
 })
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 return staticTexture(texture)
}

// Compact indexed models built with the moving bike's metalwork helpers.
// The lamp channel is baked per vertex. Only the borrowed/returned slot
// pulses, without allocating lights, timers, or per-bike materials.
export class DockModel extends Metal{
 constructor(){
  super()
  this.glow=0
  this.levels=[]
 }
 v(...args){
  this.levels.push(this.glow)
  return super.v(...args)
 }
 geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(this.rgb.map(v=>Math.min(255,Math.round(v*255))),3,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  g.setAttribute('dockGlow',new T.Float32BufferAttribute(this.levels,1))
  g.setIndex(this.index)
  g.computeVertexNormals()
  return staticGeometry(g)
 }
}

export function enamel(clock){
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,map:atlas(),shininess:31,specular:0x262a30})
 mat.customProgramCacheKey=()=> 'dock enamel 1'
 mat.onBeforeCompile=s=>{
  s.uniforms.dockTime=clock
  s.uniforms.dockNight=nightMix
  s.vertexShader='attribute float dockGlow,dockUntil; varying vec2 dockSignal; uniform float dockTime;\n'+
   s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    dockSignal=vec2(dockGlow,0.);
    if(dockGlow>2.&&dockUntil>dockTime){
     dockSignal.y=smoothstep(.0,.3,sin((dockUntil-dockTime)*16.));
    }
   `)
  s.fragmentShader='varying vec2 dockSignal; uniform float dockNight;\n'+
   s.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*(.023+dockNight*.60)*dockSignal.x;
    totalEmissiveRadiance+=dockSignal.y*vec3(.09,2.76,.66);
   `)
 }
 return mat
}
