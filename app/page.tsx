"use client";

import { useEffect, useState, useRef } from "react";
import {Listening} from "./listening";
import { grammar } from "./grammar";
import { Turn } from "./turn";
import {focusMap,guidance} from "./memory";
import { learn, books, districts, Entry, find, index, initial, Mark, parseProgress, Progress, rate, recognized, status, titles } from "./study";
import { Chant, Hear } from "./voice";
import { WordCard } from "./word-card";
import {gardenLog} from "./garden";
import { Arcade } from "./arcade";
import { combine, studied } from "./deck";
import {DailyIssue} from "./daily-issue";
import {dayKey} from "./course";
import {Reading} from "./reading";
import "./arcade.css";
import "./reading.css";
import {Packs} from "./packs";
import "./packs.css";
import {City} from "./city";
import "./city.css";
import {Cloud,mergeProgress} from "./cloud";
import {Studio} from "./studio";
import {dialogues,recommend,type Dialogue} from "./dialogues";
import {searchLines,shelves} from "./patterns";
import {Today} from "./today";
import "./today.css";
import "./studio.css";
import {Ink} from "./river";
import "./river.css";

const key="kaikou.progress.v1";
const levels=[1,2,3,4,5];
type Tab="Listening"|"Think"|"Fun"|"City"|"Today"|"Reading"|"Scenes"|"Words"|"Sentences"|"Grammar";

function goTop(){window.scrollTo({top:0,behavior:"instant"})}

