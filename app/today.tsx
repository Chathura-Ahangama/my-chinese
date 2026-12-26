import {useUI} from "./interface";
import {useState,useRef,useEffect,type Dispatch,type SetStateAction} from "react";
import {dialogues,recommend,type Dialogue} from "./dialogues";
import {focusMap,type Attempt,type Skill} from "./memory";
import {WordLantern} from "./word-lantern";
import {InstructionLesson} from "./instruction-lesson";
import {Evening} from "./evening";
import {Handwriting} from "./handwriting";
import {Ink,River} from "./river";
import {find,learn,books,hasTarget,rate,type Entry,type Progress} from "./study";
import {courses,dayKey,dueList,finishRound,type Segment} from "./course";
import {Notebook} from "./notebook";
import {Coach} from "./coach";
import {CityInvitation} from "./city";
import {mail} from "./postcards";
import {Pitch} from "./pitch";
import {distinct,gloss,shuffled,soundText,tones} from "./deck";
import {Chant,Hear,Recorder} from "./voice";
import {Shelf} from "./glyphs";

type Update=Dispatch<SetStateAction<Progress>>;
type Card={skill?:Skill;slot?:number;kind:"teach"|"quiz"|"pairs"|"say"|"rule"|"recall";word:Entry;prompt?:string;options?:string[];correct?:string;audio?:string;py?:string;phase:string};
type Session={seg?:Segment;items:Entry[];cards:Card[]};
const labels=["Level","Rising","Dip","Falling","Light"];
function session(items:Entry[],progress:Progress,seg?:Segment):Session{
 const cards:Card[]=[];
 const gaps=focusMap(progress.memory);
 const words=items.filter(w=>!w.frame);
 function quiz(word:Entry,reverse:boolean,phase:string){
   const gap=gaps.get(word.id);
   const skill=phase==="Review"?gap?.skill:undefined;
   if(skill==="tone"&&tones(word).length){
     const slot=Math.min(gap?.error.slot||0,tones(word).length-1);
     cards.push({kind:"quiz",phase,word,slot,skill,prompt:"Which tone for syllable "+(slot+1)+" of "+word.word+"?",audio:soundText(word),py:word.py,options:labels,correct:labels[tones(word)[slot]-1]});return;
   }
   if(skill==="speaking"||skill==="pattern"){
     cards.push({kind:"recall",word,phase,skill,prompt:word.examples[0][1],audio:word.examples[0][0]});return;
   }
   const field=skill==="sound"?(w:Entry)=>w.py:skill==="listening"?soundText:reverse?soundText:gloss;
   const options=distinct([word,...shuffled(words.filter(w=>w!==word)),...shuffled(books[word.level-1].slice(0,100))]).slice(0,4);
   const correct=field(word);
   cards.push({kind:"quiz",word,phase,skill:skill||"meaning",
     audio:skill==="listening"?soundText(word):undefined,py:skill==="listening"?word.py:undefined,
     prompt:skill==="listening"?"Which word did you hear?":skill==="sound"?word.word:reverse?gloss(word):soundText(word),options:shuffled([...new Set([correct,...options.map(field)])].slice(0,4)),correct});
 }
 items.forEach((word,i)=>{
   if(word.frame){
     if(seg)cards.push({kind:"rule",word,phase:"Pattern"});
     cards.push({kind:"recall",word,skill:"pattern",phase:seg?"Pattern":"Review"});
   }else{
     if(seg)cards.push({kind:"teach",word,phase:"Discover"});
     quiz(word,i%2===1,seg?"Discover":"Review");
   }
 });
 if(!seg){
   // Bring back the exact line associated with a due word, only after
   // the learner has finished that segment. Keep reviews short.
   const due=new Set(words.map(w=>w.id));
   const lines=courses.flatMap(c=>c.flatMap(pack=>pack.parts)).filter(s=>
     progress.log[s.id]&&due.has(s.words[0].id)&&!cards.some(c=>c.kind==="recall"&&c.audio===s.line));
   for(const line of lines.slice(0,2)){
     cards.push({kind:"recall",phase:"Review",skill:"speaking",word:line.words[0],prompt:line.en,audio:line.line});
   }
 }
 if(seg){
   words.slice(0,2).forEach((word,i)=>quiz(word,i===0,"Practice"));
   const first=words[0];
   const en=seg.en;
   const options=[...new Set([en,...books[first.level-1].slice(0,25).map(w=>w.examples[0][1])])];
   cards.push({kind:"quiz",phase:"Listen",skill:"listening",word:first,prompt:"Which sentence did you hear?",audio:seg.line,correct:en,options:shuffled([en,...shuffled(options.slice(1)).slice(0,3)])});
   const tone=tones(first)[0];
   if(tone)cards.push({kind:"quiz",phase:"Listen",skill:"tone",slot:0,word:first,prompt:"Which pitch starts the word?",audio:soundText(first),py:first.py,correct:labels[tone-1],options:labels});
   cards.push({kind:"pairs",phase:"Match",word:first},{kind:"say",phase:"Speak",skill:"speaking",word:first});
 }
 return {items,seg,cards};
}
function Pairs({seg,advance}:{seg:Segment;advance:(ids:string[])=>void}){
 const ui=useUI();
 const left=distinct(seg.words).map(w=>({id:w.id,a:soundText(w),b:gloss(w)}));
 if(!left.some(x=>x.a===seg.line||x.b===seg.en))left.push({id:seg.words[0].id+"-line",a:seg.line,b:seg.en});
 const [right]=useState(()=>{
   const list=shuffled(left);
   // Swap every aligned tile with a different row. Both end up off their original rows.
   for(let i=0;i<list.length;i++)if(list[i].id===left[i].id){
     const j=(i+1)%list.length;
     [list[i],list[j]]=[list[j],list[i]];
   }
   return list;
 });
 const [matched,match]=useState<string[]>([]);
 const [chosen,choose]=useState("");
 const [missed,miss]=useState<string[]>([]);
 const [error,show]=useState(false);
 const complete=matched.length===left.length;
 useEffect(()=>{
   if(!complete)return;
   const timer=setTimeout(()=>advance(missed),700);
   return ()=>clearTimeout(timer);
 },[complete,advance,missed]);
 return <><h2>{complete?ui("All connected!"):ui("Connect the pairs")}</h2><div className="tilePairs">
 {([left,right] as const).map((col,c)=><div key={c}>{col.map(x=><button key={x.id} disabled={matched.includes(x.id)}
 aria-pressed={chosen===c+x.id} onClick={()=>{
   show(false);
   if(!chosen||chosen.startsWith(String(c))){choose(c+x.id);return}
   if(chosen.slice(1)===x.id)match([...matched,x.id]);
   else{show(true);miss([...missed,x.id.replace("-line",""),chosen.slice(1).replace("-line","")])}
   choose("");
 }}>{c?x.b:x.a}</button>)}</div>)}</div><p role="status" data-outcome={error?"wrong":undefined}>{error?"✕ "+ui("Try that pair again."):ui("Pick one from each side.")}</p></>;
}

