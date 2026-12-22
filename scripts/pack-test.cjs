const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:780}});
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.goto("http://127.0.0.1:3211/");
 const click=async name=>p.getByRole('button',{name,exact:typeof name==="string"}).click({timeout:9000});
 const room=p.locator('.packDialog[open]');
 const fit=async()=>assert.ok(await room.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("kaikou.progress.v1")));
 const shot=async name=>{if(process.env.KAIKOU_SHOTS)await p.screenshot({path:process.env.KAIKOU_SHOTS+"/"+name+".png"})};
 await click("Word library");await click(/Start a lesson/);
 await shot("pack-start");await fit();
 await click("Exit lesson");assert.deepEqual((await state()).marks,{});
 await click(/Start a lesson/);
 for(let i=0;i<3;i++){
   await click("Open lesson →");
   await click("Reveal");await fit();await click("Still learning");
   await click("Reveal");await click("Got it ✓");await click("Try it →");
   await click(["的","杯","张"][i]);
   await click("Continue →");await click("Trace it →");await fit();
   if(i===0)await shot("pack-trace");
   if(i===2)await click("Skip writing");
   else{
     const rect=await p.locator(".inkPad").boundingBox();
     const lines=i===0?[[32,10,19,56,43,73],[43,32,37,63,9,88],[7,40,48,35],[51,21,86,17,67,40],[64,37,71,64,70,83,56,83],[44,56,94,51]]:[[10,53,90,48]];
     for(const line of lines){
       for(let j=0;j<line.length;j+=2){
         await p.mouse.move(rect.x+rect.width*line[j]/100,rect.y+rect.height*line[j+1]/100,{steps:j?8:1});
         if(!j)await p.mouse.down();
       }
       await p.mouse.up();
     }
     await click("Continue →");
   }
   await click('Test my memory →');
   await click(['你好！','一杯茶','三张门票'][i]);
   await click("Continue →");await room.getByText("Lantern lit!").waitFor();
   await fit();assert.match(await room.innerText(),/Recall ✓/);if(!i)await shot("pack-win");
   if(i===0)await p.setViewportSize({width:1200,height:900});
   await click(i<2?"Next pack →":"Done");
 }
 await p.reload();await click("Word library");await p.locator('.packLaunch').waitFor();
 const saved=await state();assert.deepEqual(saved.packBest,{"好":3,"一":4,"三":3});
 assert.equal(Object.keys(saved.marks).length,9);assert.deepEqual(errors,[]);
 console.log("PASS three pack sessions, exit, feedback, retry, tracing, skip, saved scores and 9 studied words");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
