const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const words=require("../study-data/hsk1.json");
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try{
 const p=await browser.newPage({viewport:{width:320,height:840},reducedMotion:"reduce"});
 p.setDefaultTimeout(6000);
 const q=s=>p.locator(s),click=name=>p.getByRole("button",{name,exact:true}).first().click();
 const errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const key="kaikou.progress.v1";
 await p.goto("http://127.0.0.1:3211");await click("Word library");
 await q(".word-face").waitFor();
 await p.getByRole("button",{name:/Studied · next/}).first().click();
 async function seed(n,wins){
 await p.evaluate(({key,n,wins})=>{
   const data=JSON.parse(localStorage.getItem(key));
   for(let i=1;i<=n;i++)data.marks["1-"+i]={...data.marks["1-1"],at:Date.now()-100+i};
   for(let i=0;i<wins;i++)data.stars["tone-"+i]=3;
   localStorage.setItem(key,JSON.stringify(data));
 },{key,n,wins});
 await p.reload();await q(".play-tab").click();
 }
 await seed(8,5);
 assert.match(await q(".tone.booth .launch").innerText(),/Replay level 5/);
 await seed(9,5);
 assert.match(await q(".tone.booth .launch").innerText(),/Play level 6/);
 await fit();await seed(18,9);
 await q(".tone.booth .launch").click();
 for(let i=0;i<16;i++){
   assert.match(await q(".board-nav").innerText(),new RegExp("10.*"+(i<8?1:2)+"/2","i"));
   const word=await q(".melody strong").innerText();
   const py=words.find(w=>w.word===word).py;
   for(const s of py.split(/\s+/)){
    const mark=s.normalize("NFD").match(/[\u0304\u0301\u030c\u0300]/)?.[0];
    await q(".tone-buttons button").nth(mark?"\u0304\u0301\u030c\u0300".indexOf(mark):4).click();
   }
   await q(".result button.primary").click();
 }
 await q(".victory").waitFor();await fit();await click("All games");
 await click("HSK 1");await click("Reading");
 assert.equal(await q(".mailList button").count(),12);
 await click("Book practice");await q(".bookPick select").selectOption("0");await fit();
 await q(".answerList button").nth(0).click();await click("Next question →");
 await q(".answerList button").nth(2).click();await q(".collected").waitFor();
 await p.reload();await click("Reading");await click("Book practice");
 const data=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.equal(data.stars["tone-9"],3);assert.equal(data.stars["tone-4"],3);assert.equal(data.stamps["book-1-0"],3);
 for(let l=1;l<=5;l++){
   await click("HSK "+l);await click("Reading");await click("Book practice");
   await q(".bookPick select").selectOption({index:[51,77,97,101,107][l-1]-1});await fit();
 }
 assert.deepEqual(errors,[]);
 console.log("PASS 8/9 word gates, two rounds, book stamps, saved stars and mobile layout");
 }finally{await browser.close()}
})();