const prompts:Record<string,string>={
  你:"Listen for the low dip in nǐ. Point to the person you’re talking to.",
  好:"Join 好 with 你 to greet someone. In 你好, nǐ sounds like ní.",
  我:"Point to yourself. Try 我很好 to say you’re doing well.",
  很:"In 我很忙, 很 links the person to the description. It often sounds mild.",
  吗:"Add 吗 at the end to ask a yes-or-no question. Try 你忙吗？",
  忙:"Imagine a full calendar. Say 我很忙 when your day is packed.",
  不:"Put 不 before the description. 我不忙 means I’m free.",
  呢:"Hand the question back with 你呢？ That’s all you need for ‘And you?’",
  也:"Slip 也 in after the person. 我也很忙 means I’m busy too.",
  叫:"Say 我叫 and add your name. Now ask 你叫什么名字？",
  名字:"The second syllable is light. Try saying 我的名字 slowly.",
  什么:"Keep 什么 where the answer would go. 你喝什么？ becomes 我喝茶。",
  是:"Use 是 to say who someone is. 我是学生 means I’m a student.",
  人:"Put 人 after a country name to talk about nationality. Try 中国人。",
  中国:"Listen for a steady high sound followed by a rise in Zhōngguó.",
  认识:"Use 认识 to talk about knowing a person. Try 你认识他吗？",
  高兴:"Use 很高兴认识你 when meeting someone for the first time.",
  见面:"Make a plan with 明天见面吧！ Let’s meet tomorrow.",
  朋友:"The second syllable is light. Try 我的朋友 to introduce a friend."
};
function hint(w:Entry){
 if(w.level===1&&prompts[w.word])return prompts[w.word];
 const contour=tones(w);
 if(contour.some((t,i)=>t===3&&contour[i+1]===3)&&contour.length===2)return "Two third tones together. Listen for the first one rising in connected speech.";
 const names=["","high","rising","low","falling","light"];
 return "Listen for the dictionary tones in "+w.py+" · "+contour.map(t=>names[t]).join(" → ")+". Then try the book example.";
}

