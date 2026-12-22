const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const ts=require("typescript"),fs=require("node:fs");
require.extensions[".ts"]=(mod,name)=>mod._compile(ts.transpileModule(fs.readFileSync(name,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,name);
const {episodes}=require("../app/episodes.ts");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 const page=await browser.newPage({viewport:{width:390,height:850},reducedMotion:"reduce"});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.setDefaultTimeout(7000);
 const q=s=>page.locator(s);
 const click=name=>page.getByRole("button",{name,exact:typeof name==="string"}).first().click();
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow");
 const key="kaikou.progress.v1";
 const shot=async name=>{if(process.env.KAIKOU_SHOTS)await page.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png",fullPage:true})};
 try{
 await page.goto("http://127.0.0.1:3211");await click("City");await fit();
 assert.equal(await q(".cityStops button:enabled").count(),1);
 await shot("city");await click(/Continue the story/);await q(".cityChoice").first().click();
 await click("好。");await q(".cityMission").getByText(/Try starting/).waitFor();
 for(const w of ["我","很","好。"])await click(w);
 await click("I said it →");await click("Back to the city");
 await page.reload();await click("City");assert.equal(await q(".cityStops .lit").count(),1);
 await click("Today");await click("Word library");
 for(let i=0;i<2;i++)await click(/Studied · next/);
 await q(".play-tab").click();await q(".spark .launch").click();await fit();await shot("sound-sparks");
 const first=await q(".sparkStage strong").innerText();
 await click("Teach me");await click(/Continue/);
 const other=await q(".sparkStage strong").innerText();
 assert.notEqual(first,other);
 await q(".recallForm input").fill(other==="爱"?"ai4":"ai4hao4");await click("Check");
 await q(".sparkStage").getByText(/You got it/).waitFor();await click(/Continue/);
 await click(first);await q(".sparkStage").getByText(/You got it/).waitFor();await click(/Continue/);
 await click(/Show sound choices/);await click(first==="爱"?"ài":"ài hào");await click(/Continue/);
 await click(other);await click(/Finish level/);
 await click("All games");await q(".rain .launch").click();
 for(let i=0;i<2;i++){
  await click((await q(".sparkStage h2").innerText())==="hobby"?"爱好":"爱");await click(/Continue|Finish level/);
 }
 await click("All games");await q(".tray .launch").click();
 // With two words the second order reverses the first. Read the feedback if the first guess misses.
 let tries=0;
 while(await q(".orderLine").count()&&tries++<5){
  const firstWord=tries<=2?"爱":"爱好";
  await click(firstWord);
  if(await q(".orderLine").count())await click(firstWord==="爱"?"爱好":"爱");
  await click(/Continue|Finish level/);
 }
 await q(".victory").waitFor();await click("All games");await fit();
 await page.reload();await click("City");
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 for(const game of ["tray","rain","spark"])assert.ok(saved.stars[game+"-0"]);
 assert.ok(Object.keys(saved.log).some(k=>k.startsWith("miss-")));
 await page.evaluate(({k,ids})=>{const d=JSON.parse(localStorage.getItem(k));for(const id of ids)d.marks[id]=d.marks["1-1"];localStorage.setItem(k,JSON.stringify(d))},{k:key,ids:require("../study-data/hsk1.json").slice(0,100).map(w=>w.id)});
 await page.reload();await click("City");
 for(let i=0;i<episodes.length;i++){
   await page.setViewportSize({width:[320,390,780,1280][i%4],height:880});
   await fit();await q(".cityStops button").nth(i).click();
   for(const branch of [0,1]){
     await q(".cityChoice").nth(branch).click();
     for(const word of episodes[i][branch?10:6].split("|"))await click(word);
     await click("I said it →");await fit();
     if(!branch)await click("Change reply");
   }
   await click("Back to the city");
 }
 await page.setViewportSize({width:1260,height:850});await shot("full-city");
 assert.equal(await q(".cityStops .lit").count(),10);
 assert.deepEqual(errors,[]);console.log("PASS city, 20 dialogue branches, 3 arcade modes, memory, mobile widths, progress");
 }catch(e){console.log((await q("body").innerText()).slice(-750),errors);throw e}finally{await browser.close()}
})();
