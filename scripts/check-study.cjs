// No browser or account needed. Compile the actual TypeScript lesson functions in memory.
const assert=require("node:assert/strict");
const ts=require("typescript");
const fs=require("node:fs");
require.extensions[".ts"]=(mod,name)=>{
 const compilerOptions={module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true};
 mod._compile(ts.transpileModule(fs.readFileSync(name,"utf8"),{compilerOptions}).outputText,name);
};
const {books,routes,rate,hasTarget,remix,initial,parseProgress,recognized,find}=require("../app/study.ts");
const {grammar}=require("../app/grammar.ts");
const {studied,distinct,deal,modes,sizes,gloss,tones,combine}=require("../app/deck.ts");
assert.deepEqual(books.map(w=>w.length),[501,766,962,1005,1066]);
assert.deepEqual(books.map(rows=>rows.flatMap(w=>w.examples).length),[534,863,1085,1123,1222]);
const entries=books.flat();
{
 const {language,lessons,chineseFor,readSteps}=require("../app/interface.ts");
 assert.deepEqual(readSteps("bad"),[0,0]);
 assert.deepEqual(readSteps("[2,5]"),[2,5]);
 assert.deepEqual(readSteps("[1000,0]"),[0,0]);
 for(const key of lessons.flat())assert.match(chineseFor(key),/[一-鿿]/,key);
 const beginner=language(1,[0,0]);
 assert.equal(beginner("Listen"),"Listen · 听");
 assert.equal(beginner("Continue"),"Continue");
 assert.equal(language(1,[4,0])("Continue"),"Continue · 继续");
 assert.equal(language(2,[0,0])("Continue"),"继续 · Continue");
 assert.equal(language(3,[0,0])("Day-end exam"),"晚间测验 · Day-end exam");
 for(const n of [4,5]){
   const ui=language(n,[0,0]);
   for(const label of ["Words","Reading","Listening","Patterns","Games","Day-end exam","Check translation","Show reply",
    ...modes.flatMap(m=>[m.title,m.hint,m.task]),...grammar.slice(2).flat().map(g=>g.meaning)]){
     assert.match(ui(label),/[一-鿿]/,label);
     assert.ok(!ui(label).includes(label),label);
   }
   assert.equal(ui("我喜欢喝茶。"),"我喜欢喝茶。");
 }
 console.log("PASS interface progression, 32 instruction cards, navigation, games and grammar prompts");
}
{
 const {paper,coverage,finishExam,validPassage,dictation,matches,divergence,prompt}=require("../app/exam.ts");
 const {validExam}=require("../app/api/tutor/exam.ts");
 const t=new Date(2026,11,30,21).getTime();
 assert.equal(paper(initial,t),undefined);
 const love=entries[0];
 assert.ok(matches("我 爱 你！","我爱你。"));
 assert.ok(!matches("我不爱你","我爱你"));
 assert.equal(divergence("我不爱你","我爱你").next,"爱");
 assert.deepEqual(dictation(love,"爱","ai3").pitch,{tone:4,choice:3,slot:0});
 assert.equal(dictation(love,"爱","ai4").sound,true);
 assert.equal(dictation(love,"爱","ai").sound,false);
 for(const w of entries){
   const r=dictation(w,w.word,w.py);
   assert.ok(r.written&&r.sound,w.id);
 }
 const items=[...entries.slice(0,11),...entries.slice(-3),...grammar.flat().slice(0,3),grammar[4][19]];
 const marks=Object.fromEntries(items.map(w=>[w.id,recognized(t)]));
 let progress={...initial,marks};
 const seen=new Set();
 while(coverage(progress).left.length){
   const sheet=paper(progress,t);
   assert.ok(validPassage(sheet.story));
   assert.ok(sheet.batch.length>0&&sheet.batch.length<=5);
   for(const w of sheet.batch){assert.ok(!seen.has(w.id));seen.add(w.id)}
   const attempts=[{id:sheet.batch[0].id,skill:"sound",result:"miss",source:"Exam"}];
   progress=parseProgress(JSON.stringify(finishExam(progress,sheet,attempts,t)));
   assert.equal(progress.memory.events.at(-1).source,"Exam");
   assert.equal(progress.log["exam-day-2026-12-30"],t);
 }
 assert.equal(seen.size,items.length);
 assert.deepEqual(progress.marks,marks);
 const next=paper(progress,t);
 assert.equal(coverage(finishExam(progress,next,[],t)).left.length,items.length-next.batch.length);
 const newWord=entries[17];
 const added={...progress,marks:{...marks,[newWord.id]:recognized(t)}};
 assert.deepEqual(paper(added,t).batch,[newWord]);
 assert.ok(validExam({kind:"exam",ids:["1-1","g1-1"]}));
 assert.ok(!validExam({kind:"exam",ids:["missing"]}));
 assert.ok(!validExam({kind:"exam",ids:["1-1","1-1"]}));
 assert.ok(!validExam({kind:"translation",passage:next.story,line:"爱".repeat(351)}));
 for(const rule of grammar.flat()){
   const passage=prompt(rule,0);
   assert.ok(validExam({kind:"translation",passage,line:passage.zh,pattern:rule.id}),rule.id);
 }
 console.log("PASS day-end exam, cumulative coverage, tone corrections, 100 patterns and backup");
}
{
 const {activity,nextStudyChange}=require("../app/activity.ts");
 const noon=new Date(2027,0,2,12).getTime();
 const evening=new Date(2027,0,2,18).getTime();
 assert.equal(nextStudyChange(initial,noon),evening);
 assert.equal(nextStudyChange(initial,evening),new Date(2027,0,3).getTime());
 const scheduled={...initial,marks:{"1-1":recognized(noon+2000)}};
 assert.equal(nextStudyChange(scheduled,noon),noon+2000);
 assert.equal(nextStudyChange(scheduled,noon+2000),evening);
 assert.equal(nextStudyChange({...scheduled,log:{"recall-1-1":noon-86400000+500}},noon),noon+500);
 assert.equal(nextStudyChange({...scheduled,memory:{events:[{id:"1-1",at:noon-599000,result:"clear"}]}},noon),noon+1000);
 const log={"learn-2026-12-31":1,"review-2027-1-1":2,"read-2027-1-1":3,"bloom-1-4":4};
 assert.equal(activity({},noon).streak,0);
 const a=activity(log,noon);
 assert.deepEqual(a.week.map(d=>d.count),[0,0,0,0,1,2,0]);
 assert.equal(a.days,2);
 assert.equal(a.streak,2);
 assert.equal(activity({...log,"read-2027-1-2":5},noon).streak,3);
 assert.equal(activity(log,new Date(2027,0,3,1).getTime()).streak,0);
 console.log("PASS study streak, week, new year and daily activity scope");
}
{
 const {paper,finishExam}=require("../app/exam.ts");
 const {checkpoint,resumeExam}=require("../app/exam-resume.ts");
 const stamp=Date.now()-100;
 const p={...initial,marks:{"1-1":recognized(stamp),"g1-1":recognized(stamp)}};
 const sheet=paper(p,stamp);
 const store=new Map();
 global.sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const marks=[{result:"self",note:"sensitive feedback",attempts:[]},
   {result:"miss",note:"ài",attempts:[{id:"1-1",skill:"meaning",result:"clear"},{id:"1-1",skill:"tone",result:"miss",tone:4,choice:3,slot:0}]}];
 checkpoint({sheet,marks});
 const raw=store.get("kaikou.exam.v1");
 assert.ok(!raw.includes("sensitive feedback"));
 const saved=resumeExam(p,s=>s);
 assert.deepEqual(saved.sheet,sheet);
 assert.equal(saved.marks[1].attempts[1].choice,3);
 assert.equal(resumeExam(finishExam(p,sheet,[],stamp),s=>s),undefined);
 store.set("kaikou.exam.v1",raw.replace("1-1","invalid"));
 assert.equal(resumeExam(p,s=>s),undefined);
 checkpoint();
 assert.equal(store.size,0);
 delete global.sessionStorage;
 console.log("PASS interrupted exam, private feedback, invalid and already completed papers");
}
{
 const {compact,plain,pieces,validLine,validReview,localCheck,gardenStatus,gardenLog,chooseFocus,pickFromLine,searchBank}=require("../app/garden.ts");
 for(const w of entries)for(const [raw] of w.examples){
   const line=plain(raw);
   assert.ok(validLine(line)&&hasTarget(w,line),w.id);
   assert.equal(pieces(line,w).join(""),compact(line),w.id);
   const feedback=localCheck(w,compact(line));
   assert.equal(feedback?.verdict,"natural",w.id);
   assert.ok(validReview(feedback,w,line),w.id);
 }
 const drink=entries.find(w=>w.word==="喝"),tea=entries.find(w=>w.word==="茶");
 const correction=localCheck(drink,"我茶喝");
 assert.equal(correction.verdict,"repair");
 assert.equal(correction.model,"我喝茶。");
 assert.equal(localCheck(drink,correction.model).verdict,"natural");
 assert.equal(localCheck(drink,"她喜欢喝咖啡吗？").english,"Does she like drinking coffee?");
 assert.equal(localCheck(drink,"我们上周刚喝过"),undefined);
 const have=entries.find(w=>w.word==="有");
 assert.equal(localCheck(have,"我不有钱").model,"我没有钱。");
 assert.equal(localCheck(have,"我没有钱").verdict,"natural");
 assert.ok(searchBank(entries,"he").slice(0,12).includes(drink));
 assert.equal(localCheck(drink,"我吃苹果"),undefined);
 assert.ok(!validReview({...correction,model:"我茶喝。"},drink,"我茶喝"));
 assert.ok(!validReview({...correction,verdict:"natural"},drink,"我茶喝"));
 assert.ok(!validReview({...correction,model:"我种茶。"},drink,"我茶喝"));
 assert.ok(!validReview(null,drink,"我茶喝"));
 assert.ok(!validLine("abc")&&!validLine("茶".repeat(101)));
 const pool=[drink,tea];
 assert.equal(pickFromLine(pool,"我喝茶",new Set([tea.id])),drink);
 let log=gardenLog({},drink.id,"miss",1000);
 assert.equal(gardenStatus(log,drink.id).bloom,0);
 log=gardenLog(log,drink.id,"repair",2000);
 assert.equal(gardenStatus(log,drink.id).review,true);
 assert.equal(gardenStatus(gardenLog(log,drink.id,"clear",3000),drink.id).review,true);
 assert.equal(chooseFocus(pool,log,3000,new Set()),tea);
 assert.equal(chooseFocus(pool,log,602000,new Set()),drink);
 assert.equal(chooseFocus(pool,log,602000,new Set([drink.id])),tea);
 log=gardenLog(log,drink.id,"clear",700000);
 assert.equal(gardenStatus(log,drink.id).review,false);
 assert.deepEqual(parseProgress(JSON.stringify({...initial,marks:{[drink.id]:recognized(500)},log:{...log,["tend-"+tea.id]:1}})).log,log);
 console.log("PASS Sentence garden book coverage, repairs, validation, review timing and backup");
}
{
 const {shift,assess}=require("../app/orders.ts");
 for(const level of [0,1,2,3,4,6,9,100]){
   const cards=distinct(entries.slice(0,30)).slice(0,sizes[level]??8);
   const tickets=shift(cards,level);
   assert.equal(tickets.length,cards.length);
   assert.equal(tickets.at(-1).translate,true);
   assert.deepEqual(new Set(tickets.flatMap(t=>t.words)),new Set(cards));
   assert.equal(Math.max(...tickets.map(t=>t.words.length)),Math.min(4,2+Math.floor(level/3)));
 }
 const [a,b]=entries, history=new Map();
 const ticket={words:[a,a,b],translate:true};
 const miss=assess(ticket,[a,b,b],false,history);
 assert.equal(miss.correct,false);
 assert.deepEqual(miss.attempts.map(t=>t.result),["miss","clear"]);
 assert.deepEqual(assess(ticket,ticket.words,false,history),{attempts:[],correct:true});
 assert.equal(assess({...ticket,retry:true},ticket.words,false,new Map()).attempts.length,0);
 assert.deepEqual(assess(ticket,ticket.words,true,new Map()).attempts.map(t=>t.result),["hint","hint"]);
 console.log("PASS Night orders coverage, doubles, hints and listening history");
}
const {courses,finishRound,dueList}=require("../app/course.ts");
const allParts=courses.flatMap(c=>c.flatMap(pack=>pack.parts));
assert.deepEqual(allParts.flatMap(s=>s.words.map(w=>w.id)).sort(),entries.map(w=>w.id).sort());
assert.equal(new Set(allParts.flatMap(s=>s.rule?[s.rule.id]:[])).size,100);
for(const s of allParts)assert.ok(s.words.length>=2&&s.words.length<=4&&s.line&&s.en);
const {practiceSignal,priority}=require("../app/deck.ts");
const {plan,validExchange,fullReply}=require("../app/lesson-plan.ts");
const busy=indexByWord("忙"),me=indexByWord("我");
function indexByWord(word){return entries.find(w=>w.word===word)}
const history={...initial,marks:{[me.id]:recognized(500),[busy.id]:recognized(100)},log:{["miss-"+busy.id]:700}};
assert.equal(plan(entries,history,1000).word.id,busy.id);
assert.equal(plan(entries,history,1000).challenge,"guided");
assert.equal(plan(entries,initial,1000),undefined);
history.log["recall-"+busy.id]=1100;
assert.equal(plan(entries,history,1200).word.id,me.id);
assert.equal(practiceSignal(busy.id,history.log).needsHelp,false);
history.log["retry-"+busy.id]=1300;
assert.equal(priority([busy,me],history.log,history.marks,1400)[0].id,busy.id);
assert.equal(plan(entries,history,1400).word.id,busy.id);
assert.deepEqual(parseProgress(JSON.stringify(history)).log,history.log);
const exchange={title:"At work",question:"你忙吗？",english:"Are you busy?",reply:["我","很","忙"],meaning:"I'm busy.",tip:"Use 很 before 忙."};
assert.ok(validExchange(exchange,"忙"));
assert.equal(fullReply({...exchange,reply:["我","很","忙","你","呢"],meaning:"I'm busy, and you?"}),"我很忙，你呢？");
assert.equal(fullReply({...exchange,sentence:"我很好。"}),"我很忙。");
assert.equal(fullReply({...exchange,sentence:"我很忙！"}),"我很忙！");
assert.ok(!validExchange(exchange,"好"));
assert.ok(!validExchange({...exchange,reply:["忙","<b>"]},"忙"));
console.log("PASS adaptive plans, targeted exchange, game selection and saved feedback");
const {briefFor,serial,sayings}=require("../app/edition.ts");
const date="2026-12-22";
assert.equal(briefFor(initial,date),undefined);
const lessonSeed={...history,marks:{...history.marks,"g1-5":recognized(1400)},log:{...history.log,["post-1-"+date]:1500,["role-1-"+date]:1510}};
const brief=briefFor(lessonSeed,date);
assert.equal(brief.ids[0],busy.id);
assert.ok(brief.ids.every(id=>lessonSeed.marks[id]));
assert.equal(brief.rule,"g1-5");
assert.ok(sayings[brief.idiom]);
assert.equal(serial("2027-1-1")-serial("2026-12-31"),1);
assert.deepEqual(parseProgress(JSON.stringify(lessonSeed)).log,lessonSeed.log);
console.log("PASS daily issue input scope, grammar, midnight rollover and completion backup");
{
 const {learn}=require("../app/study.ts"),{needs,stats,mergeMemory,freshMemory,guidance,teaching}=require("../app/memory.ts");
 const {picks}=require("../app/focus-round.ts");
 const old={...lessonSeed};delete old.memory;
 let p=parseProgress(JSON.stringify(old));
 assert.deepEqual(p.memory,freshMemory());
 const miss={skill:"tone",source:"Arcade",id:busy.id,result:"miss",tone:2,choice:3,slot:0};
 p=learn(p,10000,miss);
 p=learn(p,10500,{id:busy.id,skill:"meaning",result:"clear",source:"Review"});
 assert.equal(needs(p.memory)[0].skill,"tone");
 assert.equal(picks(p,11000)[0].slot,0);
 assert.match(picks(p,11000)[0].reason,/dipping instead of rising/);
 const {toneError}=require("../app/deck.ts");
 assert.deepEqual(toneError("mang3",busy),{tone:2,choice:3,slot:0});
 assert.deepEqual(toneError("mǎng",busy),{tone:2,choice:3,slot:0});
 assert.equal(toneError("mang",busy),undefined);
 assert.equal(toneError("man3",busy),undefined);
 const contrast=require("../app/memory.ts").toneContrast;
 assert.equal(contrast(p.memory),undefined);
 assert.deepEqual(contrast(learn(p,10800,miss).memory),{expected:2,chosen:3,count:2});
 const {preferredTheme}=require("../app/memory.ts");
 assert.match(preferredTheme({style:"Mystery",stretch:[],support:[]},"rain"),/missing/);
 assert.equal(preferredTheme(undefined,"rain"),"rain");
 const before=p.memory;
 const win={...miss,result:"clear",choice:2};
 p=learn(p,11000,win);
 assert.equal(needs(p.memory)[0].recovering,true);
 p=learn(p,12000,win);
 assert.equal(needs(p.memory).length,1);
 p=learn(p,611000,win);
 assert.equal(needs(p.memory).length,0);
 const reading={skill:"reading",id:"",result:"miss",source:"Story"};
 p=learn(p,612000,reading,reading,reading);
 assert.ok(stats(p.memory).find(x=>x.skill==="reading").support);
 assert.match(teaching(guidance(p.memory,1)),/literal questions/);
 assert.deepEqual(parseProgress(JSON.stringify(p)),p);
 assert.deepEqual(mergeMemory(before,p.memory),p.memory);
 assert.deepEqual(mergeMemory(p.memory,p.memory),p.memory);
 const cleared={...freshMemory(),reset:700000,changed:700000};
 assert.deepEqual(mergeMemory(cleared,p.memory),cleared);
 const stopped={...p,memory:{...p.memory,paused:true}};
 assert.equal(learn(stopped,700000,miss),stopped);
 assert.equal(needs(stopped.memory).length,0);
 assert.equal(picks(stopped,700000).length,0);
 const many=learn(p,800000,...Array(720).fill(miss));
 assert.equal(many.memory.events.length,600);
 assert.deepEqual(mergeMemory(many.memory,many.memory),many.memory);
 const bad={...p,memory:{...p.memory,style:"untrusted",events:[{...p.memory.events[0],raw:"untrusted"},{...miss,id:"unknown",at:1},null]}};
 assert.ok(!JSON.stringify(parseProgress(JSON.stringify(bad))).includes("untrusted"));
 console.log("PASS memory isolation, tone distinctions, delayed recovery, teaching guidance, pause, capped merge, reset and validation");
}
const sample=allParts[2],batch=[...sample.words,sample.rule];
const fresh=finishRound(initial,batch,[],10000,sample);
assert.equal(dueList(fresh,10000).length,batch.length);
const later=finishRound(fresh,batch,[sample.rule.id],20000);
assert.equal(dueList(later,20000).length,0);
assert.deepEqual(dueList(later,620000).map(e=>e.id),[sample.rule.id]);
assert.equal(later.marks[sample.words[0].id].spoken,0);
assert.deepEqual(parseProgress(JSON.stringify(later)),later);
console.log("PASS 433 packs, 1299 segments, full vocabulary and grammar coverage, independent reviews, backup round trip");
assert.equal(new Set(entries.map(w=>w.id)).size,4300);
let swaps=0;
for(const w of entries){
 assert.ok(w.py && w.word && w.meaning && w.examples.length && !JSON.stringify(w).includes("□"),w.id);
 w.examples.forEach(([zh,en],i)=>{
   assert.ok(en && zh && hasTarget(w,zh),w.id+" "+zh);
   const options=remix(w,zh,i).lines;
   if(options.length)swaps++;
   for(const line of options)assert.ok(hasTarget(w,line)&&line!==zh,w.id+" "+zh+" → "+line);
 });
}
assert.equal(entries[0].word,"爱");
assert.equal(find(books[0],"menpiao")[0].id,"1-240");
assert.equal(find(books[0],"#37b")[0].id,"1-37b");
for(const group of grammar){
 assert.equal(group.length,20);
 for (const w of group)assert.ok(w.change && w.change!==w.examples[0][0] && w.meaning && w.gloss,w.id);
}
for(const w of routes.flat()) assert.ok(remix(w,w.examples[0][0],0).lines.length>0,w.id);
let old=recognized(1000);
assert.equal(old.spoken,0);
for(const interval of [1,3,7,14,30,30]){
 const next=rate(old,true,old.due,"今天很好。",0);
 assert.equal(next.due-next.at,interval*86400000);
 old=next;
}
const assisted=rate(old,false,old.due,"今天很好。",0);
assert.equal(assisted.streak,0);assert.equal(assisted.due-assisted.at,600000);
assert.throws(()=>parseProgress(JSON.stringify({...initial,marks:{unknown:assisted}})));
assert.deepEqual(parseProgress(JSON.stringify({...initial,marks:{"1-240":assisted}})).marks["1-240"],assisted);
const oldSave={...initial,marks:{"1-1":assisted,"1-2":recognized(2000),"2-1":recognized(2000),"g1-1":assisted}};
delete oldSave.stamps;delete oldSave.stars;delete oldSave.places;
oldSave.last=["1-240","g2-1","3-1","4-1","5-1"];
const migrated=parseProgress(JSON.stringify(oldSave));
assert.deepEqual(migrated.places.slice(0,2),["1-240","2-1"]);
assert.deepEqual(migrated.stars,{});
assert.deepEqual(migrated.stamps,{});
{
 const {extraLexicon,synthesisText}=require("../app/api/say/readings.ts");
 const sounds=new Map(extraLexicon.split("\n").map(line=>[line[0],line.slice(2).replaceAll(" ","")]));
 assert.equal(sounds.get(synthesisText("行","háng")),"ㄏㄤˊ");
 assert.equal(synthesisText("行","xíng"),"行");
 assert.equal(sounds.get(synthesisText("得","de")),"ㄉㄜ˙");
 assert.equal(sounds.get(synthesisText("得","děi")),"ㄉㄟˇ");
 assert.equal(synthesisText("我还在银行。",""),"我还在银行。");
 assert.equal(synthesisText("我去还钱。",""),"我去"+synthesisText("还","huán")+"钱。");
}
const {numbered}=require("../app/phonetics.ts");
assert.deepEqual(["nǚ","hào","le","yáng","chē"].map(numbered),["nv3","hao4","le5","yang2","che1"]);
const {mail}=require("../app/postcards.ts");
assert.equal(mail.length,5);
const {drills}=require("../app/book-reading.ts");
assert.deepEqual(drills.map(g=>g.length),require("../app/postcards.ts").bookCounts);
const library=[...mail.flat(),...drills.flat()];
assert.deepEqual(mail.map(s=>s.length),[12,12,12,12,12]);
assert.equal(new Set(library.map(l=>l.id)).size,493);
{
 const {challenges,seriesSize,seriesKey,nextSeries,thinking,listening}=require("../app/immersion.ts");
 const {chineseFor}=require("../app/interface.ts");
 const recorded={};
 for(let level=1;level<=5;level++){
   for(const story of mail[level-1].slice(6)){
     for(const label of [story.title,...story.questions.map(q=>q[0])])assert.match(chineseFor(label),/[一-鿿]/,label);
   }
   for(const mode of [...listening,...thinking]){
     const n=seriesSize(mode,level);
     for(let i=0;i<(n===1?35:n);i++){
       const cards=challenges(mode,level,i%n);
       assert.equal(cards.length,mode==="radio"?2:mode==="transcript"?4:6);
       for(const c of cards){
         assert.ok(c.explanation&&c.answer&&c.text&&!c.text.includes("undefined"),mode);
         assert.ok(c.options.includes(c.answer)&&c.options.length>=3);
         assert.equal(new Set(c.options).size,c.options.length);
         if(mode==="radio")assert.ok(c.audio.includes(c.text)&&c.prompt);
         if(mode==="memory")assert.equal(c.preview.split(" ").length,level+2);
         if(mode==="transcript")assert.equal(c.answer,c.text);
         if(mode==="later"||mode==="clock")assert.match(c.answer,/^\d{1,2}:[0-5]\d$/);
       }
       recorded[seriesKey(mode,level,i%n)]=100+i;
     }
     assert.equal(nextSeries(mode,level,recorded).done,n);
   }
 }
 const log={...recorded,"imm-1-radio-12":42,"imm-1-transcript-51":1,"imm-4-basket-1":1};
 assert.deepEqual(parseProgress(JSON.stringify({...initial,log})).log,recorded);
 assert.equal(nextSeries("radio",1,{"imm-1-radio-0":9}).index,1);
 console.log("PASS 60 story recordings, 433 listening packs, generated daily tasks and level-specific save validation");
}
for(const letter of library){
  assert.ok(parseProgress(JSON.stringify({...oldSave,stamps:{[letter.id]:2}})).stamps[letter.id]===2);
  assert.ok(letter.lines.every(([zh,en])=>zh&&en));
  assert.equal(letter.questions.length,2);
  for(const [prompt,answers,a,i] of letter.questions){
    assert.ok(prompt&&answers[a]&&letter.lines[i]);
    assert.equal(new Set(answers).size,3);
  }
}
assert.deepEqual(parseProgress(JSON.stringify({...oldSave,stamps:{milk:3,key:4,other:1}})).stamps,{milk:3});
console.log("Verified pronunciation keys, story choices, clues and reading saves.");
assert.deepEqual(studied(books,migrated.marks,0).map(w=>w.id),["1-1","1-2","2-1"]);
assert.equal(studied(books,migrated.marks,1).length,2);
assert.deepEqual(combine({"flip-0":3},{"flip-0":2,"echo-0":1}),{"flip-0":3,"echo-0":1});
assert.deepEqual(tones(books[0][3]),[4,5]);
assert.deepEqual(tones(books[0][1]),[4,4]);
assert.equal(distinct([entries[0],{...entries[1],py:entries[0].py}]).length,1);
const pool=entries.slice(2,34);
{
 const {delivery,ponds,extend,adjacent}=require("../app/festival.ts");
 const cards=distinct(pool).slice(0,8);
 for(let test=0;test<120;test++){
   const set=cards.slice(0,sizes[test%5]);
   const letter=delivery(set[test%set.length],set,test%8,test);
   const matches=letter.guests.filter(g=>letter.tested.every(t=>g.features[t]===letter.target.features[t]));
   assert.ok(matches.length>=2);
   assert.deepEqual(matches.filter(g=>g.word===letter.word),[letter.target]);
   assert.equal(letter.guests.filter(g=>g.word===letter.word).length,2);
   assert.equal(new Set(letter.guests.map(g=>g.animal)).size,letter.guests.length);
   const boards=ponds(set);
   assert.deepEqual(new Set(boards.flatMap(b=>b.routes.map(r=>r.word))),new Set(set));
   for(const {n,routes} of boards){
     const used=new Set();
     assert.ok(routes.length>=2&&routes.length<=4);
     for(const {start,goal,solution} of routes){
       assert.ok(solution.length>=3&&!adjacent(start,goal,n));
       let path=[start];
       for(const cell of solution.slice(1))path=extend(path,cell,n,used);
       assert.deepEqual(path,solution);
       assert.equal(path.at(-1),goal);
       for(const c of path){assert.ok(!used.has(c));used.add(c)}
     }
   }
 }
 assert.deepEqual(extend([0,1,2],1,4,new Set()),[0,1]);
 assert.deepEqual(extend([3],4,4,new Set()),[3]);
 assert.deepEqual(extend([0],1,4,new Set([1])),[0]);
 const stars={"post-0":3,"koi-3":1,"tray-5":2,"tea-4":2};
 assert.deepEqual(parseProgress(JSON.stringify({...initial,stars})).stars,stars);
 console.log("PASS unique recipients, solvable ponds, blocked paths, undo and star backups");
}
{
 const {reviewWeek}=require("../app/activity.ts");
 const noon=new Date(2026,11,31,12).getTime(),midnight=new Date(2027,0,1).getTime();
 const week=reviewWeek({today:{due:midnight-1},past:{due:0},future:{due:midnight},last:{due:new Date(2027,0,7).getTime()-1},later:{due:new Date(2027,0,7).getTime()}},noon);
 assert.deepEqual(week.map(d=>d.ids),[["past","today"],["future"],[],[],[],[],["last"]]);
 const {flights,fits,describe}=require("../app/tea.ts");
 const permutations=items=>items.length?items.flatMap(x=>permutations(items.filter(y=>y!==x)).map(arr=>[x,...arr])):[[]];
 for(let level=0;level<=9;level++)for(let i=0;i<10;i++){
   const cards=deal(pool,"tea",level).cards,trays=flights(cards,level);
   assert.deepEqual(new Set(trays.flatMap(t=>t.choices)),new Set(cards));
   for(const {clues,choices,order} of trays){
     assert.ok(choices.length>=2&&choices.length<=4);
     const possibilities=permutations(choices);
     assert.deepEqual(possibilities.filter(list=>clues.every(c=>fits(list,c))),[order]);
     for(const clue of clues){
       assert.ok(describe(clue,"zh").includes(clue.a.word));
       assert.ok(describe(clue,"zh",true).includes(clue.a.py));
       assert.ok(possibilities.filter(list=>clues.every(c=>c===clue||fits(list,c))).length>1);
     }
   }
 }
 console.log("PASS local review dates and unique Tea house solutions");
}
for(const mode of modes)for(const [level,size] of sizes.entries()){
  const round=deal(pool,mode.id,level);
  assert.equal(round.cards.length,size);
  assert.equal(distinct(round.cards).length,size);
  for(const card of round.cards){
    assert.ok(pool.includes(card)&&tones(card).length&&gloss(card));
    assert.equal(round.flips.filter(f=>f.w===card).length,2);
    assert.ok(round.columns.every(c=>c.includes(card)));
  }
  round.choices.forEach((group,i)=>{
    assert.ok(group.includes(round.cards[i])&&group.every(w=>round.cards.includes(w)));
  });
}
const {soundsLike}=require("../app/deck.ts");
const {dialogues}=require("../app/dialogues.ts");
const {shelves,examplesByRule}=require("../app/patterns.ts");
assert.equal(dialogues.length,18);
for(const d of dialogues){
 assert.equal(d.variants.length,2);
 for(const v of d.variants){
  assert.ok(Object.values(v).every(Boolean),d.title);
  assert.ok(hasTarget(d.entry,v.answer),d.id);
 }
}
shelves.forEach((list,i)=>{
 assert.equal(new Set(list).size,books[i].length+20);
 assert.ok(books[i].every(w=>list.includes(w))&&grammar[i].every(w=>list.includes(w)));
});
console.log("Verified 36 conversation paths and",examplesByRule.size,"grammar topics connected to additional book examples.");
const {episodes}=require("../app/episodes.ts");
assert.equal(episodes.length,10);
for(const ep of episodes)for(const b of [6,10]){
 const tiles=ep[b].split("|");
 assert.ok(tiles.length>1&&new Set(tiles).size===tiles.length);
}
assert.ok(soundsLike("ai4 hao4",entries[1])&&soundsLike("ài hào",entries[1]));
assert.ok(!soundsLike("ai3hao4",entries[1]));
const log={"talk-1-240-1":100,"miss-1-37a":70,"city-1":22,"miss-1-2":25,"hit-1-2":20};
assert.deepEqual(parseProgress(JSON.stringify({...oldSave,log})).log,log);
assert.equal(priority(entries.slice(0,6),log,{},30)[0].id,"1-2");
const {waves,capacity}=require("../app/deck.ts");
assert.equal(capacity(8),4);assert.equal(capacity(9),5);
assert.throws(()=>deal(pool.slice(0,8),"link",5));
assert.equal(waves(9),2);
for(const mode of modes){
 const fresh=distinct(pool);
 for(let i=5;i<=capacity(fresh.length);i++){
  const board=deal(fresh,mode.id,i);
  assert.equal(board.cards.length,8);
  assert.ok(fresh.slice(0,3).every(w=>board.cards.includes(w)));
 }
}
assert.deepEqual(parseProgress(JSON.stringify({...oldSave,stars:{"link-4":3,"link-9":2,"flip-9999":1}})).stars,{"link-4":3,"link-9":2});
console.log("Verified opening and extended game boards, old save migration, learned-only choices, tone marks and best stars.");
console.log("Verified",entries.length,"entries, 4827 examples,",swaps,"examples with suggested swaps,",routes.flat().length,"scenes, 100 grammar prompts, scheduling and backup validation.");

{
 const {compare,speechRate}=require("../app/phonetics.ts");
 for(const device of [false,true]){
   assert.equal(speechRate("咖啡",false,device),device ? .88 : .9);
   assert.equal(speechRate("了",true,device),device ? .61 : .68);
   for(const line of ["我喝了一杯咖啡","我吃了。","我工作了一天，觉得很累。"]){
     assert.ok(speechRate(line,false,device)<speechRate("咖啡",false,device));
     assert.ok(speechRate(line,true,device)<speechRate(line,false,device));
   }
 }
 assert.match(compare(["nǐ","hǎo"],"ni2 hao3","你好"),/close/);
 assert.match(compare(["wǒ","yào","yì","bēi","chá"],"wo3 yao4 yi1 bei1 cha2","我要一杯茶。"),/close/);
 assert.match(compare(["bú","shì"],"bu4 shi4","不是"),/close/);
 assert.match(compare(["mǎ"],"ma2","马"),/drop low/);
 assert.match(compare(["mǎ"],"ba3","马"),/different/);
 assert.match(compare(["mǎ"],"ma3 ma3","马"),/number/);
 console.log("PASS pronunciation contrasts and connected speech");
}
