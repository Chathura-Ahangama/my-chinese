import {find,fold,hasTarget,wordForms,type Entry} from "./study";
import {gloss,shuffled,type Scores} from "./deck";

export type GardenResult="clear"|"miss"|"help"|"repair";
export type Review={
 verdict:"natural"|"repair"|"unclear"|"focus";
 model:string;
 english:string;
 clue:string;
 tip:string;
};

export const limit=100;
export const compact=(text:string)=>text.replace(/[\s，,。.!！?？“”"《》、：:；;]/g,"");
export const plain=(text:string)=>text.replace(/[（）()]/g,"");
export const validLine=(s:unknown):s is string=>typeof s==="string"&&s.length<=limit&&
 /^[一-鿿A-Za-z0-9，,。.!！?？“”"《》、：:；; \u3000]+$/u.test(s)&&/[一-鿿]/u.test(s);

export function validReview(data:unknown,word:Entry,line:string):data is Review{
 if(!data||typeof data!=="object")return false;
 const r=data as Review;
 if(!["natural","repair","unclear","focus"].includes(r.verdict))return false;
 if(![r.model,r.english,r.clue,r.tip].every(s=>typeof s==="string"&&s.length<=320)||!r.tip.trim())return false;
 if(r.verdict==="unclear")return true;
 if(!validLine(r.model)||!r.english.trim()||!hasTarget(word,r.model))return false;
 const same=compact(r.model)===compact(line);
 return r.verdict==="natural"?same:!!r.clue.trim()&&!same;
}

export function gardenStatus(log:Scores,id:string){
 const bloom=log["bloom-"+id]||0,help=log["tend-"+id]||0;
 return {bloom,help,review:help>0&&bloom-help<600000};
}

// Word IDs and times only. A correction earns a bloom but keeps the word
// in review until the learner comes back and writes independently.
export function gardenLog(log:Scores,id:string,result:GardenResult,at:number){
 const next={...log};
 if(result!=="miss")next["bloom-"+id]=at;
 if(result!=="clear")next["tend-"+id]=at;
 return next;
}

export function chooseFocus(pool:Entry[],log:Scores,now:number,used:Set<string>){
 function priority(w:Entry){
   const {bloom,help,review}=gardenStatus(log,w.id);
   if(review)return now-help>=600000?0:3;
   return bloom?2:1;
 }
 const available=pool.filter(w=>!used.has(w.id));
 const best=available.sort((a,b)=>priority(a)-priority(b)||(log["bloom-"+a.id]||0)-(log["bloom-"+b.id]||0));
 if(!best.length)return;
 return shuffled(best.slice(0,8).filter(w=>priority(w)===priority(best[0])))[0];
}

const forms=(w:Entry)=>Array.from(new Set(wordForms(w.word))).sort((a,b)=>b.length-a.length);
export function searchBank(words:Entry[],query:string){
 const q=fold(query);
 if(!q)return words;
 // Short pinyin like "he" is also a substring of many English definitions.
 function rank(w:Entry){
   if(w.word===q||fold(w.py)===q)return 0;
   if(fold(gloss(w).replace(/^to /i,""))===q)return 1;
   return w.word.startsWith(q)||fold(w.py).startsWith(q)?2:3;
 }
 return find(words,query).map(word=>({word,rank:rank(word)}))
   .sort((a,b)=>a.rank-b.rank).map(x=>x.word);
}
export const tileText=(w:Entry)=>w.word==="就要...了"?"就要":forms(w)[0];
const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter("zh",{granularity:"word"}):undefined;
export function split(text:string){
 if(!segmenter)return Array.from(text);
 return Array.from(segmenter.segment(text),s=>s.segment);
}

// Keep the day's focus intact even if the browser segments it differently.
export function pieces(line:string,word:Entry){
 const text=compact(line);
 const focus=word.word==="就要...了"?"就要":forms(word).find(s=>text.includes(s));
 if(!focus)return split(text);
 const i=text.indexOf(focus);
 return [...split(text.slice(0,i)),focus,...split(text.slice(i+focus.length))];
}
export function mixTiles(order:string[]){
 const tiles=shuffled(order);
 if(tiles.join("")===order.join("")&&tiles.length>1)tiles.push(tiles.shift()!);
 return tiles;
}
export function makePrompt(word:Entry){
 const examples=word.examples.map(([zh,en])=>[plain(zh),en]).filter(([zh])=>hasTarget(word,zh));
 const [line,english]=shuffled(examples)[0]??[plain(word.examples[0][0]),word.examples[0][1]];
 const order=pieces(line,word);
 return {word,line,english,order,tiles:mixTiles(order)};
}
export type Prompt=ReturnType<typeof makePrompt>;

export function pickFromLine(pool:Entry[],line:string,used:Set<string>){
 const tokens=new Set(split(line));
 const matches=pool.filter(w=>!used.has(w.id)&&hasTarget(w,line));
 const score=(w:Entry)=>Math.max(...forms(w).map(t=>tokens.has(t)?100+t.length:line.includes(t)?t.length:0));
 return matches.sort((a,b)=>score(b)-score(a))[0];
}

export function tipFor(line:string,word:Entry){
 const patterns:[RegExp,string][]=[
   [/一边.+一边/,"一边 … 一边 … puts two actions side by side. Give each 一边 its own action."],
   [/因为.+所以/,"Put the reason after 因为 and the result after 所以."],
   [/虽然.+但是/,"Start with the situation after 虽然. 但是 introduces the unexpected contrast."],
   [/如果.+就/,"如果 sets up a condition. 就 introduces what happens if it’s true."],
   [/越来越/,"越来越 goes right before the quality that changes over time."],
   [/从.+到/,"从 marks where or when you start. 到 marks where or when you finish."],
   [/比.+更/,"Put the comparison after 比, then 更 and the quality you’re comparing."],
   [/吗$/,"Use the same order as a statement, then add 吗 at the end for a yes or no question."],
   [/什么|哪里|哪儿|谁|怎么|几岁/,"Keep the question word where the answer would go. Try replacing it with an answer."],
   [/想要|想喝|想吃|想去|想买|想看/,"Put 想 before the action you feel like doing."],
   [/没有/,"没有 can express not having something or an action that didn’t happen. Notice what comes right after it."],
   [/今天|明天|昨天|每天|晚上|早上/,"A time phrase can go before or after the subject. Try putting it before the main action."],
   [/喜欢/,"喜欢 can take a thing or an activity. Keep the thing you like after 喜欢."],
   [/很/,"很 often links the subject to a description. It doesn’t always mean an emphatic “very”."],
   [/的/,"Look for the noun being described. Its owner or description usually goes before 的."],
 ];
 const text=compact(line);
 const matched=patterns.find(([pat])=>pat.test(text));
 if(matched)return matched[1];
 const order=pieces(text,word);
 const i=order.indexOf(forms(word).find(w=>order.includes(w))||"");
 const phrase=order.slice(Math.max(0,i-1),Math.max(2,i+2)).join(" · ");
 return "Read “"+phrase+"” as one beat. Cover the line and try to put those parts back in order.";
}

// A deliberately narrow set of complete beginner clauses. Other constructions
// go to the tutor, including valid topic-first and context-dependent replies.
const people:Record<string,[string,string]>={
 我:["I","I"],你:["You","you"],他:["He","he"],她:["She","she"],
 我们:["We","we"],你们:["You","you"],他们:["They","they"],她们:["They","they"],
};
const actions:Record<string,[string,string,string,Record<string,string>]>={
 喝:["drink","drinks","drinking",{茶:"tea",水:"water",咖啡:"coffee",牛奶:"milk",绿茶:"green tea",果汁:"juice"}],
 吃:["eat","eats","eating",{米饭:"rice",苹果:"apples",面条:"noodles",饺子:"dumplings",面包:"bread",饭:"a meal",水果:"fruit",香蕉:"bananas"}],
 看:["watch","watches","watching",{电影:"movies",电视:"TV"}],
 学:["study","studies","studying",{中文:"Chinese",汉语:"Chinese",英语:"English"}],
 读:["read","reads","reading",{书:"books",报纸:"newspapers"}],
};
function basic(line:string):Review|undefined{
 const text=line.replace(/[\s。！？!?.]+$/g,"").replaceAll(" ","");
 const match=text.match(/^(我们|你们|他们|她们|我|你|他|她)(喜欢|想|不|不喜欢)?([一-鿿]{2,4}?)(吗)?$/);
 if(!match)return;
 const [,person,modifier,body,question]=match;
 const [subject,lower]=people[person];
 const third=person==="他"||person==="她";
 if(!question){
   const possession=text.match(/^(我们|你们|他们|她们|我|你|他|她)(不有|没有|没)(钱|时间|空|问题)$/);
   if(possession){
     const [,who,negative,item]=possession;
     const object:Record<string,string>={钱:"money",时间:"time",空:"free time",问题:"questions"};
     return {verdict:negative==="不有"?"repair":"natural",model:who+(negative==="不有"?"没有":negative)+item+"。",
       english:subject+(third?" doesn’t":" don’t")+" have any "+object[item]+".",
       clue:"Check the negative before 有. It uses a different word from 不喜欢.",
       tip:"To say you don’t have something, use 没有 or its short form 没. For example, 没有时间 means “don’t have time”."};
   }
 }
 for(const [verb,[base,inflected,gerund,objects]] of Object.entries(actions)){
   const object=Object.keys(objects).find(s=>body===verb+s||body===s+verb);
   if(!object)continue;
   const switched=body===object+verb;
   const action=modifier==="喜欢"||modifier==="不喜欢"?"like "+gerund:modifier==="想"?"want to "+base:base;
   const negative=modifier?.startsWith("不");
   const pred=negative?(third?"doesn’t ":"don’t ")+action:!third?action:
     modifier?action.replace(/^(like|want)/,"$1s"):inflected;
   const stem=question?(third?"Does":"Do")+(negative?"n’t":"")+" "+lower+" "+action:subject+" "+pred;
   const model=person+(modifier||"")+verb+object+(question?"吗？":"。");
   return {verdict:switched?"repair":"natural",model,english:stem+" "+objects[object]+(question?"?":"."),
     clue:"Which word is the action? Try putting it before the thing it acts on.",
     tip:"In a simple statement, say who, then the action, then the object. Here "+verb+" (“"+base+"”) comes before "+object+" (“"+objects[object]+"”)."};
 }
}

export function localCheck(word:Entry,line:string):Review|undefined{
 const text=compact(line);
 if(!text||!hasTarget(word,line))return;
 const example=word.examples.find(([zh])=>compact(plain(zh))===text);
 if(example){
   const model=plain(example[0]);
   return {verdict:"natural",model,english:example[1],tip:tipFor(model,word),clue:""};
 }
 const result=basic(line);
 if(result&&validReview(result,word,line))return result;
}
