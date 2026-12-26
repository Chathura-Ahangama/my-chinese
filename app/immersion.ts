import {shuffled} from "./deck";
import {drills} from "./book-reading";
import {mail} from "./postcards";

export const listening=["radio","transcript","clock","price"] as const;
export const thinking=["where","basket","later","memory"] as const;
export type Activity=(typeof listening)[number]|(typeof thinking)[number];
export type Challenge={
 text:string;answer:string;options:string[];explanation:string;
 prompt?:string;audio?:string;picture?:string;preview?:string;tip?:[string,string];
};

export const menu={
 radio:["故事电台","Story radio","听故事，找出两个关键细节。","Listen to a story and catch two details."],
 transcript:["听音选句","Find the line","听课本例句，选出原句。","Match each recording to a line from your book."],
 clock:["听时间","Station clock","听通知，选出正确的时间。","Catch the time in a spoken announcement."],
 price:["听价格","At the till","听清价格，选出要付的钱。","Listen for the price and choose what to pay."],
 where:["找位置","Where is it?","根据位置提示找到物品。","Use the position clue to find the object."],
 basket:["装购物篮","Fill the basket","看清购物清单，选对物品和数量。","Read the shopping list. Pick the right items and quantities."],
 later:["算时间","Change of plans","计划有变，算一算新的时间。","Work out the new time when plans change."],
 memory:["记住顺序","Memory shelf","看一眼货架，凭记忆回答。","Study the shelf, hide it and answer from memory."],
} as const;

