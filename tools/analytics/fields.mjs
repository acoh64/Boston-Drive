// Shared, build-time vocabulary. Never use the contents of an exception,
// a game save, user input or a resource URL as a key.
export const faults={
  asset:'Game assets failed to load',
  retry:'Download retried',
  graphics:'Graphics context lost',
  startup:'Startup failed',
  interrupted:'Game stopped during play',
  bundle:'Game script failed to load',
  script:'Uncaught script error',
  promise:'Unhandled promise rejection',
  slow:'Loading paused for 25 seconds',
  stall:'Long pause between active frames'
}
export const reports={
  stuck:'Stuck or frozen',controls:'Controls',collision:'Collision or physics',
  picture:'Graphics',sound:'Sound',rules:'Challenge rules or scoring',other:'Something else'
}
export const modes={drive:'Driving',walk:'Walking',bike:'Biking',train:'Taking the T',bus:'Riding a bus'}
export function fields(levels,places,rooms){
  const out={load:'Game loads',ready:'Playable starts',daily:'Daily browsers (estimate)'}
  for(const [group,items] of [
    ['start',levels],['win',levels],['loss',levels],['quit',levels],
    ['place',places],['open',rooms],['mode',modes],['fault',faults],['report',reports]
  ]){
    for(const [key,label] of Object.entries(items)){
      if(!/^[a-z0-9-]{1,46}$/.test(key)||!(label===1||typeof label==='string'&&label.trim()))throw Error('Invalid counter key or name')
      out[group+'.'+key]=label
    }
  }
  return out
}
