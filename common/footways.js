import {footways,courts,pond,flourLot,visitor,playground,pavilion} from './survey.js'

// The same seven surveyed paths carry the inlaid brick stripe in the scene.
export const freedomTrail=new Set([944825604,944825606,172126955,172126954,172126949,172126960,63104579])

export function parkMap(ctx,scale,x,z,w,h){
 if(x+w/2<450||x-w/2>1100||z+h/2< -460||z-h/2>215||scale<.22)return
 ctx.save()
 ctx.lineCap='round';ctx.lineJoin='round'
 function edge(line){
  ctx.beginPath()
  for(const [u,v] of line)ctx.lineTo(u,v)
 }
 function area(poly,color){
  edge(poly);ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 const visibility=Math.min(1,(scale-.22)*3)
 ctx.globalAlpha=.54*visibility
 ctx.strokeStyle='#b4c9ac'
 for(const [,width,path] of footways){
  edge(path)
  ctx.lineWidth=Math.max(.8/scale,width*.78);ctx.stroke()
 }
 ctx.globalAlpha=visibility
 area(courts,'#437776')
 area(pond,'#2777a2')
 area(playground,'#8e8558')
 for(const plan of [flourLot,visitor,pavilion])area(plan,'#b19173')
 ctx.strokeStyle='#ff9076'
 ctx.lineWidth=Math.max(1.8/scale,1.14)
 for(const [id,,path] of footways)if(freedomTrail.has(id)){
  edge(path);ctx.stroke()
 }
 ctx.restore()
}
