import {chineseFor,useUI} from "./interface";
import {useEffect,useRef,useState} from "react";
import {Ink} from "./river";
import {books,fold,type Entry,type Progress} from "./study";
import {grammar} from "./grammar";
import {distinct,gloss,modes,type Mode} from "./deck";
import {searchBank} from "./garden";
import {activity} from "./activity";
import {Hear} from "./voice";

const groups=[
 {title:"Study",items:["Today","Words","Sentences","Practice"]},
 {title:"Immersion",items:["Reading","Listening","Scenes","Think"]},
 {title:"Explore",items:["Games","City","Fun"]},
] as const;
const names={Today:"Today",Words:"Words",Sentences:"Patterns",Practice:"Practice",Reading:"Reading",Listening:"Listening",Scenes:"Scenes",Think:"Think",Games:"Games",City:"Lantern City",Fun:"Fun"};
const chinese={Today:"今天",Words:"词汇",Sentences:"句型",Practice:"练习",Reading:"阅读",Listening:"听力",Scenes:"对话",Think:"思考",Games:"游戏",City:"灯城",Fun:"趣味"};
export type Section=keyof typeof names;
export type Launch=Mode|"garden";
type Props={
 active:Section;p:Progress;words:Entry[];now:number;
 navigate:(s:Section)=>void;level:(n:number)=>void;open:(w:Entry)=>void;
 play:(mode:Launch)=>void;settings:()=>void;journal:()=>void;
};
const vocabulary=books.flat();
const rules=grammar.flat();
const dock:Section[]=["Today","Words","Practice","Games"];
type Choice={name:string;detail:string;icon:Section;run:()=>void;word?:Entry};

function Finder({navigate,play,open,words,p,close}:Props&{close:()=>void}){
 const ui=useUI();
 const [value,setValue]=useState("");
 const [cursor,point]=useState(0);
 const rows=useRef<HTMLDivElement>(null);
 const q=fold(value);
 const match=(s:string)=>fold(s).includes(q);
 const enough=distinct(words).length>=2;
 const activities:Choice[]=groups.flatMap(g=>g.items.map(s=>({
   name:names[s],detail:p.active>=3?g.title:chinese[s]+" · "+g.title,icon:s,run:()=>navigate(s)
 })));
 const games:Choice[]=[{id:"garden" as const,title:"Sentence garden"},...modes].map(m=>{
   const enabled=m.id==="garden"?!!words.length:enough;
   return {name:m.title,icon:"Games",detail:enabled?"Play now":"Open Games · study "+(m.id==="garden"?"one word":"two distinct words"),
     run:()=>enabled?play(m.id):navigate("Games")};
 });
 const item=(w:Entry):Choice=>({name:w.word,detail:(w.frame?ui(w.meaning):w.py+(ui.level>=4?"":" · "+gloss(w)))+" · HSK "+w.level,word:w,icon:w.frame?"Sentences":"Words",run:()=>open(w)});
 const bookmarks=[item(vocabulary.find(w=>w.id===p.places[p.active-1])!)];
 const results=q?[
   ...[...activities,...games].filter(x=>match(x.name)||match(chineseFor(x.name))||match(chinese[x.icon])),
   ...searchBank(vocabulary,value).slice(0,16).map(item),
   ...rules.filter(w=>match(w.word)||match(w.meaning)).slice(0,5).map(item)
 ]:[...bookmarks,...games.slice(0,4),...activities,...games.slice(4)];
 function choose(choice:Choice){
   close();choice.run();
 }
 function move(direction:number){
   if(!results.length)return;
   const i=(cursor+direction+results.length)%results.length;
   point(i);rows.current?.children[i]?.scrollIntoView({block:"nearest"});
 }
 return <>
   <div className="finderInput"><Ink name="search"/>
     <input autoFocus type="search" placeholder={ui("Word, pinyin, English, game…")} aria-label={ui("Search Kāikǒu")}
      value={value} onChange={e=>{point(0);setValue(e.target.value);rows.current?.scrollTo(0,0)}}
      onKeyDown={e=>{
        if(e.nativeEvent.isComposing)return;
        if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();move(e.key==="ArrowDown"?1:-1)}
        if(e.key==="Enter"&&results[cursor]){e.preventDefault();choose(results[cursor])}
      }}/>
   </div>
   <small className="finderLabel" role="status">{q?results.length?ui("Top matches · all HSK levels"):ui("No matches. Try a shorter search."):ui("Your bookmark & shortcuts")}</small>
   <div className="foundRows" ref={rows}>
    {results.map((x,i)=><div key={x.word?.id||x.name} data-active={i===cursor}>
      <button onClick={()=>choose(x)} onFocus={()=>point(i)}>
       <Ink name={x.icon}/><span><b lang={x.word?"zh-Hans":undefined}>{ui(x.name)}</b>
       <small>{ui(x.detail)}</small></span>
       {x.word&&p.marks[x.word.id]&&<span className="finderKnown" aria-label={ui("Studied")}>✓</span>}
      </button>
      {x.word&&!x.word.frame?<Hear text={x.word.word} py={x.word.py} label={ui("Hear ")+x.word.word}/>:<Ink name="arrow"/>}
    </div>)}
   </div>
   <small className="finderFoot">{ui("Listen here or open a word to move your bookmark.")}</small>
 </>
}

