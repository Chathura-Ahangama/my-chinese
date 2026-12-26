// Exercise real browser synchronization with a private in-memory copy, never the learner's database.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 let remote,revision=0;
 const key="kaikou.progress.v1";
 async function open(){
  const page=await browser.newPage({viewport:{width:390,height:830}});
  await page.route("**/api/progress",r=>{
   const data=r.request().postDataJSON();
   if(data.action==="read")return r.fulfill({json:{snapshot:remote,revision}});
   if(data.revision!==revision)return r.fulfill({status:409,json:{}});
   remote=data.snapshot;revision++;return r.fulfill({json:{revision}});
  });
  await page.goto("http://127.0.0.1:3211");await page.locator(".river").waitFor();
  return page;
 }
 async function sync(page){
  await page.locator(".studyBar .navSettings").click();await page.locator("[data-section=backup]").click();
  const cloud=page.locator(".cloudBox");
  if(await cloud.getByRole("button",{name:"Connect this browser"}).count())await cloud.getByRole("button",{name:"Connect this browser"}).click();
  else await cloud.getByText("Sync now").click();
  await cloud.getByText(/Synced ·/).waitFor({timeout:10000});
  await page.keyboard.press("Escape");
 }
 try{
  const first=await open();
  await first.evaluate(k=>{
   const p=JSON.parse(localStorage.getItem(k)),t=Date.now();
   for(const id of ["1-138","1-230"])p.marks[id]={at:t,due:t,streak:0,spoken:0,helped:false};
   localStorage.setItem(k,JSON.stringify(p));
  },key);
  await first.reload();await first.locator(".dock .play-tab").click();
  await first.locator(".spark .launch").click();
  const word=await first.locator(".sparkStage strong").innerText();
  await first.locator(".recallForm input").fill(word==="好"?"hao2":"mang3");
  await first.locator(".recallForm button").click();
  await first.locator(".sparkStage [role=status]").waitFor();
  await sync(first);
  const event=JSON.parse(remote).memory.events[0];
  assert.equal(event.skill,"tone");assert.equal(event.tone,word==="好"?3:2);
  assert.equal(event.choice,word==="好"?2:3);assert.ok(!remote.includes("hao2")&&!remote.includes("mang3"));
  const second=await open();await sync(second);
  await second.locator(".memoryBand").getByText(/Tone choices/).waitFor();
  assert.equal((await second.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).memory.events.length,1);
  await second.locator(".studyBar .navSettings").click();await second.locator("[data-section=memory]").click();
  await second.getByText("Reset memory").click();await second.getByText("Forget learning checks").click();
  await second.getByRole("button",{name:"Close settings"}).click();
  await second.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).memory.reset>0,key);
  await second.reload();await sync(second);
  await first.reload();await sync(first);
  const done=await first.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.equal(done.memory.events.length,0);assert.equal(Object.keys(done.marks).length,2);
  console.log("PASS typed tone identification, two synthetic browser profiles, no duplicated checks, reset survives stale sync");
 }finally{await browser.close()}
})().catch(e=>{console.log(e.name,e.message.slice(0,300));process.exitCode=1});

