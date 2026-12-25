// Read the frame before WebGL clears its drawing buffer. Only pixels
// from the 3D renderer go into the picture. No controls or street HUD.
export function saveStill(canvas,subject,toast,saved){
 const unavailable=()=>toast('Photo unavailable in this browser')
 try{
  canvas.toBlob(blob=>{
   if(!blob){unavailable();return}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob)
   link.download='Boston Drive - '+subject+' - '+Date.now()+'.png'
   link.click()
   saved?.()
   setTimeout(()=>URL.revokeObjectURL(link.href),18000)
  },'image/png')
 }catch{unavailable()}
}
