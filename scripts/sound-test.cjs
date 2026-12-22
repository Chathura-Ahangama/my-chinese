const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 const p=await browser.newPage({viewport:{width:360,height:820}});
 p.setDefaultTimeout(10000);
 await p.addInitScript(()=>{
  window.done=[];
  document.addEventListener("ended",ev=>window.done.push([ev.target.currentTime,ev.target.duration]),true);
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   if(this.src.startsWith("blob:")&&!this.watched){
    this.watched=true;
    this.addEventListener("ended",()=>window.done.push([this.currentTime,this.duration]));
   }
   return play.call(this);
  };
 });
 const click=name=>p.getByRole("button",{name,exact:typeof name==="string"}).first().click();
 await p.goto("http://127.0.0.1:3211");await click("Word library");
 await click(/Studied · next/);await click(/Studied · next/);await p.locator(".play-tab").click();
 await p.locator(".spark .launch").click();await click("Teach me");
 await p.waitForFunction(()=>window.done.length>0);
 const times=await p.evaluate(()=>window.done[0]);
 assert.ok(times[0]>.15&&times[0]>=times[1]-.05);
 await click(/← Games/);await p.locator(".tray .launch").click();
 await p.waitForFunction(()=>window.done.length>=3);
 await click(/← Games/);await p.locator(".rain .launch").click();await click("Pause motion");
 assert.equal(await p.locator(".fireRain button").first().evaluate(el=>getComputedStyle(el).animationPlayState),"paused");
 await click("Resume motion");await p.getByText(/It slipped away/).waitFor({timeout:16000});
 console.log("PASS pronunciation through end, two-clip order, pause and timed retry",times);
 }finally{await browser.close()}
})();
