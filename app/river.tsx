import {useUI} from "./interface";
import { useState } from "react";
import { Hear } from "./voice";
import { dayKey } from "./course";
import type { Progress } from "./study";

const strokes = {
  garden:"M12 21v-6C5 15 3 12 3 6c6 0 9 3 9 9ZM12 13C12 6 15 3 21 3c0 7-3 10-9 10ZM6 21h12",
  Words:"M4 19V5q0-2 2-2h13v15H6a2 2 0 1 0 0 4h13M8 7h7M8 11h4M17 18v4",
  Games:"M7 6h10c3 0 4 6 5 11q0 5-4 2l-3-3H9l-3 3q-4 3-4-2C3 12 4 6 7 6ZM6 11h4m-2-2v4m7-1h.3M18 10h.3",
  Practice:"M3 10a9 9 0 0 1 15-4l2 2V3m0 5h-5m6 6a9 9 0 0 1-15 4l-2-2v5m0-5h5",
  search:"M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 5 5",
  settings:"M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M6 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0m8 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0m-6 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  moon:"M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11ZM17 3v5m-2.5-2.5h5",
  lantern:"M8 4h8m-8 15h8m-4 0v3M9 6Q1 11 9 16h6q8-5 0-10ZM11 6q-3 5 0 10m2-10q3 5 0 10",
  more:"M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  close:"M6 6l12 12M6 18 18 6",
  flame:"M12 22C6 22 1 15 7 8q0 3 2 3c2-3 4-5 2-10 6 4 10 10 8 16q-2 5-7 5Zm0 0q-5-2 1-9 4 6-1 9Z",
  Today: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
  Sentences: "M3 5h18M3 12h11M3 19h7m3 1 1-4 6-6 3 3-6 6-4 1Z",
  Scenes: "M3 17V6q0-2 2-2h10q2 0 2 2v6q0 2-2 2H7l-4 3Zm6 0q0 2 2 2h6l4 3V10",
  Reading: "M12 7Q7 4 2 5v13q5-1 10 2 5-3 10-2V5q-5-1-10 2v13",
  Listening: "M3 16v-4a9 9 0 1 1 18 0v4M3 13h4v7H5q-2 0-2-2Zm18 0h-4v7h2q2 0 2-2Z",
  Think: "M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8Zm1 4h4",
  City: "M3 21h18M6 21v-6m12 0v6M4 15q5-1 8-6 3 5 8 6H4Zm4-4V9m8 2V9M5 9q5-2 7-7 2 5 7 7H5Zm7 8v4",
  Fun: "m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Zm7-1v5m-2.5-2.5h5",
  review: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  check: "m4 13 5 5L20 6",
  play: "M7 4v16l13-8Z",
  calendar: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Zm2-3v6m10-6v6M3 11h18m-13 5h2m4 0h2"
};
export function Ink({name}:{name:keyof typeof strokes}) {
  return <svg width="19" height="19" aria-hidden viewBox="0 0 24 24" fill={name==="play"?"currentColor":"none"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={strokes[name]}/></svg>;
}

const activities = ["learn","review","read"];
const labels = ["Lesson","Review","Reading"];
function checks(log:Progress["log"], date:Date) {
  return activities.map(k=>!!log[k+"-"+dayKey(date.getTime())]);
}

type CalendarProps = {now:number; log:Progress["log"]; level:number};

export function River({now,log,level,children,onCalendar}:CalendarProps & {children?:React.ReactNode; onCalendar:()=>void}){
  const ui=useUI();
  const date=new Date(now), hour=date.getHours();
  const done=checks(log,date).filter(Boolean).length;
  const [zh,py,greeting]=done===3?["太棒了","tài bàng le","Great job!"]:
    hour<5?["你好","nǐ hǎo","Hello"]:
    hour<12?["早上好","zǎo shang hǎo","Good morning"]:
    hour<18?["下午好","xià wǔ hǎo","Good afternoon"]:["晚上好","wǎn shang hǎo","Good evening"];
  const dateLabel=date.toLocaleDateString(level>=3?"zh-CN":"en-US",{weekday:"long",month:"long",day:"numeric"});
  return (
    <div className="river">
      {children}
      <div className="riverLights" aria-hidden>{Array.from({length:12},(_,i)=><i key={i} style={{left:32+(i*17)%64+"%",bottom:9+(i*31)%49+"%",animationDelay:-i*1.7+"s"}}/>)}</div>
      <div className="eyebrow">HSK {level} <span>◆</span> {dateLabel}</div>
      <h1>{level>=3?zh:greeting}</h1>
      <div className="sayHello">{level<4&&<><span lang={level===3?"en":"zh-Hans"}>{level===3?greeting:zh}</span><em>{py}</em></>}<Hear text={zh} label={ui("Hear ")+zh}/></div>
      <button className="dayLog" aria-label={ui.pair("Open study calendar, "+done+" of 3 complete today","打开学习日历，今日已完成 "+done+" / 3")} onClick={onCalendar}>
        <Ink name="calendar"/>{ui("Today")} <strong>{done} / 3</strong>
        <span aria-hidden>{[1,2,3].map(i=><i key={i} className={i<=done?"filled":""}/>)}</span>
        <Ink name="arrow"/>
      </button>
    </div>
  );
}

export function StudyCalendar({now,log,level}:CalendarProps){
  const ui=useUI();
  const [selected,select]=useState<number>();
  const today=new Date(now),picked=new Date(selected??now);
  const year=picked.getFullYear(),month=picked.getMonth();
  const current=year===today.getFullYear()&&month===today.getMonth();
  const days=Array.from({length:new Date(year,month+1,0).getDate()},(_,i)=>{
    const date=new Date(year,month,i+1);
    const tasks=+date>now?[]:checks(log,date);
    return {date,tasks,count:tasks.filter(Boolean).length};
  });
  const active=days.filter(d=>d.count>0).length;
  const total=days.reduce((sum,d)=>sum+d.count,0);
  const last=current?today.getDate():days.length;
  const dayName=new Intl.DateTimeFormat(level>=3?"zh-CN":"en-US",{weekday:"long",month:"long",day:"numeric"});
  const monthName=picked.toLocaleDateString(level>=3?"zh-CN":"en-US",{month:"long",year:"numeric"});
  function turn(by:number){
    const next=new Date(year,month+by,1);
    select(next.getMonth()===today.getMonth()&&next.getFullYear()===today.getFullYear()?undefined:+next);
  }
  return (
    <div className="calendarBook">
      <div className="monthHeading">
        <button aria-label={ui("Previous month")} onClick={()=>turn(-1)}><Ink name="arrow"/></button>
        <strong aria-live="polite">{monthName}</strong>
        <button aria-label={ui("Next month")} disabled={current} onClick={()=>turn(1)}><Ink name="arrow"/></button>
      </div>
      <div className="monthTotals">
        <span>{ui.pair(active+" study "+(active===1?"day":"days"),"学习 "+active+" 天")}</span>
        <span>{ui.pair(total+" "+(total===1?"task":"tasks")+" completed","完成 "+total+" 项")}</span>
      </div>
      <div className="monthGrid" role="group" aria-label={ui.pair("All HSK levels. Use arrow keys to change days.","全部级别。用方向键切换日期。")}>
        {(level>=3?Array.from("日一二三四五六"):["Su","Mo","Tu","We","Th","Fr","Sa"]).map(s=><small key={s}>{s}</small>)}
        {days.map(({date,tasks,count})=>{
          const day=date.getDate(),chosen=day===picked.getDate();
          return <button key={+date} data-day={day} data-count={count}
            style={day===1?{gridColumnStart:date.getDay()+1}:undefined}
            aria-label={dayName.format(date)+", "+ui.pair(count+" of 3 complete","已完成 "+count+" / 3")}
            aria-current={current&&day===today.getDate()?"date":undefined}
            aria-pressed={chosen} tabIndex={chosen?0:-1} disabled={day>last}
            onClick={()=>select(+date)}
            onKeyDown={e=>{
              const keys:Record<string,number>={ArrowLeft:day-1,ArrowRight:day+1,ArrowUp:day-7,ArrowDown:day+7,Home:1,End:last};
              const next=keys[e.key];
              if(next===undefined)return;
              e.preventDefault();
              if(next<1||next>last)return;
              select(+days[next-1].date);
              e.currentTarget.parentElement?.querySelector<HTMLButtonElement>('[data-day="'+next+'"]')?.focus();
            }}>
            {day}<span aria-hidden>{tasks.map((on,i)=><i key={i} className={on?"filled":""}/>)}</span>
          </button>
        })}
      </div>
      <div className="calendarDetail" aria-live="polite" aria-atomic="true">
        <div><b>{dayName.format(picked)}</b><button onClick={()=>select(undefined)}>{ui("Today")}</button></div>
        <div className="dayChecks">{days[picked.getDate()-1].tasks.map((on,i)=>
          <span key={i} className={on?"done":""}>{on?"✓":"–"} {ui(labels[i])}</span>
        )}</div>
      </div>
    </div>
  );
}
