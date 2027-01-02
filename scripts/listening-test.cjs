const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 const page=await browser.newPage({viewport:{width:360,height:830},reducedMotion:"reduce"});
 const q=s=>page.locator(s),click=name=>page.getByRole("button",{name,exact:true}).first().click();
 const errors=[];let sent=0,voice;
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/api/progress",r=>r.abort());
 await page.route("**/api/say",r=>{voice=r.request().postDataJSON();return r.continue()});
 await page.route("**/api/tutor",r=>{
  const x=r.request().postDataJSON();
  if(x.kind!=="pronunciation")return r.fulfill({status:503,json:{}});
  sent++;
  assert.deepEqual(Object.keys(x).sort(),["audio","kind"]);
  assert.equal(Buffer.from(x.audio,"base64").readUInt32LE(24),16000);
  return r.fulfill({json:{heard:"ni3"}});
 });
 page.setDefaultTimeout(12000);
 async function fits(){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Overflow")}
 try{
  await page.goto("http://127.0.0.1:3211");await q(".river").waitFor();
  await click("More");await q(".allLinks button").filter({hasText:"Listening"}).click();await fits();assert.equal(await q(".earModes button:disabled").count(),2);
  await page.evaluate(()=>{
   const key="kaikou.progress.v1",p=JSON.parse(localStorage.getItem(key)),t=Date.now();
   for(const n of [230,138,146,271,380,425])p.marks["1-"+n]={at:t,due:t,streak:0,spoken:0,helped:false};
   localStorage.setItem(key,JSON.stringify(p));
  });
  await page.reload();await click("More");await q(".allLinks button").filter({hasText:"Listening"}).click();
  await page.screenshot({path:"../tmp/listen.png",fullPage:true});
  await q(".earModes button").first().click();
  await page.waitForResponse("**/api/say",{timeout:30000});assert.equal(voice.voice,"female");
  await q(".earChoices button").first().click();await q(".earCheck summary").click();
  await page.evaluate(()=>{
    navigator.mediaDevices.getUserMedia=async()=>{
     const ctx=new AudioContext(),dest=ctx.createMediaStreamDestination(),osc=ctx.createOscillator();
     osc.connect(dest);osc.start();return dest.stream;
    };
  });
  await click("Record myself");await page.waitForTimeout(850);await click("Stop recording");
  await q(".analysis").waitFor();assert.equal(sent,0);
  await click("Analyze pronunciation");await q(".analysis p").first().waitFor();assert.equal(sent,1);await fits();
  await click("Exit exercise");await q(".earLab>label select").selectOption("original");await q(".earModes button").last().click();
  await page.waitForResponse("**/api/say",{timeout:30000});assert.equal(voice.voice,"original");
  await q(".earChoices button").first().click();await fits();
  await click("More");await q(".allLinks button").filter({hasText:"Think"}).click();await q(".earModes button").last().click();
  const menu={"🍎":"一个苹果","🍌":"一根香蕉","🥚":"一个鸡蛋","🍞":"一片面包","🥛":"一杯牛奶","🍵":"一杯茶"};
  for(let i=0;i<6;i++){
   const pic=await q(".orderPic").innerText();await click("我说好了 →");await click(menu[pic]);await fits();await click("继续 →");
  }
  await q(".earTask h1").waitFor();assert.equal(await q(".earTask h1").innerText(),"6 / 6");
  await click("Switch roles →");await q(".pics button").first().click();await fits();await click("继续 →");
  await page.reload();await click("More");await q(".allLinks button").filter({hasText:"Think"}).click();assert.match(await q(".bankDivider small").innerText(),/One or two/);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")).memory.events.filter(e=>e.source==="Listening").length),2);
  await page.setViewportSize({width:1200,height:920});await fits();
  assert.deepEqual(errors,[]);console.log("PASS both listening modes, speaker choice, mock mic and opt-in Google request, Think roles, unlock, persistence and layout");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
