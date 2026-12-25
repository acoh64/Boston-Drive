// Optional local overlay for checking a drive with ?stats=1. Include
// shadows, reflections, mirrors and the backup camera in the totals.
export function frameStats(renderer){
 if(new URLSearchParams(location.search).get('stats')!=='1')return
 const panel=document.createElement('div')
 panel.style.cssText='pointer-events:none;position:fixed;z-index:55;bottom:4px;right:4px;color:white;background:#121b29cc;white-space:pre;padding:6px;font:12px/1.35 monospace'
 document.body.append(panel)
 const errors=[]
 if(renderer.debug)renderer.debug.onShaderError=(gl,program,vs,fs)=>{
  const log=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].filter(Boolean).join(' ')
  if(errors.length<6)errors.push(log.trim().slice(0,206))
  console.error('Compilation failed',log)
 }
 const {info,domElement:canvas}=renderer
 info.autoReset=false
 let prev=performance.now(),total=0,n=0,calls=0,triangles=0
 const frames=[],round=Math.round
 return ()=>{
  const now=performance.now(),dt=now-prev
  prev=now
  if(dt>2500){total=n=calls=triangles=frames.length=0;info.reset();return}
  total+=dt;n++;frames.push(dt)
  triangles+=info.render.triangles;calls+=info.render.calls
  info.reset()
  if(total<1560)return
  const tail=frames.sort((a,b)=>a-b)[Math.floor(frames.length*.95)]
  panel.textContent=round(n*1000/total)+' fps · p95 '+round(tail)+' ms · '+canvas.width+' × '+canvas.height+'\n'+
   round(triangles/n/1000)+'k triangles · '+round(calls/n)+' draws\n'+
   info.memory.geometries+' shapes · '+info.memory.textures+' textures'+(errors.length?'\nGLSL · '+errors.join('\n'):'')
  total=n=calls=triangles=frames.length=0
 }
}
