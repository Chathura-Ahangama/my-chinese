import {readMemory,remember,freshMemory,type Memory,type Attempt} from "./memory";
import {mailScores,validSeriesKey} from "./postcards";
import level1 from "../study-data/hsk1.json";
import level2 from "../study-data/hsk2.json";
import level3 from "../study-data/hsk3.json";
import level4 from "../study-data/hsk4.json";
import level5 from "../study-data/hsk5.json";
import { grammar } from "./grammar";
import {scores,type Scores} from "./deck";

export type Entry = typeof level1[number] & Partial<{ swap:string; gloss:string; change:string; frame:string }>;
export const books: Entry[][] = [level1,level2,level3,level4,level5];
export const index = new Map<string,Entry>([...books,...grammar].flat().map(e => [e.id,e]));
export const titles = ["The lantern fair","The weekend train","Riverside radio","Rooftop cinema","The last ferry"];
export const districts = ["South gate","East station","Old town","Moon terrace","West pier"];

export type Scene = {title:string; intro:string; twist:string; ask:string; reply:string; from:string; options:string[]; tip:string; rule:number};
export const scenes: Record<string, Scene> = {};
function scene(id:string, title:string, intro:string, twist:string, ask:string, reply:string, from:string, choices:string, tip:string, rule:number) {
  scenes[id]={title,intro,twist,ask,reply,from,options:choices.split("|"),tip,rule};
}
scene("1-240","At the gate","Buy tickets for you and a friend.","One more friend is coming. Try asking for three tickets, or change the group size.","你要买几张门票？","给你，玩得开心！","两张","三张|一张|四张","Use 张 to count tickets. Change the number before 张. For two tickets, say 两张.",1);
scene("1-36","Tea by the river","Choose a drink for the evening.","The tea seller has a new menu. What do you drink every day?","你天天喝什么？","我也喜欢！","绿茶","红茶|花茶|乌龙茶","天天 comes before the action. Keep 茶 and change the type of tea.",8);
scene("1-242","The rice stall","Order a bowl of rice.","Order enough rice for everyone.","您要几碗米饭？","好，请稍等。","一碗","两碗|三碗|四碗","请给我 makes a polite request. Count bowls of rice with 碗.",1);
scene("1-244","Noodle alley","Tell the cook what you like.","Pick another kind of noodle.","你喜欢吃什么面条？","我也喜欢吃！","意大利","牛肉|手工|鸡蛋","喜欢吃 introduces food you like eating. Describe the noodles before 面条.",9);
scene("1-245","A new friend","Introduce yourself under the lanterns.","Choose a name or type your Chinese name.","你的中文名字是什么？","很高兴认识你！","大为","小明|安安|小林","Use 我的…是… to name something that belongs to you.",4);
scene("1-2","Hobbies","Start a chat on the bridge.","What do you do for fun?","你的爱好是什么？","有意思！","骑车","唱歌|看书|游泳","An action can follow 是 when it names your hobby.",7);
scene("1-5","After the show","Invite your friend along.","Suggest another activity.","我们现在做什么？","好啊，走吧！","吃饭","喝茶|看电影|去散步","Add 吧 to soften a suggestion.",7);
scene("1-349","Two languages","Tell your new friend what you speak.","Change the second language.","你会说什么语言？","真不错！","英文","法语|日语|西班牙语","Use 会 before a skill, then connect the two languages with 和.",20);
scene("1-410","A little thanks","Thank the people who helped.","What are you thankful for?","你想对大家说什么？","不客气！","支持","帮助|礼物|关心","谢谢 followed by a person and 的 lets you specify what you appreciate.",19);
scene("2-732","Weekend plans","Plan a trip with a friend.","Your train has changed. Pick a new destination.","下周末你们打算去哪儿度假？","祝你们玩得开心！","瑞典","北京|上海|杭州","Use 打算去 before a destination to share your plans.",7);
scene("2-2","A long ride","Talk about what you believe in.","Turn the question back to someone else.","你相信爱情吗？","我也相信。","你呢","他呢|她呢|你们呢","Put 呢 after a person to return the same question to them.",4);
scene("3-495","On the air","Share a personal goal with the listeners.","Name a goal you care about.","你的目标是什么？","加油！","说流利的中文","去中国旅行|学会游泳|每天说中文","Follow 我的目标是 with the action you want to achieve.",19);
scene("3-3","Studio setup","Find a home for the new equipment.","Choose a different room for the air conditioner.","你打算在哪儿安装空调？","明白了。","客厅","卧室|书房|办公室","Put 在 and a place before the action 安装.",3);
scene("4-511","A wish on film","Tell a friend about a lifelong dream.","What have you always wanted to do?","你的梦想是什么？","希望你梦想成真！","环游世界","开一家书店|拍一部电影|去中国生活","Start with the dream itself. 一直是 means it has been true all along.",19);
scene("4-3","A family photo","Describe two people in an old photo.","Who are you comparing yourself with?","你比谁矮？","我明白了。","我妹","我哥|我姐|我弟弟","Put the person you compare yourself to after 比.",2);
scene("5-537","One more stop","Explain why a friend asked you along.","Switch to a different event.","他让你陪他去做什么？","原来如此！","参加相亲节目","看演出|参加婚礼|买礼物","Use 让 + person + action to say what someone asked you to do. 陪 names the act of accompanying them.",18);
scene("5-2","Land in sight","Tell your friends that the crossing is almost over.","Who is arriving?","船到哪儿了？","准备下船吧！","我们","他们|你们|她们","快…了 describes something about to happen.",1);
export const routes = books.map((_,i)=>Object.keys(scenes).filter(k=>k.startsWith((i+1)+"-")).map(k=>index.get(k)!));

