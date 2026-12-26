import {hasTarget,index,learn,wordForms,type Entry,type Progress} from "./study";
import {focusMap,type Attempt} from "./memory";
import {dayKey} from "./course";
import {compact,plain} from "./garden";
import {gloss,soundsLike,syllables,toneError,tones,bare} from "./deck";

export type Passage={title:string;en:string;zh:string;tip:string};
const stories:Passage[]=[
 ["A quick hello","Hello! Are you busy today? I’m not busy. How about you?","你好！你今天忙吗？我不忙。你呢？","Put 吗 at the end of a yes or no question. 呢 passes the same question back."],
 ["Meeting a classmate","My name is Xiaolin. I’m from China. What’s your name? Nice to meet you!","我叫小林。我是中国人。你叫什么名字？很高兴认识你！","Use 叫 for names. 什么 stays where the answer would go."],
 ["Tea for two","I’d like a cup of tea. My friend doesn’t drink tea. Please give her a glass of water.","我要一杯茶。我的朋友不喝茶。请给她一杯水。","杯 goes between the number and the drink. Put 不 before 喝."],
 ["At the ticket window","I want to buy two tickets. How much is one ticket? Can I pay by phone?","我要买两张门票。一张门票多少钱？我可以用手机付款吗？","Use 两 before the measure word 张. Put the payment method before 付款."],
 ["A family photo","This is my family. This is my mom, and this is my dad. We all love this little dog.","这是我的家人。这是我妈妈，这是我爸爸。我们都爱这只小狗。","Put 都 after the group it refers to. Use 只 for a dog."],
 ["A missing cat","Where is my cat? It’s under the table. It’s sleeping next to the little dog.","我的猫在哪儿？它在桌子下面。它在小狗旁边睡觉。","Put 下面 or 旁边 after the thing you are using as a landmark."],
 ["Lunch break","I’m hungry. I want to eat noodles. Do you want rice or noodles?","我饿了。我想吃面条。你想吃米饭还是面条？","Use 还是 to give two choices in a question. You can leave out 吗."],
 ["After work","I like reading, but my younger brother loves watching movies. Tonight we’re going to the cinema together.","我喜欢看书，但是我弟弟爱看电影。今天晚上我们一起去电影院。","An action can follow 喜欢 directly. Put 一起 before the shared action."],
 ["Weekend plans","What’s your hobby? I like swimming. Let’s go swimming together tomorrow!","你的爱好是什么？我喜欢游泳。我们明天一起去游泳吧！","Put 明天 before the action. 吧 makes an invitation sound friendly."],
 ["Running late","Sorry, I’m late. I missed the bus this morning. I’ll leave a little earlier tomorrow.","对不起，我迟到了。今天早上我没赶上公共汽车。明天我会早一点儿出门。","Use 没 for something that didn’t happen. 早一点儿 means a little earlier."],
 ["A change of plan","It’s raining outside. Let’s stay home and watch a movie. We can go to the park tomorrow.","外面在下雨。我们在家看电影吧。明天我们可以去公园。","在 before an action can mark something in progress. 在家 puts the location first."],
 ["A message from the station","I’ve already arrived at the station. The train hasn’t left yet. I’ll wait for you at the entrance.","我已经到车站了。火车还没开。我在门口等你。","已经…了 marks a completed change. 还没 means not yet."],
 ["A favor","Could you help me? I left my phone at home. Please give my mom a call.","你能帮我一下吗？我把手机忘在家里了。请给我妈妈打个电话。","一下 softens a request. 把 brings the affected object before the verb."],
 ["A new routine","Since moving here, I’ve been running every morning. Although I’m sometimes tired, I feel much healthier.","自从搬到这里以后，我每天早上都跑步。虽然有时候很累，但是我觉得自己健康多了。","Use 自从 to introduce the starting point. 虽然 and 但是 link contrasting ideas."],
 ["Language exchange","My friend speaks Chinese and English. I’m learning Chinese now. We practice speaking together every day.","我的朋友会说中文和英文。我现在在学中文。我们每天一起练习说中文。","会 marks a learned skill. 现在在学 means you are studying it now."],
 ["A book recommendation","Last week a colleague recommended this book to me. I thought it would be difficult, but the stories are really interesting.","上周一位同事向我推荐了这本书。我以为这本书很难，但是里面的故事很有意思。","Put the recipient after 向. 以为 often introduces a mistaken assumption."]
].map(([title,en,zh,tip])=>({title,en,zh,tip}));

