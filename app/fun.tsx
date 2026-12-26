import {useUI} from "./interface";
import {useState} from "react";
import {type Issue,sayings} from "./edition";
import {Chant,Hear} from "./voice";

const culture=[
 ["剪纸","A window in red","Paper cuttings can decorate windows or mark a wedding. Look for the spaces left between the shapes.","chinese-paper-cutting-00219"],
 ["喝茶","Tea and company","Making and sharing tea can be part of welcoming a guest. Offer a cup with this little question.","traditional-tea-processing-techniques-and-associated-social-practices-in-china-01884","喝茶吗？"],
 ["端午节","Race day","The Dragon Boat Festival starts on the fifth day of the fifth lunar month. Can you find the character for boat?","dragon-boat-festival-00225","龙舟"],
 ["书法","Brush and ink","Chinese calligraphy includes five major script styles. Notice the balance of the strokes in this character for eternity.","chinese-calligraphy-00216","永"]
];
const cinema=[
 ["一一","Yi Yi","A family in Taipei, across a year. Listen for the different ways family members address each other.","家人","https://www.criterion.com/films/781-yi-yi"],
 ["归来","Coming Home","A reunion complicated by lost memories. Listen for names and words about remembering.","回家","https://www.sonyclassics.com/cominghome/"],
 ["牯岭街少年杀人事件","A Brighter Summer Day","A darker story of adolescence in 1960s Taiwan. Listen for changes in how friends and adults speak. Contains violence.","朋友","https://www.criterion.com/films/28596-a-brighter-summer-day"]
];
const jokes=[
 {setup:"我只看五分钟。",punch:"天亮了。",meaning:"“I’ll watch for just five minutes.” Suddenly it’s daylight."},
 {setup:"今天早点睡。",punch:"明天再开始吧。",meaning:"“I’ll go to bed early today.” Let’s start tomorrow."},
 {setup:"我不饿。",punch:"你的面好香啊！",meaning:"“I’m not hungry.” But those noodles of yours smell so good!"}
];
const riddles=[
 {question:"有头有尾，没有身体。",answer:"硬币",clue:"Look in a pocket.",why:"A coin has heads and tails, but no body."},
 {question:"什么东西越洗越小？",answer:"肥皂",clue:"You use it at the sink.",why:"Soap gets smaller with every wash."},
 {question:"什么有耳朵，却听不见？",answer:"杯子",clue:"You can hold it while drinking tea.",why:"A cup with a handle. A handle can be called a cup’s ear."}
];
function Fox({surprised=false}:{surprised?:boolean}){
 return <svg className="funFox" viewBox="0 0 132 110" aria-hidden="true">
 <g fill="#cd512c" stroke="#582e25" strokeWidth="3" strokeLinejoin="round"><path d="M18 51 14 9Q40 16 48 29Q66 23 84 29Q98 14 118 9L114 51L126 78Q66 129 6 78Z"/></g>
 <path fill="#692d2a" d="m22 22 4 23 13-12Zm88 0-4 23-13-12Z"/>
 <path fill="#fff0cc" d="M9 77q20-22 57 1 37-23 57-1Q65 125 9 77"/>
 <ellipse cx="66" cy="76" rx="7" ry="5" fill="#281f22"/>
 <g stroke="#281f22" strokeWidth="4" fill="none" strokeLinecap="round">
 {surprised?<><circle cx="43" cy="56" r="7"/><circle cx="89" cy="56" r="7"/><ellipse cx="66" cy="89" rx="3" ry="4"/></>:<><path d="m34 58 8-6 8 6m32 0 8-6 8 6M58 84q8 9 16 0"/></>}</g>
 </svg>;
}
export function Fun({day,topic,issue}:{day:number;topic:number;issue?:Issue}){
 const ui=useUI();
 const [open,flip]=useState(false),[answer,reveal]=useState(false);
 const [word,meaning]=sayings[topic];
 const joke=issue?.joke||jokes[day%jokes.length],puzzle=issue?.riddle||riddles[day%riddles.length];
 const [term,name,fact,url,phrase]=culture[day%culture.length];
 const [title,film,challenge,listen,link]=cinema[Math.floor(day/3)%cinema.length];
 return <div className="funGrid" key={day}>
 <article className="phraseCard"><div className="eyebrow">{ui("今日一句 · Today’s expression")}</div>
 <Chant text={word} show/><h2>{ui(meaning)}</h2><Hear text={word}/>
 {issue&&<div className="exampleCard"><Chant small text={issue.example.zh} show={false}/><p>{issue.example.en}</p><Hear text={issue.example.zh}/></div>}
 </article>
 <article className="jokeCard"><div className="eyebrow">小灯日记 · {issue?ui("Your daily meme"):ui("Xiǎodēng’s diary")}</div>
 <div className="funComic"><Fox surprised={open}/><div><Chant text={open?joke.punch:joke.setup} small show={false}/><Hear text={open?joke.punch:joke.setup}/></div></div>
 {open&&ui.level<4&&<p>{joke.meaning}</p>}<button className="secondary" onClick={()=>flip(!open)}>{open?ui("Back to the setup"):ui("Show the punchline →")}</button></article>
 <article className="riddleCard"><div className="eyebrow">{ui("猜一猜 · What am I?")}</div>
 <Chant text={puzzle.question} small show={false}/><Hear text={puzzle.question}/>
 <details className="lastTurn"><summary>{ui("A little clue")}</summary>{ui(puzzle.clue)}</details>
 {answer?<div aria-live="polite"><Chant text={puzzle.answer} small show/><p>{ui(puzzle.why)}</p></div>:<button className="primary" onClick={()=>reveal(true)}>{ui("Reveal answer")}</button>}</article>
 <article><div className="eyebrow">{ui("文化 · A closer look")}</div><h2>{ui(name)}</h2>
 <Chant text={term} small show/><p>{ui(fact)}</p>{phrase&&<Chant small text={phrase} show/>}<a href={"https://ich.unesco.org/en/RL/"+url} target="_blank" rel="noreferrer">{ui("Explore at UNESCO ↗")}</a></article>
 <article className="cinema"><div><div className="eyebrow">{ui("电影票 · Film pick")}</div>{ui.level<4&&<h2>{film}</h2>}<Chant text={title} small show={false}/></div>
 <div><p>{ui(challenge)}</p><Hear text={listen} label={ui("Listen · ")+listen}/><a href={link} target="_blank" rel="noreferrer">{ui("Film guide ↗")}</a></div></article>
 </div>
}
