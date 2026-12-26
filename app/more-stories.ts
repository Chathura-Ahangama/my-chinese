import type {Letter} from "./postcards";

// The last number in each question points to the supporting line, starting at zero.
export const moreStories:Letter[][]=[
 // HSK 1
 [
  {id:"story-redbag",title:"Whose bag?",stamp:"包",lines:[
   ["我有一个红书包。","I have a red schoolbag."],
   ["今天我拿了一个黑书包。","Today I picked up a black schoolbag."],
   ["我打开一看，里面都是爸爸的书。","I opened it and found Dad’s books inside."],
   ["爸爸，你拿了我的书包吗？","Dad, did you take my schoolbag?"]
  ],questions:[["What colour is my bag?",["红色","黑色","白色"],0,0],["Whose books were inside?",["妈妈的","我的","爸爸的"],2,2]]},
  {id:"story-hotcup",title:"Too hot for tea",stamp:"热",lines:[
   ["妈妈要喝茶。","Mum wants some tea."],
   ["我给她一杯热茶。","I give her a cup of hot tea."],
   ["她说：“太热了！”","She says, “It’s too hot!”"],
   ["我给她加了一点儿冷水。","I add a little cold water for her."]
  ],questions:[["What did Mum want to drink?",["牛奶","茶","咖啡"],1,0],["What did I add?",["冷水","热水","牛奶"],0,3]]},
  {id:"story-ball",title:"A ball at the door",stamp:"球",lines:[
   ["小明有一个球。","Xiaoming has a ball."],
   ["他在家门口和小狗玩。","He plays with his dog by the front door."],
   ["球到哪儿去了？","Where did the ball go?"],
   ["你看，在车下面！","Look, under the car!"]
  ],questions:[["Who plays with Xiaoming?",["弟弟","爸爸","小狗"],2,1],["Where did the ball go?",["家里","车下面","床上"],1,3]]},
  {id:"story-sunup",title:"An early start",stamp:"早",lines:[
   ["早上六点，我就起床了。","I got up as early as six."],
   ["我穿好衣服，拿了书包。","I got dressed and grabbed my schoolbag."],
   ["妈妈问：“你去哪儿？”","Mum asked, “Where are you going?”"],
   ["啊，今天是星期天，不上课！","Oh, it’s Sunday. No class today!"]
  ],questions:[["When did I get up?",["七点","六点","八点"],1,0],["Why is there no class?",["今天是星期天","老师生病了","今天下雨了"],0,3]]},
  {id:"story-pear",title:"One for you",stamp:"果",lines:[
   ["桌上有三个苹果。","There are three apples on the table."],
   ["我吃了一个。","I ate one."],
   ["哥哥也吃了一个。","My brother ate one too."],
   ["还有一个，给你吧！","There’s one left. Have it!"]
  ],questions:[["How many apples were on the table?",["两个","一个","三个"],2,0],["What’s left to share?",["两个苹果","一个苹果","三个苹果"],1,3]]},
  {id:"story-wrongcall",title:"A familiar voice",stamp:"听",lines:[
   ["晚上，有人给我打电话。","Someone called me in the evening."],
   ["她说：“你好，我是谁？”","She said, “Hi, who am I?”"],
   ["我说：“姐姐！”","I said, “My big sister!”"],
   ["她笑了：“我是妈妈！”","She laughed. “I’m Mum!”"]
  ],questions:[["When did the phone ring?",["晚上","早上","中午"],0,0],["Who was really calling?",["姐姐","老师","妈妈"],2,3]]},
 ],
 // HSK 2
 [
  {id:"story-rainplan",title:"A picnic indoors",stamp:"饭",lines:[
   ["我们想去公园吃午饭。","We wanted to have lunch in the park."],
   ["刚要出门，天就下起了大雨。","Just as we were leaving, it began to pour."],
   ["妹妹把一块大布放在客厅的地上。","My sister spread a large cloth on the living room floor."],
   ["我们坐在上面，听着雨声吃完了午饭。","We sat on it and ate lunch listening to the rain."]
  ],questions:[["Why did the plan change?",["公园关门了","妹妹病了","下大雨了"],2,1],["Where did they eat lunch?",["公园里","客厅里","饭店里"],1,2]]},
  {id:"story-message",title:"A note on the fridge",stamp:"冰",lines:[
   ["我回到家，看见冰箱上有张纸条。","When I got home I saw a note on the fridge."],
   ["爸爸写着：“面条在锅里。”","Dad had written, “The noodles are in the pot.”"],
   ["我打开锅，里面只有两个鸡蛋。","I opened the pot and found only two eggs."],
   ["弟弟说：“对不起，我吃了你的面条。”","My brother said, “Sorry, I ate your noodles.”"]
  ],questions:[["Where was the note?",["冰箱上","门上","桌子上"],0,0],["Who ate the noodles?",["爸爸","哥哥","弟弟"],2,3]]},
  {id:"story-swim",title:"The first ten metres",stamp:"游",lines:[
   ["上个月我还不会游泳。","Last month I still couldn’t swim."],
   ["爸爸每个星期天都带我去游泳。","Dad took me swimming every Sunday."],
   ["今天他没有拉我的手。","Today he didn’t hold my hand."],
   ["我自己游了十米！","I swam ten metres on my own!"]
  ],questions:[["How often did they practise?",["每天一次","每周一次","每月一次"],1,1],["What did I do alone today?",["游了十米","跑了十米","游了一百米"],0,3]]},
  {id:"story-coins",title:"Just enough",stamp:"钱",lines:[
   ["我带了十块钱去买水果。","I took ten yuan to buy fruit."],
   ["两个苹果六块钱。","Two apples cost six yuan."],
   ["一个西瓜要八块钱，我没买。","A watermelon cost eight yuan, so I didn’t buy it."],
   ["我用剩下的钱买了四块钱的香蕉。","I spent the remaining four yuan on bananas."]
  ],questions:[["Which fruit did I leave behind?",["西瓜","苹果","香蕉"],0,2],["How much went on bananas?",["六块","八块","四块"],2,3]]},
  {id:"story-catsit",title:"A weekend visitor",stamp:"猫",lines:[
   ["朋友要去上海两天。","My friend is going to Shanghai for two days."],
   ["她请我帮她照顾小猫。","She asked me to look after her kitten."],
   ["第一天，小猫不想和我玩。","On the first day the kitten didn’t want to play with me."],
   ["第二天，它在我的椅子上睡着了。","On the second day it fell asleep on my chair."]
  ],questions:[["How long will the friend be away?",["一天","两天","三天"],1,0],["Where did the kitten fall asleep?",["椅子上","门口","床下"],0,3]]},
  {id:"story-ticket",title:"The wrong day",stamp:"票",lines:[
   ["我和同学约好周六去看电影。","A classmate and I agreed to see a film on Saturday."],
   ["我们到了电影院，可是不能进去。","We got to the cinema but couldn’t go in."],
   ["原来我买的是周日的票。","It turned out I’d bought tickets for Sunday."],
   ["我们只好先去旁边的书店。","We had to go to the bookshop next door first."]
  ],questions:[["Which day was printed on the tickets?",["星期六","星期五","星期日"],2,2],["What was their next stop?",["咖啡店","书店","学校"],1,3]]},
 ],
 // HSK 3
 [
  {id:"story-rooftop",title:"A garden upstairs",stamp:"菜",lines:[
   ["楼顶原来只放着几把旧椅子。","There used to be just a few old chairs on the roof."],
   ["春天，邻居们决定一起种菜。","In spring the neighbours decided to grow vegetables together."],
   ["我负责每天早上浇水。","I was responsible for watering them every morning."],
   ["第一次吃到自己种的菜时，大家都特别开心。","Everyone was thrilled the first time we ate vegetables we had grown."]
  ],questions:[["What used to be on the roof?",["花盆","旧椅子","自行车"],1,0],["What was my daily job?",["浇水","做饭","买菜"],0,2]]},
  {id:"story-alarm",title:"The silent alarm",stamp:"钟",lines:[
   ["为了赶早班车，我把闹钟定在六点。","To catch the early bus I set my alarm for six."],
   ["第二天醒来时，已经七点半了。","When I woke up the next day it was already half past seven."],
   ["我看了看手机，才发现自己选的是晚上六点。","I checked my phone and realised I had selected six in the evening."],
   ["幸好今天可以在家工作。","Luckily I could work from home that day."]
  ],questions:[["What went wrong with the alarm?",["手机没电了","声音太小了","设成了晚上"],2,2],["Why was it all right in the end?",["车晚点了","可以在家工作","今天放假"],1,3]]},
  {id:"story-lunchbox",title:"Two lunch boxes",stamp:"盒",lines:[
   ["午休时，我发现自己的饭盒里全是辣菜。","At lunchtime I found only spicy food in my lunch box."],
   ["我从来不吃辣，怎么回事？","I never eat spicy food. What happened?"],
   ["这时同事拿着一个和我的一样的饭盒走过来。","Just then a colleague walked over with an identical lunch box."],
   ["我们笑着把饭盒换了回来。","We laughed and swapped our boxes back."]
  ],questions:[["What surprised the narrator?",["菜都是辣的","饭盒是空的","午饭不见了"],0,0],["Why did they mix up the lunches?",["名字一样","菜一样","饭盒一样"],2,2]]},
  {id:"story-loststop",title:"One stop too far",stamp:"站",lines:[
   ["我在地铁上看书，看得太认真，坐过了一站。","I was so absorbed in my book on the metro that I missed my stop."],
   ["下车以后，我决定走回去。","After getting off I decided to walk back."],
   ["没想到路上有一家小书店。","To my surprise there was a small bookshop on the way."],
   ["等我走到家，包里又多了两本书。","By the time I got home I had two more books in my bag."]
  ],questions:[["What distracted the passenger?",["睡着了","接电话","看书太认真"],2,0],["How did the passenger get back?",["坐出租车","走路","骑车"],1,1]]},
  {id:"story-classpic",title:"A place in the picture",stamp:"照",lines:[
   ["毕业那天，老师一直忙着给大家拍照。","On graduation day our teacher was busy taking pictures of everyone."],
   ["回家以后，我发现每张照片里都没有老师。","Back home I realised the teacher wasn’t in any of them."],
   ["第二天，我们又回到学校。","The next day we went back to school."],
   ["这次我们请校长拍照，让老师站在中间。","This time we asked the principal to take the photo and put our teacher in the middle."]
  ],questions:[["Who was missing from the first photos?",["老师","同学","家长"],0,1],["Who took the new picture?",["学生","老师","校长"],2,3]]},
  {id:"story-quietday",title:"A day without a phone",stamp:"路",lines:[
   ["出门以后，我才发现手机忘在家里了。","Only after leaving did I realise I’d forgotten my phone."],
   ["没有地图，我只好向路人问路。","Without a map I had to ask someone for directions."],
   ["一位老人不但告诉我怎么走，还陪我走了一段。","An older man gave directions and even walked part of the way with me."],
   ["那天我没有迷路，还认识了一位新朋友。","I didn’t get lost that day and even made a new friend."]
  ],questions:[["Why did I need directions?",["车坏了","没带手机","路封了"],1,0],["What else did the older man do?",["陪我走了一段","借给我手机","给我买票"],0,2]]},
 ],
 // HSK 4
 [
  {id:"story-bench",title:"The bench by the gate",stamp:"椅",lines:[
   ["小区门口的长椅坏了，物业打算把它搬走。","The bench at the entrance to our complex broke and management planned to remove it."],
   ["一位居民提出，很多老人买菜回来都要在这里休息。","A resident pointed out that many older shoppers rested there on their way home."],
   ["于是，大家商量着把长椅修好了。","So everyone worked out how to repair it."],
   ["他们还在旁边添了一把椅子，方便陪老人聊天的人坐。","They added another seat for anyone who wanted to sit and chat with them."]
  ],questions:[["Why was the bench worth keeping?",["老人需要休息","长椅很贵","门口需要装饰"],0,1],["Who was the extra seat for?",["送货员","物业经理","陪老人聊天的人"],2,3]]},
  {id:"story-interview",title:"The last question",stamp:"问",lines:[
   ["面试结束前，经理问我还有什么问题。","Before the interview ended the manager asked if I had any questions."],
   ["我没有问工资，而是问新员工犯了错怎么办。","Instead of asking about pay I asked what happens when new employees make mistakes."],
   ["经理想了想，说起了自己刚参加工作时的一次失误。","The manager paused and described a mistake he made early in his career."],
   ["听完他的经历，我反而不紧张了。","Hearing his experience put me at ease."]
  ],questions:[["What did the applicant ask about?",["工资多少","犯错后怎么办","何时放假"],1,1],["What eased the tension?",["经理的亲身经历","一杯茶","录用通知"],0,2]]},
  {id:"story-dinner",title:"Dinner at seven",stamp:"晚",lines:[
   ["父亲总说外面的饭没有家里的好吃。","Father always said meals out never tasted as good as meals at home."],
   ["生日那天，我们特意请他去了一家很有名的饭店。","For his birthday we took him to a famous restaurant."],
   ["他尝了几口，突然问服务员能不能把剩下的菜带走。","After a few bites he asked if he could take the rest home."],
   ["原来母亲加班，他想等她回来一起吃。","Mother was working late and he wanted to wait and eat with her."]
  ],questions:[["What were they celebrating?",["父母的结婚纪念日","母亲升职","父亲的生日"],2,1],["Why did Father want to take the food home?",["菜太咸","想和母亲一起吃","饭店要关门"],1,3]]},
  {id:"story-delivery",title:"A parcel for yesterday",stamp:"寄",lines:[
   ["我订的礼物比预计的晚到了一天。","The gift I ordered arrived a day later than expected."],
   ["我正准备投诉，却发现包裹里多了一封手写的信。","I was about to complain when I found an extra handwritten letter in the parcel."],
   ["店主解释说，他发现杯子有一道裂纹，临时换了一个。","The seller explained that he had spotted a crack in the cup and replaced it at the last minute."],
   ["我放下电话，给他写了一句谢谢。","I put the phone down and sent him a thank-you message."]
  ],questions:[["What caused the delay?",["地址写错了","店主换了杯子","顾客改了订单"],1,2],["How did the buyer respond in the end?",["表示感谢","要求退款","投诉店主"],0,3]]},
  {id:"story-stage",title:"Behind the curtain",stamp:"戏",lines:[
   ["演出前十分钟，负责开场的同学突然失去了声音。","Ten minutes before the show the student opening it suddenly lost her voice."],
   ["我在后台把她的台词读了一遍。","Backstage I read through her lines once."],
   ["她站在台上做动作，我躲在幕布后面替她说话。","She acted onstage while I spoke her lines behind the curtain."],
   ["演出结束时，她拉着我一起向观众鞠躬。","At the end she pulled me out to bow with her."]
  ],questions:[["What nearly stopped the opening?",["幕布坏了","观众没来","演员说不出话了"],2,0],["How did they share the role?",["两人一起唱歌","一人表演一人配音","轮流上台表演"],1,2]]},
  {id:"story-factory",title:"A different measure",stamp:"厂",lines:[
   ["工厂以前只奖励完成任务最快的小组。","The factory used to reward only the fastest team."],
   ["结果，大家为了赶时间，常常忽略细节。","In the rush people often overlooked details."],
   ["后来，厂长把顾客的评价也算进了成绩。","Later the director included customer feedback in the scores."],
   ["虽然生产速度稍微慢了一点，退货却明显减少了。","Production slowed slightly but returns dropped noticeably."]
  ],questions:[["What did the original reward encourage?",["速度","创新","合作"],0,0],["What improved after the change?",["生产加快","价格降低","退货减少"],2,3]]},
 ],
 // HSK 5
 [
  {id:"story-silence",title:"A minute of silence",stamp:"静",lines:[
   ["讨论会上，主持人要求大家先保持一分钟的沉默。","At the discussion the host asked everyone to spend the first minute in silence."],
   ["与其急着回应别人，不如先把自己的判断写下来。","Rather than rushing to respond to others we were to write down our own views first."],
   ["等到意见公开时，平时很少发言的同事竟提出了三种方案。","When we shared our views a usually quiet colleague offered three proposals."],
   ["那一分钟并没有耽误讨论，反倒改变了谁能参与讨论。","That minute didn’t delay the discussion. It changed who could take part."]
  ],questions:[["What should participants do before responding?",["阅读别人的意见","选出代表","写下自己的判断"],2,1],["What was the main benefit of the silence?",["会议提前结束","更多人有机会表达","所有人意见一致"],1,3]]},
  {id:"story-seed",title:"Seeds on loan",stamp:"种",lines:[
   ["社区图书馆新设了一排抽屉，里面装的不是卡片，而是种子。","The community library installed drawers filled with seeds instead of cards."],
   ["读者可以免费领取，收获后再留下一小部分种子供别人使用。","Readers can take seeds for free and leave some of their harvest’s seeds for others."],
   ["由于气候和经验各不相同，图书馆并不规定归还的数量。","Because climates and experience vary the library doesn’t set a return quota."],
   ["倒是抽屉旁那本记录失败经验的册子，渐渐成了最受欢迎的读物。","A notebook of failed attempts beside the drawers gradually became the most popular read."]
  ],questions:[["Why is there no fixed return quota?",["种植条件和经验不同","种子太便宜","没有人愿意归还"],0,2],["What attracted the most readers?",["新品种目录","借阅规定","失败经验记录"],2,3]]},
  {id:"story-subtitles",title:"The missing pause",stamp:"译",lines:[
   ["给一部纪录片配字幕时，我习惯把重复的词删掉。","When subtitling a documentary I routinely removed repeated words."],
   ["一位老人谈到故乡时，连续说了三次“那条河”。","While recalling his hometown an older man said “that river” three times in succession."],
   ["导演提醒我，老人并非在寻找合适的词，而是在努力控制情绪。","The director pointed out that he was trying to contain his emotions, not searching for words."],
   ["我保留了那三次重复，也给每次停顿留出了时间。","I kept all three repetitions and allowed time for each pause."]
  ],questions:[["How did the director interpret the repetition?",["他没听清问题","他在控制情绪","他忘了河的名字"],1,2],["What did the editor ultimately keep?",["重复和停顿","最后一个词","导演的解释"],0,3]]},
  {id:"story-museum",title:"Beyond the label",stamp:"展",lines:[
   ["展览开幕前，策划人把每件展品的说明缩短到五十个字以内。","Before the exhibition opened the curator shortened each description to at most fifty characters."],
   ["他担心观众把时间全花在阅读上，反而忽略眼前的实物。","He worried that visitors would spend all their time reading and overlook the objects."],
   ["为了满足希望深入了解的观众，出口处另备了详细的资料。","Detailed information was also available at the exit for visitors who wanted to learn more."],
   ["几周后，工作人员发现，观众在展品前停留的时间比以前更长了。","Weeks later staff noticed visitors were spending longer in front of the exhibits."]
  ],questions:[["What was the curator trying to encourage?",["仔细观察展品","尽快离开展厅","记住所有说明"],0,1],["Where could visitors find more detail?",["售票处","展品背面","出口处"],2,2]]},
  {id:"story-applause",title:"The empty front row",stamp:"座",lines:[
   ["剧场第一排的票价最低，却总有几个座位卖不出去。","The theatre’s front row was cheapest yet several seats always went unsold."],
   ["经理亲自坐了一晚，才发现从那个角度根本看不清字幕。","The manager spent an evening there and realised the subtitles were unreadable from that angle."],
   ["他没有继续降价，而是在舞台两侧增加了字幕屏。","Instead of cutting prices again he added subtitle screens on both sides of the stage."],
   ["下一轮演出还没开始，第一排就已经售完了。","The front row sold out before the next run even began."]
  ],questions:[["Why did the lower price fail to attract buyers?",["听不见声音","看不清字幕","座位太窄"],1,1],["How was the issue resolved?",["增加字幕屏","取消第一排","再次降价"],0,2]]},
  {id:"story-archive",title:"An unfinished recipe",stamp:"味",lines:[
   ["整理外婆留下的菜谱时，我发现每道菜都缺少一个关键的数字。","Going through Grandma’s recipes I found a key number missing from every dish."],
   ["无论是盐还是糖，她都只写了“适量”。","For salt and sugar alike she simply wrote “as needed”."],
   ["我请几位亲戚分别按记忆做了一遍，味道居然各不相同。","I asked several relatives to cook from memory and each version tasted different."],
   ["后来，我把这些不同的做法都记了下来，没再试图选出唯一的答案。","I recorded all the different methods and stopped trying to pick one definitive answer."]
  ],questions:[["What was missing from the recipes?",["菜的名称","亲戚的名字","调料的具体用量"],2,1],["How did the narrator handle the differences?",["只保留最甜的","全部记录下来","重新规定用量"],1,3]]},
 ],
];
