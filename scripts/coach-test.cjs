const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:850}});
 const calls=[];
 const box=page.locator(".dailyCoach");
 const click=name=>box.getByRole("button",{name}).first().click();
 page.on("request",r=>{if(r.url().endsWith("/api/tutor"))calls.push(r.postDataJSON().target)});
 page.on("response",r=>{if(r.url().endsWith("/api/tutor"))console.log("lesson HTTP",r.status())});
 await page.goto("http://127.0.0.1:3211");
 await page.locator(".dailyTasks").waitFor();
 await page.waitForFunction(()=>!!localStorage.getItem("kaikou.progress.v1"));
 await page.evaluate(()=>{
  const key="kaikou.progress.v1",p=JSON.parse(localStorage.getItem(key));
  const now=Date.now();
  for(const n of [34,138,146,227,230,271,380,425])p.marks["1-"+n]={at:now,due:now,streak:0,spoken:0,helped:false};
  p.log["miss-1-230"]=now;
  localStorage.setItem(key,JSON.stringify(p));
 });
 await page.reload();await box.waitFor();
 assert.equal(calls.length,0);
 await click(/Try a short exchange/);
 await box.locator(".coachPuzzle").or(box.locator("[role=status]").filter({hasText:/couldn’t|quota/})).waitFor({timeout:32000});
 console.log(await box.innerText());
 const lesson=await page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.coach.v1.1")));
 assert.ok(lesson?.exchange.reply.join("").includes("忙"));assert.deepEqual(calls,["忙"]);
 assert.equal(lesson.challenge,"guided");
 const reply=lesson.exchange.reply;
 const tiles=box.locator("button[lang=zh-Hans]");
 for(const tile of reply){
  const labels=await tiles.allTextContents();
  for(let i=0;i<labels.length;i++)if(labels[i]===tile&&await tiles.nth(i).isEnabled()){await tiles.nth(i).click();break}
 }
 await click("Check reply");await click("Finish exchange");
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")).log["recall-1-230"]>0);
 await page.reload();await box.locator(".coachDone").waitFor();
 assert.deepEqual(calls,["忙"]);
 for(const width of [320,390,1024]){
  await page.setViewportSize({width,height:820});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 console.log("PASS study history, real exchange, reply, saved recall, cache and responsive layout");
 // Start the next day with opt-in enabled. No extra paid or external requests.
 await page.route("**/api/tutor",r=>{
  const {target}=r.request().postDataJSON();
  return r.fulfill({json:{exchange:{title:"A second day",question:"你好吗？",english:"How are you?",reply:["我","好",target],meaning:"Test example",tip:"Test tip"}}});
 });
 await box.locator("summary").click();
 await box.getByRole("checkbox").check();
 await page.evaluate(()=>localStorage.removeItem("kaikou.coach.v1.1"));
 await page.reload();await box.getByText("A second day").waitFor();
 assert.equal(calls.length,2);assert.notEqual(calls[1],"忙");
 await click("Hint");await click("Show reply");await click("More help next time");
 await page.waitForFunction(()=>Object.keys(JSON.parse(localStorage.getItem("kaikou.progress.v1")).log).some(k=>k.startsWith("retry-")));
 await page.reload();await box.locator(".coachDone").waitFor();
 await page.waitForTimeout(350);assert.equal(calls.length,2);
 console.log("PASS opt-in automatic generation, target change, hint, saved retry, no repeated calls");
 }finally{await browser.close()}
})().catch(e=>{console.error(e.name,e.message.slice(0,200));process.exitCode=1});

