import {useUI} from "./interface";
import {Shelf,Gloss} from "./glyphs";
import {useState,useRef} from "react";
import {type Scores} from "./deck";
import {courses} from "./course";
import {drills,suggested} from "./book-reading";
import type {Mark} from "./study";
import {mail,type Letter} from "./postcards";
import {Chant,Hear} from "./voice";

function Stamp({letter,level}:{letter:Letter;level:number}){
  return <div className={"stamp ink"+level} aria-hidden>
    <svg viewBox="0 0 100 112" fill="none">
      <path fill="var(--wash)" d="M0 0h100v112H0z"/>
      <circle fill="#ffcc83" cx="66" cy="34" r="21"/>
      <path fill="currentColor" opacity=".35" d="M0 59Q18 51 30 55Q50 61 72 48T100 37V112H0"/>
      <path fill="currentColor" d="M0 55Q28 58 40 68T100 58V112H0"/>
      <path stroke="#fff3d2" opacity=".65" strokeWidth="1.6" d="M58 74h21m-29 5h40m-31 6h18M8 80h27m-12 6h20"/>
      {level===1?<path fill="currentColor" d="M14 63Q13 52 22 48Q16 45 19 31L25 36H32L38 31Q40 45 34 48Q42 53 40 66ZM14 66Q2 61 7 51Q11 45 13 50Q5 56 20 63"/>:
       <path fill="currentColor" d="M11 59h33l-4-5H15v-8h22v9H15l-6-5q6 0 12-4l6-7 6 7q6 4 12 4l-4 3H12z"/>}
      <text x="50" y="105" fill="#fff3d2" fontSize="14" textAnchor="middle" letterSpacing="2">HSK {level}</text>
      <text x="11" y="22" fill="currentColor" fontWeight="bold" fontSize="19">{letter.stamp}</text>
      <rect x="1" y="1" width="98" height="110" stroke="currentColor" strokeWidth="2"/>
    </svg>
  </div>;
}

