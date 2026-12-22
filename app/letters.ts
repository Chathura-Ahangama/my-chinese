import type {Letter,Question} from "./postcards";

// Each prompt ends with the zero-based index of its supporting line.
// Put the correct option first in the source and rotate for display.
const stories=[
`tea|A third cup|茶
我和妈妈在家喝茶。|Mum and I are drinking tea at home.
桌子上有三个杯子。|There are three cups on the table.
我问妈妈：“谁要来？”|I ask Mum, “Who’s coming?”
妈妈笑了：“你爸爸今天回家！”|Mum smiles. “Your dad is coming home today!”
How many cups are there?|Three|Two|Four|1
Who’s coming home?|Dad|Mum|A friend|3`,
`bus|At the stop|车
早上七点，我在车站等小李。|At seven in the morning I wait for Xiao Li at the bus stop.
车来了，小李没来。|The bus arrives. Xiao Li doesn’t.
我的手机响了。|My phone rings.
小李说：“我在车上！快上来！”|Xiao Li says, “I’m on the bus! Hop on!”
When is the narrator waiting?|7 a.m.|7 p.m.|8 a.m.|0
Where is Xiao Li?|On the bus|At home|At school|3`,
`fish|A hungry guest|鱼
今天我做了鱼。|I cooked fish today.
我去厨房拿筷子。|I went to the kitchen to get chopsticks.
回来的时候，盘子里没有鱼了。|When I came back the plate was empty.
小猫在桌子下面吃鱼。|The kitten was eating fish under the table.
What did the cook go to get?|Chopsticks|A plate|Water|1
Where is the kitten?|Under the table|In the kitchen sink|On a chair|3`,
`shoe|The missing shoe|鞋
弟弟想出去打球，可是只找到了一只鞋。|My brother wants to go out to play ball but can only find one shoe.
他找了半天，连床下也看了。|He looks for ages, even under the bed.
这时，小狗从门外跑了进来。|Just then the dog runs in from outside.
它嘴里正是弟弟的另一只鞋。|In its mouth is his other shoe.
Why does he need his shoes?|To play ball|To go shopping|To go to school|0
Who brings back the shoe?|The dog|His sister|A neighbour|3`,
`cake|Birthday number two|糕
昨天是我的生日，姐姐在外地工作。|Yesterday was my birthday. My sister was working out of town.
今天她带着一个小蛋糕回来了。|Today she came home with a little cake.
我说：“生日已经过了。”|I said, “My birthday’s already over.”
她说：“那我们再过一次吧！”|She said, “Then let’s celebrate again!”
Where was the sister yesterday?|Working out of town|At home|At a party|0
What does she suggest?|Celebrate again|Wait a year|Return the cake|3`,
`seat|By the window|窗
上车以后，我找到了靠窗的座位。|After boarding I found my window seat.
旁边的小朋友一直看着窗外。|The child beside me kept looking out.
我跟他换了座位。|I swapped seats with him.
一路上，他给我讲了每一座山的故事。|All the way he told me stories about every mountain.
Who ends up by the window?|The child|The narrator|The driver|2
What are the stories about?|Mountains|Animals|Cities|3`,
`note|The blue notebook|本
搬家那天，我在抽屉里找到一本蓝色的笔记本。|On moving day I found a blue notebook in a drawer.
前面几页都是我小时候写的日记。|The first few pages were my childhood diary.
最后一页只有一句话，字是妈妈写的。|On the last page was just one sentence in Mum’s handwriting.
“今天，她第一次自己写出了我们的地址。”|“Today she wrote our address on her own for the first time.”
When was the notebook found?|On moving day|On a birthday|After school|0
What had the child written independently?|The family address|A poem|Her mother’s name|3`,
`run|One lap behind|跑
为了参加比赛，我每天去公园跑步。|To prepare for a race I ran in the park every day.
一位老人总是比我多跑一圈。|An older man always ran one lap more than me.
有一天我早到了十分钟，才发现他在等我。|One day I came ten minutes early and discovered he was waiting for me.
他笑着说：“一个人跑，太没意思了。”|He smiled. “Running alone is too boring.”
How did their distances differ?|He ran one extra lap|They ran the same distance|He ran two fewer laps|1
Why did he wait?|He liked company|He had lost his watch|The gate was closed|3`,
`menu|Off the menu|菜
学校门口的小店换了菜单。|The little restaurant outside school changed its menu.
我最喜欢的西红柿鸡蛋面不见了。|My favourite tomato and egg noodles were gone.
老板看到我，没问我想吃什么就进了厨房。|When the owner saw me he went into the kitchen without asking for my order.
五分钟后，一碗熟悉的面放在了我面前。|Five minutes later a familiar bowl of noodles appeared in front of me.
What changed at the restaurant?|The menu|The owner|The location|0
What arrived?|The usual noodles|A new menu|Some rice|3`,
`umbrella|Borrowed shelter|伞
图书馆门口放着一排可以免费借用的雨伞。|Outside the library stood a row of umbrellas free to borrow.
起初，管理员担心借出去的伞收不回来。|At first the librarian worried they wouldn’t come back.
一个月后，伞反而多了六把。|A month later there were actually six more umbrellas.
原来，有些读者把家里闲着的伞也送来了。|Some readers had brought spare umbrellas from home.
What worried the librarian?|People might keep the umbrellas|Rain might damage books|The entrance was too narrow|1
Why did the supply grow?|Readers donated extras|The library bought more|Nobody borrowed any|3`,
`light|The last light|灯
每晚加班回家，我都能看见对面楼顶的一盏灯。|Every night returning from overtime I could see a light on the opposite roof.
上周灯突然灭了，我竟然有些不习惯。|Last week it went dark and I felt oddly unsettled.
昨天我在电梯里遇到了住在那里的画家。|Yesterday I met the artist who lives there in the lift.
他说画展终于准备好了，他可以早点睡了。|He said the exhibition was finally ready and he could go to bed earlier.
Where was the light?|The opposite rooftop|A station platform|The lift|0
Why could the artist go to bed earlier?|The exhibition was ready|He had moved|He sold his paints|3`,
`stamp|A delayed reply|邮
毕业时，老师让我们给五年后的自己写封信。|At graduation our teacher asked us to write to our future selves five years ahead.
最近我收到了那封信，信封上还贴着旧邮票。|Recently I received that letter with its old stamp still attached.
当年我以为自己一定会成为记者。|Back then I was sure I would become a reporter.
如今我站在讲台上，也让学生们写起了信。|Today I stand at the front of a classroom and have my own students write letters too.
Who was the intended reader?|The writer five years later|A future employer|The teacher|0
What career did the writer expect?|Journalism|Teaching|Postal work|2`,
`sound|A quiet archive|声
为了记录老街拆迁前的生活，大家纷纷举起了相机。|To document the old street before demolition everyone reached for their cameras.
唯独阿宁带来了一台录音机。|Only A-Ning brought a sound recorder.
从清晨的叫卖声到傍晚收摊的动静，她连续录了一个星期。|For a week she recorded everything from dawn sales calls to the sounds of stalls closing at dusk.
多年后，居民们一听到那段录音，就能准确地说出每个摊位的位置。|Years later residents could pinpoint each stall just by listening to the recording.
How did A-Ning’s method differ?|She recorded sounds|She sketched portraits|She used aerial photos|1
What did residents recall precisely?|Stall locations|The demolition budget|Prices of goods|3`,
`bridge|The longer route|桥
新桥通车后，两岸之间的车程缩短了一半。|After the new bridge opened the drive between the two banks took half as long.
然而，每逢周末，旧渡口依然排着长队。|Yet every weekend long queues still formed at the old ferry landing.
一位乘客指着落日说：“在桥上，司机哪有机会欣赏这样的风景？”|A passenger pointed to the sunset. “What chance does a driver have to enjoy scenery like this on the bridge?”
船长于是调整了末班船的出发时间，让乘客正好能在江心看日落。|So the captain changed the last sailing to put passengers midriver at sunset.
What did the bridge achieve?|Halved driving time|Ended ferry service|Shortened the river crossing by boat|0
Why change the sailing schedule?|To catch the sunset midriver|To save fuel|To avoid weekend traffic|3`,
`repair|The repair café|修
社区开设维修角的初衷，是减少旧电器被随意丢弃的现象。|The community started a repair corner to reduce careless disposal of old appliances.
没想到，前来帮忙的退休工人比送来电器的居民还多。|Unexpectedly retired workers volunteering outnumbered residents bringing appliances.
负责人索性把每周三定为教学日，由老人们轮流授课。|The organiser made Wednesdays teaching days with the retirees taking turns to teach.
如今，即使没有东西要修，年轻人也愿意来坐坐，听听师傅们的经历。|Now even young people with nothing to repair come to hear about the experts’ lives.
What was the original objective?|Reduce appliance waste|Recruit teachers|Sell spare parts|0
How was the surplus of volunteers used?|They took turns teaching|They collected fees|They opened a shop|2`
];

export const extras=stories.map((source,i):Letter=>{
 const [header,...rows]=source.split("\n");
 const [id,title,stamp]=header.split("|");
 const lines=rows.slice(0,4).map((row):[string,string]=>{const [zh,en]=row.split("|");return [zh,en]});
 const questions=rows.slice(4).map((row,j):Question=>{
   const [prompt,right,a,b,line]=row.split("|"),answer=(i+j)%3,choices=[a,b];
   choices.splice(answer,0,right);
   return [prompt,choices,answer,Number(line)];
 });
 return {id,title,stamp,lines,questions};
});
