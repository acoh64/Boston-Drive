import AppKit
import WebKit
import Foundation

// Render only the self-contained, local Boston Drive skyline replay.
let args=CommandLine.arguments
precondition(args.count>=6,"Pass the local replay, a new output directory, width, height and fps")
let folder=URL(fileURLWithPath:args[2], isDirectory:true)
let w=Int(args[3])!, h=Int(args[4])!, fps=Int(args[5])!
precondition(w>0 && h>0 && fps>0)
let proofs=Array(args.dropFirst(6)).map{Double($0)!}
precondition(proofs.allSatisfy{$0 >= 0 && $0 < 12.4})
let count=proofs.count>0 ? proofs.count : Int(12.4 * Double(fps))
try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
let original=try String(contentsOfFile:args[1],encoding:.utf8)
precondition(original.contains("Boston Drive · Loading screen preview") && original.contains("requestAnimationFrame(play)") && !original.contains("src=\"http"))
// Drive the replay clock independently of encoder throughput. Use the
// web view's own CSS animation objects, fonts and SVG, including the
// browser’s reduced motion preference for all decorative movement.
let html=original.replacingOccurrences(of:"requestAnimationFrame(play)",with:"window.sampleLoad=play")
 .replacingOccurrences(of:"</style>",with:".arrival-readout *{transition:none!important}</style>")
let setup="""
await document.fonts.ready;
await Promise.all(Array.from(document.images, img=>img.decode()));
sampleLoad(1);
const animations=document.getAnimations();
for (const anim of animations) anim.pause();
// Smooth the example download steps, mirroring the in-game progress transition.
const spans=Array.from({length:12401},(_,ms)=>{
 const key=Math.max(0,Math.floor((ms-4400)*stages.length/7000));
 return ms<4400?5+ms*38/4400:ms>=11400?100:stages[key][0]
});
const value=(ms)=>{
 let result=0,total=0;
 for(let t=0;t<530;t+=5){
  const p=(1-t/530)**2;
  total+=p;
  result+=p*spans[Math.max(0,Math.floor(ms-t))];
 }
 return result/total
};
window.paint=(ms)=>{
 sampleLoad(1+ms);
 const progress=value(ms);
 const track = document.getElementById('arrivalTrack') ?? document.getElementById('boot');
 track.style.setProperty('--trip',progress+'%');
 track.style.setProperty('--travel',progress-5);
 document.getElementById('progress').value=progress;
 for(const anim of animations)anim.currentTime=ms;
 const cs = k=>getComputedStyle(document.querySelector(k));
 return JSON.stringify([ms,animations.length,cs('.arrival-train').transform,cs('.arrival-spokes').transform,cs('.arrival-sail').translate,cs('.arrival-sail').rotate,cs('.arrival-marker').transform,cs('.arrival-train.returning').transform]);
};
return window.paint(0);
"""
@MainActor final class Camera:NSObject,WKNavigationDelegate{
 let web:WKWebView
 var i=0
 override init(){
  let configuration=WKWebViewConfiguration()
  configuration.websiteDataStore=WKWebsiteDataStore.nonPersistent()
  configuration.mediaTypesRequiringUserActionForPlayback = .all
  web=WKWebView(frame:NSRect(x:0,y:0,width:w,height:h),configuration:configuration)
  super.init()
  web.navigationDelegate=self
  web.loadHTMLString(html,baseURL:nil)
 }
 func webView(_ webView:WKWebView,didFinish nav:WKNavigation!) {
  web.callAsyncJavaScript(setup,arguments:[:],in:nil,in:.page){value in
   switch value{case .failure(let issue):print(issue);exit(1)
     case .success: self.render()}
  }
 }
 func render(){
  if i>=count{print("WebKit completed",count);exit(0)}
  let t=proofs.count>0 ? proofs[i] : Double(i)/Double(fps)
  web.evaluateJavaScript("paint(\(t*1000))"){value,error in
   if let e=error{print(e);exit(1)}
   if self.i%60==0||proofs.count>0{print(value ?? "");fflush(stdout)}
   let config=WKSnapshotConfiguration()
   config.afterScreenUpdates=true
   config.snapshotWidth=NSNumber(value:w)
   self.web.takeSnapshot(with:config){image,problem in
    guard let result=image,let bitmap=result.cgImage(forProposedRect:nil,context:nil,hints:nil) else{print(problem as Any);exit(1)}
    let file=folder.appendingPathComponent(String(format:"%04d.png",self.i))
    let data=NSBitmapImageRep(cgImage:bitmap).representation(using:.png,properties:[:])!
    try! data.write(to:file,options:.withoutOverwriting)
    self.i+=1
    self.render()
   }
  }
 }
}
let app=NSApplication.shared
app.setActivationPolicy(.prohibited)
let camera=Camera()
DispatchQueue.main.asyncAfter(deadline:.now()+900){exit(2)}
app.run()
