import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
import {mkdtempSync,readFileSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {preferenceKey,counter,endpoint,preference,remember,retireTag,route} from './channel.mjs'
import {publish,script,insert,labels} from './publish.mjs'
const project='https://acoh64.github.io/Boston-Drive/'
const site='https://boston-drive.aecohen.chatgpt.site/'
const legacy='boston-drive:analytics:1'
function fixture(href=project+'?secret=1#place=abc',choice){
  const calls=[],cookies=[],items=new Map(),listeners={}
  function listen(type,f){(listeners[type]??=[]).push(f)}
  const w={
    navigator:{},location:new URL(href),addEventListener:listen,
    fetch:async (url,options)=>{calls.push({url,options})},
    localStorage:{getItem:key=>items.get(key)??null,setItem:(k,v)=>items.set(k,v),removeItem:key=>items.delete(key)},
    document:{addEventListener:listen,getElementById:()=>null,
      get referrer(){throw Error('No referrer reads')},
      get cookie(){throw Error('No cookie reads')},
      set cookie(v){cookies.push(v)}}
  }
  w.top=w.self=w
  const fire=(event,e={})=>listeners[event]?.forEach(fn=>fn(e))
  if(choice)remember(w,choice)
  return {w,items,cookies,fire,calls,events:()=>calls.map(c=>c.options.body)}
}
test('game page only, other projects and local builds stay disconnected',()=>{
  for(const base of [site,project]){
    assert.equal(route(new URL(base+'index.html?secret#fragment')).game,true)
    for(const path of ['garage/','trailer/'])assert.equal(route(new URL(base+path)).game,false)
  }
  for(const url of ['file:///game','http://localhost:8911/',project+'other/',site+'garageX/','https://acoh64.github.io/another-project/','https://acoh64.github.io/Boston-Drive-copy/','https://game.test/','https://boston-drive.aecohen.chatgpt.site.test/'])assert.equal(route(new URL(url)),null)
})
test('only yes or no is saved locally, prior permission is not transferred, old cookies expire without reading them',()=>{
  for(const old of ['yes','no']){
    const {w,cookies,items}=fixture()
    items.set(legacy,JSON.stringify({choice:old,expires:12345}))
    retireTag(w,'/Boston-Drive/')
    assert.equal(preference(w),old==='no'?'no':null)
    assert.equal(items.has(legacy),false)
    assert.ok(cookies.length===2&&cookies.every(c=>/^bd_ga(?:_\w+)?=; Max-Age=0; Path=\/Boston-Cherf\/;/.test(c)))
    remember(w,'yes')
    assert.deepEqual([...items],[[preferenceKey,'yes']])
    for(const key of ['globalPrivacyControl','doNotTrack']){
      w.navigator[key]=key==='doNotTrack'?'1':true
      assert.equal(preference(w),'blocked')
      delete w.navigator[key]
    }
    Object.defineProperty(w,'localStorage',{get(){throw Error('private')}})
    assert.equal(preference(w),null)
    remember(w,'yes');retireTag(w,'/')
  }
})
test('the Pages move keeps the browser choice, daily marker, saves and garage return intact',async()=>{
  const previous='https://acoh64.github.io/Boston-Cherf/'
  const js=(await script()).replace(/^<script[^>]*>/,'').replace(/<\/script>$/,'')
  for(const choice of ['yes','no']){
    const {w,items,events,calls}=fixture(previous,choice)
    const key='boston-drive:counted-day:1'
    const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date())
    if(choice==='yes')items.set(key,today)
    items.set('bd.doorways.1','{"tasty":2}')
    w.sessionStorage=new Map([['driveReturn','test-return']])
    // Running the public script on the old path or a fork should do nothing.
    for(const path of [previous,'https://another.github.io/Boston-Drive/',project+'unrelated/']){
      w.location=new URL(path)
      runInNewContext(js,{window:w,URL})
      assert.equal(w.__bostonDriveStats,undefined)
      assert.deepEqual(events(),[])
    }
    w.location=new URL(project+'?weather=snow#enter=tasty/pool')
    runInNewContext(js,{window:w,URL})
    w.__bostonDriveStats.ready()
    w.__bostonDriveStats.begin('park')
    w.__bostonDriveStats.outcome('park','win')
    assert.equal(preference(w),choice)
    assert.equal(items.get('bd.doorways.1'),'{"tasty":2}')
    assert.equal(w.sessionStorage.get('driveReturn'),'test-return')
    assert.deepEqual(events(),choice==='yes'?['load','ready','start.park','win.park']:[])
    assert.doesNotMatch(JSON.stringify(calls),/weather|snow|tasty|test-return|doorways/)
    assert.ok(calls.every(c=>c.url===endpoint&&c.options.credentials==='omit'))
  }
})
test('the only possible request is a fixed-path, single-code POST with no credentials or referrer',()=>{
  const {w,calls,events}=fixture()
  const api=counter(w,Object.keys(labels))
  api.send('load')
  api.enable(true)
  for(const code of ['ready','start.slide','loss.slide','place.tasty','report.sound','fault.promise'])api.send(code)
  for(const bad of [null,{},['load'],'load\n','start.foo','__proto__','place.0,0','data:secret','{"x":1}','fault:details'])api.send(bad)
  api.enable(false);api.send('load')
  assert.deepEqual(events(),['ready','start.slide','loss.slide','place.tasty','report.sound','fault.promise'])
  for(const {url,options:o} of calls){
    assert.equal(url,endpoint);assert.equal(o.method,'POST');assert.equal(o.credentials,'omit');assert.equal(o.referrer,'')
    assert.equal(o.redirect,'error');assert.deepEqual(o.headers,{'Content-Type':'text/plain;charset=UTF-8'})
    assert.ok(Object.hasOwn(labels,o.body)&&o.body.length<64)
  }
  w.fetch=()=>{throw Error('denied')}
  api.enable(true);api.send('ready')
  w.fetch=()=>Promise.reject(Error('offline'))
  api.send('load')
})
test('daily estimate uses the same start request with only a local Boston date and no ID',()=>{
  const {w,events,items,calls}=fixture(site,'yes')
  let clock=Date.parse('2026-12-25T04:50:00Z')
  function reload(){
    const api=counter(w,Object.keys(labels),()=>clock)
    api.enable(true);api.send('ready')
    return api
  }
  const key='boston-drive:counted-day:1'
  reload();reload();reload()
  assert.deepEqual(events(),['daily','ready','ready'])
  assert.deepEqual([...items],[[preferenceKey,'yes'],[key,'2026-12-24']])
  clock+=11*60000
  reload();reload()
  assert.equal(items.get(key),'2026-12-25')
  clock=Date.parse('2027-07-01T04:01:00Z')
  const api=reload()
  assert.equal(items.get(key),'2027-07-01')
  assert.deepEqual(events(),['daily','ready','ready','daily','ready','daily'])
  assert.doesNotMatch(JSON.stringify(calls),/2026|2027|counted-day|private|secret/)
  api.send('daily')
  api.enable(false);api.send('ready')
  assert.equal(events().length,6);assert.equal(items.has(key),false)
})
test('blocked or missing storage cannot manufacture additional daily browsers',()=>{
  const {w,events,items}=fixture(project,'yes')
  w.localStorage.setItem=()=>{throw Error('blocked')}
  const api=counter(w,Object.keys(labels))
  api.enable(true);api.send('ready')
  assert.deepEqual([...items],[[preferenceKey,'yes']])
  Object.defineProperty(w,'localStorage',{get(){throw Error('private')}})
  api.send('ready')
  w.navigator.globalPrivacyControl=true
  api.send('ready')
  api.enable(false)
  assert.deepEqual(events(),['ready','ready'])
})
test('published code never sends anything without a choice, on local builds or after withdrawal',async()=>{
  const js=(await script()).replace(/^<script[^>]*>/,'').replace(/<\/script>$/,'')
  for(const base of [project,site,'http://127.0.0.1:8000/','file:///Play.html',site+'garage/',project+'trailer/']){
    for(const state of [null,'no','yes','gpc','dnt']){
      const {w,events,fire}=fixture(base,['dnt','gpc'].includes(state)?'yes':state)
      if(state==='gpc')w.navigator.globalPrivacyControl=true
      if(state==='dnt')w.navigator.doNotTrack='1'
      runInNewContext(js,{window:w,URL})
      const permitted=state==='yes'&&[site,project].includes(base)
      assert.deepEqual(events(),permitted?['load']:[])
      if(![site,project].includes(base)){assert.ok(!w.__bostonDriveStats);continue}
      const s=w.__bostonDriveStats
      s.begin('slide');s.ready();s.outcome('slide','win')
      assert.deepEqual(events(),permitted?['load','daily','start.slide','win.slide']:[])
      remember(w,'no');fire('storage',{key:preferenceKey})
      const size=events().length
      s.begin('red');s.visit('pub');s.report('stuck');s.warning('script');fire('pagehide')
      assert.equal(events().length,size)
    }
  }
})
test('errors are fixed categories, without filenames, messages, user input, exception objects or repeated bursts',async()=>{
  const js=(await script()).replace(/^<script[^>]*>/,'').replace(/<\/script>$/,'')
  const {w,events,fire,calls}=fixture(undefined,'yes')
  runInNewContext(js,{window:w,URL})
  for(let i=0;i<10;i++){
    fire('error',{target:w,get message(){throw Error('no peeking')},filename:'secret-token',error:{stack:'source-file:18'}})
    fire('unhandledrejection',{get reason(){throw Error('no peeking')}})
  }
  fire('error',{target:{id:'gameSource',src:'secret'}})
  assert.deepEqual(events(),['load','fault.script','fault.promise','fault.bundle'])
  assert.doesNotMatch(JSON.stringify(calls),/secret|source-file/)
})
test('staging skips the trailer and garage, validates the template and supports a kill switch',async()=>{
  const root=mkdtempSync(join(tmpdir(),'bd-privacy-'))
  const html='<head><script id="gameSource" defer></script></head>'
  try{
    const pages=['index.html','garage/index.html','trailer/index.html']
    for(const path of pages){
      mkdirSync(join(root,path,'..'),{recursive:true})
      writeFileSync(join(root,path),html)
    }
    await publish(root,false)
    assert.equal(readFileSync(join(root,'index.html'),'utf8'),html)
    await publish(root)
    const page=readFileSync(join(root,'index.html'),'utf8')
    assert.equal(page.split('id="bd-counts"').length,2)
    assert.ok(page.includes('Share daily play, activity, and error counts?'))
    assert.ok(page.indexOf('bd-counts')<page.indexOf('gameSource'))
    assert.doesNotMatch(page,/googletagmanager|google-analytics|bostonDriveLayer|measurement_id|gtag\(|page_referrer|client_id|visitor_id|sendBeacon|userAgent/i)
    assert.throws(()=>insert(page,'new'))
    for(const path of pages.slice(1))assert.equal(readFileSync(join(root,path),'utf8'),html)
  }finally{rmSync(root,{recursive:true,force:true})}
})
