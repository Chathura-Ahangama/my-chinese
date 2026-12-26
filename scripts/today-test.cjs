const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:810}});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 const url=process.env.KAIKOU_TEST_URL || "http://127.0.0.1:3211";
 assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/);
 await p.goto(url);
 const click=async name=>p.getByRole('button',{name,exact:typeof name==="string"}).first().click({timeout:8000});
 const q=s=>p.locator(s).first();
 const check=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)));
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")));
 const shot=async name=>{if(process.env.KAIKOU_SHOTS)await p.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png"})};
 await q(".taskMain").waitFor();await shot("plan");await check();
 await q(".taskMain").click();await click("Open pack →");await check();await shot("inside");
 await click("Start learning →");
 for(const x of [/you \(singular/,"好","你",/^good/,"Hello!","Dip"]){
   if(x==="好"||typeof x!=="string"&&String(x).includes("singular"))await click("Quick check →");
   await click(x);await click("Continue");
 }
 await q(".tilePairs").waitFor();await shot("daily-game");
 const rows=await p.locator(".tilePairs>div:nth-child(2) button").allTextContents();
 assert.ok(!rows[0].startsWith("you")&&rows[1]!=="good"&&rows[2]!=="Hello!");
 for(const x of ["你",/^you \(singular/,"好",/^good/,"你好！","Hello!"])await click(x);
 if(process.env.KAIKOU_SPOKEN){
   await click("Reveal");await click("I said it");await click(/Try a scene/);
   await q(".studio").waitFor();assert.match(await q(".studio").innerText(),/First hello/);
   const marks=(await state()).marks;
   assert.equal(marks["1-271"].saved,"你好！");assert.equal(marks["1-271"].spoken,1);assert.equal(marks["1-138"].spoken,0);
   await p.reload();await click("My lanterns");await q(".saved").waitFor();
   assert.deepEqual(errors,[]);console.log("PASS pack to scene, self-reported speech and journal persistence");return;
 }
 await click("Skip speaking");await click("Done for now");
 assert.equal(Object.keys((await state()).marks).length,2);
 await click(/Review 2 items/);await click(/^you \(singular/);await click("Continue");await click("好");await click("Continue");await click("Reveal");await click("Got it");await click("Done for now");
 await click(/Daily reading/);await q(".dailyStory .glyph").click();await q(".pocket").waitFor();await click("Close meaning");await click(/Mark complete/);
 await p.reload();await q(".taskMain").waitFor();assert.match(await q(".dailyHome").innerText(),/3 \/ 3/);
 await shot("today-done");
 await q(".dayLog").click();
 assert.equal(await p.locator(".dayChecks .done").count(),3);
 await click("Close settings");
 await click("Browse packs");await click("Part 3");await click("Start learning →");
 for(let j=0;j<4;j++){await click("Quick check →");await click("I don’t know yet");await click("Continue")}
 await click("Try the pattern →");await click("Reveal");await click("Got it");await click("Leave daily practice");
 assert.equal(Object.keys((await state()).marks).length,2);
 for(const level of [2,3,4,5]){
   await q(".studyBar select").selectOption(String(level));await check();await q(".taskMain").click();await q(".packFace .primary").click();await check();await q(".dailyDialog header button").click();
 }
 await p.setViewportSize({width:1280,height:900});await shot("today-wide");
 assert.deepEqual(errors,[]);console.log("PASS Today 3/3, pair challenge, review, reading, grammar, exit, level changes and persistence");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
