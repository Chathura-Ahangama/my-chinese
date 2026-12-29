// Exercise the same arcade levels with two different vocabulary histories.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
   const page=await browser.newPage();
   const q=s=>page.locator(s),click=s=>q(s).first().click();
   const audio=[],errors=[];
   page.setDefaultTimeout(12000);
   page.on("pageerror",e=>errors.push(e.message));
   await page.route(/\/api\/(progress|tutor)/,r=>r.abort());
   await page.route("**/api/say",r=>{audio.push(r.request().postDataJSON().text);return r.abort()});
   const words=[1,2,3,4,5].flatMap(n=>require("../study-data/hsk"+n+".json"));
   const beginner=["好","没事儿","六","杯"];
   const extra="在 最 左边 右边 和 的 不 旁边 之间 只 有 一 个 杯子 我 戴 着 眼镜 帽子 没 系 红 蓝 围巾".split(" ");
   await page.goto("http://127.0.0.1:3211");await q(".river").waitFor();
   for(const ready of [false,true]){
     const ids=[...beginner,...(ready?extra:[])].map(text=>words.find(w=>w.word===text).id);
     await page.evaluate(ids=>{
       const k="kaikou.progress.v1",p=JSON.parse(localStorage.getItem(k)),at=Date.now();
       p.marks=Object.fromEntries(ids.map(id=>[id,{at,due:at,spoken:0,streak:0,helped:false}]));
       p.stars={"tea-0":3,"tea-1":3,"post-0":3,"post-1":3};
       localStorage.setItem(k,JSON.stringify(p));
     },ids);
     await page.reload();await q(".river").waitFor();await click(".rail .play-tab");
     await click(".booth.tea .launch");await click(".teaTools .quiet");
     assert.equal(await q(".teaClue span").first().getAttribute("lang"),ready?"zh-Hans":"en");
     assert.equal(await q(".teaPhrases").count(),Number(ready));
     if(!ready)assert.doesNotMatch((await q(".teaNote").innerText()).replace(/「.*?」/g,""),/[在边旁]/);
     await click(".board-nav button");await click(".booth.post .launch");
     const line=q(".mailClue strong").first();
     assert.equal(await line.getAttribute("lang"),ready?"zh-Hans":"en");
     const password=await q(".postWord").innerText(),description=await line.innerText();
     const request=page.waitForRequest("**/api/say");
     await click(".mailClue input");
     assert.equal((await request).postDataJSON().text,ready?description:password);
     if(!ready){
       assert.ok(beginner.includes(password));
       assert.equal(await line.innerText(),description);
       await click(".mailClue .inline>button");await click(".guest");
       assert.doesNotMatch(await q(".postVerdict").innerText(),/我戴|我没|我系|暗号/);
     }
   }
   assert.deepEqual(errors,[]);
   console.log("PASS studied-only beginner clues, password audio and Mandarin unlock for both games");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