export function coverage(p:Progress){
 const studied=Object.keys(p.marks).flatMap(id=>index.get(id)??[]);
 const cycle=p.log["exam-cycle"]||1;
 const left=studied.filter(w=>(p.log["exam-"+w.id]||0)<cycle);
 return {studied,cycle,left};
}
export function prompt(w:Entry,n:number):Passage{
 const [zh,en]=w.examples[n%w.examples.length];
 return {title:w.frame?"Sentence pattern":"In context",en,zh:plain(zh),tip:w.frame?w.meaning:w.word+" · "+w.py+" · "+gloss(w)};
}
function localStory(batch:Entry[],seed:number){
 const choices=stories.map((s,i)=>({s,score:batch.reduce((n,w)=>n+(w.frame?s.zh.includes(w.examples[0][0])?8:0:hasTarget(w,s.zh)?1+w.word.length:0),0)+(i+seed)%stories.length/stories.length}));
 const best=choices.sort((a,b)=>b.score-a.score)[0];
 if(best.score>=1)return best.s;
 // Keep a real example in context even for a single unusual word.
 const line=prompt(batch[0],seed);
 const frames=[
  ["A message from a friend","This morning a friend sent me a message. “"+line.en+"” How should I reply?","今天早上朋友给我发了一条消息。“"+line.zh+"”我应该怎么回复？","Put the time first. 给我 introduces the person receiving the message."],
  ["A voice note","I listened to the recording twice. I heard someone say, “"+line.en+"” Do you know who it was?","我听了两遍录音。我听见有人说：“"+line.zh+"”你知道是谁吗？","两遍 counts two complete listens. 听见 describes what you heard."],
  ["A postcard","I got a postcard yesterday. It said, “"+line.en+"” I showed it to my sister.","昨天我收到了一张明信片。上面写着：“"+line.zh+"”我给我姐姐看了这张明信片。","张 counts flat objects. 上面写着 introduces what is written on something."]
 ];
 const [title,en,zh,tip]=frames[seed%frames.length];
 return {title,en,zh,tip:line.tip+" · "+tip};
}
export function paper(p:Progress,now:number){
 const {studied,cycle,left}=coverage(p);
 if(!studied.length)return;
 const gaps=focusMap(p.memory);
 const pending=left.length?left:studied;
 const order=pending.slice().sort((a,b)=>Number(gaps.has(b.id))-Number(gaps.has(a.id))||
    Number(p.marks[b.id].helped)-Number(p.marks[a.id].helped)||p.marks[b.id].at-p.marks[a.id].at||a.id.localeCompare(b.id));
 const batch=[...order.filter(w=>!w.frame).slice(0,4),...order.filter(w=>w.frame).slice(0,1)];
 const d=new Date(now);
 const seed=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)+studied.length-left.length+Math.floor((p.log["exam-cycle"]||0)/1000);
 return {batch,seed,story:localStory(batch,seed),cycle:left.length?cycle:Math.max(now,...studied.map(w=>p.log["exam-"+w.id]+1))};
}
export type Paper=NonNullable<ReturnType<typeof paper>>;
export function finishExam(p:Progress,sheet:Paper,attempts:Attempt[],now:number){
 const log={...p.log,"exam-cycle":Math.max(p.log["exam-cycle"]||1,sheet.cycle),["exam-day-"+dayKey(now)]:now};
 for(const w of sheet.batch)if(p.marks[w.id])log["exam-"+w.id]=Math.max(sheet.cycle,now,log["exam-"+w.id]||0);
 return learn({...p,log},now,...attempts);
}
export function matches(answer:string,model:string){
 return !!compact(answer)&&compact(plain(answer))===compact(plain(model));
}
export function divergence(answer:string,model:string){
 const a=compact(answer),b=compact(model);
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 return {before:b.slice(0,i),next:b.slice(i,i+1),rest:b.slice(i+1),typed:a[i]};
}
export function dictation(w:Entry,han:string,py:string){
 const written=wordForms(w.word).some(form=>matches(han,form))||matches(han,w.word);
 const sound=soundsLike(py,w);
 const pitch=toneError(py,w);
 const digits=syllables(w).map((s,i)=>bare(s)+tones(w)[i]).join(" ");
 const note=pitch?"Syllable "+(pitch.slot+1)+" needs tone "+pitch.tone+" · "+["","high and steady","rising","low","falling","light"][pitch.tone]+".":"Write a tone for each syllable. Use 5 for a neutral tone.";
 return {written,sound,pitch,digits,note};
}
export function validPassage(data:unknown):data is Passage{
 const s=data as Passage;
 return !!s&&[s.title,s.en,s.zh,s.tip].every(v=>typeof v==="string"&&v.trim().length>0&&v.length<=350)&&s.title.length<=60&&/[a-z]/i.test(s.en)&&!/[一-鿿]/.test(s.en)&&/[一-鿿]/.test(s.zh);
}