export default function Home(){
  const [p,setP]=useState<Progress>(initial);
  const [ready,setReady]=useState(false);
  const [warning,setWarning]=useState("");
  const [practice,setPractice]=useState(false);
  const [queue,setQueue]=useState<string[]>([]);
  const [sample,chooseSample]=useState(0);
  const [tab,setTab]=useState<Tab>("Today");
  const [games,setGames]=useState(false);
  const [filter,setFilter]=useState("");
  const [slice,setSlice]=useState(0);
  const [book,setBook]=useState(0);
  const [offset,setOffset]=useState("");
  const [bring,setBring]=useState(false);
  const [notice,setNotice]=useState("");
  const [session,setSession]=useState(0);
  const [now,setNow]=useState(0);
  const dialog=useRef<HTMLDialogElement>(null);
  const journal=useRef<HTMLDialogElement>(null);
  const [journalPage,showPage]=useState(-1);
  const lib=useRef<HTMLElement>(null);
  const canSave=useRef(true);

  useEffect(()=>{
    const start=()=>{
      try{
        const raw=localStorage.getItem(key);
        if(raw){
          const stored=parseProgress(raw);
          setP(stored);
          const entry=index.get(stored.places[stored.active-1])!;
          setSlice(Math.floor(books[entry.level-1].indexOf(entry)/6));
        }
      }catch{
        canSave.current=false;
        setWarning("Local data could not be read. Automatic saving is paused. You can still export this session.");
      }
      setReady(true);setNow(Date.now());
    };
    const id=window.setTimeout(start,0);
    const clock=window.setInterval(()=>setNow(Date.now()),30000);
    window.speechSynthesis?.getVoices();
    return ()=>{clearTimeout(id);clearInterval(clock)};
  },[]);
  useEffect(()=>{
    if(!ready||!canSave.current)return;
    try{localStorage.setItem(key,JSON.stringify(p))}
    catch{queueMicrotask(()=>setWarning("Storage unavailable. Export your progress before leaving."))}
  },[p,ready]);
  const level=p.active;
  const li=level-1;
  const all=books[li];
  const e=index.get(queue[0]||(tab==="Words"?p.places[li]:p.last[li]))!;
  const home=practice&&!queue.length;
  const wordList=studied(books,p.marks,0);
  const learned=all.filter(w=>p.marks[w.id]);
  const spoken=learned.filter(w=>p.marks[w.id].spoken>0);
  const savedRules=grammar.flat().filter(w=>p.marks[w.id]);
  const lanterns=[...wordList,...savedRules].filter(w=>p.marks[w.id].spoken).sort((a,b)=>p.marks[b.id].at-p.marks[a.id].at);
  const today=lanterns.filter(w=>new Date(p.marks[w.id].at).toDateString()===new Date(now).toDateString()).length;
  const gaps=focusMap(p.memory);
  const sorted=[...(tab==="Grammar"?savedRules:wordList)].sort((a,b)=>Number(p.marks[b.id].due<=now)-Number(p.marks[a.id].due<=now)||(gaps.get(b.id)?.weight||0)-(gaps.get(a.id)?.weight||0)||p.marks[a.id].due-p.marks[b.id].due);
  const pool=sorted.filter(w=>!book||w.level===book);
  const patterns=!practice&&!games&&tab==="Sentences";
  const list=practice?pool:patterns?shelves[li]:all;
  const matches=patterns?searchLines(list,filter):find(list,filter);
  const due=matches.filter(w=>p.marks[w.id]?.due<=now);
  const chunk=6;
  const page=Math.min(Math.max(0,Math.ceil(matches.length/chunk)-1),slice);
  const shown=matches.slice(page*chunk,page*chunk+chunk);
  const inner=patterns?shelves[li]:all;
  const next=inner[inner.indexOf(e)+1];
  const selected=all.find(w=>w.n===offset.trim().toLowerCase()||w.n===offset.trim()+"a");
  const earlier=selected?all.slice(0,all.indexOf(selected)).filter(w=>!p.marks[w.id]):[];

  function changeView(nextTab:Tab){
    if(!practice&&(nextTab==="Listening"||nextTab==="Think"||nextTab==="Fun"||nextTab==="City"||nextTab==="Reading"||nextTab==="Today")){setTab(nextTab);goTop();return}
    if(!practice){
      if(nextTab==="Scenes"){act(recommend(p,now));return}
      if(nextTab==="Words"){words();return}
      const recent=learned.filter(w=>!p.marks[w.id].spoken).sort((a,b)=>p.marks[b.id].at-p.marks[a.id].at)[0];
      const last=index.get(p.last[li])!;
      select(tab==="Words"?e:tab==="Scenes"?scene.entry:(p.marks[last.id]||last!==all[0])?last:recent||grammar[li][0],"Sentences");
      return;
    }
    setTab(nextTab);setFilter("");setSlice(0);setBook(0);
  }
  function select(w:Entry,mode:Tab="Sentences",stay=false,line=0){
    chooseSample(line);
    const last=p.last.slice(),places=p.places.slice();
    if(mode==="Words")places[w.level-1]=w.id;
    else last[w.level-1]=w.id;
    setP(prev=>({...prev,last,places,active:w.level}));setGames(false);setPractice(false);setQueue([]);setTab(mode);
    const rows=mode==="Sentences"?shelves[w.level-1]:books[w.level-1];
    setSlice(Math.max(0,Math.floor(rows.indexOf(w)/chunk)));setFilter("");setBook(0);
    setSession(s=>s+1);if(!stay)goTop();
  }
  function act(d:Dialogue){select(d.entry,"Scenes")}
  function line(w:Entry,i=0){select(w,"Sentences",false,i)}
  function switchLevel(n:number){
    if(games||practice||tab==="Words"){words(n);return}
    if(patterns){line(grammar[n-1][0]);return}
    if(tab==="Scenes"){act(recommend({...p,active:n},now));return}
    setP(old=>({...old,active:n}));
  }
  function words(n=level){select(index.get(p.places[n-1])!,"Words")}
  function play(){
    setGames(true);setPractice(false);setQueue([]);setSession(s=>s+1);goTop();
  }
  function room(){
    setGames(false);
    setPractice(true);setTab("Words");setQueue([]);setSlice(0);setFilter("");setBook(0);setNow(Date.now());goTop();
  }
  function add(ids:string[]){
    const when=now;
    setP(prev=>{
      const marks={...prev.marks};
      ids.forEach(id=>{marks[id]??=recognized(when)});
      return {...prev,marks};
    });setNow(when);
  }
  function record(independent:boolean,text:string,sample:number){
    const when=Date.now();
    setP(prev=>learn({...prev,marks:{...prev.marks,[e.id]:rate(prev.marks[e.id],independent,when,text,sample)}},when,
      {skill:e.frame?"pattern":"speaking",source:"Patterns",id:e.id,result:independent?"clear":"hint"}));
    setNow(when);
  }
  function start(items:Entry[]){
    setQueue(items.map(w=>w.id));setSession(s=>s+1);goTop();
  }
  function mixed(items:Entry[]){
    const groups=levels.map(l=>items.filter(w=>w.level===l));
    const picked:Entry[]=[];
    while(picked.length<5&&groups.some(group=>group.length)){
      for(const group of groups){
        if(picked.length>=5)break;
        const item=group.shift();
        if(item)picked.push(item);
      }
    }
    start(picked);
  }
  function advance(){
    if(practice){
      setQueue(q=>q.slice(1));goTop();
    }else if(next) line(next);
  }
  function openSettings(){
    setOffset("");setBring(false);setNotice("");dialog.current?.showModal();
  }
  function jump(){
    if(!selected)return;
    if(bring)add(earlier.map(w=>w.id));
    select(selected,"Words"); dialog.current?.close();
  }
  function exportData(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:"application/json"}));
    const link=document.createElement("a");link.href=url;link.download="kaikou-progress-"+new Date().toISOString().slice(0,10)+".json";
    link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  async function restore(file?:File){
    if(!file)return;
    try{
      if(file.size>12000000) throw Error();
      const other=parseProgress(await file.text());
      setP(mergeProgress(p,other));setPractice(false);setQueue([]);setGames(false);setTab("Words");setFilter("");setBook(0);
      setSlice(Math.floor(books[other.active-1].indexOf(index.get(other.places[other.active-1])!)/chunk));
      setSession(s=>s+1);setNotice("Progress merged. Your backup’s bookmarks are active.");
    }catch{setNotice("Could not open this backup. Your current data is unchanged.")}
  }

  const count=practice?wordList.length:learned.length;
  const lab=!practice&&!games&&(tab==="Listening"||tab==="Think");
  const fun=!practice&&!games&&tab==="Fun";
  const issue=ready&&!practice&&!games&&["Today","Reading","Scenes","Fun"].includes(tab)?<DailyIssue key={level+"-"+dayKey(now)} p={p} update={setP} date={dayKey(now)} view={tab} fun={()=>changeView("Fun")}/>:null;
  const city=!practice&&!games&&tab==="City";
  const daily=!practice&&!games&&tab==="Today";
  const reading=!practice&&!games&&tab==="Reading";
  const acting=!practice&&!games&&tab==="Scenes";
  const scene=dialogues.find(d=>d.id===e.id)||recommend(p,now);
  const position=all.indexOf(e);
  const following=all[position+1];
  return <main>
    <header className="top">
      <button className="brand" onClick={()=>{setGames(false);setPractice(false);setQueue([]);setTab("Today");goTop()}}><i/>Kāikǒu <span lang="zh-Hans">开口</span></button>
      <nav aria-label="HSK programs">{levels.map(l=><button key={l} aria-pressed={!games&&!practice&&level===l} onClick={()=>switchLevel(l)}>HSK {l}</button>)}</nav>
      <div className="inline">
        <button className="play-tab" aria-pressed={games} onClick={play}><span aria-hidden>✦</span> Games</button>
        <button className="practice" aria-pressed={practice} onClick={room}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5M4 14a8 8 0 0 0 14 4l3-3m0 5v-5h-5"/></svg>
          Practice <b>{wordList.length}</b>
        </button>
        <button className="settings" onClick={openSettings} aria-label="Bookmarks and backup" title="Bookmarks and backup">
          <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" aria-hidden><path d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></svg>
        </button>
      </div>
    </header>
    {warning&&<p role="alert">{warning}</p>}
    {games&&ready?<Arcade now={now} memory={p.memory} log={p.log} onGarden={(id,result)=>{
      const time=Date.now();
      setP(old=>{
        const updated={...old,log:gardenLog(old.log,id,result,time)};
        if(result==="repair")return updated;
        return learn(updated,time,{id,skill:"pattern",source:"Arcade",result:result==="help"?"hint":result});
      });
    }} remember={attempt=>{
        const time=Date.now();
        setP(old=>learn({...old,log:{...old.log,[(attempt.result==="clear"?"hit-":"miss-")+attempt.id]:time}},time,attempt))
      }} key={session} marks={p.marks} stars={p.stars} onStudy={words}
      onWin={(id,stars)=>setP(old=>({...old,stars:combine(old.stars,{[id]:stars})}))}/>:<>
    {!lab&&!fun&&!acting&&!patterns&&!city&&!daily&&!reading&&<div className={"hero theme"+(practice?0:level)+(!practice&&tab==="Words"?" word-header":"")}>
      <div className="sky"/>
      <div className="hero-copy">
        <div className="eyebrow">{practice?"HSK 1–5  /  All levels":"HSK "+level+"   /   "+districts[li]}</div>
        <h1>{practice?"Practice":titles[li]}</h1>
        <p>{practice?"Bring your words back into conversation.":tab==="Words"?"One word at a time. Play when you’re ready.":e.frame?"Turn a grammar pattern into something you can say.":"Say the book line. Then tell your own story."}</p>
        <button className="lights" onClick={()=>{showPage(0);journal.current?.showModal()}} aria-label="My lanterns">
          {[0,1,2].map(i=><i key={i} className={i<today?"lit":""}/>)}<span>{today>=3?today+" lit today":today+" / 3 today"} · My lanterns ›</span>
        </button>
      </div>
    </div>}
    {!ready?<p className="loading">Opening your books…</p>:<>
      {!practice&&<nav className="study-tabs" aria-label="Study activities">{(["Today","Sentences","Scenes","Reading","Listening","Think","City","Fun"] as const).map(t=><button key={t} aria-pressed={tab===t} onClick={()=>changeView(t)}><Ink name={t}/>{t==="Sentences"?"Patterns":t}</button>)}</nav>}
      {!daily&&issue}
      {lab?<Listening key={tab+level} p={p} update={setP} study={()=>words()} think={tab==="Think"}/>:fun?null:acting?<Studio key={session} d={scene} p={p} open={act} book={()=>line(scene.id==="1-271"?grammar[0][4]:scene.entry)} finish={(branch,clean,text)=>{
        const when=Date.now(),id=scene.id;
        setP(old=>learn({...old,marks:{...old.marks,[id]:rate(old.marks[id],clean,when,text,0)},log:{...old.log,["talk-"+id+"-"+branch]:when}},when,{id,skill:"speaking",source:"Scene",result:clean?"clear":"hint"}));setNow(when);
      }}/>:city?<City p={p} update={setP} study={()=>words()} play={play}/>:daily?<Today issue={issue} reading={()=>changeView("Reading")} act={act} line={line} journal={()=>{showPage(0);journal.current?.showModal()}} city={()=>changeView("City")} key={level} p={p} update={setP} now={now} words={()=>words()}/>:reading?<Reading support={guidance(p.memory,level).support.includes("reading")} marks={p.marks} key={level} level={level} stamps={p.stamps} saved={p.savedWords}
        toggle={key=>setP(old=>({...old,savedWords:old.savedWords.includes(key)?old.savedWords.filter(k=>k!==key):[key,...old.savedWords]}))}
        onWin={(id,n,checks)=>{
          const when=Date.now();
          setP(old=>learn({...old,stamps:combine(old.stamps,{[id]:n})},when,...checks.map(ok=>({id:"",source:"Book" as const,skill:"reading" as const,result:ok?"clear" as const:"miss" as const}))));
        }}/>:<>
      {!practice&&level===1&&tab==="Words"&&<Packs best={p.packBest} complete={(id,n,ids)=>{
        add(ids);setP(old=>({...old,packBest:combine(old.packBest,{[id]:n})}));
      }}/>}
      {patterns&&<div className="sceneBar"><div><small>HSK {level} · 20 grammar topics · {all.length} words</small><h1>Sentence patterns</h1></div>
        <button className="secondary" onClick={()=>{showPage(0);journal.current?.showModal()}}>My lanterns</button></div>}
      <div className="mobile-bar">
        <button onClick={()=>lib.current?.scrollIntoView({block:"start"})}>Browse {practice?"Practice":"HSK "+level} ↓</button>
        <button onClick={practice?room:openSettings}>{practice?"All words":"Set my place"}</button>
      </div>
      <div className="desk">
        <div className="center">
          {practice&&!home&&<div className="row over"><button className="quiet" onClick={room}>← All practice</button><span className="meta">{queue.length} left</span></div>}
          {home?<section className="surface room">
            <span className="eyebrow">{tab==="Grammar"?"Saved grammar":"Your collection"}</span>
            <h2>{!pool.length?"Your first lantern awaits.":matches.length?due.length?due.length+" ready to revisit":"All caught up.":"No matches"}</h2>
            {!pool.length?<><p>Mark an entry as familiar or speak a line to add it here. Every level shares this room.</p>
              <div className="actions"><button className="primary" onClick={()=>words()}>Go to HSK {level} →</button>
                <button className="secondary" onClick={openSettings}>Set my place</button></div></>:
              <><p>{matches.length?"Recall the Mandarin from an English cue, then compare it with the example. Each round has up to five turns.":"Try a different search or level."}</p>
                <div className="actions">
                  {due.length>0&&<button className="primary" onClick={()=>start(due.slice(0,5))}>Review due · {Math.min(due.length,5)} →</button>}
                  {!!matches.length&&<button className={due.length?"secondary":"primary"} onClick={()=>mixed(matches)}>{book?"Practice this level":"Mix my levels"} →</button>}
                </div>
                {matches[0]&&<Saved entry={matches[0]} mark={p.marks[matches[0].id]} open={()=>select(matches[0])}/>}</>}
          </section>:!practice&&tab==="Words"?<WordCard key={e.id} entry={e} total={wordList.length} known={!!p.marks[e.id]}
            learn={()=>{add([e.id]);if(following)select(following,"Words",true)}}
            back={position>0?()=>select(all[position-1],"Words",true):undefined}
            skip={following?()=>select(following,"Words",true):undefined} games={play}/>:<Turn initialSample={practice?0:sample} onLine={line} onScene={practice?undefined:()=>act(scene)} key={session+"-"+e.id} e={e} progress={p} practice={practice}
            onNext={advance} onChoose={select} onPractice={room} more={practice?queue.length>1:!!next}
            nextLabel={practice?"Next turn":next?.frame?"Next pattern":"Next sentence"}
            onKnown={()=>add([e.id])} onRated={record} settings={changes=>setP(prev=>({...prev,...changes}))}/>}
          {!practice&&<div className="below"><button className="quiet" onClick={openSettings}>Partway through HSK {level}? Set your place →</button>
            {tab==="Words"&&<button className="link" onClick={()=>line(e)}>Use {e.word} in a sentence →</button>}</div>}
        </div>
        <aside className="surface library" ref={lib}>
          <div className="row"><h2>{practice?"My practice":"HSK "+level}</h2><span className="meta">{count}{!practice?" / "+all.length:""} words</span></div>
          {!practice?<><div className="meter"><div style={{width:100*count/all.length+"%"}}/></div>
            <small>{spoken.length} spoken · {grammar[li].filter(t=>p.marks[t.id]).length} / 20 grammar topics</small></>:<small>{wordList.filter(w=>p.marks[w.id].spoken).length} spoken · {savedRules.length} grammar topics</small>}
          {practice&&<div className="tabs">{(["Words","Grammar"] as Tab[]).map(t=><button key={t} aria-pressed={tab===t} onClick={()=>changeView(t)}>{t==="Words"?"All words":t}</button>)}</div>}
          {practice&&<select aria-label="Practice level" value={book} onChange={ev=>{setBook(+ev.target.value);setSlice(0)}}><option value={0}>All levels</option>{levels.map(n=><option key={n} value={n}>HSK {n}</option>)}</select>}
          {patterns&&<select aria-label="Jump to a pattern" value={e.frame?e.id:""} onChange={event=>{const rule=index.get(event.target.value);if(rule)line(rule)}}><option value="" disabled>Jump to a grammar topic</option>{grammar[li].map(rule=><option key={rule.id} value={rule.id}>{rule.n} · {rule.word}</option>)}</select>}
          {tab!=="Scenes"&&<input type="search" aria-label="Search entries" placeholder={tab==="Words"?"Word, pinyin, English or #":"Search sentences, words or grammar"} value={filter} onChange={event=>{setFilter(event.target.value);setSlice(0)}}/>}
          <div className="entries">
            {shown.map((w)=>{
              const m=p.marks[w.id];
              return <button key={w.id} className="entry" aria-current={!home&&w.id===e.id?"true":undefined} onClick={()=>practice?start([w]):patterns?select(w,tab,false,Math.max(0,w.examples.findIndex(pair=>pair.some(t=>t.toLowerCase().includes(filter.toLowerCase().trim()))))):select(w,tab)}>
                <span className="num">{m?.spoken?"✓":practice?"H"+w.level:w.frame?"句":w.n}</span>
                <span className="label"><strong>{w.word}</strong><small>{patterns?w.frame?w.meaning:w.examples[0][0]:practice?"HSK "+w.level+" · "+status(m):w.py||w.meaning}</small></span>
                {m&&!m.spoken?<span className="known">✓</span>:<span className="chev">›</span>}
              </button>;
            })}
            {!shown.length&&<p className="empty">{list.length?"No matches.":"Nothing saved here yet."}</p>}
          </div>
          {matches.length>chunk&&<div className="row pages"><button disabled={!page} aria-label="Previous page" onClick={()=>setSlice(page-1)}>←</button>
            <span>{page*chunk+1}–{Math.min(matches.length,page*chunk+chunk)} of {matches.length}</span>
            <button disabled={(page+1)*chunk>=matches.length} aria-label="Next page" onClick={()=>setSlice(page+1)}>→</button></div>}
        </aside>
      </div></>}
    </>}
    </>}
    <dialog ref={journal} aria-label="Spoken sentences" onClose={()=>showPage(-1)}>
      <div className="row"><h2>My lanterns</h2><button aria-label="Close journal" onClick={()=>journal.current?.close()}>✕</button></div>
      <p>Say a line for three different words or grammar topics to light all three lanterns today. Keep your latest sentence for each entry here.</p>
      {lanterns.length===0&&<div className="tip">Finish your first speaking turn to light a lantern.</div>}
      {journalPage>=0&&lanterns.slice(journalPage*3,journalPage*3+3).map(w=>
        <Saved key={w.id} entry={w} mark={p.marks[w.id]} open={()=>{journal.current?.close();select(w)}}/>)}
      {lanterns.length>3&&<div className="row pages"><button disabled={!journalPage} onClick={()=>showPage(journalPage-1)}>←</button><span>{journalPage+1} / {Math.ceil(lanterns.length/3)}</span><button disabled={(journalPage+1)*3>=lanterns.length} onClick={()=>showPage(journalPage+1)}>→</button></div>}
    </dialog>
    <dialog ref={dialog} aria-label="Bookmarks and backup">
      <div className="row"><h2>Pick up your book</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>✕</button></div>
      <button className="secondary" onClick={()=>{dialog.current?.close();words()}}>Open word library →</button>
      <label>Start HSK {level} at word number
        <input placeholder="e.g. 45 or 37b" value={offset} onChange={ev=>setOffset(ev.target.value)}/>
      </label>
      {offset&&<p>{selected?selected.word+" · "+selected.py+" · page "+selected.page:"No matching entry in this book."}</p>}
      <label className="checkbox"><input type="checkbox" checked={bring} onChange={ev=>setBring(ev.target.checked)}/>Add {earlier.length} earlier entries to Practice and Games as recognized</label>
      <button disabled={!selected} className="primary" onClick={jump}>Start here →</button>
      <hr/>
      <Cloud p={p} update={setP} ready={ready&&!warning}/>
      <h2>Carry your progress</h2>
      <p>Progress lives in this browser. Move a backup to another device to merge saved words and restore your bookmarks. The most recent speaking result for each entry wins.</p>
      <div className="inline">
        <button className="secondary" onClick={exportData}>Export</button>
        <label className="secondary import">Import<input type="file" accept="application/json,.json" onChange={ev=>{restore(ev.target.files?.[0]);ev.target.value=""}}/></label>
      </div>
      <p role="status">{notice}</p>
      <small>Private study copy · LingLing Mandarin books 1–5. Book numbers include split readings. Sentence pinyin is generated. Word and syllable recordings by Yue Tan and Chen Wang via <a href="https://github.com/hugolpz/audio-cmn">audio-cmn</a> (CC BY-SA). Neutral le, de, me and ne from <a href="https://www.chinese-lessons.com/sounds/Mandarin_sounds.zip">Chinese Lessons</a> (<a href="https://creativecommons.org/licenses/by-nc-nd/3.0/us/">CC BY-NC-ND 3.0 US</a>). Other audio uses local synthesis or a device voice. Additional definitions adapted from <a href="https://www.mdbg.net/chinese/dictionary?page=cc-cedict">CC-CEDICT</a> via MDBG (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>).</small>
    </dialog>
  </main>;
}
function Saved({entry,mark,open}:{entry:Entry;mark:Mark;open:()=>void}){
  if(!mark.saved)return null;
  return <div className="tip saved"><span className="eyebrow">HSK {entry.level} · {entry.word} · {status(mark)}</span><Chant text={mark.saved} show small/><div className="inline centered"><Hear text={mark.saved}/><button className="quiet" onClick={open}>Revisit lesson →</button></div></div>;
}