function Lesson({round,onFinish}:{round:Session;onFinish:(misses:string[],right:number,total:number,said:boolean,attempts:Attempt[],time:number)=>void}){
 const ui=useUI();
 const {seg,cards}=round;
 const attempts=useRef<Attempt[]>([]);
 const [i,step]=useState(0),[guess,pick]=useState(""),[wrong,miss]=useState<string[]>([]);
 const [points,earn]=useState(0);
 const [uncover,reveal]=useState(false);
 const card=cards[i],w=card.word;
 const [zh,en]=w.examples[0];
 const speaking=card.kind==="say"?seg:undefined;
 const model=speaking?.line||card.audio||zh;
 const question=card.kind==="quiz";
 const correct=guess===card.correct;
 const checks=cards.filter(c=>c.kind!=="teach"&&c.kind!=="rule");
 const [focus,setFocus]=useState("");
 useEffect(()=>{
   if(!focus)return;
   const timer=setTimeout(()=>setFocus(""),650);return ()=>clearTimeout(timer);
 },[focus]);
 function advance(misses:string[]=[],skip=false,said=false){
   function rememberCheck(id:string,skill:Skill,result:Attempt["result"]){
     // One result per skill per round. A later miss still needs practice,
     // and an immediate retry must not erase an earlier mistake.
     const previous=attempts.current.find(a=>a.id===id&&a.skill===skill);
     if(previous){
       if(previous.result==="clear"||result==="miss")previous.result=result;
       return;
     }
     const choice=labels.indexOf(guess)+1;
     attempts.current.push({id,source:seg?"Lesson":"Review",skill,result,
       ...(skill==="tone"&&choice?{tone:labels.indexOf(card.correct!)+1,choice,slot:card.slot||0}:{})});
   }
   if(card.skill&&!skip)rememberCheck(w.id,card.skill,!misses.length?"clear":guess&&guess!=="?"?"miss":"hint");
   if(card.kind==="pairs")for(const id of new Set(misses))rememberCheck(id,"meaning","miss");
   const all=[...wrong,...misses];
   const right=points+Number(!skip&&checks.includes(card)&&misses.length===0);
   if(i+1===cards.length){onFinish([...new Set(all)],right,checks.length-Number(skip),said,attempts.current,Date.now());return}
   earn(right);
   if(cards[i+1].phase!==card.phase)setFocus(cards[i+1].phase);
   miss(all);pick("");reveal(false);step(i+1);
 }
 const count=cards.slice(0,i).filter(c=>c.kind!=="teach"&&c.kind!=="rule").length+1;
 return <><div className="railDaily"><div style={{width:(i+1)*100/cards.length+"%"}}/></div>
 <div className="phaseDaily">{ui(card.phase)} · {Math.max(1,count)}/{checks.length}</div>
 <div className="packFace" key={i+focus}>
 {focus?<><div className="wax">✦</div><h2>{ui(focus)}</h2></>:card.kind==="teach"?<>
 <Chant text={w.word} entry={w} show/><h2>{gloss(w)}</h2><Hear text={soundText(w)} py={w.py} auto/>
 <p>{ui.pair(hint(w),"注意听字典声调："+w.py+" · "+tones(w).map(t=>["","一声","二声","三声","四声","轻声"][t]).join(" → ")+"，然后试读课本例句。")}</p>
 <details><summary>{ui("Book example")}</summary><Chant text={zh} entry={w} show small/><p>{en}</p><Hear text={zh}/></details>
 <button className="primary" onClick={()=>advance()}>{ui("Quick check →")}</button></>:question?<>
 <h2>{ui(card.prompt)}</h2>{card.audio&&<Hear text={card.audio} py={card.py} auto/>}
 <div className="packChoices">{card.options!.map((option,i)=><button key={option} disabled={!!guess} className={!guess?"":option===card.correct?"yes":option===guess?"no":""} onClick={()=>pick(option)}>{card.skill==="tone"&&<Pitch i={i}/>}{card.skill==="tone"?(i===0?ui.pair("Level","一声"):ui(option)):option}</button>)}</div>
 {!guess?<button className="quiet" onClick={()=>pick("?")}>{ui("I don’t know yet")}</button>:<div className="packResult" data-outcome={correct?"right":guess==="?"?"notice":"wrong"}><b role="status">{correct?"✓ "+ui("Exactly!"):guess==="?"?ui("Here’s the answer"):"✕ "+ui("Let’s hear it again")}</b>
 <p>{card.audio||w.word} · {card.audio?card.skill==="tone"?(card.correct==="Level"?ui.pair("Level","一声"):ui(card.correct)):card.correct:w.py+" · "+gloss(w)}</p>
 <div className="inline"><Hear text={card.audio||soundText(w)} py={card.audio?card.py:w.py} auto={!card.audio}/><button className="primary" onClick={()=>advance(correct?[]:[w.id])}>{ui("Continue")}</button></div></div>}</>:
 card.kind==="rule"?<><h2>{w.word}</h2><p>{ui(w.meaning)}</p><Chant text={zh} show small/><p>{en}</p><Hear text={zh} auto/><button className="primary" onClick={()=>advance()}>{ui("Try the pattern →")}</button></>:
 card.kind==="pairs"?<Pairs seg={seg!} advance={advance}/>:<>
 <span className="eyebrow">{speaking?ui("Say it your way"):w.frame?ui("Remember the pattern"):ui("Remember the phrase")}</span><h2>{speaking?.en||card.prompt||en}</h2>
 {w.frame&&<p>{w.word} · {w.frame.replace(/\[.+?\]/,"＿＿")}</p>}
 {speaking&&<Recorder key={model} target={model}/>}
 {!uncover?<button className="primary" onClick={()=>reveal(true)}>{ui("Reveal")}</button>:<>
 <Chant text={model} show/><Hear text={model} auto/>
 {w.frame&&<p>{ui(w.meaning)}</p>}
 <div className="inline"><button className="secondary" onClick={()=>advance([w.id])}>{ui("Still learning")}</button>{speaking?<><button className="primary" onClick={()=>advance([],false,true)}>{ui("I said it")}</button><button className="quiet" onClick={()=>advance([],true)}>{ui("Just listened")}</button></>:<button className="primary" onClick={()=>advance()}>{ui("Got it")}</button>}</div></>}
 {speaking&&!uncover&&<button className="quiet" onClick={()=>advance([],true)}>{ui("Skip speaking")}</button>}</>}
 </div></>;
}

