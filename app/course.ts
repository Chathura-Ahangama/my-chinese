import {books,type Entry,type Progress,recognized} from "./study";
import {focusMap} from "./memory";
import {grammar} from "./grammar";

const groups=[
 "First conversations|你 好 我 很 吗 忙 不 呢 也",
 "Introductions|叫 名字 什么 是 人 中国 认识 高兴 见面 朋友",
 "At the tea stall|茶 水 喝 杯 杯子 要 牛奶 一 两 请",
 "A polite visit|您 请进 请坐 谢谢 不客气 对不起 没关系 再见 没事儿 没什么",
 "Who’s coming?|他 她 们 他们 她们 我们 你们 谁 都 和",
 "Counting together|零 二 三 四 五 六 七 八 九 十",
 "A family photo|家 家人 爸爸 妈妈 哥哥 弟弟 姐姐 妹妹 爷爷 奶奶",
 "Tickets at the gate|买 票 门票 钱 多少 块 元 贵 给 钱包",
 "Lunch break|吃 吃饭 饿 菜 饭 米饭 面条 包子 肉 好吃",
 "At school|学生 老师 学校 课 课本 上课 下课 同学 上学 放学",
 "The calendar|今天 明天 昨天 前天 后天 星期 月 年 日 日期",
 "Find the station|车 车站 车票 上车 下车 火车 汽车 飞机 机场 机票",
 "Weather report|天气 雨 下雨 冷 热 风 天 白天 太 非常",
 "Morning routine|早 早上 起床 洗 早饭 上午 中午 午饭 晚饭 晚上",
 "Wayfinding|左 左边 右 右边 前边 后边 旁边 中间 地图 路口",
 "A day off|爱好 唱歌 歌 电影 电影院 喜欢 跑 打球 球 好玩",
 "At the clinic|医院 医生 病 病人 生病 身体 看病 累 休息 睡觉",
 "Study buddies|学习 汉字 汉语 中文 写 读 听 说 书 记住",
 "Around the house|门 房子 房间 床 桌子 电视 电脑 楼上 楼下 洗手间",
 "At work|工作 上班 下班 开会 电话 手机 打电话 介绍 帮忙 请假"
];
const firstRules=[5,4,7,8,6,1,2,9,10,3,11,12,13,14,15,16,17,18,19,20];
export type Segment={id:string;pack:number;part:number;title:string;words:Entry[];rule?:Entry;line:string;en:string};
export const courses=books.map((book,l)=>{
 const pool=new Set(book);
 const blocks:{title:string;words:Entry[]}[]=[];
 if(!l)for(const group of groups){
   const [title,keys]=group.split("|");
   const words=keys.split(" ").map(key=>book.find(e=>e.word===key&&pool.has(e))!);
   words.forEach(w=>pool.delete(w));blocks.push({title,words});
 }
 const rest=[...pool],count=Math.ceil(rest.length/10);
 for(let i=0;i<count;i++){
   const words=rest.slice(Math.floor(i*rest.length/count),Math.floor((i+1)*rest.length/count));
   blocks.push({title:words[0].word+" · "+words.at(-1)!.word,words});
 }
 return blocks.map(({title,words},pack)=>{
   const r=l?Array.from({length:20},(_,i)=>Math.floor(i*blocks.length/20)).indexOf(pack):firstRules[pack]-1;
   const parts=[0,1,2].map(part=>{
     const start=(!l&&!pack?[0,2,5,9]:[0,3,6,words.length]);
     const chunk=words.slice(start[part],start[part+1]);
     const [line,en]=!pack&&!l?[["你好！","Hello!"],["你好吗？","How are you?"],["我不忙，你呢？","I’m not busy. How about you?"]][part]:chunk[0].examples[0];
     return {id:[l+1,pack,part].join("."),pack,part,title,words:chunk,line,en,rule:part===2?grammar[l][r]:undefined};
   });
   return {title,words,parts};
 });
});
export function dayKey(now:number){
 const d=new Date(now);
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");
}
export function dueList(p:Progress,now:number){
 const due=[...books.flat(),...grammar.flat()].filter(e=>p.marks[e.id]?.due<=now);
 const gaps=focusMap(p.memory);
 // Bring fragile items forward within the due queue. Older items still age to the top.
 const priority=(id:string)=>p.marks[id].due-Math.min(14,gaps.get(id)?.weight||0)*3600000;
 const ordered=due.sort((a,b)=>priority(a.id)-priority(b.id));
 const rules=ordered.filter(e=>e.frame);
 return [...rules.slice(0,2),...ordered.filter(e=>!rules.slice(0,2).includes(e))].slice(0,8);
}
export function finishRound(p:Progress,items:Entry[],missed:string[],now:number,segment?:Segment):Progress{
 const marks={...p.marks},log={...p.log};
 for(const {id} of items){
   const old=marks[id]||recognized(now);
   if(missed.includes(id)&&!id.startsWith("g"))log["retry-"+id]=now;
   if(segment){marks[id]=missed.includes(id)?{...old,due:Math.min(old.due,now)}:old;continue}
   const streak=missed.includes(id)?0:(old.reviews||0)+1;
   marks[id]={...old,reviews:streak,reviewed:now,due:now+(streak?[1,3,7,14,30][Math.min(streak,5)-1]*86400000:600000)};
 }
 if(segment)log[segment.id]=now;
 log[(segment?"learn-":"review-")+dayKey(now)]=now;
 return {...p,marks,log};
}
