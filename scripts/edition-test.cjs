// Synthetic progress in a new browser, with no database connection or microphone.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 const page=await browser.newPage({viewport:{width:1120,height:1000},reducedMotion:"reduce"});
 const q=s=>page.locator(s),click=name=>page.getByRole("button",{name,exact:typeof name==="string"}).first().click();
 const modal=q(".issueModal"),inside=name=>modal.getByRole("button",{name}).first().click();
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")));
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow");
 const errors=[];let calls=0;
 page.on("pageerror",e=>errors.push(e.name));
 page.on("response",r=>{if(r.url().endsWith("/api/tutor")){console.log("Gemini",r.status());calls++}});
 const shot=async name=>{if(process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png",fullPage:true})};
 page.setDefaultTimeout(9000);
 try{
  await page.goto("http://127.0.0.1:3211");
  await page.waitForFunction(()=>!!localStorage.getItem("kaikou.progress.v1"));
  await page.evaluate(()=>{
    const k="kaikou.progress.v1",p=JSON.parse(localStorage.getItem(k)),t=Date.now();
    for(const n of [34,138,146,227,230,271,380,425])p.marks["1-"+n]={at:t,due:t,spoken:0,streak:0,helped:false};
    p.marks["g1-5"]={at:t,due:t,spoken:0,streak:0,helped:false};
    p.log["miss-1-230"]=t;localStorage.setItem(k,JSON.stringify(p));
  });
  await page.reload();await q(".issueActions input").check();
  await q(".issueStrip").getByRole("button",{name:"Read story"}).or(q(".issueStrip [role=alert]")).waitFor({timeout:55000});
  const data=await page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.issue.v1.1")));
  assert.ok(data?.issue);
  console.log(data.issue.title,data.issue.lines.map(x=>x.zh),data.issue.pattern,data.issue.scene.turns.map(t=>t.reply),data.issue.example.zh);
  assert.equal(data.brief.rule,"g1-5");assert.equal(data.brief.ids[0],"1-230");
  await shot("home");await click("Read story");await inside("Pinyin");await inside("English");
  await modal.locator(".glyph").first().click();await modal.locator(".pocket").waitFor();await page.keyboard.press("Escape");
  await shot("read");
  for(const i of [0,1]){
    await inside(data.issue.checks[i][i?"right":"wrong"]);await inside(i?/Finish reading/:/Next question/);
  }
  await inside(/Play the scene/);await inside("Show a reply");await inside(/I said it · continue/);await inside(/I said it · finish/);
  await inside("Done");
  const saved=await state();assert.equal(saved.marks["1-230"].spoken,1);assert.ok(saved.log["read-"+data.brief.date]);
  await page.reload();await click("Fun");await q(".funGrid").waitFor();await click(/Show the punchline/);await click("Reveal answer");await shot("fun");
  for(const width of [320,390,720,1180]){
    await page.setViewportSize({width,height:830});await fit();
    if(width===390)await shot("fun-phone");
  }
  await click("Reading");await q(".issueStrip").getByRole("button",{name:/Read story/}).waitFor();
  await click("Scenes");await q(".issueStrip").getByRole("button",{name:/Play scene/}).waitFor();
  assert.equal(calls,1);assert.deepEqual(errors,[]);
  const disabled=await page.evaluate(async()=>Promise.all(["live","sounds"].map(kind=>fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json","X-Kaikou":"1"},body:JSON.stringify({kind})}).then(r=>r.status))));
  assert.deepEqual(disabled,[400,400]);
  console.log("PASS generated reading, dictionary, quiz, continuation, saved marks, Fun, reuse, removed audio routes");
 }catch(e){console.log((await q("body").innerText()).slice(0,480),errors);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e.name,e.message.slice(0,330));process.exitCode=1});

