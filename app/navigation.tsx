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
 const [value,setValue]=useState("");
 const [cursor,point]=useState(0);
 const rows=useRef<HTMLDivElement>(null);
 const q=fold(value);
 const match=(s:string)=>fold(s).includes(q);
 const enough=distinct(words).length>=2;
 const activities:Choice[]=groups.flatMap(g=>g.items.map(s=>({
   name:names[s],detail:chinese[s]+" · "+g.title,icon:s,run:()=>navigate(s)
 })));
 const games:Choice[]=[{id:"garden" as const,title:"Sentence garden"},...modes].map(m=>{
   const enabled=m.id==="garden"?!!words.length:enough;
   return {name:m.title,icon:"Games",detail:enabled?"Play now":"Open Games · study "+(m.id==="garden"?"one word":"two distinct words"),
     run:()=>enabled?play(m.id):navigate("Games")};
 });
 const item=(w:Entry):Choice=>({name:w.word,detail:(w.frame?w.meaning:w.py+" · "+gloss(w))+" · HSK "+w.level,word:w,icon:w.frame?"Sentences":"Words",run:()=>open(w)});
 const bookmarks=[item(vocabulary.find(w=>w.id===p.places[p.active-1])!)];
 const results=q?[
   ...[...activities,...games].filter(x=>match(x.name)||match(chinese[x.icon])),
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
     <input autoFocus type="search" placeholder="Word, pinyin, English, game…" aria-label="Search Kāikǒu"
      value={value} onChange={e=>{point(0);setValue(e.target.value);rows.current?.scrollTo(0,0)}}
      onKeyDown={e=>{
        if(e.nativeEvent.isComposing)return;
        if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();move(e.key==="ArrowDown"?1:-1)}
        if(e.key==="Enter"&&results[cursor]){e.preventDefault();choose(results[cursor])}
      }}/>
   </div>
   <small className="finderLabel" role="status">{q?results.length?"Top matches · all HSK levels":"No matches. Try a shorter search.":"Your bookmark & shortcuts"}</small>
   <div className="foundRows" ref={rows}>
    {results.map((x,i)=><div key={x.word?.id||x.name} data-active={i===cursor}>
      <button onClick={()=>choose(x)} onFocus={()=>point(i)}>
       <Ink name={x.icon}/><span><b lang={x.word?"zh-Hans":undefined}>{x.name}</b>
       <small>{x.detail}</small></span>
       {x.word&&p.marks[x.word.id]&&<span className="finderKnown" aria-label="Studied">✓</span>}
      </button>
      {x.word&&!x.word.frame?<Hear text={x.word.word} py={x.word.py} label={"Hear "+x.word.word}/>:<Ink name="arrow"/>}
    </div>)}
   </div>
   <small className="finderFoot">Listen here or open a word to move your bookmark.</small>
 </>
}

function Journey({p,words,now,go}:{p:Progress;words:Entry[];now:number;go:(s:Section)=>void}){
 const {week,days,streak}=activity(p.log,now);
 const stats: [Section,number,string][]=[
   ["Words",words.length,"Words studied"],["Games",Object.values(p.stars).reduce((a,b)=>a+b,0),"Arcade stars"],
   ["Reading",Object.keys(p.stamps).length,"Reading stamps"],["Games",words.filter(w=>p.log["bloom-"+w.id]).length,"Words in bloom"]
 ];
 return <>
  <div className="weekSky">
    <div><b>{streak} day{streak===1?"":"s"} in a row</b><span>{days} study {days===1?"day":"days"}</span></div>
    <div className="weekDays">{week.map(({date,count},i)=>
     <div key={+date} aria-label={date.toDateString()+", "+count+" of 3"} title={date.toDateString()+", "+count+" of 3"}>
       <span className={"dayLantern light"+count}><Ink name="lantern"/></span>
       {i===6?"Today":date.toLocaleDateString("en",{weekday:"short"})}
     </div>)}</div>
    <p>Complete a lesson, review or daily reading to light a lantern. Each extra check makes it brighter.</p>
  </div>
  <div className="journeyStats">{stats.map(([section,total,label])=><button key={label} onClick={()=>go(section)}>
   <Ink name={section}/><strong>{total.toLocaleString()}</strong>{label}
  </button>)}</div>
  <h3>My word collection</h3>
  {books.map((book,i)=>{
    const count=book.filter(w=>p.marks[w.id]).length;
    return <div className="shelfMeter" key={i}>HSK {i+1}<div className="meter"><div style={{width:100*count/book.length+"%"}}/></div><small>{count} / {book.length}</small></div>
  })}
 </>
}