export function Reading({level,marks,stamps,onWin,saved,toggle,support}:{support:boolean;marks:Record<string,Mark>;saved:string[];toggle:(key:string)=>void;level:number;stamps:Scores;onWin:(id:string,n:number,checks:boolean[])=>void}){
 const ui=useUI();
  const [book,choose]=useState(false);
  const letters=(book?drills:mail)[level-1];
  const pick=suggested(level,marks,stamps);
  const [slot,setSlot]=useState(()=>Math.max(0,letters.findIndex(l=>!stamps[l.id])));
  const [attempt,reset]=useState(0);
  const storyStart=useRef<HTMLDivElement>(null);
  const [py,showPy]=useState(support);
  const [en,showEn]=useState(false);
  const letter=letters[slot];
  const [drawer,setDrawer]=useState<"saved"|"paste"|null>(null);
  const [draft,setDraft]=useState("");
  const [personal,setPersonal]=useState("");
  const lines=personal.match(/[^。！？\n]{1,140}[。！？]?/g)?.filter(l=>/[一-鿿]/.test(l))||[];
  function open(n:number){
    setSlot(n);reset(old=>old+1);
    if(storyStart.current)storyStart.current.scrollIntoView({block:"start",behavior:"instant"});
    else window.scrollTo({top:0,behavior:"instant"});
  }
  return <Shelf.Provider value={{saved,toggle}}><section className="post">
    <div className="postHead"><div><div className="eyebrow">{ui("Reading · HSK")} {level}</div><h1>{ui("Midnight Post")}</h1></div>
      <div className="mailCount">{letters.filter(l=>stamps[l.id]).length} / {letters.length} {ui("stamps")}</div></div>
    <div className="inline shelfBar">
      <button aria-pressed={!drawer&&!book} onClick={()=>{setDrawer(null);if(book){choose(false);setSlot(Math.max(0,mail[level-1].findIndex(l=>!stamps[l.id])))}}}>{ui("Stories")}<span aria-hidden> · {mail[level-1].length}</span></button>
      <button aria-pressed={!drawer&&book} onClick={()=>{setDrawer(null);if(!book){choose(true);setSlot(pick)}}}>{ui("Book practice")}<span aria-hidden> · {drills[level-1].length}</span></button>
      <button aria-pressed={drawer==="paste"} onClick={()=>setDrawer("paste")}>{ui("Paste text")}</button>
      <button aria-pressed={drawer==="saved"} onClick={()=>setDrawer("saved")}>{ui("Saved ·")} {saved.length}</button>
    </div>
    {drawer==="saved"?<article className="surface clippings"><h2>{ui("Saved from reading")}</h2>
      <p>{ui("Collected across all five levels. Saving keeps a word here without marking it studied.")}</p>
      {saved.length===0&&<p>{ui("Tap a word in a story and choose Save.")}</p>}
      {saved.map(key=>{
        const [text,py]=key.split("|");
        return <div key={key} className="savedClip"><Gloss text={text} py={py}/><button className="quiet" onClick={()=>toggle(key)}>{ui("Remove")}</button></div>
      })}
      <button className="secondary" onClick={()=>setDrawer(personal?"paste":null)}>{ui("Back to reading")}</button>
    </article>:drawer==="paste"?<article className="surface clippings">
      {!personal?<><h2>{ui("Read your own text")}</h2><p>{ui("Paste up to 2,500 characters. Only words you save are kept after you leave Reading.")}</p>
        <textarea aria-label={ui("Chinese passage")} maxLength={2500} rows={6} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="在这里输入中文…"/>
        <button className="primary" disabled={!/[一-鿿]/.test(draft)} onClick={()=>setPersonal(draft)}>{ui("Start reading →")}</button></>:
        <><div className="inline tools"><Hear label={ui("Read aloud")} text={lines.join("\n")}/><button aria-pressed={py} onClick={()=>showPy(!py)}>{ui("Pinyin")}</button>
        <button onClick={()=>setPersonal("")}>{ui("Edit text")}</button></div>
        {lines.map((line,i)=><div key={i} className="mailLine"><Hear text={line} label={ui("Play line ")+(i+1)}/><Chant text={line} show={py} small/></div>)}</>}
    </article>:<>
    {book?<div className="bookPick">
      <label>{ui("Read four separate lines from your book")}
        <select aria-label={ui("Reading pack")} value={slot} onChange={e=>open(Number(e.target.value))}>
          {letters.map((l,i)=><option key={l.id} value={i}>{stamps[l.id]?"✓ ":""}{ui("Pack")} {i+1} · {ui(l.title)}{i===pick?ui(" · Suggested"):""}</option>)}
        </select>
      </label>
      <small>{drills[level-1].length} {ui("packs ·")} {courses[level-1][slot].words.filter(w=>marks[w.id]).length} {ui("words studied in this pack")}</small>
    </div>:<nav aria-label={ui("Reading exercises")} className="mailList">{letters.map((l,i)=>
      <button key={l.id} aria-pressed={i===slot} onClick={()=>{if(i!==slot)open(i)}}>
        <span>{stamps[l.id]?"✓":String(i+1).padStart(2,"0")}</span>{ui(l.title)}
        {stamps[l.id]&&<small aria-label={stamps[l.id]+ui(" stars")}>{"★".repeat(stamps[l.id])}</small>}
      </button>)}</nav>}
    <div ref={storyStart} className="storyStart"/>
    <Exercise key={letter.id+attempt} {...{level,letter,py,en,onWin}} best={stamps[letter.id]}
      pinyin={()=>showPy(!py)} english={()=>showEn(!en)} replay={()=>open(slot)} next={()=>open((slot+1)%letters.length)}/>
    </>}
  </section></Shelf.Provider>;
}

