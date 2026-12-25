import css from './choice.css'
import {reports} from './fields.mjs'

// A preference is kept on this origin only. The two public links share the
// same daily totals, but neither can recognize someone returning to play.
export function choices(w,choose,initial,report){
  const d=w.document
  const mount=d.getElementById('credits')
  if(!mount)return ()=>{}
  const notice=d.createElement('aside')
  notice.id='bd-notice'
  notice.setAttribute('aria-label','Optional game counts')
  const watching=new AbortController()
  function hide(){watching.abort();notice.remove()}
  const prefs=d.createElement('div')
  prefs.id='bd-preferences'
  const sent=new Set()
  function card(host,popup){
    const ui=host.attachShadow({mode:'open'})
    const style=d.createElement('style')
    style.textContent=css
    const box=d.createElement('div')
    box.innerHTML=`
      <div class="toggles">
        <button type="button" class="toggle" aria-expanded="false" aria-controls="policy">Game counts</button>
        <button type="button" class="flag" aria-expanded="false" aria-controls="report" hidden>Report a bug</button>
      </div>
      <section id="policy" aria-label="Sharing game counts">
        <h2>Help improve Boston Drive?</h2>
        <p class="intro"></p>
        <div class="actions"><button type="button" class="no">No thanks</button><button type="button" class="yes">Allow</button></div>
        <div class="links"><button type="button" class="more" aria-expanded="false" aria-controls="details">Privacy details</button><span></span></div>
        <div id="details" hidden>
          <p>Each signal adds one to a daily total for game loads, plays, results, in-game places, travel modes or problems. There are no player IDs or tracking cookies.</p>
          <p>The game sends no typed text, precise positions, scores, pictures, audio or error messages. Web hosts still process ordinary connection data when you play online.</p>
          <p>This browser remembers your choice. If you allow sharing, it also remembers the last day it counted a play. That date stays here. Turn sharing off in Pause → Credits to clear it. Offline games never report.</p>
        </div>
      </section>
      <section id="report" hidden aria-label="Report a bug">
        <h2>What went wrong?</h2>
        <p>Choose a category to add one to the count. Only the category is sent.</p>
        <div class="issues"></div>
        <p role="status" class="result"></p>
      </section>`
    const get=s=>box.querySelector(s)
    const toggle=get('.toggle'),flag=get('.flag'),policy=get('#policy'),issues=get('#report'),more=get('.more'),details=get('#details')
    get('.toggles').hidden=popup
    policy.hidden=!popup
    get('.links span').textContent=popup?'Pause → Credits':''
    function open(panel){
      for(const [node,button] of [[policy,toggle],[issues,flag]]){
        button.setAttribute('aria-expanded',String(node===panel))
        node.hidden=node!==panel
      }
      if(panel&&!popup)panel.scrollIntoView({block:'nearest'})
    }
    toggle.onclick=()=>open(policy.hidden?policy:null)
    flag.onclick=()=>open(issues.hidden?issues:null)
    more.onclick=()=>{
      details.hidden=!details.hidden
      more.setAttribute('aria-expanded',String(!details.hidden))
      if(!details.hidden)details.scrollIntoView({block:'nearest'})
    }
    if(!popup)for(const [id,title] of Object.entries(reports)){
      const button=d.createElement('button')
      button.type='button'
      button.textContent=title
      button.onclick=()=>{
        if(sent.has(id)||!report(id))return
        sent.add(id)
        button.disabled=true
        get('.result').textContent=title+' selected. Thanks for the feedback.'
      }
      get('.issues').append(button)
    }
    for(const [type,value] of [['.yes','yes'],['.no','no']])get(type).onclick=()=>{
      choose(value)
      if(!popup){open(null);toggle.focus()}
    }
    for(const type of ['keydown','keyup','pointerdown','touchstart','click']){
      box.addEventListener(type,e=>{
        e.stopPropagation()
        if(type==='keydown'&&e.key==='Escape'){
          e.preventDefault()
          if(popup)hide()
          else {const active=issues.hidden?toggle:flag;open(null);active.focus()}
        }
      })
    }
    ui.append(style,box)
    return value=>{
      const on=value==='yes',blocked=value==='blocked'
      toggle.textContent='Game counts · '+(on?'On':'Off')
      flag.hidden=!on||popup
      if(!on)issues.hidden=true
      get('.actions').hidden=blocked
      get('.yes').textContent=on?'Keep on':'Allow'
      get('.no').textContent=on?'Turn off':'No thanks'
      get('.intro').textContent=blocked?'Sharing is off because of your browser’s privacy settings.':
        on?'Sharing is on. Turn it off to stop adding to the daily totals.':
        'Share daily play, activity, and error counts? No player IDs or tracking cookies. You can play either way.'
      if(!popup&&(!policy.hidden||!on))open(null)
    }
  }
  mount.prepend(prefs)
  const update=card(prefs,false)
  update(initial)
  if(!initial){
    notice.className='bd-popup bd-game'
    card(notice,true)(null)
    // The corner card fits next to the progress bar on wide screens. Where
    // it would cover the car or bridge, wait for the first playable frame.
    const boot=d.getElementById('boot')
    if(boot&&!boot.hidden){
      const room=w.matchMedia('(min-width: 1320px) and (min-height: 640px)')
      const observer=new w.MutationObserver(layout)
      function stop(){observer.disconnect();room.removeEventListener('change',layout)}
      function layout(){
        notice.hidden=!boot.hidden&&!room.matches
        if(boot.hidden)stop()
      }
      observer.observe(boot,{attributes:true,attributeFilter:['hidden']})
      room.addEventListener('change',layout)
      watching.signal.addEventListener('abort',stop,{once:true})
      layout()
    }
    d.body.append(notice)
    const dismiss=e=>{
      if(notice.hidden||!notice.isConnected||e.composedPath().includes(notice)||e.composedPath().includes(prefs))return
      if(e.type==='keydown'&&!/^(Key[WASD]|Arrow\w+|Escape|Space)$/.test(e.code))return
      hide()
    }
    for(const type of ['keydown','pointerdown'])d.addEventListener(type,dismiss,{capture:true,signal:watching.signal})
  }
  return value=>{hide();update(value)}
}