type Destination=Section|"garden";
function Journey({p,words,now,go}:{p:Progress;words:Entry[];now:number;go:(s:Destination)=>void}){
 const ui=useUI();
 const {week,days,streak}=activity(p.log,now);
 const stats: [Destination,number,string][]=[
   ["Words",words.length,"Words studied"],["Games",Object.values(p.stars).reduce((a,b)=>a+b,0),"Arcade stars"],
   ["Reading",Object.keys(p.stamps).length,"Reading stamps"],["garden",words.filter(w=>p.log["bloom-"+w.id]).length,"Words in bloom"]
 ];
 return <>
  <div className="weekSky">
    <div><b>{ui.pair(streak+" day"+(streak===1?"":"s")+" in a row","连续学习 "+streak+" 天")}</b><span>{ui.pair(days+" study "+(days===1?"day":"days"),"共 "+days+" 天")}</span></div>
    <div className="weekDays">{week.map(({date,count},i)=>
     <div key={+date} aria-label={date.toLocaleDateString(ui.level>=3?"zh-CN":"en")+", "+count+ui(" of 3")} title={date.toLocaleDateString(ui.level>=3?"zh-CN":"en")+", "+count+ui(" of 3")}>
       <span className={"dayLantern light"+count}><Ink name="lantern"/></span>
       {i===6?ui("Today"):date.toLocaleDateString(ui.level>=3?"zh-CN":"en",{weekday:"short"})}
     </div>)}</div>
    <p>{ui("Complete a lesson, review or daily reading to light a lantern. Each extra check makes it brighter.")}</p>
  </div>
  <div className="journeyStats">{stats.map(([section,total,label])=><button key={label} onClick={()=>go(section)}>
   <Ink name={section}/><strong>{total.toLocaleString()}</strong>{ui(label)}
  </button>)}</div>
  <h3>{ui("My word collection")}</h3>
  {books.map((book,i)=>{
    const count=book.filter(w=>p.marks[w.id]).length;
    return <div className="shelfMeter" key={i}>HSK {i+1}<div className="meter"><div style={{width:100*count/book.length+"%"}}/></div><small>{count} / {book.length}</small></div>
  })}
 </>
}

