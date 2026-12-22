const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1240,height:900}});
 p.on("pageerror",err=>console.log("error",err.message.slice(0,300)));
 p.on("console",msg=>{if(msg.type()==="error"||msg.type()==="warning")console.log(msg.text().slice(0,260))});
 p.on("response",res=>{if(res.url().includes("tutor"))console.log(res.url(),res.status())});
 await p.goto("http://127.0.0.1:3211");
 await p.getByRole("button",{name:"City",exact:true}).click();
 await p.getByRole("button",{name:/Continue the story/}).click();
 
 const chat=p.locator(".localChat");
 for(const [i,text] of ["你好！我叫安安。你叫什么名字？","我喜欢喝茶。你呢？"].entries()){
   await chat.locator("input").fill(text,{timeout:5000});
   const start=Date.now();
   await chat.getByRole("button",{name:"Send"}).click();
   await chat.locator('input:enabled').waitFor({timeout:180000});
   console.log("seconds",(Date.now()-start)/1000,await chat.innerText());
   assert.equal(await chat.locator(".chatLine").count(),2*(i+1));
   assert.match(await chat.locator(".chatLine").last().textContent(),/[一-鿿]/);
 }
 console.log("PASS Gemini text chat");
 }finally{await browser.close()}
})();
