// Use an isolated browser, never a live user's saved progress.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const url="http://127.0.0.1:3211";
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1260,height:910}});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.setDefaultTimeout(15000);
  await page.addInitScript(()=>{
    window.events=[];
    const original=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      if(this.src.startsWith("blob:")&&!this.dataset.tracked){
        this.dataset.tracked="1";
        for(const name of ["playing","ended","error"])this.addEventListener(name,()=>window.events.push([name,this.currentTime,this.duration,this.playbackRate]));
      }
      return original.call(this);
    };
  });
  const btn=name=>page.getByRole("button",{name,exact:true}).first();
  const click=name=>btn(name).click();
  const el=s=>page.locator(s).first();
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"layout overflow");
  const shot=async name=>{if(process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png",fullPage:true})};
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")));
  await page.goto(url);await click("Word library");
  await el(".word-face").waitFor();
  for(const name of ["Listen","Slow"]){
    const response=page.waitForResponse(r=>r.url().endsWith("/api/say"));
    await click(name);
    const r=await response;
    assert.equal(r.headers()["content-type"],"audio/mpeg");
    assert.equal(r.headers()["x-speaker"],"Chen Wang");
    await btn(name).waitFor();
  }
  const events=await page.evaluate(()=>window.events);
  console.log("爱",events);
  const ends=events.filter(e=>e[0]==="ended");
  assert.equal(ends.length,2);assert.ok(ends.every(e=>e[1]>.4&&e[1]>=e[2]-.05));
  assert.equal(ends[1][3],.75);
  for(const [text,py] of [["了","le"],["得","de"],["么","me"],["呢","ne"]]){
    const r=await page.request.post(url+"/api/say",{data:{text,py}});
    assert.equal(r.headers()["x-speaker"],"Chinese Lessons");
  }
  await click("Skip");
  await click("Look up 好");
  await el(".lookup").getByText(/fond of/).waitFor();
  assert.match(await el(".lookup").innerText(),/hào/);
  assert.match(await el(".lookup").innerText(),/hobby/);
  await shot("lookup");
  await page.keyboard.press("Escape");
  await click("Reading");
  await el(".letter").waitFor();
  await fit();await shot("post");
  await click("Pinyin");await click("English");
  assert.ok((await page.locator(".chant small").count())>15);
  await click("Read aloud");
  await el(".mailLine.active").waitFor();
  await btn("Read aloud").waitFor({timeout:45000});
  const count=await page.evaluate(()=>window.events.filter(e=>e[0]==="ended").length);
  assert.ok(count>=7,"full story played to completion");
  await page.setViewportSize({width:375,height:800});
  await fit();await shot("post-mobile");
  await click("Look up 牛");
  await el(".lookup").getByText(/milk/).waitFor();
  await fit();await shot("post-tap");
  assert.equal(await page.locator(".marked").count(),2);
  await click("＋ Save");
  await click("Close meaning");
  await click("Saved · 1");
  assert.match(await el(".clippings").innerText(),/牛奶/);
  await click("Stories");
  await click("Paste text");
  await page.getByLabel("Chinese passage").fill("不要玩手机。多喝水。");
  await click("Start reading →");
  await click("Look up 手");
  assert.match(await el(".lookup").innerText(),/手机/);
  await click("Look up 喝");
  assert.match(await el(".lookup").innerText(),/Drink more water/);
  assert.equal(await page.locator(".marked").count(),3);
  await click("＋ Save");
  await click("Close meaning");
  await click("Stories");
  const choose=n=>page.locator(".answerList button").nth(n).click();
  await choose(0);await el(".clue").waitFor();
  await choose(1);await click("Next question →");await choose(0);
  await el(".collected").waitFor();
  assert.equal((await state()).stamps.milk,2);
  assert.deepEqual((await state()).marks,{});
  await shot("post-win");
  await click("Read again");await choose(1);await click("Next question →");await choose(0);
  await el(".collected").waitFor();
  await page.reload();await click("Reading");
  assert.equal((await state()).stamps.milk,3);
  assert.equal((await state()).savedWords.length,2);
  assert.deepEqual((await state()).marks,{});
  assert.equal(await el(".letter h2").innerText(),"A rainy morning");
  for(const width of [320,390,768,1060]){
    await page.setViewportSize({width,height:830});
    for(let level=1;level<=5;level++){
      await click("HSK "+level);
      for(let i=0;i<3;i++){
        await page.locator(".mailList button").nth(i).click();
        await fit();
      }
    }
  }
  assert.deepEqual(errors,[]);
  const codes=await Promise.all(["我喜欢喝茶。","现在几点了？","你好。"].map(async text=>{
    const res=await page.request.post(url+"/api/say",{data:{text}});
    assert.equal(res.headers()["content-type"],"audio/wav");
    return res.status();
  }));
  assert.deepEqual(codes,[200,200,200]);
  console.log("PASS native clips, multi-line playback, lookup, postmarks, narrow screens and concurrent speech");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