export function Navigation(props:Props){
 const ui=useUI();
 const {active,p,words,now,navigate,settings,journal}=props;
 const [panel,setPanel]=useState<"more"|"search"|"journey">();
 const [dark,theme]=useState(false);
 const [compact,setCompact]=useState(false);
 const sidebarAction=compact?"Expand sidebar":"Collapse sidebar";
 function toggleSidebar(){
   const next=document.documentElement.classList.toggle("compactRail");
   setCompact(next);
   try{localStorage.setItem("kaikou.sidebar",next?"compact":"full")}catch{/* Session only. */}
 }
 const modal=useRef<HTMLDialogElement>(null);
 const search=useRef<HTMLButtonElement>(null);
 const {streak}=activity(p.log,now);
 function open(name:NonNullable<typeof panel>){setPanel(name);modal.current?.showModal()}
 function close(){modal.current?.close()}
 function go(s:Destination){
   close();
   if(s==="garden"){
     if(words.length)props.play("garden");
     else navigate("Words");
   }else navigate(s);
 }
 function toggle(){
   document.documentElement.classList.toggle("moon",!dark);theme(!dark);
   try{localStorage.setItem("kaikou.appearance",dark?"paper":"moon")}catch{/* Session only. */}
 }
 useEffect(()=>{
   const timer=window.setTimeout(()=>{
     theme(document.documentElement.classList.contains("moon"));
     setCompact(document.documentElement.classList.contains("compactRail"));
   },0);
   function shortcut(e:KeyboardEvent){
     if(e.isComposing||e.defaultPrevented||document.querySelector("dialog[open]"))return;
     if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k")||
       (e.key==="/"&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!(e.target as Element)?.closest("input,textarea,select,[contenteditable]"))){
       e.preventDefault();search.current?.click();
     }
   }
   document.addEventListener("keydown",shortcut);
   return ()=>{clearTimeout(timer);document.removeEventListener("keydown",shortcut)};
 },[]);
 const brand=<button className="brand" onClick={()=>go("Today")} aria-label={ui("Kāikǒu home")}><i/>{ui.level>=4?"开口":<>Kāikǒu <span lang="zh-Hans">开口</span></>}</button>;
 function link(s:Section){
   const main=ui.level>=2?chinese[s]:names[s];
   const sub=ui.level===1?chinese[s]:ui.level<4?names[s]:"";
   return <button key={s} title={ui.level===2?chinese[s]+" · "+names[s]:ui(names[s])} className={s==="Games"?"play-tab":s==="Practice"?"practice":""} aria-current={active===s?"page":undefined} onClick={()=>go(s)}>
     <Ink name={s}/><span>{main}</span>{sub&&!(ui.level===1&&s==="Practice")&&<small lang={ui.level===1?"zh-Hans":"en"}>{sub}</small>}{s==="Practice"&&<small>{words.length}</small>}
   </button>
 }
 const menu=groups.map(g=><div key={g.title} className="navGroup">
   <div>{ui(g.title)}</div>{g.items.map(link)}
 </div>);
 const lanterns=<button className="navJournal" title={ui("My lanterns")} onClick={()=>{close();journal()}}><Ink name="lantern"/><span>{ui("My lanterns")}</span><Ink name="arrow"/></button>;
 const preferences=<button className="navSettings" onClick={()=>{close();settings()}} title={ui("Bookmarks and backup")} aria-label={ui("Bookmarks and backup")}><Ink name="settings"/><span>{ui("Bookmarks and backup")}</span></button>;
 return <>
  <a href="#study" className="skipStudy">{ui("Skip to study")}</a>
  <aside className="rail">
   <div className="railTop">{brand}
    <button className="railToggle" onClick={toggleSidebar} title={ui(sidebarAction)} aria-label={ui(sidebarAction)} aria-expanded={!compact} aria-controls="studyLinks">
     <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      <rect x="2" y="4" width="20" height="16" rx="3"/><path d="M9 4v16"/><path className="railChevron" d="m16.5 9-3 3 3 3"/>
     </svg>
    </button>
   </div>
   <nav id="studyLinks" aria-label={ui("Study activities")}>{menu}</nav>
   <div className="railBase">{lanterns}<div className="railPainting" aria-hidden="true"/></div>
  </aside>
  <header className="studyBar">
   {brand}
   <nav aria-label={ui("HSK programs")}>{books.map((_,i)=><button key={i} aria-pressed={p.active===i+1} onClick={()=>props.level(i+1)}>HSK {i+1}</button>)}</nav>
   <select aria-label={ui("HSK level")} value={p.active} onChange={e=>props.level(+e.target.value)}>
    {books.map((_,i)=><option key={i} value={i+1}>HSK {i+1}</option>)}
   </select>
   <button className="navSearch" ref={search} aria-label={ui("Search words and activities")} title={ui("Search words and activities (Ctrl K)")} onClick={()=>open("search")}>
    <Ink name="search"/><span>{ui("Find anything")}</span><kbd>Ctrl K</kbd>
   </button>
   <button className="navStreak" onClick={()=>open("journey")} aria-label={ui("My progress, ")+streak+ui(" day streak")} title={ui("My progress")}><Ink name="flame"/>{streak}</button>
   <button className="navTheme" title={dark?ui("Use paper theme"):ui("Use moonlight theme")} aria-label={dark?ui("Use paper theme"):ui("Use moonlight theme")} onClick={toggle}><Ink name={dark?"Today":"moon"}/></button>
   {preferences}
  </header>
  <nav className="dock" aria-label={ui("Quick navigation")}>{dock.map(link)}
    <button aria-current={!dock.includes(active)?"page":undefined} onClick={()=>open("more")}><Ink name="more"/>{ui.level===2||ui.level===3?<><span>更多</span><small lang="en">More</small></>:ui("More")}</button>
  </nav>
  <dialog className="navigateSheet" ref={modal} aria-label={panel==="more"?ui("All activities"):panel==="journey"?ui("My progress"):ui("Find anything")}
   onClick={e=>{if(e.target===modal.current)close()}} onClose={()=>setPanel(undefined)}>
   <div className="sheetInterior">
    <div className="row"><h2>{panel==="more"?ui("All activities"):panel==="search"?ui("Find anything"):ui("My progress")}</h2>
     <button onClick={close} aria-label={ui("Close panel")}><Ink name="close"/></button></div>
    {panel==="more"?<><nav className="allLinks" aria-label={ui("All activities")}>{menu}</nav>
     <div className="sheetEnd">{lanterns}{preferences}</div></>:panel==="search"?<Finder {...props} close={close}/>:panel==="journey"?<Journey p={p} now={now} words={words} go={go}/>:null}
   </div>
  </dialog>
 </>
}
