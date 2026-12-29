// Use a fresh profile, block the remote services and leave real study data alone.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
   const page=await browser.newPage({viewport:{width:1440,height:940}});
   page.setDefaultTimeout(6500);
   const errors=[],calls=[];
   page.on("pageerror",e=>errors.push(e.message));
   await page.route(/\/api\/(progress|tutor)/,r=>{calls.push(r.request().url());return r.abort()});
   const q=s=>page.locator(s),click=s=>q(s).first().click(),key="kaikou.progress.v1";
   const data=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   const shot=async name=>{if(process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png"})};
   const fit=async()=>{
     const wide=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll("dialog[open],.settingsBody,.settingsTitle,.settingsNav,.teaHouse")]
        .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>[el.className,el.scrollWidth-el.clientWidth]));
     assert.deepEqual(wide,[],page.viewportSize().width+"px "+JSON.stringify(wide));
   };
   const menu=async()=>{
     if(!await q(".settingsBook").isVisible())await click(".studyBar .navSettings");
     if(!await q(".settingsNav").isVisible())await click(".settingsBack");
     await q(".settingsNav").waitFor();
   };
   const open=async id=>{await menu();await click('[data-section="'+id+'"]');await q(".settingsBody").waitFor()};
   await page.goto("http://127.0.0.1:3211");await q(".river").waitFor();
   await open("book");
   await q(".bookmarkForm input:not([type])").fill("15");
   await q(".bookmarkForm input[type=checkbox]").check();
   await click(".bookmarkForm .primary");
   const before=await data();
   assert.ok(Object.keys(before.marks).length>=14);
   await open("study");await q(".prefSelect select").selectOption("original");
   await click(".prefSwitch input");assert.equal((await data()).pinyin,false);
   await open("display");await click(".moonPreview");
   assert.ok(await q(".prefSwitch input").first().isChecked());
   await q(".prefSwitch input").last().click();
   await page.reload();await q(".river").waitFor();
   assert.equal(await q("html.moon.compactRail:not(.motion)").count(),1);
   await open("study");assert.equal(await q(".prefSelect select").inputValue(),"original");
   assert.equal(await q(".prefSwitch input").first().isChecked(),false);
   await open("display");await shot("appearance");await click(".paperPreview");
   await q(".prefSwitch input").last().click();
   await open("progress");assert.equal(await q(".forecastDays button").count(),7);
   assert.equal(Number(await q(".forecastDays b").first().innerText()),Object.keys(before.marks).length);
   await shot("progress");await click(".settingsClose");
   await page.keyboard.press("Control+k");await q(".finderInput input").fill("memory");
   await page.keyboard.press("Enter");await q(".memoryBook").waitFor();
   await page.keyboard.press("Escape");await q(".settingsBook").waitFor({state:"hidden"});
   await page.keyboard.press("Control+k");await q(".finderInput input").fill("low power");
   await page.keyboard.press("Enter");await q(".themeChoices").waitFor();
   assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==="running").length),0);
   await open("backup");
   const download=page.waitForEvent("download");await click(".backupPanel .inline button");
   const file=await download;
   await q(".backupPanel input").setInputFiles(await file.path());
   await q(".backupPanel").getByText(/Progress merged/).waitFor();
   assert.deepEqual((await data()).marks,before.marks);
   await click(".settingsClose");
   for(const [level,width] of [[1,320],[2,850],[3,320],[3,1070],[4,390],[5,1440]]){
     await page.setViewportSize({width:1440,height:900});
     await q(".studyBar nav button").nth(level-1).click();
     await page.setViewportSize({width,height:820});await fit();await menu();await fit();
     if(level===1)await shot("settingsMenu");
     for(const id of ["progress","memory","calendar","journal","study","display","tutor","book","backup"]){
       await open(id);await fit();
       if(level===3&&width===320&&["memory","study","calendar"].includes(id))await shot("small-"+id);
       if(level===5&&id==="calendar")await shot("calendarWide");
     }
     await click(".settingsClose");
   }
   await q(".studyBar nav button").first().click();
   await click(".rail .play-tab");await click(".booth.tea .launch");await click(".teaTools .quiet");
   const sound=page.waitForResponse("**/api/say",{timeout:30000});
   assert.equal(await q(".teaClue span").first().getAttribute("lang"),"en");
   assert.equal(await q(".teaPhrases").count(),0);
   await click(".teaTools .hear button");assert.equal((await sound).status(),200);
   const hint=await q(".teaClue p").first().innerText();
   const labels=await q(".teaCup b").allTextContents();
   const left=Number(hint.includes("「"+labels[0]+"」")!==hint.includes("far left"));
   assert.equal(labels.length,2);
   const serve=async i=>{await q(".teaCup").nth(i).click();await q(".teaCup").nth(1-i).click();await click(".teaFinish .primary")};
   await shot("tea-wide");await serve(1-left);await q('.teaFeedback[data-outcome="wrong"]').waitFor();
   await page.setViewportSize({width:320,height:820});await fit();await shot("tea-small");
   await click(".teaFinish .quiet");await serve(left);await q('.teaFeedback[data-outcome="right"]').waitFor();
   await click(".teaFinish .primary");await page.reload();await q(".river").waitFor();
   assert.ok((await data()).stars["tea-0"]);assert.deepEqual((await data()).marks,before.marks);
   assert.deepEqual(errors,[]);assert.deepEqual(calls,[]);
   const attempts=[];
   await page.route("**/api/tutor",route=>{
     attempts.push(route.request().postDataJSON().kind);
     return route.fulfill({status:503,json:{}});
   });
   await open("tutor");
   for(const i of [0,1]){
     const sent=page.waitForRequest("**/api/tutor");
     await q(".prefSwitch input").nth(i).click();await sent;
     await q(".prefSwitch input").nth(i).click();
   }
   assert.deepEqual(attempts,["edition","lesson"]);
   await page.reload();await q(".river").waitFor();await open("tutor");
   for(const i of [0,1])assert.equal(await q(".prefSwitch input").nth(i).isChecked(),false);
   assert.deepEqual(errors,[]);
   console.log("PASS Settings across levels and widths, forecast, preferences, search, backup and Tea house mistake, win and persistence");
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