function Exercise({level,letter,py,en,pinyin,english,onWin,best,replay,next}:{
  level:number;letter:Letter;py:boolean;en:boolean;pinyin:()=>void;english:()=>void;best?:number;
  onWin:(id:string,n:number,checks:boolean[])=>void;replay:()=>void;next:()=>void;
}){
 const ui=useUI();
  const [line,setLine]=useState(-1);
  const [step,advance]=useState(0);
  const [misses,miss]=useState<number[]>([]);
  const [stars,score]=useState(3);
  const checks=useRef<boolean[]>([]);
  const [right,solved]=useState(false);
  const clues=useRef<(HTMLDivElement|null)[]>([]);
  const [prompt,choices,answer,clue]=letter.questions[step];
  const final=step===letter.questions.length-1;
  function choose(i:number){
    if(right||misses.includes(i))return;
    if(i!==answer){
      if(!misses.length)score(stars-1);
      miss([...misses,i]);return;
    }
    solved(true);
    checks.current[step]=!misses.length;
    if(final)onWin(letter.id,stars,checks.current);
  }
  return <div className="mailBody">
    <article className="surface letter">
      <div className="row"><div><span className="eyebrow">{letter.id.startsWith("book-")?ui("Book practice · Pack ")+(drills[level-1].indexOf(letter)+1):ui("Postcard · ")+(mail[level-1].indexOf(letter)+1)}</span>
        <h2>{ui(letter.title)}</h2></div><Stamp letter={letter} level={level}/></div>
      <div className="tools inline">
        <Hear label={ui("Read aloud")} text={letter.lines.map(l=>l[0]).join("\n")} onLine={setLine}/>
        <button aria-pressed={py} onClick={pinyin}>{ui("Pinyin")}</button>
        <button aria-pressed={en} onClick={english}>{ui("English")}</button>
      </div>
      <small>{ui("Tap a word to hear it, see its meaning or save it.")}</small>
      <div className="lines">
        {letter.lines.map(([zh,translation],i)=>
          <div key={i} ref={el=>{clues.current[i]=el}} className={"mailLine"+(line===i?" active":"")+((right||misses.length)&&clue===i?" clue":"")}>
            {letter.id.startsWith("book-")&&<small>{i+1}</small>}<Hear text={zh} label={ui("Play line ")+(i+1)}/>
            <div><Chant text={zh} show={py} small/>{en&&<p>{translation}</p>}</div>
          </div>)}
      </div>
    </article>
    <aside className="surface mailQuiz">
      {final&&right?<div className="collected" role="status">
        <div className="seal"><Stamp level={level} letter={letter}/></div>
        <div className="earned">{"★".repeat(stars)}{"☆".repeat(3-stars)}</div>
        <h2>{best&&best>stars?ui("Story solved!"):ui("Stamp collected!")}</h2>
        <p>{ui(letter.title)} {ui("· Best")} {best||stars}/3</p>
        <p>{letter.lines[clue][1]}</p>
        <button className="primary" onClick={next}>{letter.id.startsWith("book-")?ui("Next pack"):ui("Next postcard")} →</button>
        <button className="quiet" onClick={replay}>{ui("Read again")}</button>
      </div>:<>
      <div className="row"><div className="eyebrow">{ui("Question")} {step+1} / {letter.questions.length}</div>
        <span className="earned" aria-label={stars+ui(" stars left")}>{"★".repeat(stars)}{"☆".repeat(3-stars)}</span></div>
      <h2>{letter.id.startsWith("book-")?ui.pair(prompt,"第 "+(clue+1)+" 句是什么意思？"):ui(prompt)}</h2>
      <div className="answerList">
        {choices.map((choice,i)=><button className={right&&answer===i?"correct":""} key={choice}
          disabled={right||misses.includes(i)} onClick={()=>choose(i)}><i>{"ABC"[i]}</i><span lang="zh-Hans">{choice}</span>{right&&answer===i?"✓":misses.includes(i)?"×":""}</button>)}
      </div>
      <div aria-live="polite">{right?<><p><b>{ui("Exactly!")}</b> {letter.lines[clue][1]}</p>
        <button className="primary" onClick={()=>{advance(step+1);miss([]);solved(false)}}>{ui("Next question →")}</button></>:
        misses.length?<><p>{ui("Take another look at line")} {clue+1}.</p>
          <button className="quiet" onClick={()=>clues.current[clue]?.scrollIntoView({block:"center"})}>{ui("Show clue ↑")}</button></>:
        <small>{best?ui("Personal best · ")+best+ui("/3 stars"):ui("Solve both questions to collect the stamp.")}</small>}</div>
      </>}
    </aside>
  </div>;
}
