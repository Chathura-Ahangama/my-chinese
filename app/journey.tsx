import {useUI} from "./interface";
import {Ink} from "./river";
import {useState} from "react";
import {activity,reviewWeek} from "./activity";
import {books,index,type Entry,type Progress} from "./study";

export type Destination="Words"|"Games"|"Reading"|"garden"|"Today";
export function Journey({p,words,now,go}:{p:Progress;words:Entry[];now:number;go:(s:Destination)=>void}){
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
  <Forecast marks={p.marks} now={now} review={()=>go("Today")}/>
  <h3>{ui("My word collection")}</h3>
  {books.map((book,i)=>{
    const count=book.filter(w=>p.marks[w.id]).length;
    return <div className="shelfMeter" key={i}>HSK {i+1}<div className="meter"><div style={{width:100*count/book.length+"%"}}/></div><small>{count} / {book.length}</small></div>
  })}
 </>
}

function Forecast({marks,now,review}:{marks:Progress["marks"];now:number;review:()=>void}){
 const ui=useUI();
 const week=reviewWeek(marks,now);
 const [picked,select]=useState(0);
 const {date,ids}=week[picked];
 const peak=Math.max(1,...week.map(day=>day.ids.length));
 const locale=ui.level>=3?"zh-CN":"en";
 const due=picked===0?ids.filter(id=>marks[id].due<=now).length:0;
 return <section className="forecast">
   <h3>{ui.pair("Upcoming reviews","复习安排")}</h3>
   <div className="forecastDays">{week.map(({date,ids},i)=>
     <button key={+date} aria-pressed={i===picked} onClick={()=>select(i)}
       aria-label={date.toLocaleDateString(locale,{dateStyle:"full"})+" · "+ids.length}>
       <b>{ids.length}</b>
       <span><i style={{height:100*ids.length/peak+"%"}}/></span>
       {date.toLocaleDateString(locale,{weekday:"short"})}
     </button>)}</div>
   <div className="forecastWords" aria-live="polite">
     <b>{picked===0?ui("Today"):date.toLocaleDateString(locale,{month:"short",day:"numeric"})}</b>
     {ids.length?<span lang="zh-Hans">{ids.slice(0,6).map(id=>index.get(id)?.word).join("、")}{ids.length>6?" +"+(ids.length-6):""}</span>:ui.pair("Nothing scheduled","暂无安排")}
   </div>
   {due>0&&<button className="quiet" onClick={review}>{ui.pair(due+" due now · Open Today",due+" 项待复习 · 前往今天")} →</button>}
   <small>{ui.pair("Today includes overdue items. Dates change as you practice.","今天包含逾期项目，复习日期会随练习调整。")}</small>
 </section>
}
