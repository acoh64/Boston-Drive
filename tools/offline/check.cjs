/* Node-only resource and local return-trip tests. No network or browser. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const out=path.resolve(process.argv[2]||path.join(__dirname,'../../offline/Boston Drive'))
const dist=path.resolve(__dirname,'../../dist')
const url=process.argv[3]||'https://acoh64.github.io/Boston-Drive/'
const files=[process.argv[4]||'Play Boston Drive.html',process.argv[5]||'Garage.html']
async function check(isGarage,inHash){
 const name=files[+isGarage],base=isGarage?path.join(dist,'garage'):dist
 const page=fs.readFileSync(path.join(out,name),'utf8')
 const raw=fs.readFileSync(path.join(base,'index.html'),'utf8')
 for(const key of isGarage?['boston-drive-hud.svg']:['boston-drive.svg','boston-drive-hud.svg']){
   assert(page.includes('src="data:image/svg+xml;base64,'+fs.readFileSync(path.join(dist,key),'base64')+'"'),key)
 }
 const app=page.split('\n<script>')[1].split('</script>')[0]
 new vm.Script(app)
 if(!isGarage){
   const query=app.split(JSON.stringify(url)+'+(')[1]
   assert(query && /^[\w$]+\.size\?"\?"\+[\w$]+:""\)\+"#"\+/.test(query),'public links must retain time, camera and fragment')
 }
 else assert(app.includes(JSON.stringify(url+(isGarage?'garage/':''))+'+"#"'))
 assert(!app.includes('location.origin+location.pathname'))
 assert(!app.includes('location.assign("garage/")'))
 const packets={},pictures=[],sources=[]
 for(const [,key,mime,transport,b64] of page.matchAll(/id="payload-([^"]+)" data-mime="([^"]+)" data-transport="([^"]+)">([^<]+)<\/script>/g)){
   packets[key]={dataset:{mime,transport},textContent:b64,remove(){this.removed=true}}
 }
 for(const [,pic,src] of page.matchAll(/<img [^>]*data-picture="([^"]+)"(?: src="([^"]+)")?/g))
  pictures.push({dataset:{picture:pic},src,hasAttribute(k){return this[k]!==undefined},getAttribute(k){return this[k]}})
 const back={href:encodeURIComponent(files[0])+'#resume',getAttribute(k){return this[k]}}
 const link={dataset:{assetDownload:'city.json'},href:'#data',events:{},
  addEventListener(type,listener){this.events[type]=listener},
  click(){this.clicked=true}}
 const context={
  TextDecoder,TextEncoder,URL,Blob,Response,DecompressionStream,Uint8Array,atob,btoa,
  location:{protocol:'file:',hash:inHash,href:'file:///offline/'+name+inHash},
  history:{replaceState(){throw Error('History disabled')}},
  document:{getElementById(id){return packets[id.slice(8)]},querySelector(s){assert.equal(s,'.driveButton');return back},
    querySelectorAll(s){return s==='img[data-picture]'?pictures:s==='[data-asset-download]'&&!isGarage?[link]:[]}},
 }
 Object.defineProperty(context,'sessionStorage',{get(){throw Error('No Session storage for files')}})
 const funcs=vm.runInNewContext(app.split('/* begin application */')[0]+
   'return {fetch,save:__rememberTrip,ret:__tripHeader,load:__restoreTrip,clear:__clearTrip};})();',context)
 const expected=fs.readdirSync(base).filter(key=>/\.(bin|json)$/.test(key)&&!/^drivers-v[123]\.bin$/.test(key)).sort()
 assert.deepEqual(Object.keys(packets).sort(),expected)
 assert(Object.values(packets).every(packet=>!packet.removed),'Credits decoded assets before game startup')
 for(const key of Object.keys(packets)){
  const r=await funcs.fetch((key==='car.bin'?'./':'')+key)
  assert.equal(r.ok,true)
  const buf=Buffer.from(await r.arrayBuffer())
  assert(buf.equals(fs.readFileSync(path.join(base,key))),key)
  assert.equal(+r.headers.get('Content-Length'),buf.byteLength)
  assert(packets[key].removed)
  const cached=await funcs.fetch(key+'?v=current')
  assert(Buffer.from(await cached.arrayBuffer()).equals(buf))
 }
 if(!isGarage){
   assert.equal(link.href,'#data','Downloads must wait for interaction')
   link.events.click({preventDefault(){link.prevented=true}})
   await new Promise(resolve=>setImmediate(resolve))
   assert(link.prevented&&link.clicked)
   assert(link.href.startsWith('blob:'))
   const check=Buffer.from(await (await fetch(link.href)).arrayBuffer())
   assert(check.equals(fs.readFileSync(path.join(base,'city.json'))))
   URL.revokeObjectURL(link.href)
   assert(app.includes('location.assign("'+encodeURIComponent(files[1])+'"+__tripHeader())'))
 }else{
   assert(page.includes('href="'+encodeURIComponent(files[0])+'#resume"'))
   for(const pic of pictures){
    const bytes=Buffer.from(pic.src.split(',')[1],'base64')
    assert(bytes.equals(fs.readFileSync(path.join(base,pic.dataset.picture))))
   }
   assert.equal(pictures.length,(raw.match(/\.webp" alt=/g)||[]).length)
 }
 for(const [,name,encoded] of page.matchAll(/download="([^"]+-license.txt)" href="data:[^"]+;base64,([^"]+)"/g)){
  assert(Buffer.from(encoded,'base64').equals(fs.readFileSync(path.join(dist,name))))
  sources.push(name)
 }
 assert.equal(sources.length,3)
 const fonts=Array.from(page.matchAll(/url\("data:font\/woff2;base64,([^"]+)"\)/g),m=>Buffer.from(m[1],'base64'))
 const refs=Array.from(fs.readFileSync(path.join(base,isGarage?'style.css':'drive.css'),'utf8').matchAll(/url\((.+?\.woff2)\)/g),m=>m[1])
 assert.equal(fonts.length,refs.length)
 refs.forEach((name,i)=>assert(fonts[i].equals(fs.readFileSync(path.resolve(base,name)))))
 for(const [,href] of raw.matchAll(/href="(https?:[^"]*)"/g))assert(page.includes(href))
 console.log(name,'verified',Object.keys(packets),fonts.length+' fonts',sources.length+' licenses',pictures.length+' thumbnails')
 return {back,funcs}
}
function shortcuts(){
 const home=fs.readFileSync(path.join(out,'Start here.html'),'utf8')
 assert(home.includes('src="data:image/svg+xml;base64,'+fs.readFileSync(path.join(dist,'boston-drive.svg'),'base64')+'"'))
 const links=Array.from(home.matchAll(/<a [^>]*href="([^"]+)"/g),m=>m[1])
 const localPresence=new Set([...files,'Quick Start.txt','Barlow License.txt'])
 for(const href of links){
  const clean=decodeURIComponent(href.split(/[?#]/)[0])
  assert(localPresence.has(clean)&&fs.existsSync(path.join(out,clean)),href)
 }
 assert.equal(home.match(/role="tabpanel"/g)?.length,5)
 assert.equal(home.match(/class="choice(?: scene)?"/g)?.length,32)
 const scenes=Array.from(home.matchAll(/<img [^>]*src="data:image\/jpeg;base64,([^"]+)"/g),m=>m[1])
 assert.equal(new Set(scenes).size,12)
 for(const id of ['finish','takeout','central','snow','longfellow','fenway','pond','carousel','stand','tadpole','brewer','rink']){
  assert(scenes.includes(fs.readFileSync(path.join(__dirname,'scenes',id+'.jpg'),'base64')))
 }
 assert(home.includes('All 28 places'))
 for(const target of ['?season=fall&amp;time=15.4#enter=brattle/yard','#pickups','?time=16.6&amp;season=fall#-347,493,-1.22','?night=1#-347,493,-1.22','?mirror=long#enter=manray/dance','#enter=phoenix/penalties','#play=tennis','#busto=dot/8','#green=spmnl/e/drive','#common=walks','?season=summer&amp;time=14.2#common=pond','#enter=santarpios/gallery','#transit','#places','#challenges']){
  assert(links.includes(encodeURIComponent(files[0])+target),target)
 }
 assert(!/<(?:link|img|script)[^>]+(?:src|href)="https?:/i.test(home))
 assert(fs.readFileSync(path.join(out,'Barlow License.txt')).equals(fs.readFileSync(path.join(dist,'barlow-license.txt'))))
 console.log('Launch menu · '+links.length+' local shortcuts and files, inline assets and license verified.')
}
;(async()=>{
 shortcuts()
 const game=await check(false,'')
 const s={x:10.35,z:-909,yaw:-2.9164,dist:4820.08,camType:2,tube:1,dark:true,route:[52,123,'Fenway · Músic 🏁']}
 game.funcs.save(JSON.stringify(s))
 const hash=game.funcs.ret()
 assert(hash.startsWith('#resume='))
 const garage=await check(true,hash)
 assert.equal(garage.back.href,encodeURIComponent(files[0])+hash)
 const returned=await check(false,garage.back.href.slice(garage.back.href.indexOf('#')))
 assert.deepEqual(JSON.parse(returned.funcs.load()),s)
 returned.funcs.clear()
 assert.equal((await check(false,'#resume=garbage')).funcs.load(),null)
 console.log('Trip, camera, destination, public share links and unsupported session storage all passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
