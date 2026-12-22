// One original speaking exercise for each numbered topic, in the order printed.
// The bracket marks the part the learner can change without losing the pattern.
const topics = [
`量词|Count with a measure word between the number and noun.|我要买[两]张门票。|I want to buy two tickets.|三|three
方位词|Put the position after the place or object.|猫在桌子[下面]。|The cat is under the table.|上面|on top
时间|Put time before the action.|我们[明天]见。|We'll meet tomorrow.|周五|Friday
代词|Use 们 for a group of people.|[他们]是我的朋友。|They are my friends.|你们|you all
吗 / 疑问词|Add 吗 to ask a yes or no question. Leave it out with 什么 or 谁.|你喜欢[喝茶]吗？|Do you like drinking tea?|看电影|watching films
很 + 形容词|很 can link the subject to a description.|今天很[热]。|It's hot today.|冷|cold
主语 + 动词 + 宾语|Name the person, then the action, then the object.|我喝[茶]。|I drink tea.|水|water
副词 + 动词|Put the adverb right before the action.|我[常常]看书。|I often read.|每天都|every day
动词 + 动词|The second action explains the purpose of going.|我们一起去[买票]吧。|Let's go buy tickets together.|吃饭|have a meal
动词 + 补语|Add a result after the action to say what it achieved.|你听[懂]了吗？|Did you understand what you heard?|清楚|clearly
时间 + 地点 + 动作|Say when and where before saying what happens.|明天我们在[学校]见。|We'll meet at school tomorrow.|车站|the station
了|Place 了 after an action to mark completion, or at the end for a new situation.|我买了[两]张票。|I bought two tickets.|四|four
在|在 before a place tells where. Before a verb it can show an action in progress.|她在[看书]。|She is reading.|做饭|cooking
从…到…|Mark the starting point with 从 and the destination with 到.|从这里到[车站]有多远？|How far is it from here to the station?|学校|school
不 / 没有|Use 不 for a decision or habit. 没 or 没有 denies a past action.|我昨天没[喝咖啡]。|I didn't drink coffee yesterday.|看电视|watch TV
也 / 还|也 adds a similar fact. 还 can add something more or signal continuation.|我也喜欢[这首歌]。|I like this song too.|这本书|this book
想 / 要|想 makes a wish softer. 要 can sound more definite.|我[想]喝一杯茶。|I'd like a cup of tea.|要|want
或者 / 还是|Offer alternatives with 还是 in a question and 或者 in a statement.|你喝茶还是喝[咖啡]？|Will you have tea or coffee?|水|water
的 / 地 / 得|的 links a description to a noun, 地 describes an action, 得 introduces how it went.|她唱得很[好]。|She sings very well.|认真|earnestly
会 / 可以 / 能|会 can describe a learned skill, 可以 permission, and 能 practical ability.|你会[游泳]吗？|Can you swim?|开车|drive`,
`越…越…|Connect two changes that develop together.|我越听越[喜欢]。|The more I listen, the more I like it.|想哭|want to cry
越来越…|Describe a gradual change.|天气越来越[冷]了。|It's getting colder and colder.|热|hotter
一边…一边…|Two actions happen at the same time.|我一边做饭，一边[听歌]。|I listen to songs while I cook.|唱歌|sing
又…又…|Give two qualities of the same thing.|这家店又便宜又[好吃]。|This place has cheap and delicious food.|干净|clean
被|Put the affected thing first and the person causing the result after 被.|蛋糕被[弟弟]吃了。|My little brother ate the cake.|妹妹|little sister
把|Move a specific object before the verb, then give the result or destination.|请把门[关上]。|Please close the door.|打开|open
…的时候|Give the situation first, then what happens in it.|我累的时候喜欢[听歌]。|When I'm tired I like listening to music.|散步|walking
和…一样|Compare two things with a shared quality.|我和[姐姐]一样高。|I'm as tall as my older sister.|哥哥|older brother
不仅…而且…|Add a second point that builds on the first.|她不仅会唱歌，而且会[跳舞]。|She can sing and also dance.|弹琴|play an instrument
不管…都…|Keep the same outcome across possible situations.|不管多忙，我都要[运动]。|However busy I am, I'll exercise.|学习|study
一…就…|The next action happens as soon as the first one does.|我一到家就[洗澡]。|I shower as soon as I get home.|做饭|cook
跟|Name a companion before the action.|我跟[朋友]去看电影。|I'm seeing a film with a friend.|同学|a classmate
着|Show a continuing state after the verb.|门[开]着。|The door is open.|关|shut
到|Add 到 after an action to indicate a successful result.|我找到了[钥匙]。|I found the keys.|手机|phone
完|Place 完 after a verb to mark finishing it.|我写完[作业]了。|I finished writing my homework.|报告|report
因为…所以…|State the reason first and the consequence second.|因为下雨，所以我们[没去]。|We didn't go because it rained.|迟到了|were late
要么…要么…|Lay out two alternatives.|要么坐车，要么[走路]。|Either ride or walk.|骑车|cycle
比|Put the comparison after 比 and before the adjective.|今天比昨天[热]。|Today is hotter than yesterday.|冷|colder
先…再…|Give the actions in order.|我们先买票，再[吃饭]。|Let's buy tickets first, then eat.|喝茶|have tea
每…都…|Express a repeated routine.|我每个周末都[游泳]。|I swim every weekend.|爬山|hike`,
`就|Put 就 before the action to emphasize that it happens early.|我[六点]就起床了。|I was up as early as six.|五点|five
对…感兴趣|Introduce the subject of someone's interest with 对.|我对[音乐]很感兴趣。|I'm very interested in music.|历史|history
…以后|Describe what happens after an event.|下班以后我去[跑步]。|I go running after work.|买菜|buy groceries
不是…就是…|Name two likely alternatives.|他周末不是看书，就是[爬山]。|At weekends he either reads or hikes.|游泳|swims
不仅…还…|Add a further ability or action.|他不仅会写诗，还会[画画]。|He writes poetry and can also paint.|作曲|compose music
可是…却…|Use 却 before a result that goes against expectations.|我很累，可是却[睡不着]。|I'm tired but can't fall asleep.|不想睡|don't want to sleep
…极了|Add 极了 after an adjective for emphasis.|我今天[开心]极了。|I'm incredibly happy today.|累|tired
就要…了|Announce something about to happen.|火车就要[开]了。|The train is about to leave.|到站|arrive
和…交朋友|Use 和 to name a potential friend.|我想和[你]交朋友。|I'd like to be friends with you.|她|her
和…绝交|Name the person someone is cutting ties with.|他和[小李]绝交了。|He broke off his friendship with Xiao Li.|小王|Xiao Wang
动词 + 得|Place the evaluation after 得.|她跑得很[快]。|She runs very fast.|慢|slowly
…一下|Make a request sound brief and light.|请[等]一下。|Please wait a moment.|看|look
把…当成…|Say what role someone has in your eyes.|我把他当成[朋友]。|I think of him as a friend.|家人|family
看上去像…|Describe what something resembles.|那朵云看上去像[一只猫]。|That cloud looks like a cat.|一艘船|a boat
要是…就…|Imagine a condition and give a response.|要是下雨，我们就[回家]。|If it rains, we'll go home.|坐车|take a ride
对…有影响|Use 对 to name what is affected.|睡眠对[记忆力]有影响。|Sleep affects memory.|心情|mood
对…来说|Frame the sentence from someone's viewpoint.|对我来说，[健康]最重要。|Health matters most to me.|家人|family
除了…还…|Keep the first item and add another.|除了茶，我还喜欢[咖啡]。|Besides tea I also like coffee.|牛奶|milk
为了…|Lead with the goal behind an action.|为了[省钱]，我每天走路上班。|I walk to work to save money.|锻炼身体|get exercise
不是…而是…|Correct the first idea with the second.|我不是生气，而是[担心]。|I'm worried, not angry.|有点累|a little tired`,
`只要…就…|Give a condition sufficient for an outcome.|只要你来，我就[开心]。|As long as you come, I'll be happy.|放心|feel relieved
虽然…但是…|Acknowledge one fact before contrasting it with another.|虽然很累，但是我很[开心]。|Although I'm tired, I'm happy.|满足|content
在…的…下|Describe the circumstances that made an outcome possible.|在[老师]的帮助下，我进步了。|With my teacher's help, I improved.|朋友|a friend
…不重要，重要的是…|Move attention to what really matters.|输赢不重要，重要的是[开心]。|Winning or losing matters less than having fun.|参与|taking part
什么…都…|Cover every option with 什么 and 都.|我什么水果都[喜欢]。|I like every kind of fruit.|爱吃|enjoy eating
…什么就…什么|Match one choice with another.|你[吃]什么，我就[吃]什么。|I'll eat whatever you eat.|喝|drink
向…学习|Use 向 to introduce a person to learn from.|我想向[你]学习。|I want to learn from you.|他|him
没想到…|Introduce an unexpected outcome.|没想到你也喜欢[京剧]。|I didn't expect you to like Beijing opera too.|摇滚乐|rock music
除了…都…|With 都, the first item can be the exception.|除了[小王]，大家都到了。|Everyone except Xiao Wang has arrived.|小李|Xiao Li
宁愿…也不…|Choose one option despite a disadvantage.|我宁愿[走路]，也不想等车。|I'd rather walk than wait for a bus.|骑车|cycle
就算…也…|Keep the decision even under a hypothetical difficulty.|就算下雨，我也要[出门]。|Even if it rains I'll go out.|跑步|run
即使…也…|Show that a condition won't change the result.|即使失败，我也会[再试一次]。|Even if I fail I'll try again.|继续努力|keep working hard
难道…吗|Ask a rhetorical question that expresses surprise.|难道你[忘了]吗？|Could you really have forgotten?|不知道|didn't know
一旦…就…|Give a consequence triggered by an event.|一旦决定了，就别[后悔]。|Once you've decided, don't regret it.|犹豫|hesitate
随着…|Connect an outcome to a gradual change.|随着时间的推移，我越来越[自信]。|With time I'm becoming more confident.|独立|independent
连…都…|Choose an unexpected example for emphasis.|连[小孩子]都知道。|Even children know.|我|I
虽然…却…|Signal an unexpected contrast with 却.|虽然很晚了，他却还在[工作]。|Although it's late he's still working.|看书|reading
和…保持联系|Name the person you stay in touch with.|我一直和[同学]保持联系。|I keep in touch with my classmates.|老师|my teacher
…之一|Select one from a group.|这是我最喜欢的[电影]之一。|This is one of my favorite films.|小说|novels
既不…也不…|Reject two descriptions in parallel.|这里既不冷，也不[热]。|It's neither cold nor hot here.|潮湿|humid`,
`到…为止|State the limit in time.|到目前为止，一切都很[顺利]。|So far everything has gone smoothly.|正常|normal
对…而言|Signal whose perspective is being described.|对[我]而言，时间最宝贵。|To me, time is most precious.|她|her
一方面…另一方面…|Present two sides of a decision.|一方面我想去，另一方面我又怕[花钱]。|I want to go, but I'm also worried about spending money.|迟到|arriving late
时而…时而…|Describe two alternating states.|她时而微笑，时而[沉默]。|She alternates between smiling and falling silent.|叹气|sighing
尽管…还是…|An obstacle fails to prevent the outcome.|尽管很忙，他还是来了[两次]。|Despite being busy, he came twice.|三次|three times
既然…就…|Draw a decision from an accepted fact.|既然来了，就[坐一会儿]吧。|Since you're here, sit for a while.|喝杯茶|have some tea
只有…才…|State a necessary condition for a result.|只有坚持，才能[进步]。|Only by persisting can we improve.|成功|succeed
不论…都…|An outcome stays true across different conditions.|不论去哪里，我都会[想你]。|Wherever I go I'll think of you.|写日记|keep a diary
不管…反正…|Make your position clear regardless of others.|不管别人怎么说，反正我[相信你]。|Whatever others say, I believe you.|支持你|support you
受…爱戴|Introduce those who hold someone in affection and respect.|这位老师深受[学生]爱戴。|This teacher is dearly loved by the students.|家长|parents
跟…相比|Set a reference point before making a comparison.|跟去年相比，今年[暖和]多了。|Compared with last year, it's much warmer this year.|凉快|cooler
受…影响|Name an influence before its result.|受[父亲]的影响，我爱上了摄影。|My father's influence made me love photography.|朋友|a friend
自从…就…|Mark when a new habit began.|自从搬家以后，我就每天[跑步]。|Since moving, I've been running daily.|早起|getting up early
从…的角度来看|Consider a situation from another viewpoint.|从[孩子]的角度来看，这很有趣。|From a child's point of view, this is fascinating.|游客|a tourist
由于…|Introduce the cause, often in a formal explanation.|由于[大雾]，航班取消了。|The flight was canceled because of dense fog.|暴雨|heavy rain
首先…其次…最后…|Organize three points in order.|首先听，其次读，最后[写]。|First listen, then read, finally write.|说|speak
被称为…|Introduce a widely used name.|[杭州]被称为人间天堂。|Hangzhou is called a paradise on earth.|苏州|Suzhou
向…推荐…|Put the recipient after 向 and the suggestion after 推荐.|我向[同事]推荐了这本书。|I recommended this book to a colleague.|朋友|a friend
在…程度上|Qualify how much you agree.|在[一定]程度上，我同意你的看法。|To some extent, I agree with you.|很大|a great extent
不过是…罢了|Downplay something as merely one possibility.|这不过是个[玩笑]罢了。|It's just a joke.|误会|misunderstanding`
];

export const grammar = topics.map((block, i) => block.split("\n").map((line, index) => {
  const [word, meaning, frame, en, swap, gloss] = line.split("|");
  const n = String(index + 1);
  const zh = frame.replace(/[\[\]]/g, "");
  const change = frame.replace(/\[.+?\]/g, swap);
  const page = i === 0 ? [104,106,107,109,110,111,111,112,112,113,113,114,115,116,117,118,119,120,121,122][index]
    : [0,146,189,192,204][i] + Math.floor((index + (i === 2 ? 1 : 0)) / 2);
  return { id: `g${i+1}-${n}`, level:i+1, n, page, word, meaning, py:"", examples:[[zh,en]], swap, gloss, change, frame };
}));