export function Today({p,update,now,words,city,act,line,journal,issue,reading,grow,calendar,focus}:{calendar:()=>void;focus:()=>void;grow:(w:Entry)=>void;reading:()=>void;issue:React.ReactNode;act:(s:Dialogue)=>void;line:(w:Entry)=>void;journal:()=>void;city:()=>void;p:Progress;update:Update;now:number;words:()=>void}){
 const ui=useUI();
 const level=p.active,course=courses[level-1],parts:Segment[]=course.flatMap(b=>b.parts);
 const today=dayKey(now),due=dueList(p,now);
 const next=parts.find(s=>!p.log[s.id])||parts[0];
 const [selected,select]=useState<Segment>(next);
 const [cut,slide]=useState(0);
 const [round,start]=useState<Session|null>(null);
 const [page,set]=useState<"closed"|"road"|"sealed"|"inside"|"session"|"result"|"story">("closed");
 const [stats,score]=useState({right:0,total:0});
 const [misses,report]=useState<string[]>([]),[py,pinyin]=useState(false),[english,translate]=useState(false);
 const modal=useRef<HTMLDialogElement>(null);
 const beginX=useRef(0);
 const pack=course[selected.pack],later=parts[parts.indexOf(selected)+1];
 const tasks=["learn","review","read"].map(k=>!!p.log[k+"-"+today]);
 const [search,query]=useState("");
 const [unfinished,filter]=useState(false);
 const completed=parts.filter(s=>p.log[s.id]).length;
 const total=parts.length;
 const term=search.trim().toLowerCase();
 const numbered=/^\d+$/.test(term);
 const matches=new Set(page==="road"&&term&&!numbered?find(books[level-1],term):[]);
 const results=page==="road"?course.filter((pack,i)=>
   (!unfinished||pack.parts.some(s=>!p.log[s.id])) &&
   (numbered ? i+1===Number(term) : pack.title.toLowerCase().includes(term)||pack.words.some(w=>matches.has(w)))
 ):[];
 const story=mail[level-1][Math.floor(Date.UTC(...dateParts(now))/86400000)%mail[level-1].length];
 const studied=books.flat().filter(w=>p.marks[w.id]);
 const known=new Set(studied.map(w=>w.word));
 function open(view:typeof page){
   set(view);modal.current?.showModal();if(modal.current)modal.current.scrollTop=0;
 }
 function close(){modal.current?.close();start(null)}
 function preview(seg:Segment){slide(0);select(seg);open(seg.part===0?"sealed":"inside")}
 function study(seg?:Segment){
   const items=seg?[...seg.words,...(seg.rule?[seg.rule]:[])]:due;
   if(!items.length)return;
   start(session(items,p,seg));open("session");
 }
 function finish(ids:string[],right:number,total:number,said:boolean,attempts:Attempt[],time:number){
   score({right,total});
   const seg=round!.seg;
   update(old=>{
     const result=finishRound(old,round!.items,ids,time,seg);
     const word=seg?.words.find(w=>hasTarget(w,seg.line));
     if(said&&seg&&word){
       const spoken=rate(result.marks[word.id],!ids.includes(word.id),time,seg.line,0);
       result.marks[word.id]=spoken;
     }
     return learn(result,time,...attempts);
   });report(ids);open("result");
 }
 const suggested=recommend(p,now);
 const spotlight=round?.items.map(w=>dialogues.find(d=>d.id===w.id)).find(Boolean);
 const newCount=next.words.filter(w=>!p.marks[w.id]).length;
 return <section className="dailyHome">
 <River onCalendar={calendar} now={now} level={level} log={p.log}>{studied.length>0&&<WordLantern pool={studied} grow={grow}/>}</River>
 <div className="dailyGrid">
 <div className="dailyTasks">
 <div className="pathHeading"><h2>{ui("Today’s path")}</h2><small>{tasks.every(Boolean)?ui("All three complete"):tasks.filter(Boolean).length+" / 3 "+ui.pair("complete","已完成")}</small></div>
 <button className="taskMain" onClick={()=>preview(next)}>
   <i><Ink name={tasks[0]?"check":"Sentences"}/></i>
   <span><strong>{tasks[0]?ui("Next lesson"):ui("Lesson")} · {ui.pair("Pack "+(next.pack+1),"第 "+(next.pack+1)+" 组")} · {next.part+1}/3</strong>
   <b>{ui(next.title)}</b><small>{ui.pair(newCount+" new "+(newCount===1?"word":"words"),newCount+" 个生词")} · {ui.pair("~3 min","约三分钟")}</small></span>
   <em><Ink name="play"/></em>
 </button>
 <button onClick={()=>study()} disabled={!due.length}>
   <i><Ink name={tasks[1]?"check":"review"}/></i>
   <span><b>{due.length?ui.level<3?ui("Review ")+due.length+" "+(due.length===1?"item":"items"):ui.pair("Review "+due.length+(due.length===1?" item":" items"),"复习 "+due.length+" 项"):tasks[1]?ui("Review complete"):ui("Spaced review")}</b>
   <small>{due.length?ui("Due across HSK 1–5")+(due.some(w=>w.frame)?" · "+due.filter(w=>!!w.frame).length+ui(" grammar"):""):tasks[1]?ui("All caught up"):ui("New items appear after a lesson")}</small></span>
   {due.length>0&&<Ink name="arrow"/>}
 </button>
 <button onClick={()=>open("story")}><i><Ink name={tasks[2]?"check":"Reading"}/></i><span><b>{ui(story.title)}</b><small>{ui("Daily reading · ~2 min")}</small></span><Ink name="arrow"/></button>
 </div>
 <aside className="surface routeBox">
 <div className="row"><span className="eyebrow">{ui.pair("Your course","我的课程")} · HSK {level}</span><span className="packIndex">{course.length} {ui("packs")}</span></div>
 <div className="courseCount"><span style={{background:"conic-gradient(var(--green) "+100*completed/total+"%, var(--cue) 0)"}}><Ink name="Reading"/></span><h2><b>{completed}</b> / {total} <small>{ui.pair("parts complete","已完成")}</small></h2></div>
 <div className="courseWords"><span>{books[level-1].filter(w=>p.marks[w.id]).length} / {books[level-1].length} {ui.pair("words studied","已学词汇")}</span></div>
 <button className="secondary" onClick={()=>{query("");filter(false);open("road")}}>{ui("Browse packs")}<Ink name="arrow"/></button>
 <div className="shelfLinks"><button className="quiet" onClick={words}>{ui("Word library")}</button><button className="quiet" onClick={journal}>{ui("My lanterns")}</button></div>
 <CityInvitation p={p} open={city}/></aside></div>
 <Evening p={p} update={update} now={now} begin={()=>preview(next)}/>
 {level<3&&<InstructionLesson key={level}/>}
 {issue}
 <Notebook p={p} practice={focus} now={now} reading={reading}/>
 <Coach key={level+"-"+today} p={p} update={update} now={now} line={line}/>
 <button className="talkInvite" onClick={()=>act(suggested)}><span className="waveBadge" aria-hidden>◖))</span><span><small>{ui("Optional · two replies")}</small><b>{ui(suggested.title)}</b></span><span>{ui("Speak →")}</span></button>
 <dialog ref={modal} className="packDialog dailyDialog" aria-label={ui("Daily practice")} onClose={()=>{start(null);set("closed")}}>
 <div className="packRoom"><header><span className="eyebrow">{page==="story"?ui("Daily reading"):page==="road"?"HSK "+level:round&&!round.seg?ui("Spaced review"):ui(selected.title)+ui(" · Part ")+(selected.part+1)+"/3"}</span>
 <button aria-label={ui("Leave daily practice")} onClick={close}>✕</button></header>
 {page==="road"?<>
 <div className="packSearch">
   <input type="search" aria-label={ui("Search packs")} placeholder={ui("Pack number, Chinese, pinyin or English")} value={search} onChange={e=>query(e.target.value)}/>
   <div className="row"><small role="status">{results.length} / {course.length} {ui("packs")}</small><label><input type="checkbox" checked={unfinished} onChange={e=>filter(e.target.checked)}/> {ui("Unfinished only")}</label></div>
 </div>
 <div className="dailyRoad">{!results.length&&<p>{ui("No matching packs.")} <button onClick={()=>{filter(false);query("")}}>{ui("Clear filters")}</button></p>}
 {results.map(b=><div key={b.parts[0].id}><b>{b.parts[0].pack+1} · {ui(b.title)}</b>
 <small lang="zh-Hans">{b.words.map((w,i)=><span key={w.id}>{i>0&&" · "}{matches.has(w)?<mark>{w.word}</mark>:w.word}</span>)}</small>
 <div>{b.parts.map(s=><button key={s.id} className={s.words.some(w=>matches.has(w))?"containsMatch":""} onClick={()=>preview(s)}>{p.log[s.id]?"✓ ":""}{ui("Part")} {s.part+1}</button>)}</div></div>)}</div></>:
 page==="sealed"?<div className="packFace"><button className="sealed" onPointerDown={ev=>{beginX.current=ev.clientX;ev.currentTarget.setPointerCapture(ev.pointerId)}} onPointerMove={ev=>{if(ev.currentTarget.hasPointerCapture(ev.pointerId))slide(Math.max(0,Math.min(100,(ev.clientX-beginX.current)/1.8)))}}
 onPointerUp={ev=>{if(ev.clientX-beginX.current>70)open("inside");else slide(0)}} onClick={()=>open("inside")}>
 <span className="cutLine" aria-hidden><span style={{left:cut+"%"}}>✂</span></span><strong>灯</strong><b>{ui(selected.title)}</b><span>{pack.words.length} {ui("words · 3 parts")}</span></button><button className="primary" onClick={()=>open("inside")}>{ui("Open pack →")}</button><small>{ui("Or swipe across the seal")}</small></div>:
 page==="inside"?<div className="packFace"><h2>{ui(selected.title)}</h2>
 {pack.parts.map(s=><div className={"packStrip"+(s===selected?" current":"")} key={s.id}><small>{ui(s===selected?"This lesson":s.part<selected.part?"Earlier":"Later")} · {s.rule?ui("Grammar · "):""}{s.line}</small>
 <div>{s.words.map((w,j)=><div key={w.id} style={{animationDelay:j*90+"ms"}} className={p.marks[w.id]?"familiar":""}><small>{p.marks[w.id]?ui("✓ Studied"):ui("New")}</small><b>{w.word}</b>{w.py}<span>{gloss(w)}</span></div>)}</div></div>)}
 <button className="primary" onClick={()=>study(selected)}>{ui("Start learning →")}</button></div>:
 page==="session"&&round?<Lesson round={round} onFinish={finish}/>:
 page==="result"&&round?<div className="packFace"><div className="wax burst">✓</div><h2>{round.seg?ui("Part complete"):ui("Review complete")}</h2>
 <div className="dailyScore"><b>{stats.right} / {stats.total}</b><span>{ui("checks passed")}</span></div>
 <p>{round.items.length} {ui("studied ·")} {misses.length} {ui("to revisit")}</p>
 {misses.length>0&&<b>{round.items.filter(w=>misses.includes(w.id)).map(w=>w.word).join(" · ")}</b>}
 {round.seg&&<button className="primary" onClick={()=>{close();if(spotlight)act(spotlight);else line(round.seg!.rule||round.seg!.words[0])}}>{spotlight?ui("Try a scene · ")+ui(spotlight.title):ui("Make the sentence yours")} →</button>}
 {round.seg&&later&&<button className="quiet" onClick={()=>{start(null);preview(later)}}>{ui("Next ·")} {ui(later.title)} · {later.part+1}/3 →</button>}
 <div className="lessonEndActions"><Handwriting items={round.items}/><button className="secondary" onClick={close}>{ui("Done for now")}</button></div></div>:
 page==="story"?<Shelf.Provider value={{known,saved:p.savedWords,toggle:key=>update(old=>({...old,savedWords:old.savedWords.includes(key)?old.savedWords.filter(x=>x!==key):[key,...old.savedWords]}))}}>
 <div className="dailyStory"><h2>{ui(story.title)}</h2><div className="inline tools"><Hear text={story.lines.map(l=>l[0]).join("\n")} label={ui("Read aloud")}/><button aria-pressed={py} onClick={()=>pinyin(!py)}>{ui("Pinyin")}</button><button aria-pressed={english} onClick={()=>translate(!english)}>{ui("English")}</button></div>
 <small>{ui("Green marks familiar words. Tap to listen or save.")}</small>
 {story.lines.map(([zh,en])=><div className="mailLine" key={zh}><Hear text={zh}/><div><Chant small show={py} text={zh}/>{english&&<p>{en}</p>}</div></div>)}
 <button className="primary" onClick={()=>{const time=Date.now();update(old=>({...old,log:{...old.log,["read-"+dayKey(time)]:time}}));close()}}>{tasks[2]?ui("Done"):ui("Mark complete ✓")}</button></div></Shelf.Provider>:null}
 </div></dialog>
 </section>;
}
function dateParts(time:number):[number,number,number]{const d=new Date(time);return [d.getFullYear(),d.getMonth(),d.getDate()]}

