// Defer the high-sample-count work to a separate thread. If workers are
// unavailable the same instruments can synthesize each stem on first use.
export function warmSound(){
 if(typeof __BD_SYNTH__!=='string'||typeof Worker!=='function')return
 let worker,link
 const samples=new Map()
 function done(){
  if(worker){worker.terminate();worker=null}
  if(link){URL.revokeObjectURL(link);link=null}
 }
 try{
  link=URL.createObjectURL(new Blob([__BD_SYNTH__],{type:'text/javascript'}))
  worker=new Worker(link,{name:'Boston sound bank'})
  worker.onmessage=({data})=>{
   if(data===null){done();return}
   const [key,sound]=data
   samples.set(key,sound)
  }
  worker.onerror=done
 }catch{done()}
 return samples
}
