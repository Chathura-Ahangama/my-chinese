import {focusMap} from "./memory";
import {practiceSignal} from "./deck";
import {index,scenes,type Progress} from "./study";

// A rehearsal followed by two possible changes of plan. Each change has its
// own partner response and a second speaking cue. The first answer is saved.
const scripts=[
`1-271|你好！|Hello!|你好，你好吗？|Hello, how are you?
Busy morning|我很好。你今天忙吗？|I’m fine. Are you busy today?|Say you’re busy. Ask about them.|我很忙，你呢？|我也很忙。晚上见吗？|Me too. See you tonight?|Say yes and see you tonight.|好，晚上见！|晚上见！
Free afternoon|你下午忙吗？|Are you busy this afternoon?|Say you’re free. Ask about them.|我不忙，你呢？|我也不忙。去喝茶吗？|I’m free too. Shall we have tea?|Agree and suggest going together.|好，我们一起去吧！|走吧！`,
`1-240|您要几张门票？|How many tickets would you like?|我要买两张门票。|I’d like two tickets.
A friend joins|还是两张吗？|Still two?|Ask for three tickets now.|我要买三张门票。|三张，一共六十块。还要别的吗？|Three tickets, sixty yuan. Anything else?|Say that’s all and thank them.|不用了，谢谢！|祝你们玩得开心！
Going solo|今天几个人？|How many people today?|Ask for just one ticket.|我只要一张门票。|好的，二十块。要地图吗？|Okay, twenty yuan. Want a map?|Ask for one map.|请给我一张地图。|给你，入口在左边。`,
`1-36|你平时喝什么？|What do you usually drink?|我天天喝绿茶。|I drink green tea every day.
Sold out|绿茶卖完了。你想喝什么？|Green tea is sold out. What would you like?|Ask for a cup of black tea.|我想喝一杯红茶。|热的还是冷的？|Hot or cold?|Ask for hot.|我要热的。|小心烫！
A second cup|你朋友也喝绿茶吗？|Does your friend drink green tea too?|Say your friend likes jasmine tea.|我朋友喜欢喝茉莉花茶。|那你呢？|What about you?|Stick with green tea.|我还是喝绿茶。|好，两杯茶马上就来。`,
`1-242|您要吃什么？|What would you like to eat?|请给我一碗米饭。|Please give me a bowl of rice.
Share lunch|一碗够吗？|Is one bowl enough?|Ask for two bowls of rice.|请给我两碗米饭。|还要汤吗？|Would you like soup too?|Ask for a bowl of soup.|再来一碗汤。|好，马上来。
Small appetite|大碗还是小碗？|Large or small bowl?|Ask for a small bowl of rice.|我要一小碗米饭。|还要菜吗？|Would you like a dish too?|Say no thanks.|不用了，谢谢。|好的。`,
`1-244|你喜欢吃什么？|What do you like to eat?|我喜欢吃面条。|I like noodles.
Lunch special|今天想吃什么面？|What noodles do you want today?|Say you want beef noodles.|我想吃牛肉面条。|能吃辣吗？|Can you eat spicy food?|Say just a little.|能吃一点儿。|那我少放点儿辣椒。
A friend calls|晚上一起吃饭吗？|Shall we have dinner together?|Suggest eating noodles together.|我们一起吃面条吧。|几点见？|When shall we meet?|Suggest six.|六点见吧。|六点见！`,
`1-245|你叫什么名字？|What’s your name?|我叫小安。|My name’s Xiao An.
Meet the host|可以问你一个问题吗？|May I ask a question?|Ask the host their name first.|你叫什么名字？|我叫小林。你呢？|I’m Xiaolin. And you?|Introduce yourself with your real name.|我叫小安。|很高兴认识你！
A new classmate|这是我的同学。|This is my classmate.|Ask what his name is.|他叫什么名字？|他叫大为。你认识他吗？|His name is Dawei. Do you know him?|Say you don’t know him.|我不认识他。|我来介绍一下。`,
`1-2|你的爱好是什么？|What’s your hobby?|我的爱好是骑车。|My hobby is cycling.
Karaoke|除了骑车呢？|Apart from cycling?|Say your other hobby is singing.|我的另一个爱好是唱歌。|周末一起唱歌吗？|Shall we sing together this weekend?|Agree and ask when.|好啊，几点？|星期六三点吧！
The book club|你还有什么爱好？|Any other hobbies?|Say reading is also a hobby.|看书也是我的爱好。|你喜欢看什么书？|What books do you like?|Say you like novels.|我喜欢看小说。|我也是！`,
`1-5|我们现在做什么？|What shall we do now?|我们一起吃饭吧。|Let’s eat together.
It’s too early|现在还早，先去哪儿？|It’s early. Where shall we go first?|Suggest having tea.|我们先去喝茶吧。|去哪家茶馆？|Which teahouse?|Suggest the one up ahead.|去前面那家吧。|好，走吧。
The rain stops|雨停了！|It stopped raining!|Suggest taking a walk together.|我们一起去散步吧。|去公园吗？|To the park?|Agree and suggest walking there.|好，我们走过去吧。|好啊！`,
`1-349|你会说什么语言？|What languages do you speak?|我会说中文和英文。|I speak Chinese and English.
Slow down|我们说中文吧。|Let’s speak Mandarin.|Ask them to speak more slowly.|请说慢一点儿。|这样可以吗？|Is this okay?|Say you understand now.|现在我听懂了。|太好了！
Just starting|你的中文怎么样？|How’s your Mandarin?|Say you can speak a little Mandarin.|我会说一点儿中文。|你想练习吗？|Want to practice?|Say yes, every day.|我想每天练习。|我们一起练吧！`,
`1-410|这份礼物送给你。|This gift is for you.|谢谢你的礼物！|Thank you for the gift!
A helping hand|我帮你拿吧。|Let me carry it.|Thank them for their help.|谢谢你的帮助！|你家远吗？|Do you live far away?|Say your home is close.|我家很近。|那就好。
Another surprise|这是我们一起做的。|We made it together.|Thank everyone for the gift.|谢谢你们的礼物！|喜欢吗？|Do you like it?|Say you really like it.|我很喜欢！|我们也很开心。`,
`2-732|下周末你们打算去哪儿？|Where will you go next weekend?|下周末我们打算去北京。|We plan to go to Beijing next weekend.
A change of city|北京的票卖完了。|Tickets to Beijing are sold out.|Say you’ll go to Shanghai next weekend.|下周末我们去上海。|你们怎么去？|How will you get there?|Say you’ll take the train.|我们坐火车去。|一路顺风！
Stay local|你们还出去吗？|Are you still going out?|Say you’ll rest at home this weekend.|这个周末我们在家休息。|那我可以来吗？|May I come over?|Invite them for tea.|来喝茶吧！|好啊！`,
`2-2|你相信爱情吗？|Do you believe in love?|我相信爱情，你呢？|I believe in love. And you?
An interview|你想问我什么？|What do you want to ask me?|Ask what love is.|什么是爱情？|我觉得是理解。你同意吗？|I think it’s understanding. Do you agree?|Say you agree.|我同意。|谢谢你听我说。
Movie night|你想看什么电影？|What film would you like to see?|Suggest a romance.|我们看爱情电影吧。|你想在家看吗？|Want to watch at home?|Suggest the cinema instead.|我们去电影院吧。|我来买票。`,
`3-495|你的目标是什么？|What’s your goal?|我的目标是说流利的中文。|My goal is to speak fluent Chinese.
Small steps|这个月呢？|What about this month?|Set a goal of speaking Mandarin daily.|这个月的目标是每天说中文。|每天练多久？|How long each day?|Say at least ten minutes.|每天至少十分钟。|我陪你练。
A trip|今年有什么计划？|Any plans this year?|Make travelling to China your goal.|我今年的目标是去中国旅行。|最想去哪儿？|Where most of all?|Name a city you want to see.|我最想去北京。|祝你早日实现目标！`,
`3-3|空调装在哪儿？|Where should the air conditioner go?|我打算在客厅里安装空调。|I plan to install it in the living room.
Change rooms|客厅已经有一台了。|There’s already one in the living room.|Ask for installation in the bedroom.|请在卧室里安装空调。|明天方便吗？|Is tomorrow convenient?|Ask for tomorrow afternoon.|明天下午可以吗？|没问题。
Change dates|今天来得及吗？|Is there time today?|Say you plan to install it next week.|我打算下周安装空调。|星期几合适？|Which day works?|Choose Wednesday morning.|星期三上午比较合适。|那就这么定了。`,
`4-511|你一直想做什么？|What have you always wanted to do?|环游世界一直是我的梦想。|Travelling the world has always been my dream.
A new career|如果换个工作呢？|What if you changed jobs?|Say opening a bookshop has always been your dream.|开一家书店一直是我的梦想。|你想开在哪儿？|Where would you open it?|Choose somewhere near a school.|我想开在学校附近。|学生们一定会喜欢。
Behind the camera|你为什么学摄影？|Why study photography?|Say your dream is to make a film.|我的梦想是拍一部电影。|你想拍谁？|Who would you film?|Say you’d film your family.|我想拍我的家人。|好好记录他们的故事吧。`,
`4-3|照片里谁比你矮？|Who in the photo is shorter than you?|我妹妹比我矮。|My younger sister is shorter than me.
An old picture|你小时候呢？|What about when you were little?|Say you used to be shorter than your sister.|我小时候比妹妹矮。|现在谁高？|Who’s taller now?|Say you’re a little taller now.|现在我高一点儿。|变化真大！
A family reunion|你和哥哥谁高？|Who’s taller, you or your brother?|Say you’re a little shorter than him.|我比哥哥矮一点儿。|差多少？|By how much?|Say about five centimetres.|大概五厘米。|那差不多高。`,
`5-537|他请你帮什么忙？|What favour did he ask?|他让我陪他去参加婚礼。|He asked me to go to a wedding with him.
Plans change|婚礼推迟了，他又找你了？|The wedding was postponed. Did he ask again?|Say he wants you to go see a show with him.|他想让我陪他去看演出。|你答应了吗？|Did you agree?|Say you haven’t decided yet.|我还没决定。|考虑一下吧。
Your turn|你一个人去吗？|Are you going alone?|Ask if they could join you at the wedding.|你能陪我去参加婚礼吗？|当然，什么时候出发？|Of course. When do we leave?|Suggest setting off an hour early.|我们提前一个小时出发吧。|到时候见！
`,
`5-2|船到哪儿了？|Where’s the boat?|我们的船快靠岸了。|Our boat’s about to dock.
A delay|怎么停下来了？|Why have we stopped?|Say the fog is too thick to dock for now.|雾太大了，暂时不能靠岸。|要等多久？|How long do we wait?|Say it depends on the weather.|那得看天气。|希望雾快点散。
Arrival|现在可以下船了吗？|Can we disembark now?|Say the boat has already docked.|船已经靠岸了。|行李拿好了吗？|Got your luggage?|Say you’re ready to leave.|都拿好了，我们走吧。|欢迎回来！`
];
export const dialogues=scripts.map(raw=>{
 const [header,...rest]=raw.trim().split("\n");
 const [id,ask,en,line,translation]=header.split("|");
 const entry=index.get(id)!;
 const scene=scenes[id];
 const variants=rest.map(row=>{
   const [name,question,meaning,cue,answer,follow,english,task,reply,end]=row.split("|");
   return {name,question,meaning,cue,answer,follow,english,task,reply,end};
 });
 return {entry,id,ask,en,line,translation,title:scene?.title||"First hello",tip:scene?.tip||"Put 呢 after 你 to return a question. The other person already knows what you’re asking.",variants};
});
export type Dialogue=typeof dialogues[number];
export function recommend(p:Progress,now:number){
 const list=dialogues.filter(d=>d.entry.level===p.active);
 const gaps=focusMap(p.memory,p.active,["speaking","pattern","listening"]);
 function rank(d:Dialogue){
   const gap=gaps.get(d.id);
   if(gap&&!gap.recovering)return -gap.weight;
   const mark=p.marks[d.id];
   const wins=d.variants.filter((_,i)=>p.log["talk-"+d.id+"-"+i]).length;
   if(mark&&practiceSignal(d.id,p.log,mark).needsHelp)return -1;
   if(wins&&mark?.due<=now)return 0;
   if(mark&&!wins)return 1;
   if(!wins)return 2;
   return wins+2;
 }
 return list.sort((a,b)=>rank(a)-rank(b)||((p.marks[b.id]?.at||0)-(p.marks[a.id]?.at||0)))[0];
}