export function wordForms(word:string) {
  return [word.replace(/[（）()…\.]/g,""),word.replace(/[（(].+?[）)]/g,"")].filter(Boolean);
}
export function hasTarget(e:Entry,s:string) {
  const spoken=s.replace(/[（）()]/g,"");
  return !!e.frame || wordForms(e.word).some(w=>spoken.includes(w)) || (e.word==="就要...了" && /就要.+了/.test(spoken));
}
export const fold = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f\s]/g,"").toLowerCase();
export function find(items:Entry[],raw:string) {
  const q=fold(raw.trim());
  if(!q) return items;
  return items.filter(e=>e.n===q.replace(/^#/,"") || fold(e.word+e.py+" "+e.meaning).includes(q));
}

// Substitutions keep the focus word in the example. The free editor is also
// available for less common structures and for personally meaningful replies.
const sets = [
  "今天|明天|后天","昨天|前天","去年|前年","今年|明年|后年","早上|晚上|下午|中午",
  "每天|每周|每个月","星期一|星期二|星期三|星期四|星期五|星期六|星期天",
  "妈妈|爸爸|姐姐|哥哥","妹妹|弟弟|姐姐|哥哥","老师|同学|朋友",
  "北京|上海|广州|深圳","美国|英国|法国|日本","咖啡|绿茶|红茶","苹果|香蕉|橘子",
  "跑步|散步|游泳","看电影|听音乐|看书","唱歌|跳舞|画画","红色|蓝色|白色",
  "小时|分钟","一年|两年|三年","一个|两个|三个","一天|两天|三天","一杯|两杯|三杯",
  "我们|他们|你们","我|你|他|她"
].map(s=>s.split("|"));
export function remix(e:Entry, line:string, sample:number) {
  if(e.frame && e.change && e.swap) return {from:e.frame.match(/\[(.+?)\]/)?.[1]||"", choices:[e.swap], lines:[e.change]};
  const story=sample===0 ? scenes[e.id] : undefined;
  if(story) return {from:story.from, choices:story.options, lines:story.options.map(x=>line.replace(story.from,x))};
  for(const set of sets) {
    const part=set.find(s=>line.includes(s));
    if(!part || (part.length===1 && (!line.startsWith(part)||line.startsWith(part+"们"))) || e.word.includes(part)) continue;
    const choices=set.filter(s=>s!==part && !line.includes(s) && hasTarget(e,line.replaceAll(part,s))).slice(0,3);
    if(choices.length) return {from:part,choices,lines:choices.map(s=>line.replaceAll(part,s))};
  }
  return {from:"",choices:[],lines:[]};
}
export type Mark = { reviews?:number; reviewed?:number; at:number; due:number; streak:number; spoken:number; helped:boolean; saved?:string; example?:number };
export type Progress = { memory:Memory; log:Record<string,number>; marks:Record<string,Mark>; last:string[]; places:string[]; stars:Scores; stamps:Scores; packBest:Scores; savedWords:string[]; active:number; pinyin:boolean; english:boolean };
const first=books.map(b=>b[0].id);
export function learn(p:Progress,when:number,...attempts:Attempt[]){return remember(p,attempts,when,index)}
export const initial:Progress={memory:freshMemory(),log:{},marks:{},last:first,places:first,stars:{},stamps:{},savedWords:[],packBest:{},active:1,pinyin:true,english:true};
export function rate(old:Mark|undefined, independent:boolean, now:number, saved:string,example:number): Mark {
  const streak=independent ? (old?.streak||0)+1 : 0;
  const days=[0,1,3,7,14,30][Math.min(5,streak)];
  return {...(old?.reviewed?{reviewed:old.reviewed,reviews:old.reviews}:{}),at:now,due:now+(days?days*86400000:600000),streak,spoken:(old?.spoken||0)+1,helped:!independent,saved:saved||old?.saved,example};
}
export function recognized(now:number):Mark {
  return {at:now,due:now,streak:0,spoken:0,helped:false};
}
export function status(m?:Mark){
  if(!m) return "New";
  return !m.spoken?"Recognized":m.helped?"With help":m.streak>=3?"Confident":"Spoken";
}
export function parseProgress(raw:string):Progress {
  const s=JSON.parse(raw);
  if(!s || !s.marks || typeof s.marks!=="object" || !Array.isArray(s.last) || s.last.length!==5 ||
    !s.last.every((id:string,i:number)=>index.get(id)?.level===i+1) || !Number.isInteger(s.active) || s.active<1 || s.active>5) throw Error("Invalid backup");
  for(const [id,m] of Object.entries(s.marks) as [string,Mark][]){
    if(!index.has(id)||!m||![m.reviews??0,m.reviewed??0].every(v=>Number.isSafeInteger(v)&&v>=0)||![m.due,m.at,m.spoken,m.streak].every(n=>Number.isSafeInteger(n)&&n>=0) ||
      typeof m.helped!=="boolean" || (m.saved!==undefined && (typeof m.saved!=="string"||m.saved.length>240)) ||
      (m.example!==undefined && (!Number.isInteger(m.example)||!index.get(id)?.examples[m.example]))) throw Error("Invalid mark");
  }
  const places=books.map((b,i)=>{
    const word=index.get(s.places?.[i]??s.last[i]);
    return word?.level===i+1&&!word.frame?word.id:b[0].id;
  });
  const savedWords:string[]=Array.isArray(s.savedWords)?s.savedWords.filter((w:unknown)=>typeof w==="string"&&/^[一-鿿]{1,8}\|[\p{L}\p{M} ]{1,80}$/u.test(w)):[];
  const packBest:Scores={};
  for(const id of ["好","一","三"]){
    const n=s.packBest?.[id];
    if(Number.isInteger(n)&&n>=0&&n<=5)packBest[id]=n;
  }
  const log:Record<string,number>={};
  if(s.log&&typeof s.log==="object")for(const [k,v] of Object.entries(s.log)){
    if(validSeriesKey(k)&&typeof v==="number"&&Number.isSafeInteger(v)&&v>0)log[k]=v;
    const exam=k.match(/^exam-(g?[1-5]-\d{1,4}[a-z]?)$/);
    if((exam&&s.marks[exam[1]]||k==="exam-cycle"||/^exam-day-\d{4}-\d\d?-\d\d?$/.test(k))&&typeof v==="number"&&Number.isSafeInteger(v)&&v>0)log[k]=v;
    const garden=k.match(/^(?:bloom|tend)-([1-5]-\d{1,4}[a-z]?)$/);
    if(garden&&s.marks[garden[1]]&&typeof v==="number"&&Number.isSafeInteger(v)&&v>0)log[k]=v;
    if(/^(?:market-[12]|talk-[1-5]-\d{1,4}-[01]|city-[0-9]|(?:hit|miss|recall|retry)-[1-5]-\d{1,4}[a-z]?|[1-5]\.\d{1,3}\.[012]|(?:post|role)-[1-5]-\d{4}-\d\d?-\d\d?|(?:learn|read|review)-\d{4}-\d\d?-\d\d?)$/.test(k)&&typeof v==="number"&&Number.isSafeInteger(v)&&v>0)log[k]=v;
  }
  return {memory:readMemory(s.memory,index),log,packBest,savedWords:[...new Set(savedWords)],marks:s.marks,last:s.last,places,stars:scores(s.stars),stamps:mailScores(s.stamps),active:s.active,pinyin:s.pinyin!==false,english:s.english!==false};
}
