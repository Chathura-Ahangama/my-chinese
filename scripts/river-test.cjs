// Run with a fresh Chromium profile against npm run play.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");

(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
   const page=await browser.newPage({reducedMotion:"reduce"});
   page.setDefaultTimeout(6500);
   const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   const q=s=>page.locator(s);
   const click=name=>page.getByRole("button",{name,exact:true}).click();
   const go=async name=>{
     const dock=page.viewportSize().width<=1050;
     if(dock)await click("More");
     await q(dock?".allLinks button":".rail nav button").filter({hasText:new RegExp("^"+name)}).first().click();
   };
   const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
     [...document.querySelectorAll("dialog[open]")].every(d=>d.scrollWidth<=d.clientWidth+1)), "overflow at "+page.viewportSize().width);
   const shot=async name=>{if(process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png"})};
   const url=process.env.KAIKOU_TEST_URL || "http://127.0.0.1:3211";
   assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/);
   await page.goto(url);
   await q(".river").waitFor();
   for(const width of [1360,930,821,768,390,320]){
     await page.setViewportSize({width,height:900});
     await fit();
     if(width===1360||width===390)await shot("river-"+width);
     await q(".dayLog").click();
     await fit();
     if(width===390)await shot("calendar");
     assert.ok(await page.getByRole("button",{name:"Next month"}).isDisabled());
     await click("Previous month");
     await click("Next month");
     await click("Close settings");
   }
   await click("Browse packs");
   const field=q(".packSearch input[type=search]");
   for(const term of ["朋友","pengyou","friend"]){
     await field.fill(term);
     assert.ok((await q(".dailyRoad mark").allTextContents()).includes("朋友"));
     assert.ok(await q(".containsMatch").count());
   }
   await field.fill("3");
   assert.equal(await q(".dailyRoad>div").count(),1);
   await field.fill("nonexistentterm");
   await click("Clear filters");
   await q(".packSearch input[type=checkbox]").check();
   await fit();
   await shot("browse");
   await click("Leave daily practice");
   await q(".taskMain").click();await fit();await shot("sealed");
   await click("Leave daily practice");
   for(const tab of ["Patterns","Scenes","Reading","Listening","Think","Lantern City","Fun","Today"]){
     await go(tab);await fit();
   }
   for(const width of [390,1280]){
     await page.setViewportSize({width,height:850});
     await go("Reading");
     await q(".postHead").waitFor();
     await fit();await shot("midnight-"+width);
     await go("Games");
     await q(".arcade").waitFor();
     await fit();await shot("festival-"+width);
     await q(".brand:visible").click();
   }
   assert.deepEqual(errors,[]);
   console.log("PASS calendar, pack filters, activity navigation and responsive widths");
 }finally{await browser.close()}
})();
