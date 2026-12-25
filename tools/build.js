// Bundle the desktop sound renderer as local worker source. The game and
// downloadable offline preview use the same bytes, without network calls.
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {packSurveys} from './transfer/build.js'
const shared={absWorkingDir:fileURLToPath(new URL('../',import.meta.url)),bundle:true,minify:true,legalComments:'inline',platform:'browser'}
export function assetInfo(directory=''){
 const root=new URL('../dist/'+directory,import.meta.url)
 const names=readdirSync(root).filter(n=>/\.(bin|json)$/.test(n)&&!/^drivers-v[123]\.bin$/.test(n)).sort()
 return Object.fromEntries(names.map(n=>{
  const buf=readFileSync(new URL(n,root))
  return [n,[buf.length,createHash('sha256').update(buf).digest('hex').slice(0,16)]]
 }))
}
export async function workerProgram(){
 const result=await build({...shared,entryPoints:['sound/render.js'],write:false})
 return result.outputFiles[0].text
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 // Keep the browser and single-file offline build on a single stylesheet.
 const css=new URL('../dist/drive.css',import.meta.url)
 const tag='/* Generated from rapid/planner/planner.css */'
 const sheet=readFileSync(css,'utf8')
 const section=readFileSync(new URL('../rapid/planner/planner.css',import.meta.url),'utf8')
 const end='/* End planner */',start=sheet.indexOf(tag)
 const style=tag+'\n'+section.trim()+'\n'+end
 if(start>=0&&sheet.indexOf(end,start)<0)throw Error('Missing planner stylesheet end marker')
 const next=start<0?sheet.trimEnd()+'\n\n'+style+'\n':
  sheet.slice(0,start)+style+sheet.slice(sheet.indexOf(end,start)+end.length)
 if(next!==sheet)writeFileSync(css,next)
 const synth=await workerProgram()
 await build({...shared,entryPoints:['game.js'],outfile:'dist/play.js',
  define:{__BD_SYNTH__:JSON.stringify(synth),__BD_ASSETS__:JSON.stringify(assetInfo()),
   __BD_SURVEYS__:JSON.stringify(packSurveys())},logLevel:'info'})
 await build({...shared,entryPoints:['garage.js'],outfile:'dist/garage/app.js',
  define:{__BD_ASSETS__:JSON.stringify(assetInfo('garage/'))},logLevel:'info'})
}
