"""Build the paired offline pages from the finished Boston Drive dist folder.

Run with npm run offline, optionally passing -- /path/to/output.
Keep both generated HTML files in the same folder for the Garage and Drive links.
The public site is used for sharing. Opening either local page requires no server.
"""
import argparse
import base64
import gzip
import json
import mimetypes
import re
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZIP_DEFLATED
from urllib.parse import quote, urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
DEFAULT_URL = 'https://acoh64.github.io/Boston-Drive/'
MIME = {'.woff2':'font/woff2', '.webp':'image/webp', '.svg':'image/svg+xml',
        '.txt':'text/plain;charset=utf-8', '.bin':'application/octet-stream',
        '.json':'application/json'}
def b64(data):
    return base64.b64encode(data).decode('ascii')

def uri(path):
    mime = MIME.get(path.suffix, mimetypes.guess_type(path.name)[0])
    if not mime:
        raise ValueError(f'No MIME type for {path}')
    return 'data:' + mime + ';base64,' + b64(path.read_bytes())

def replace_once(text, before, after):
    if text.count(before) != 1:
        raise ValueError(f'Expected one occurrence of {before!r}. Check the bundled site before repackaging.')
    return text.replace(before, after, 1)

# The bundle still sees genuine Response streams. Only scoped local resources
# and Three.js blob/data requests are allowed, never a network dependency.
ASSETS = r"""
const __localPayloads = new Map();
async function __readPayload(key) {
  const tag=document.getElementById('payload-'+key);
  if(!tag) throw new Error('Missing embedded resource '+key);
  const mime=tag.dataset.mime, text=tag.textContent;
  tag.remove();
  const blocks=[];
  if(typeof Uint8Array.fromBase64==='function'){
    blocks.push(Uint8Array.fromBase64(text));
  }else{
    // Bound the temporary binary strings in older browsers. Each block
    // ends on a complete four-character Base64 group.
    for(let i=0;i<text.length;i+=131072){
      const raw=atob(text.slice(i,i+131072)), bytes=new Uint8Array(raw.length);
      for(let j=0;j<raw.length;j++) bytes[j]=raw.charCodeAt(j);
      blocks.push(bytes);
    }
  }
  const packed=new Blob(blocks,{type:mime});
  if(tag.dataset.transport!=='gzip')return packed;
  const data=await new Response(packed.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return new Blob([data],{type:mime});
}
function __payload(key){
  if(!__localPayloads.has(key))__localPayloads.set(key,__readPayload(key));
  return __localPayloads.get(key);
}
async function fetch(request,options){
  const url=typeof request==='string'?request:request.url||request.href;
  if(/^(blob:|data:)/.test(url))return globalThis.fetch(request,options);
  const payload=await __payload(url.replace(/^\.\//,'').split('?')[0]);
  return new Response(payload,{headers:{'Content-Type':payload.type,'Content-Length':String(payload.size)}});
}
// The Credits links share the game's cached files. Leave unused surveys
// embedded until requested, including the large desktop layer on touch.
for(const link of document.querySelectorAll('[data-asset-download]')){
  let started=false, ready=false, requested=false;
  function prepare(){
    if(started)return;
    started=true;
    __payload(link.dataset.assetDownload).then(blob=>{
      link.href=URL.createObjectURL(blob);
      ready=true;
      if(requested)link.click();
    }).catch(()=>{
      link.removeAttribute('href');
      link.textContent+=' (download unavailable)';
    });
  }
  // Prepare links for the browser's normal Save Link As and Enter actions.
  link.addEventListener('pointerenter',prepare,{once:true});
  link.addEventListener('focus',prepare,{once:true});
  link.addEventListener('click',event=>{
    if(ready)return;
    event.preventDefault();
    requested=true;
    prepare();
  });
}
"""

# Different file: URLs may have different sessionStorage origins, or storage
# may be unavailable. Carry the game snapshot through this tab's fragment.
# The game's Share button builds its own public URL using only selected state.
STATE = r"""
function __packTrip(text){
  return btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function __readTrip(){
  const token=/^#resume=([a-zA-Z0-9_-]{1,4096})$/.exec(location.hash)?.[1];
  if(!token)return null;
  try{
    const raw=atob(token.replace(/-/g,'+').replace(/_/g,'/'));
    const v=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
    if(![v.x,v.z,v.yaw].every(Number.isFinite)||Math.abs(v.x)>9500||Math.abs(v.z)>9500)return null;
    const ok=Array.isArray(v.route)&&v.route.slice(0,2).length===2&&v.route.slice(0,2).every(Number.isFinite);
    const route=ok?[v.route[0],v.route[1],typeof v.route[2]==='string'?v.route[2].slice(0,180):null]:null;
    return JSON.stringify({x:v.x,z:v.z,yaw:v.yaw,dist:Number.isFinite(v.dist)?Math.max(0,v.dist):0,
      camType:[0,1,2].includes(v.camType)?v.camType:0,...(v.dark===true?{dark:true}:{}),...(Number.isSafeInteger(v.tube)&&v.tube>0&&v.tube<512?{tube:v.tube}:{}),route});
  }catch{return null}
}
function __clearTrip(){
  try{history.replaceState({},'',location.href.split('#')[0])}catch{}
}
let __trip=null;
function __rememberTrip(text){
  __trip=text;
  try{globalThis.sessionStorage.setItem('driveReturn',text)}catch{}
}
function __tripHeader(){
  return __trip?'#resume='+__packTrip(__trip):'';
}
function __restoreTrip(){
  const snapshot=__readTrip();
  if(snapshot)return snapshot;
  if(location.hash==='#resume')try{return globalThis.sessionStorage.getItem('driveReturn')}catch{}
  return null;
}
"""
GARAGE = r"""
const __back=document.querySelector('.driveButton');
if(__readTrip())__back.href=__back.getAttribute('href').split('#')[0]+location.hash;
const __pictures={};
for(const pic of document.querySelectorAll('img[data-picture]')){
  const key=pic.dataset.picture;
  if(pic.hasAttribute('src'))__pictures[key]=pic.getAttribute('src');
  else pic.src=__pictures[key];
}
"""

