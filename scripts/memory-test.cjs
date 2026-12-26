// Only use a fresh, synthetic browser profile. Block cloud writes, substitute Gemini.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 const page=await browser.newPage({viewport:{width:390,height:850},reducedMotion:"reduce"});
 const q=s=>page.locator(s),click=n=>page.getByRole("button",{name:n,exact:typeof n==="string"}).first().click();
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")));
 const errors=[];let sent;
 page.on("pageerror",e=>errors.push(e.name));
 await page.route("**/api/progress",r=>r.abort());
 await page.route("**/api/tutor",r=>{sent=r.request().postDataJSON();return r.fulfill({status:503,json:{error:"test"}})});
 page.setDefaultTimeout(7500);
 try{
  await page.goto("http://127.0.0.1:3211");await q(".river").waitFor();
  await page.evaluate(()=>{
   const key="kaikou.progress.v1",p=JSON.parse(localStorage.getItem(key)),t=Date.now()-300000;
   delete p.memory;
   for(const n of [230,138,146,271,380,425])p.marks["1-"+n]={at:t,due:t,streak:0,spoken:0,helped:false};
   localStorage.setItem(key,JSON.stringify(p));
  });
  await page.reload();await click(/Games/);await click("Play Tone trails");
  const word=await q(".melody strong").innerText();
  const tone={"忙":2,"你":3,"我":3,"好":3,"很":3,"也":3}[word];
  assert.ok(tone);await q(".tone-buttons button").first().click();
  await q(".result").waitFor();
  assert.equal((await state()).memory.events[0].choice,1);
  await page.reload();await q(".memoryBand").waitFor();
  assert.ok((await q(".memoryBand").innerText()).includes(word));
  await click(/Games/);assert.match(await q(".arcadePick").innerText(),/Tone trails/);
  await click(/Try this game/);
  assert.ok((await q(".quiz").innerText()).includes("Tone")||await q(".melody").isVisible());
  await page.reload();await click("Settings");await click("Learning memory");await q(".memoryPref select").selectOption("Mystery");
  await q(".memoryPlan button").first().click();await q(".focusOptions button").nth(tone-1).click();
  await click(/Finish round/);await click("See my memory →");
  const profile=await state();
  assert.deepEqual(profile.memory.events.map(x=>x.result),["miss","clear"]);
  assert.equal(profile.memory.style,"Mystery");
  for(const width of [320,390,760,1120]){
   await page.setViewportSize({width,height:880});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.ok(await q(".memoryBook").evaluate(node=>node.scrollWidth<=node.clientWidth));
   if(width===390&&process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/memory.png"});
  }
  await click("Close settings");await click("Create today’s issue");await q(".issueStrip [role=alert]").waitFor();
  assert.equal(sent.guide.style,"Mystery");assert.ok(!sent.memory&&!sent.events);
  await click(/Review 6 items/);await q(".packFace").waitFor();
  assert.ok((await q(".packFace").innerText()).includes("Which tone for syllable"));
  await click("Leave daily practice");
  await click("Settings");await click("Learning memory");await click("Pause memory");await page.reload();
  await q(".river").waitFor();assert.equal((await state()).memory.paused,true);
  await click("Settings");await click("Learning memory");await click("Resume memory");await click("Reset memory");await click("Forget learning checks");
  await page.reload();await q(".river").waitFor();
  assert.equal((await state()).memory.events.length,0);
  assert.equal(Object.keys((await state()).marks).length,6);
  assert.deepEqual(errors,[]);
  console.log("PASS migrated history, wrong tone to targeted drill and review, explicit style, pause, reset, saved progress and narrow layouts");
 }catch(e){console.log((await q("body").innerText()).slice(-830),errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e.name,e.message.slice(0,400),e.stack?.split("\n").find(s=>s.includes("memory-test")));process.exitCode=1});

