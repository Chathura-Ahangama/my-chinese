const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 const page=await browser.newPage({viewport:{width:1240,height:930},reducedMotion:"reduce"});
 const q=s=>page.locator(s),click=n=>page.getByRole("button",{name:n,exact:typeof n==="string"}).first().click();
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")));
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow");
 page.on("response",r=>{if(r.url().endsWith("/api/say")&&!r.ok())console.log("Voice status",r.status())});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));page.setDefaultTimeout(9500);
 const shot=async n=>{if(process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/"+n+".png",fullPage:true})};
 const first=()=>click(/I said it · continue/),last=()=>click(/I said it · finish/);
 try{
 await page.goto("http://127.0.0.1:3211");await q(".talkInvite").waitFor();
 assert.deepEqual(await q(".study-tabs button").allTextContents(),["Today","Patterns","Scenes","Reading","Listening","Think","City","Fun"]);
 await q(".talkInvite").click();await q(".sceneBar select").selectOption("1-240");await shot("studio-start");
 await click("Show a reply");await first();await last();
 await q(".sceneWin").waitFor();assert.equal((await state()).marks["1-240"].helped,true);
 await click("Timed replay");await q(".radioClock").waitFor({timeout:25000});await click("Give me more time");await click("I’m ready →");
 await q(".radioClock").waitFor({timeout:25000});await click("I’m ready →");await q(".radio").getByText("Play again").waitFor({timeout:25000});
 await click(/Try the other ending/);await first();await last();await q(".sceneWin").waitFor();
 await click("Try again");await click("Show a reply");await click(/Continue without speaking/);await last();
 assert.equal((await state()).marks["1-240"].spoken,2);
 await page.reload();await click("Patterns");await fit();await shot("pattern-desk");
 const p=await state();assert.ok(p.log["talk-1-240-0"]&&p.log["talk-1-240-1"]);assert.equal(p.marks["1-240"].saved,"我只要一张门票。");
 await click(/Try this pattern/);await q(".grammarLens summary").click();await q(".grammarLens details button").first().click();
 await q(".focus").waitFor();
 await click(/Practice 1/);await click(/Mix my levels/);await page.getByText("Ask for just one ticket.").waitFor();
 await click("HSK 1");await click("Today");
 for(const [i,width] of [320,390,760,855,1230].entries()){
   await page.setViewportSize({width,height:850});await click("HSK "+(i+1));await click("Scenes");await fit();
   await q(".branch").first().click();await click("Translate");await click("Show a reply");
   await fit();if(width===390)await shot("studio-phone");
   await click(/Explore the pattern/);await fit();await click("Today");await fit();
 }
 assert.deepEqual(errors,[]);console.log("PASS studio hints, voluntary hints, timed playback, read-only path, both endings, practice cue, saved progress, 5 viewports");
 }catch(e){console.log((await q("body").innerText()).slice(-850),errors);throw e}finally{await browser.close()}
})();