def render(dist, garage, names, public_url):
    root = dist/'garage' if garage else dist
    html = (root/'index.html').read_text()
    html = re.sub(r'(?<=drive\.css)\?v=[0-9.]+|(?<=play\.js)\?v=[0-9.]+|(?<=app\.js)\?v=[0-9.]+', '', html)
    bundle = root/('app.js' if garage else 'play.js')
    js = bundle.read_text()
    css_file = root/('style.css' if garage else 'drive.css')
    css = css_file.read_text()
    def local(name):
        path = (root/name).resolve()
        if not path.is_relative_to(dist) or not path.is_file():
            raise ValueError(f'Required local resource unavailable: {name}')
        return path

    css = re.sub(r'url\(\s*["\']?([^"\'\)]+)["\']?\s*\)',
                 lambda m: m[0] if m[1].startswith(('data:','#')) else 'url("'+uri(local(m[1]))+'")', css)
    html = replace_once(html, f'<link rel="stylesheet" href="{css_file.name}">', '<style>'+css+'</style>')
    html, count = re.subn(r'<script\b[^>]*\bsrc="'+re.escape(bundle.name)+r'"[^>]*>\s*</script>', '', html)
    if count != 1:
        raise ValueError(f'Unrecognised script include in {root}')
    html = re.sub(r'<link rel="preload" as="image" [^>]+>', '', html)
    html = re.sub(r'href="([^"]+\.svg)"', lambda m:'href="'+uri(local(m[1]))+'"', html)
    html = re.sub(r'src="((?:\.\./)?boston-drive(?:-hud)?\.svg)"',
                  lambda m:'src="'+uri(local(m[1]))+'"', html)
    html = re.sub(r'href="([^"]+-license\.txt)"(?: target="_blank")?',
                  lambda m: 'download="'+local(m[1]).name+'" href="'+uri(local(m[1]))+'"', html)
    js = replace_once(js,'location.origin+location.pathname',json.dumps(public_url+('garage/' if garage else '')))
    if garage:
        html = replace_once(html,'href="../#resume"','href="'+quote(names[0])+'#resume"')
        seen = set()
        def pictures(m):
            key = m[1]
            attr = f'data-picture="{key}"'
            if key not in seen:
                attr += ' src="'+uri(local(key))+'"'
            seen.add(key)
            return attr
        html = re.sub(r'src="([\w.-]+\.webp)"', pictures, html)
        if {f.name for f in root.glob('*.webp')} - seen:
            raise ValueError('A garage image has no inline HTML reference')
        js, count = re.subn(r'\.src=([\w$]+)\+"\.webp"',r'.src=__pictures[\1+".webp"]',js)
        if count != 1:
            raise ValueError('Review the garage poster source assignment')
        # The garage loads Pennant and Barlow from the parent folder.
        if 'download="barlow-license.txt"' not in html:
            html = replace_once(html,'</p></dialog>\n<dialog id="sharing">',
                ' · <a download="barlow-license.txt" href="'+uri(dist/'barlow-license.txt')+'">Barlow</a></p></dialog>\n<dialog id="sharing">')
    else:
        # The offline review player has both movies beside the game. Keep the
        # standalone ZIP self-contained, with no link to a missing sibling.
        html, n = re.subn(r'<a id="watchTrailer"[^>]*>.*?</a>', '', html)
        if n != 1:
            raise ValueError('Check trailer link in the pause menu')
        html = replace_once(html,'href="city.json" download','href="#data" data-asset-download="city.json" download="city.json"')
        if 'href="storefronts.json" download' in html:
            html=replace_once(html,'href="storefronts.json" download','href="#retail" data-asset-download="storefronts.json" download="storefronts.json"')
        if 'href="eastBoston.json" download' in html:
            html=replace_once(html,'href="eastBoston.json" download','href="#east" data-asset-download="eastBoston.json" download="eastBoston.json"')
        for before,after in [
            ('sessionStorage.setItem("driveReturn",','__rememberTrip('),
            ('sessionStorage.getItem("driveReturn")','__restoreTrip()'),
            ('history.replaceState({},"",location.pathname)','__clearTrip()'),
            ('location.hash==="#resume"','/^#resume(?:=|$)/.test(location.hash)'),
            ('location.assign("garage/")','location.assign('+json.dumps(quote(names[1]))+'+__tripHeader())')
        ]:
            js=replace_once(js,before,after)
    html = re.sub(r'href="([\w.-]+\.(?:bin|json))" download',lambda m: 'href="#data" data-asset-download="'+m[1]+'" download="'+m[1]+'"', html)
    chunks = []
    files = sorted(set(re.findall(r'["\'](?:\./)?([\w.-]+\.(?:bin|json))["\']',js)))
    required = {'highlander.bin'} if garage else {'car.bin','city.json','details.bin','asphalt.bin','trolley.bin','drivers-v4.bin','foxboro.bin','rotary.bin','nightlife.bin','rapid.bin'}
    if not required.issubset(files):
        raise ValueError(f'Missing bundled references {required-set(files)}')
    if 'data-asset-download="eastBoston.json"' in html and 'eastBoston.json' not in files:
        files.append('eastBoston.json')
    for key in files:
        path = local(key)
        body = path.read_bytes()
        transport = 'raw'
        if not body.startswith(b'\x1f\x8b'):
            smaller = gzip.compress(body,compresslevel=6,mtime=0)
            if len(smaller) < len(body)*.94:
                transport='gzip'
                body=smaller
        chunks.append(f'<script type="application/octet-stream" id="payload-{key}" data-mime="{MIME[path.suffix]}" data-transport="{transport}">'+b64(body)+'</script>')
    wrapper = '(()=>{\n'+ASSETS+STATE+(GARAGE if garage else '')+'\n/* begin application */\n'+js+'\n})();'
    if '</script' in wrapper.lower():
        raise ValueError('Unsafe inline script terminator')
    for ref in re.findall(r'\b(?:href|src)="([^"]+)"',html):
        if not ref.startswith(('https://','http://','#','data:',quote(names[0])+'#')):
            raise ValueError('External asset left in HTML: '+ref)
    return replace_once(html,'</body>','\n'.join(chunks)+'\n<script>'+wrapper+'</script>\n</body>')

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('out',type=Path,nargs='?',default=ROOT/'offline')
    cli.add_argument('--game',default='Play Boston Drive.html')
    cli.add_argument('--garage',default='Garage.html')
    cli.add_argument('--url',default=DEFAULT_URL)
    args=cli.parse_args()
    names=(args.game,args.garage)
    if names[0].lower()==names[1].lower() or not all(re.fullmatch(r'[\w .-]+\.html',name) for name in names):
        cli.error('Choose two different .html filenames')
    url=args.url.rstrip('/')+'/'
    parsed=urlsplit(url)
    if parsed.scheme!='https' or not parsed.hostname or parsed.query or parsed.fragment or parsed.username or '<' in url:
        cli.error('Use the public HTTPS game URL without a query or fragment')
    dist = ROOT/'dist'
    args.out = args.out.resolve()
    if args.out==dist or dist in args.out.parents:
        cli.error('Keep offline files outside the public website folder.')
    if any(n.lower()=='start here.html' for n in names):
        cli.error('Start here.html is reserved for the game menu.')
    folder = args.out/'Boston Drive'
    pages=[render(dist,garage,names,url) for garage in (False,True)]
    folder.mkdir(parents=True,exist_ok=True)
    for name,html in zip(names,pages):
        dest=folder/name
        stage=dest.with_suffix('.html.tmp')
        stage.write_text(html,encoding='utf-8')
        stage.replace(dest)
        print(f'{dest}  {dest.stat().st_size:,} bytes')

    subprocess.run(['node', HERE/'start.js', folder, *names], cwd=ROOT, check=True)
    subprocess.run(['node', HERE/'check.cjs', folder, url, *names], cwd=ROOT, check=True)
    zip_path = args.out/'Boston Drive - Desktop.zip'
    pending = zip_path.with_suffix('.zip.tmp')
    items = ('Start here.html', *names, 'Quick Start.txt', 'Barlow License.txt')
    # The output directory can also contain an owner's private restore bundle.
    # Include only these five game files. Never archive a directory recursively.
    with ZipFile(pending, 'w', compression=ZIP_DEFLATED, compresslevel=6) as pack:
        for file in items:
            pack.write(folder/file, 'Boston Drive/'+file)
    with ZipFile(pending) as pack:
        assert pack.namelist()==['Boston Drive/'+s for s in items]
        assert pack.testzip() is None
        for name, entry in zip(items, pack.namelist()):
            if (folder/name).read_bytes()!=pack.read(entry):
                raise ValueError(f'Damaged archive entry {entry}')
    pending.replace(zip_path)
    print(f'Verified {zip_path}  {zip_path.stat().st_size:,} bytes')


if __name__=='__main__':
    main()
