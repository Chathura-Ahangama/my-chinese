import {extras} from "./letters";
import {moreStories} from "./more-stories";
export type Question=[prompt:string,options:string[],answer:number,clue:number];
export type Letter={id:string;title:string;lines:[string,string][];questions:Question[];stamp:string};
export const mail:Letter[][]=[
[
 {id:"milk",title:"Table for two",stamp:"猫",lines:[
 ["我有两杯牛奶。","I have two glasses of milk."],
 ["一杯是我的，一杯是你的。","One is mine. The other is yours."],
 ["你在哪儿？","Where are you?"],
 ["啊，你在桌子下面！","Ah, you’re under the table!"],
 ["小猫，来喝牛奶吧！","Kitty, come drink your milk!"]
 ],questions:[["How many glasses are there?",["一杯","两杯","三杯"],1,0],["Who is under the table?",["小猫","妈妈","老师"],0,4]]},
 {id:"rain",title:"A rainy morning",stamp:"雨",lines:[
 ["今天下雨了。","It’s raining today."],
 ["爸爸在家，我和妈妈去学校。","Dad is at home. Mum and I are going to school."],
 ["我的书包很重。","My schoolbag is heavy."],
 ["我打开书包，看见了我的小猫！","I open my bag and see my kitten!"]
 ],questions:[["Who stayed home?",["妈妈","我","爸爸"],2,1],["Where is the kitten?",["书包里","桌子上","床上"],0,3]]},
 {id:"photo",title:"One more face",stamp:"家",lines:[
 ["这是我家的照片。","This is a photo of my family."],
 ["我家有三个人。","There are three people in my family."],
 ["爸爸、妈妈和我都在笑。","Dad, Mum and I are all smiling."],
 ["你看，我头上还有一只小猫！","Look, there’s also a kitten on my head!"]
 ],questions:[["How many people are in the family?",["两个","三个","四个"],1,1],["Where is the kitten this time?",["爸爸头上","妈妈头上","我头上"],2,3]]}
],
[
 {id:"train",title:"The early train",stamp:"车",lines:[
 ["明天早上八点的火车去北京。","The train for Beijing leaves at eight tomorrow morning."],
 ["我想七点出门，可是妹妹说太晚了。","I want to leave home at seven, but my sister says that’s too late."],
 ["她已经买好了早饭。","She’s already bought breakfast."],
 ["我们决定六点半就走。","We decide to leave as early as six thirty."]
 ],questions:[["When will they leave home?",["六点半","七点","八点"],0,3],["What has the sister bought?",["地图","早饭","衣服"],1,2]]},
 {id:"hat",title:"Two red hats",stamp:"帽",lines:[
 ["姐姐说她会在车站等我。","My older sister said she’d wait for me at the station."],
 ["她今天戴了一顶红帽子。","She’s wearing a red hat today."],
 ["我看见两个戴红帽子的人。","I see two people wearing red hats."],
 ["一个是姐姐，另一个是我奶奶！","One is my sister. The other is my grandma!"]
 ],questions:[["Where are they meeting?",["机场","学校","车站"],2,0],["Who else came?",["奶奶","哥哥","弟弟"],0,3]]},
 {id:"dumplings",title:"An empty plate",stamp:"饺",lines:[
 ["奶奶给我们做了二十个饺子。","Grandma made twenty dumplings for us."],
 ["我吃了八个，姐姐吃了七个。","I ate eight and my sister ate seven."],
 ["盘子里怎么一个也没有了？","How come there are none left on the plate?"],
 ["奶奶笑着说：“我也饿了呀！”","Grandma smiled and said, “I was hungry too!”"]
 ],questions:[["Who ate eight?",["姐姐","我","奶奶"],1,1],["How many did Grandma eat?",["七个","三个","五个"],2,3]]}
],
[
 {id:"radio",title:"The request",stamp:"歌",lines:[
 ["每天晚上九点，我都听一个音乐节目。","Every night at nine I listen to a music show."],
 ["昨天，有人给一位姓陈的老师点了一首歌。","Yesterday someone requested a song for a teacher named Chen."],
 ["听到那首歌，妈妈突然哭了。","When she heard it, Mum suddenly started crying."],
 ["原来，点歌的人是她三十年前的学生。","It turned out the request came from her student of thirty years ago."]
 ],questions:[["Who is Teacher Chen?",["妈妈","学生","我"],0,2],["Who requested the song?",["一个同事","以前的学生","一个邻居"],1,3]]},
 {id:"key",title:"The spare key",stamp:"门",lines:[
 ["搬家以后，我一直找不到新家的钥匙。","After moving, I couldn’t find the key to my new home."],
 ["我把每个包都找了一遍。","I searched every bag."],
 ["正准备给房东打电话，门铃响了。","Just as I was about to call the landlord, the doorbell rang."],
 ["邻居站在门口，说我把钥匙忘在门上了。","The neighbour was at the door. I’d left the key in the lock."]
 ],questions:[["Who rang the bell?",["朋友","房东","邻居"],2,3],["Where was the key?",["门上","包里","车里"],0,3]]},
 {id:"bread",title:"After closing",stamp:"面",lines:[
 ["街角的面包店每天七点关门。","The bakery on the corner closes at seven every day."],
 ["可是七点半，我常常看见有人在那里排队。","Yet at seven thirty I often see people queuing there."],
 ["今天我才知道，老板把没卖完的面包放在门外。","Only today did I learn that the owner leaves unsold bread outside."],
 ["需要的人可以免费拿走。","Anyone who needs it can take it for free."]
 ],questions:[["When does the shop close?",["七点半","七点","八点"],1,0],["Why do people wait outside?",["买蛋糕","等老板上班","拿免费的面包"],2,3]]}
],
[
 {id:"cinema",title:"The rooftop screen",stamp:"影",lines:[
 ["楼顶的电影院从来不卖票，观众得自带椅子。","The rooftop cinema never sells tickets. Viewers bring their own chairs."],
 ["昨天电影演到一半，突然停电了。","Yesterday the power suddenly went out halfway through the film."],
 ["大家都没走，反而请看过这部片子的人讲结局。","Everyone stayed and asked someone who’d seen the film to tell them the ending."],
 ["结果三个人讲了三个完全不同的故事。","Three people ended up telling three completely different stories."]
 ],questions:[["What should viewers bring?",["电影票","椅子","手电筒"],1,0],["What happened after the power failed?",["大家走了","电影重新开始了","有人讲结局"],2,2]]},
 {id:"flower",title:"The balcony",stamp:"花",lines:[
 ["出差以前，我请对面的邻居帮忙照顾阳台上的花。","Before a business trip I asked the neighbour across the way to care for my balcony flowers."],
 ["回到家，花开得特别好，我却发现钥匙一直在自己包里。","Back home the flowers were thriving, yet the key had been in my bag all along."],
 ["邻居指了指天空，笑着说：“这两个星期，天天下雨。”","My neighbour pointed at the sky and laughed. “It rained every day for two weeks.”"]
 ],questions:[["Who had the key?",["我","邻居","同事"],0,1],["Why were the flowers doing well?",["邻居换了花","雨水充足","阳台装了灯"],1,2]]},
 {id:"letter",title:"Forwarding address",stamp:"信",lines:[
 ["我在旧书里发现了一封没有寄出去的信。","I found an unsent letter in a second-hand book."],
 ["信上只有一句话：“对不起，那天我应该听你解释。”","It had just one sentence. “I’m sorry. I should have listened to your explanation that day.”"],
 ["我按照信封上的地址找过去，那里已经变成了一家书店。","I followed the address on the envelope and found a bookshop there."],
 ["正是我昨天买这本书的地方。","It was exactly where I’d bought the book yesterday."]
 ],questions:[["What was the writer trying to do?",["道歉","借书","问路"],0,1],["Where did the address lead?",["学校","原来的书店","邮局"],1,3]]}
],
[
 {id:"ferry",title:"The last crossing",stamp:"舟",lines:[
 ["老船长退休前的最后一趟船，岸上挤满了送行的人。","For the old captain’s final crossing before retirement, the shore was packed with people seeing him off."],
 ["他照例等了五分钟才开船，尽管所有乘客都已到齐。","As usual, he waited five minutes before leaving, although every passenger had arrived."],
 ["有人问他还在等谁，他指了指远处的山顶。","Someone asked who he was waiting for. He pointed to the distant mountaintop."],
 ["夕阳刚好落在两座山峰之间，整条河顿时变成了金色。","The setting sun slipped between two peaks and the whole river turned gold."]
 ],questions:[["Why was there a crowd?",["航班取消了","船票打折","为船长送行"],2,0],["What did the captain wait for?",["日落的那一刻","迟到的乘客","另一条船"],0,3]]},
 {id:"clock",title:"Five minutes fast",stamp:"钟",lines:[
 ["父亲修了一辈子钟表，家里的挂钟却总是快五分钟。","Father repaired clocks all his life, yet our wall clock always ran five minutes fast."],
 ["我偷偷把时间调准了，第二天它又快了。","I secretly corrected it, but the next day it was fast again."],
 ["直到我搬出去，母亲才承认是她故意调的。","Only when I moved out did Mum admit she’d done it deliberately."],
 ["她说，比起每天催我出门，拨一下指针显然省事得多。","She said moving the hands was much easier than rushing me out the door every day."]
 ],questions:[["Who kept changing the time?",["父亲","母亲","修理工"],1,2],["What was the intent?",["提醒父亲修钟","测试钟表","让我早点出门"],2,3]]},
 {id:"map",title:"An unfinished map",stamp:"路",lines:[
 ["离开小城那年，朋友送了我一张手绘的地图。","The year I left town, a friend gave me a hand-drawn map."],
 ["图上没有街道的名称，只标着我们曾经迷路、躲雨或大笑的地方。","There were no street names, only places where we’d got lost, sheltered from rain or laughed."],
 ["十年后重游故地，我发现地图上有一大片空白。","Returning ten years later, I noticed a large blank area."],
 ["朋友递给我一支笔，说：“这一块，留给今天。”","My friend handed me a pen. “This part is for today.”"]
 ],questions:[["What does the map record?",["共同的回忆","交通路线","人口变化"],0,1],["What does the blank space invite them to do?",["测量距离","创造新的回忆","补上街名"],1,3]]}
]
];

mail.forEach((group,i)=>group.push(...extras.slice(i*3,i*3+3),...moreStories[i]));
export const bookCounts=[51,77,97,101,107];
export function validSeriesKey(key:string){
 const m=key.match(/^imm-([1-5])-(radio|transcript|clock|price|where|basket|later|memory)-(0|[1-9]\d{0,2})$/);
 if(!m)return false;
 const level=+m[1]-1;
 return +m[3]<(m[2]==="radio"?mail[level].length:m[2]==="transcript"?bookCounts[level]:1);
}
const valid=new Set([...mail.flat().map(l=>l.id),...bookCounts.flatMap((n,l)=>Array.from({length:n},(_,i)=>"book-"+(l+1)+"-"+i))]);
export function mailScores(value:unknown){
 const scores:Record<string,number>={};
 if(value&&typeof value==="object")for(const [id,n] of Object.entries(value)){
   if(valid.has(id)&&[1,2,3].includes(n))scores[id]=n;
 }
 return scores;
}
