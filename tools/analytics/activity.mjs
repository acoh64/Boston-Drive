import {faults,modes,reports} from './fields.mjs'

// Short-lived game state only. Each emission is one member of a fixed set.
// No player or attempt identifier, timestamps, scores or sequences are sent.
export function activity({levels,places,rooms={},send}){
  const known=(catalogue,key)=>typeof key==='string'&&Object.hasOwn(catalogue,key)
  const seen=new WeakSet(),issues=new Set(),flags=new Set()
  let enabled=false,ready=false,failed=false,started=false,loaded=false
  let attempt=null,entrance=null,opening=null,shift=null,mode=null
  function emit(code){
    if(enabled)try{send(code)}catch{}
  }
  function travel(next){
    if(!enabled||!ready||failed||!known(modes,next)||next===mode)return
    // A pause, a tab change or a menu does not start another trip.
    mode=next
    emit('mode.'+next)
  }
  function finish(id,result='quit'){
    if(!attempt||id!==attempt.id||!['quit','loss','win'].includes(result))return
    const counted=attempt.counted
    attempt=null
    if(counted&&!failed)emit(result+'.'+id)
  }
  function startIfReady(){
    if(ready&&enabled&&attempt&&!attempt.counted&&!failed){
      attempt.counted=true
      emit('start.'+attempt.id)
    }
  }
  function begin(id){
    if(failed||!known(levels,id))return
    if(attempt)finish(attempt.id)
    if(enabled||!ready)attempt={id,counted:false}
    startIfReady()
  }
  function announce(){
    if(started||!enabled||!ready||failed)return
    started=true
    emit('ready')
    if(entrance)visit(entrance)
    if(opening)open(opening)
    entrance=opening=null
  }
  function readyNow(){
    if(ready||failed)return
    ready=true
    announce()
    if(!enabled)attempt=null
    startIfReady()
  }
  function warning(code){
    if(!enabled||failed||!known(faults,code)||issues.has(code))return
    issues.add(code)
    emit('fault.'+code)
  }
  function failure(code){
    if(failed||!['graphics','startup','asset','interrupted','bundle'].includes(code))return
    warning(code)
    failed=true
    attempt=entrance=opening=mode=shift=null
  }
  function report(code){
    if(!enabled||!known(reports,code)||flags.has(code))return false
    flags.add(code)
    emit('report.'+code)
    return true
  }
  function trainStep(view){
    if(failed)return
    const game=view?.game
    if(game!==shift){
      if(shift)finish('operator')
      shift=game
      if(game&&view.path?.key==='red'&&view.origin?.id==='knncl'&&
          view.dir===1&&!seen.has(game)){
        seen.add(game)
        begin('operator')
      }
    }
    if(game&&attempt?.id==='operator'&&game.state.phase==='complete')finish('operator','win')
  }
  function visit(id){
    if(!enabled||!known(places,id)||failed)return
    if(!ready){entrance=id;return}
    emit('place.'+id)
  }
  function open(id){
    if(!enabled||failed||!known(rooms,id))return
    if(!ready){opening=id;return}
    emit('open.'+id)
  }
  function setEnabled(value){
    if(value===enabled)return
    enabled=value
    if(!enabled){mode=attempt=entrance=opening=null;return}
    if(!loaded&&!failed){loaded=true;emit('load')}
    announce()
  }
  function leave(){
    mode=null
    if(attempt)finish(attempt.id)
  }
  return {ready:readyNow,begin,outcome:finish,trainStep,visit,open,failure,warning,report,travel,leave,setEnabled}
}