export function seriesSize(mode:Activity,level:number){
 return mode==="radio"?mail[level-1].length:mode==="transcript"?drills[level-1].length:1;
}
export function seriesKey(mode:Activity,level:number,i:number){
 return "imm-"+level+"-"+mode+"-"+i;
}
export function nextSeries(mode:Activity,level:number,log:Record<string,number>){
 const times=Array.from({length:seriesSize(mode,level)},(_,i)=>log[seriesKey(mode,level,i)]||0);
 return {index:times.indexOf(Math.min(...times)),done:times.filter(Boolean).length,total:times.length};
}
const numbers="零一二三四五六七八九";
function num(n:number):string{
 if(n<10)return numbers[n];
 return (n>=20?numbers[Math.floor(n/10)]:"")+"十"+(n%10?numbers[n%10]:"");
}
function time(t:number){
 const h=Math.floor(t/60),m=t%60;
 return (h===2?"两":num(h))+"点"+(m===30?"半":m===15?"一刻":m===45?"三刻":m?(m<10?"零":"")+num(m)+"分":"");
}
const face=(t:number)=>Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
const pick=<T,>(values:T[])=>shuffled(values)[0];
function choices<T>(answer:T,near:T[]){
 return shuffled([answer,...shuffled([...new Set(near)].filter(x=>x!==answer)).slice(0,3)]);
}
function schedule(level:number,later:boolean,h:number):Challenge{
 const m=pick([[0],[0,30],[0,15,30,45],[10,20,35,50],[5,25,40,55]][level-1]);
 const t=h*60+m;
 const delta=pick([[60],[30,60],[15,30,45],[20,35,50],[25,40,55]][level-1]);
 const earlier=level>=3&&Math.random()<.5;
 const change=earlier?"提前":"推迟";
 const amount=delta===60?"一个小时":delta===30?"半个小时":num(delta)+"分钟";
 const at=later?t+(earlier?-delta:delta):t;
 const text=later?(level===1?"现在是"+time(t)+"。一个小时后是几点？":"电影原定"+time(t)+"开始，现在"+change+amount+"。几点开始？"):
   level===1?"火车"+time(t)+"开。":level<4?"请注意，去北京的火车"+time(t)+"出发。":
   "原定"+time(t-30)+"出发的列车晚点了，实际发车时间是"+time(t)+"。";
 const offsets=level===1?[-60,60,120]:level===2?[-60,-30,30,60]:[-45,-30,-15,15,30,45,60];
 const options=choices(at,[t,...offsets.map(s=>at+s)].filter(s=>s>0&&s<780)).map(face);
 const tip:[string,string]=later?
   earlier?["提前 means earlier. Subtract the time.","提前就是往前算，要减去这段时间。"]:
   level===1?["一个小时后 means one hour later.","一个小时后，就是再过六十分钟。"]:["推迟 means later. Add the time.","推迟就是往后算，要加上这段时间。"]:
   level>=4?["Listen for 实际, the actual time after the delay.","听清“实际发车时间”，不要选原定的时间。"]:
   m===30?["半 means half an hour past the hour.","半小时是三十分钟。"]:
   m===15||m===45?["一刻 is fifteen minutes. 三刻 is forty-five.","一刻是十五分钟，三刻是四十五分钟。"]:
   ["The number before 点 is the hour.","点前面的数字表示小时。"];
 return {text,tip,answer:face(at),options,explanation:later?face(t)+(earlier?" − ":" + ")+delta+" 分钟 = "+face(at):time(at)+" · "+face(at)};
}
function payment(level:number,n:number):Challenge{
 const answer=[n,n*10+3,n*10+7,n*2,n*4][level-1];
 const text=["这杯茶"+num(n)+"块钱。","一张票"+num(answer)+"元。","一共"+num(answer)+"块钱，您可以扫码付款。",
   "一份面条"+num(n)+"元，两份一共"+num(answer)+"元。",
   "原价"+num(n*5)+"元，今天打八折，实付"+num(answer)+"元。"][level-1];
 const yuan=(v:number)=>"¥"+v;
 return {text,answer:yuan(answer),options:choices(answer,[answer+1,answer+2,answer+10,Math.max(1,answer-1),n*5]).map(yuan),
   tip:level===5?["八折 means paying 80% of the price.","打八折就是付原价的百分之八十。"]:level===4?["一共 gives the total for both portions.","一共指两份的总价。"]:["块 and 元 both mean yuan.","口语里的块和元意思一样。"],
   explanation:num(answer)+"元 · "+yuan(answer)};
}
const objects=[
 ["🍎","苹果","个"],["🍌","香蕉","根"],["🥚","鸡蛋","个"],["🍞","面包","片"],["🥛","牛奶","杯"],
 ["🍵","茶","杯"],["🍊","橙子","个"],["🍐","梨","个"],["🍇","葡萄","串"],["🍉","西瓜","块"],
];
function position(level:number,memory:boolean,turn:number):Challenge{
 const row=shuffled(objects).slice(0,level+2);
 const picture=row.map(x=>x[0]).join(" ");
 const fromRight=turn%2===1;
 const items=fromRight?row.slice().reverse():row;
 const dir=fromRight?"右":"左";
 const i=pick(items.map((_,j)=>j));
 const [icon,name]=items[i];
 let text="从"+dir+"边数，第"+num(i+1)+"个是什么？";
 if(level===1)text=["最"+dir+"边是什么？","中间是什么？","最"+(fromRight?"左":"右")+"边是什么？"][i];
 if(level>=3&&i>0&&i<items.length-1)text=items[i-1][1]+"和"+items[i+1][1]+"之间是什么？";
 if(level>=4&&i>=2)text="从"+items[i-2][1]+"开始，往"+(fromRight?"左":"右")+"数两格，是什么？";
 const answer=memory?name:icon;
 return {text,answer,options:choices(answer,items.map(x=>x[memory?1:0])),
   tip:level===1?["左边 means left, 中间 means middle and 右边 means right.","看清是左边、中间还是右边。"]:
     text.includes("之间")?["之间 means between. Look for the object in the middle.","之间指的是两样东西中间的位置。"]:
     text.includes("两格")?["Move two places from the named object. Start counting on the next square.","从指定物品的下一格开始数两格。"]:
     ["从左边数 starts on the left. 从右边数 starts on the right.","先确定从哪一边开始数。"],
   explanation:picture+"　·　"+icon+" "+name,...(memory?{preview:picture}:{picture})};
}
function basket(level:number,a:string[]):Challenge{
 const [b,c]=shuffled(objects.filter(x=>x!==a));
 const qty=level<2?1:pick([1,2,3]),other=qty===1?2:1;
 const count=qty===2?"两":num(qty);
 const phrase=count+a[2]+a[1],extra="一"+b[2]+b[1];
 const one=a[0].repeat(qty),two=level>=2?b[0]:"";
 const text=["我要"+phrase+"。","我要"+phrase+"和"+extra+"。",
   "不要"+c[1]+"，只要"+phrase+"和"+extra+"。",
   "篮子里只有一"+c[2]+c[1]+"。把它换成"+extra+"，再加"+phrase+"。",
   "购物清单上有"+phrase+"和一"+c[2]+c[1]+"。"+c[1]+"卖完了，改买"+extra+"。"][level-1];
 const answer=one+two;
 return {text,answer,options:choices(answer,[a[0].repeat(other)+two,c[0].repeat(qty)+two,level===1?b[0]:one+c[0]]),
   tip:level>=4?["换成 and 改买 tell you what replaces the original item.","换成或改买表示原来的东西不要了。"]:level===3?["Skip the item after 不要. Keep the items after 只要.","不要后面的物品不买，只选“只要”后面的物品。"]:["Read the number, the measure word and then the item.","先看数量，再看量词和物品。"],
   explanation:phrase+(two?" + "+extra:"")+" → "+answer};
}

export function challenges(mode:Activity,level:number,slot=0):Challenge[]{
 if(mode==="radio"){
   const story=mail[level-1][slot];
   return story.questions.map(([prompt,options,correct,clue])=>({
     audio:story.lines.map(line=>line[0]).join("\n"),prompt,options:shuffled(options),answer:options[correct],
     text:story.lines[clue][0],explanation:story.lines[clue][1],
   }));
 }
 if(mode==="transcript"){
   const lines=drills[level-1][slot].lines;
   return shuffled(lines).map(([text,explanation])=>({text,explanation,answer:text,options:shuffled(lines.map(l=>l[0]))}));
 }
 const hours=shuffled([2,3,4,5,6,7,8,9,10]);
 const prices=shuffled([1,2,3,4,5,6,7,8,9]);
 return shuffled(objects).slice(0,6).map((object,i)=>
   mode==="clock"||mode==="later"?schedule(level,mode==="later",hours[i]):
   mode==="price"?payment(level,prices[i]):mode==="basket"?basket(level,object):position(level,mode==="memory",i));
}
