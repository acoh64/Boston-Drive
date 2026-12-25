// Only a single catalogue entry can leave the browser. A visitor's sharing
// choice stays on that browser. Nothing is queued to disk or replayed.
export const endpoint='https://boston-drive.aecohen.chatgpt.site/counts/v1'
export const preferenceKey='boston-drive:share-counts:1'
const dailyKey='boston-drive:counted-day:1'
const legacyKey='boston-drive:analytics:1'
export const respectsOptOut=nav=>nav.globalPrivacyControl===true||nav.doNotTrack==='1'
export function route(loc){
  const root=loc.origin==='https://acoh64.github.io'?'/Boston-Drive/':
    loc.origin==='https://boston-drive.aecohen.chatgpt.site'?'/':null
  if(!root||!loc.pathname.startsWith(root))return null
  const path=loc.pathname.slice(root.length).replace(/index\.html$/,'')
  if(!['','garage/','trailer/'].includes(path))return null
  return {root,game:path===''}
}
export function remember(w,value){
  try{if(value==='yes'||value==='no')w.localStorage.setItem(preferenceKey,value)}catch{}
}
export function preference(w){
  if(respectsOptOut(w.navigator))return 'blocked'
  try{
    const choice=w.localStorage.getItem(preferenceKey)
    if(choice==='no'||choice==='yes')return choice
  }catch{}
  return null
}
export function retireTag(w,root){
  // Expire the two old, game-scoped cookies by name, without reading any
  // cookie values. Never transfer an affirmative choice to a new purpose.
  // The earlier tag only ran under the original Pages path and on Sites.
  const priorPath=root==='/Boston-Drive/'?'/Boston-Cherf/':root
  for(const name of ['bd_ga','bd_ga_WNVPBE7V9S']){
    try{w.document.cookie=name+'=; Max-Age=0; Path='+priorPath+'; SameSite=Lax; Secure'}catch{}
  }
  try{
    const raw=w.localStorage.getItem(legacyKey)
    if(raw===null)return
    let old
    try{old=JSON.parse(raw)}catch{}
    if(old?.choice==='no'&&!w.localStorage.getItem(preferenceKey))remember(w,'no')
    w.localStorage.removeItem(legacyKey)
  }catch{}
}
// All participating browsers use the same Boston date. Store one day locally,
// with no random key or history. The date itself never crosses the network.
function playableCode(w,clock){
  try{
    const store=w.localStorage
    if(store.getItem(preferenceKey)!=='yes')return 'ready'
    const today=new Intl.DateTimeFormat('sv-SE',{
      timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'
    }).format(new Date(clock()))
    if(!/^\d{4}-\d\d-\d\d$/.test(today)||store.getItem(dailyKey)===today)return 'ready'
    store.setItem(dailyKey,today)
    if(store.getItem(dailyKey)===today)return 'daily'
  }catch{} // A missing clock or unavailable storage can only count a start.
  return 'ready'
}
export function counter(w,allowed,clock=Date.now){
  const codes=new Set(allowed)
  let enabled=false
  return {
    enable(value){
      enabled=value===true
      if(!enabled)try{w.localStorage.removeItem(dailyKey)}catch{}
    },
    send(code){
      if(!enabled||respectsOptOut(w.navigator)||!codes.has(code)||code==='daily')return
      // Use the existing start request. No additional requests or identifiers.
      if(code==='ready'&&codes.has('daily'))code=playableCode(w,clock)
      try{
        // Only the body code is counted. No referrer, cookies, auth, unique
        // parameter, analytics SDK, service worker or retry queue.
        w.fetch(endpoint,{
          method:'POST',mode:'cors',credentials:'omit',cache:'no-store',
          redirect:'error',referrer:'',referrerPolicy:'origin',keepalive:true,
          headers:{'Content-Type':'text/plain;charset=UTF-8'},body:code
        }).catch(()=>{})
      }catch{} // Disabled fetch, blocking or storage must never interrupt play.
    }
  }
}
