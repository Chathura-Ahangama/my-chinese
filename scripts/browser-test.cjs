// Run against a local build in an isolated Chrome context. No real microphone.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.KAIKOU_TEST_URL || "http://127.0.0.1:3211";
if(!/^http:\/\/(localhost|127\.0\.0\.1):[0-9]+$/.test(url)) throw Error("Use a loopback URL");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true,args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]});
 const errors=[];
 try {
 const page=await browser.newPage({viewport:{width:1280,height:950},reducedMotion:"reduce",acceptDownloads:true});
 page.setDefaultTimeout(6500);
 page.on('pageerror',e=>errors.push(e.message));
 const btn=(name)=>page.getByRole("button",{name,exact:typeof name==="string"}).first();
 const click=async name=>btn(name).click();
 const el=s=>page.locator(s).first();
 const wait=s=>el(s).waitFor();
 const check=async(s,text)=>assert.ok((await el(s).innerText()).includes(text),s+" missing "+text);
 const marks=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")).marks);
 const shot=async name=>{if(process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png"})};
 const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow");
 await page.goto(url);await click("Word library");await wait(".lesson");
 await check(".word-face","爱");await check(".practice","0");await click("Scenes");await page.locator(".sceneBar select").selectOption("1-240");await click(/Explore the pattern/);await check(".focus","门票");
 console.log("Chinese voices:",await page.evaluate(()=>speechSynthesis.getVoices().filter(v=>v.lang.startsWith("zh")).map(v=>v.name)));
 for (const label of ["Listen","Slow"]) {
   const response=page.waitForResponse(r=>r.url().endsWith("/api/say"),{timeout:18000});
   await click(label);
   const res=await response;
   assert.equal(res.status(),200);
   const wav=await res.body();
   assert.equal(wav.toString("ascii",0,4),"RIFF");
   assert.ok(wav.length>16000);
   await btn("Stop").waitFor();
   await click("Stop");
   console.log("PASS local audio",label,wav.length);
 }
 await click(/Remix tip/);await check(".tip","张");await click("Pinyin");assert.equal(await page.locator(".chant small").count(),0);
 await click("Pinyin");await click(/Make it yours/);await check(".translation","3 tickets");
 await click(/四张/);await check(".translation","4 tickets");await click(/三张/);await shot("remix");
 await click(/Hide & speak/);await check(".inside","3 admission tickets");
 await click("Record myself");await wait(".recording");await page.waitForTimeout(700);await click("Stop recording");await wait("audio");
 assert.ok(await el("audio").evaluate(a=>a.src.startsWith("blob:")));await shot("speak");
 await click(/Check my reply/);await wait(".compare");await click("I said it unaided");
 await wait(".success");assert.equal(await page.locator(".tickets span").count(),3);
 await check(".practice","1");await shot("reward");assert.equal((await marks())["1-240"].saved,"我要买三张门票。");
 await click(/Act it out/);await page.locator(".sceneBar select").selectOption("1-36");await check(".takeNotes","茶");
 await click("HSK 2");await page.locator(".sceneBar select").selectOption("2-732");await click(/Explore the pattern/);await check(".focus","周末");await click(/I know this word/);
 await click(/Practice 2/);await wait(".room");await check(".library","周末");await check(".library","门票");
 await click(/Mix my levels/);await wait(".over");await check(".over","2 left");
 await click("Show a hint");await click(/Check my reply/);assert.equal(await btn("I said it unaided").count(),0);
 await click("I needed help");await click(/Next turn/);await check(".over","1 left");await click(/Check my reply/);await click("I said it unaided");
 await click(/Open Practice/);await wait(".room");await shot("practice");await page.reload();await click("Word library");await wait(".lesson");
 await click("My lanterns");await check("dialog[open]","门票");await check("dialog[open]","周末");await click("Close settings");
 assert.equal(Object.keys(await marks()).length,2);console.log("PASS recording, self-rating, mixed Practice, saved progress");
 await click("HSK 1");await click("Settings");await click("Bookmarks");await page.locator("dialog input:not([type])").fill("6");
 await page.locator('dialog input[type=checkbox]').check();await click(/Start here/);await check(".word-face","白");
 await check(".practice","7");assert.equal((await marks())["1-2"].spoken,0);
 await page.locator("input[type=search]").fill("#1");await page.locator(".entry").first().click();await click("Patterns");await click("Example 2");await check(".translation","My love");
 await click(/Make it yours/);await click("Edit freely");await el("textarea").fill("我很喜欢喝茶。");assert.ok(await btn(/Hide & speak/).isDisabled());
 await el("textarea").fill("我很爱爸爸。");await click(/Hide & speak/);await click(/Check my reply/);await click("I said it unaided");
 assert.equal((await marks())["1-1"].saved,"我很爱爸爸。");
 await page.getByLabel("Jump to a pattern").selectOption("g1-1");await check(".focus","量词");await click(/Make it yours/);await click(/Hide & speak/);await click(/Check my reply/);await click("I needed help");
 assert.ok((await marks())["g1-1"].helped);console.log("PASS placement, multi-example, custom text, grammar");
 await click("Settings");await click("Backup & sync");const pending=page.waitForEvent("download");await click("Export");const download=await pending;
 const phone=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
 phone.on("pageerror",e=>errors.push(e.message));await phone.goto(url);await phone.getByRole("button",{name:"Word library",exact:true}).click();await phone.waitForSelector(".lesson");
 await phone.locator(".studyBar .navSettings").click();await phone.locator("[data-section=backup]").click();await phone.locator('input[type=file]').setInputFiles(await download.path());
 await phone.getByText(/Progress merged/).waitFor({timeout:4000});
 await phone.getByRole("button",{name:"Close settings",exact:true}).click();assert.ok((await phone.locator(".practice").innerText()).includes("7"));
 await phone.getByRole("button",{name:/Practice 7/}).click();await phone.waitForSelector(".room");assert.equal(await phone.evaluate(()=>document.body.scrollWidth),375);
 await phone.close();console.log("PASS desktop to mobile backup");
 await click("Close");
 for(const width of [320,390,768,855,1366]){
  await page.setViewportSize({width,height:830});
  for(let i=1;i<=5;i++){
    await click("Today");await click("HSK "+i);await wait(".taskMain");await fits();
    await click("Patterns");await el(".entry").click();await wait(".focus");await fits();
    await click("Today");await click("Word library");await page.locator("input[type=search]").fill("#1");await el(".entry").click();await check(".meta","Word 1");await fits();
    await click("Scenes");await wait(".studio");await fits();await click(/Explore the pattern/);await click(/Make it yours/);await fits();
    await click(/Hide & speak/);await fits();await click(/Check my reply/);await fits();
  }
 }
 assert.deepEqual(errors,[]);console.log("PASS all levels, words, scenes, grammar, 5 viewport sizes, no JS errors");
 }catch(err){for(const p of browser.contexts().flatMap(c=>c.pages()))console.log((await p.locator("body").innerText()).slice(0,1400));throw err}
 finally{await browser.close()}
})()