export function Navigation(props:Props){
 const {active,p,words,now,navigate,settings,journal}=props;
 const [panel,setPanel]=useState<"more"|"search"|"journey">();
 const [dark,theme]=useState(false);
 const modal=useRef<HTMLDialogElement>(null);
 const search=useRef<HTMLButtonElement>(null);
 const {streak}=activity(p.log,now);
 function open(name:NonNullable<typeof panel>){setPanel(name);modal.current?.showModal()}
 function close(){modal.current?.close()}
 function go(s:Section){close();navigate(s)}
 function toggle(){
   document.documentElement.classList.toggle("moon",!dark);theme(!dark);
   try{localStorage.setItem("kaikou.appearance",dark?"paper":"moon")}catch{/* Session only. */}
 }
 useEffect(()=>{
   const timer=window.setTimeout(()=>theme(document.documentElement.classList.contains("moon")),0);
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
 const brand=<button className="brand" onClick={()=>go("Today")} aria-label="Kāikǒu home"><i/>Kāikǒu <span lang="zh-Hans">开口</span></button>;
 function link(s:Section){
   return <button key={s} className={s==="Games"?"play-tab":s==="Practice"?"practice":""} aria-current={active===s?"page":undefined} onClick={()=>go(s)}>
     <Ink name={s}/>{names[s]}{s==="Practice"?<small>{words.length}</small>:<small lang="zh-Hans">{chinese[s]}</small>}
   </button>
 }
 const menu=groups.map(g=><div key={g.title} className="navGroup">
   <div>{g.title}</div>{g.items.map(link)}
 </div>);
 const lanterns=<button className="navJournal" onClick={()=>{close();journal()}}><Ink name="lantern"/>My lanterns<Ink name="arrow"/></button>;
 const preferences=<button className="navSettings" onClick={()=>{close();settings()}} title="Bookmarks and backup" aria-label="Bookmarks and backup"><Ink name="settings"/><span>Bookmarks and backup</span></button>;
 return <>
  <a href="#study" className="skipStudy">Skip to study</a>
  <aside className="rail">
   {brand}
   <nav aria-label="Study activities">{menu}</nav>
   <div className="railBase">{lanterns}<div className="railPainting" aria-hidden="true"/></div>
  </aside>
  <header className="studyBar">
   {brand}
   <nav aria-label="HSK programs">{books.map((_,i)=><button key={i} aria-pressed={p.active===i+1} onClick={()=>props.level(i+1)}>HSK {i+1}</button>)}</nav>
   <select aria-label="HSK level" value={p.active} onChange={e=>props.level(+e.target.value)}>
    {books.map((_,i)=><option key={i} value={i+1}>HSK {i+1}</option>)}
   </select>
   <button className="navSearch" ref={search} aria-label="Search words and activities" title="Search words and activities (Ctrl K)" onClick={()=>open("search")}>
    <Ink name="search"/><span>Find anything</span><kbd>Ctrl K</kbd>
   </button>
   <button className="navStreak" onClick={()=>open("journey")} aria-label={"My progress, "+streak+" day streak"} title="My progress"><Ink name="flame"/>{streak}</button>
   <button className="navTheme" title={dark?"Use paper theme":"Use moonlight theme"} aria-label={dark?"Use paper theme":"Use moonlight theme"} onClick={toggle}><Ink name={dark?"Today":"moon"}/></button>
   {preferences}
  </header>
  <nav className="dock" aria-label="Quick navigation">{dock.map(link)}
    <button aria-current={!dock.includes(active)?"page":undefined} onClick={()=>open("more")}><Ink name="more"/>More</button>
  </nav>
  <dialog className="navigateSheet" ref={modal} aria-label={panel==="more"?"All activities":panel==="journey"?"My progress":"Find anything"}
   onClick={e=>{if(e.target===modal.current)close()}} onClose={()=>setPanel(undefined)}>
   <div className="sheetInterior">
    <div className="row"><h2>{panel==="more"?"Explore Kāikǒu":panel==="search"?"Find anything":"My progress"}</h2>
     <button onClick={close} aria-label="Close panel"><Ink name="close"/></button></div>
    {panel==="more"?<><nav className="allLinks" aria-label="All activities">{menu}</nav>
     <div className="sheetEnd">{lanterns}{preferences}</div></>:panel==="search"?<Finder {...props} close={close}/>:panel==="journey"?<Journey p={p} now={now} words={words} go={go}/>:null}
   </div>
  </dialog>
 </>
}
