import {dayKey} from "./course";
import type {Progress} from "./study";
import {practiceSignal} from "./deck";

// Revisit the page clock only when a visible suggestion, greeting or date
// can change. Calendar boundaries are local, even on a daylight-saving day.
export function nextStudyChange(p:Progress,now:number){
 const date=new Date(now);
 const boundary=[5,12,18,24].find(hour=>hour>date.getHours())!;
 let next=date.setHours(boundary,0,0,0);
 function consider(time:number){
   if(time>now&&time<next)next=time;
 }
 for(const [id,mark] of Object.entries(p.marks)){
   consider(mark.due);
   consider((p.log["recall-"+id]||0)+86400000);
   consider(practiceSignal(id,p.log,mark).hit+86400000);
 }
 if(!p.memory.paused)for(const event of p.memory.events){
   if(event.result==="clear"&&event.id)consider(event.at+600000);
 }
 return next;
}

export function activity(log:Progress["log"],now:number){
 const completed=new Map<string,number>();
 for(const key of Object.keys(log)){
   const match=key.match(/^(?:learn|review|read)-(\d{4}-\d{1,2}-\d{1,2})$/);
   if(match)completed.set(match[1],(completed.get(match[1])||0)+1);
 }
 // Count calendar days in local time, including across daylight-saving changes.
 const cursor=new Date(now);
 cursor.setHours(12,0,0,0);
 const week=[];
 let streak=0,consecutive=true;
 for(let i=0;i<7||consecutive;i++){
   const count=completed.get(dayKey(cursor.getTime()))||0;
   if(!count&&i>0)consecutive=false;
   if(count&&consecutive)streak++;
   if(i<7)week.unshift({date:new Date(cursor),count});
   cursor.setDate(cursor.getDate()-1);
 }
 return {week,streak,days:completed.size};
}
