const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 const page=await browser.newPage({viewport:{width:1240,height:920},reducedMotion:"reduce"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.setDefaultTimeout(5000);
 const button=name=>page.getByRole("button",{name,exact:typeof name==="string"}).first();
 const click=name=>button(name).click();
 const get=s=>page.locator(s);
 const progress=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")));
 const check=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Horizontal overflow");
 const shot=async(name)=>{if(process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png",fullPage:true})};
 const hub=()=>get(".play-tab").click();
 const win=async()=>{await get(".victory").waitFor();assert.equal(await get(".recap div").count(),2);await click("All games")};
 const next=async()=>click(/Continue|Finish level/);
 try{
  await page.goto("http://127.0.0.1:3211");
  await click("Word library");await get(".word-face").waitFor();await shot("words");
  assert.equal(await get(".steps").count(),0);
  await click("Skip");await click(/Studied · next/);await hub();
  assert.equal(await get(".launch:enabled").count(),0);
  await click(/Study words/);await click(/Studied · next/);
  await click("Scenes");await click("Today");await click("Word library");
  assert.equal(await get(".word-face h2").innerText(),"爸爸");
  await hub();await shot("hub");await get(".link.booth .launch").click();
  const facts=[["爱好","ài hào","hobby"],["八","bā","eight"]];
  for(const row of facts){
    for(const s of row)await click(s);
    await page.waitForTimeout(580);
  }
  await get(".victory").waitFor();await shot("prize");await win();
  assert.equal((await progress()).stars["link-0"],3);
  assert.ok(await button(/Three of a kind level 2/).isDisabled());
  await get(".flip .launch").click();
  const cards=get(".flip-card");
  await shot("pairs");
  let turns=0;
  while(await cards.count() && turns++<8){
    const remaining=get(".flip-card:not(.solved)");
    await remaining.first().click();
    await remaining.nth(Math.min(turns,await remaining.count()-1)).click();
    await page.waitForTimeout(1000);
  }
  await win();
  await get(".echo .launch").click();
  await click("Listen");await button("Stop").waitFor({timeout:20000});
  for(let i=0;i<4&&await get(".options").count();i++){
    await click(i<2?"八":"爱好");await next();
  }
  await win();
  await get(".tone .launch").click();
  for(let i=0;i<2;i++){
    if(await get(".melody strong").innerText()==="八")await click(/High/);
    else {await click(/Falling/);await click(/Falling/)}
    await next();
  }
  await win();
  await get(".rush .launch").click();await click("No timer");
  for(let i=0;i<2;i++){
    await click(await get(".rush-word strong").innerText()==="八"?"eight":"hobby");await next();
  }
  await win();
  const saved=await progress();
  assert.deepEqual(Object.keys(saved.marks),["1-2","1-3"]);
  assert.ok(Object.values(saved.marks).every(m=>!m.spoken));assert.equal(Object.keys(saved.stars).length,5);
  await page.reload();await click("Word library");await get(".single").waitFor();
  assert.deepEqual((await progress()).stars,saved.stars);
  await click("HSK 2");await click(/Studied · next/);await hub();
  assert.ok(await button(/Three of a kind level 2/).isEnabled());
  await get(".arcade select").selectOption("1");
  assert.ok(await button(/Three of a kind level 2/).isDisabled());
  console.log("PASS all five wins, game gates, clean word marks, saved stars and mixed HSK");
  await click("HSK 1");await click("Settings");await click("Bookmarks");
  await get("dialog input:not([type])").fill("15");await get("dialog input[type=checkbox]").check();await click(/Start here/);
  await page.evaluate(()=>{const key="kaikou.progress.v1",p=JSON.parse(localStorage.getItem(key));for(let i=0;i<4;i++)for(const g of ["link","flip","echo","rush","tone"])p.stars[g+"-"+i]=3;localStorage.setItem(key,JSON.stringify(p))});
  await page.reload();await click("Word library");await get(".single").waitFor();
  for (const width of [320,390,820,880,1080,1360]){
    await page.setViewportSize({width,height:844});await check();await hub();await check();
    if(width===390)await shot("mobile");
    for(const s of ["link","flip","tone","echo","rush"]){
      await get("."+s+".booth .launch").click();await check();
      if(width===390||width===1360)await shot(s+width);
      await click(/← Games/);
    }
    await click("HSK 1");
  }
  assert.deepEqual(errors,[]);
  console.log("PASS highest levels, 6 viewport widths, no runtime errors");
 }catch(e){console.log((await get("body").innerText()).slice(0,1200));throw e}
 finally{await browser.close()}
})();
