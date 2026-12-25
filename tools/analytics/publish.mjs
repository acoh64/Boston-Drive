// This runs only on the staged Pages artifact. Never add counting code to
// checked-in HTML, a developer preview, a download or a local game.
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {levels,places} from './catalogue.mjs'
import {rooms} from './rooms.mjs'
import {fields} from './fields.mjs'
export const labels=fields(levels,places,rooms)
export function verifyCatalogue(){
  const dest=new URL('./labels.json',import.meta.url)
  if(JSON.stringify(JSON.parse(readFileSync(dest,'utf8')))!==JSON.stringify(labels)){
    throw Error('Refresh the closed game counter list with node tools/analytics/publish.mjs --labels, then coordinate the matching server update.')
  }
}
export async function script(){
  verifyCatalogue()
  const ids=obj=>Object.fromEntries(Object.keys(obj).map(k=>[k,1]))
  const result=await build({
    entryPoints:[fileURLToPath(new URL('./client.mjs',import.meta.url))],
    bundle:true,write:false,format:'iife',target:'es2021',minify:true,
    loader:{'.css':'text'},define:{__BD_COUNTERS__:JSON.stringify({levels:ids(levels),places:ids(places),rooms:ids(rooms)})}
  })
  const source=result.outputFiles[0].text
  if(/<\/script|googletagmanager|google-analytics|dataLayer|measurement_id/i.test(source))throw Error('Invalid counts script')
  return '<script id="bd-counts">'+source+'</script>'
}
export function insert(html,tag){
  const marker='<script id="gameSource"'
  if(/id="bd-(counts|analytics)"/.test(html)||html.split(marker).length!==2)throw Error('Unexpected game page')
  return html.replace(marker,()=>tag+'\n'+marker)
}
export async function publish(dir,enabled=true){
  if(!enabled)return 'Optional counts disabled.'
  const tag=await script()
  const file=join(dir,'index.html')
  writeFileSync(file,insert(readFileSync(file,'utf8'),tag))
  return 'Staged optional game-only counts. No tracking libraries, garage or trailer tags.'
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='--labels'){
    writeFileSync(new URL('./labels.json',import.meta.url),JSON.stringify(labels,null,2)+'\n')
  }else console.log(await publish('dist',process.env.DISABLE_GAME_COUNTS!=='1'))
}
