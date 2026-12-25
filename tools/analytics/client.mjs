import {activity} from './activity.mjs'
import {route,preference,preferenceKey,remember,counter,retireTag,respectsOptOut} from './channel.mjs'
import {choices} from './choice.mjs'
import {fields} from './fields.mjs'
function attach(w,{levels,places,rooms}){
  const info=route(w.location)
  if(!info||w.top!==w.self)return
  retireTag(w,info.root)
  if(!info.game)return
  const d=w.document
  const channel=counter(w,Object.keys(fields(levels,places,rooms)))
  const stats=activity({levels,places,rooms,send:channel.send})
  let current,display=()=>{}
  function apply(value){
    if(current===value)return
    current=value
    channel.enable(value==='yes')
    stats.setEnabled(value==='yes')
    display(value)
  }
  function choose(value){
    if(respectsOptOut(w.navigator))return apply('blocked')
    remember(w,value)
    apply(value)
  }
  w.__bostonDriveStats=stats
  apply(preference(w))
  // Never examine rejection reasons, messages, URLs, error objects or stacks.
  w.addEventListener('error',e=>{
    if(e.target?.id==='gameSource')stats.failure('bundle')
    else if(e.target===w)stats.warning('script')
  },true)
  w.addEventListener('unhandledrejection',()=>stats.warning('promise'))
  w.addEventListener('storage',e=>{if(e.key===preferenceKey||e.key===null)apply(preference(w))})
  w.addEventListener('pagehide',e=>{if(!e.persisted)stats.leave()})
  w.addEventListener('pageshow',e=>{if(e.persisted)apply(preference(w))})
  d.addEventListener('DOMContentLoaded',()=>{
    const boot=d.getElementById('boot')
    if(boot&&!boot.hidden&&!boot.dataset.started)stats.failure('bundle')
    display=choices(w,choose,current,code=>current==='yes'&&!respectsOptOut(w.navigator)&&stats.report(code))
  },{once:true})
}
try{attach(window,__BD_COUNTERS__)}catch{} // No reporting failure can block play.
