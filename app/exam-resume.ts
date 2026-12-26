import {index,type Progress} from "./study";
import {prompt,type Paper} from "./exam";
import {tones} from "./deck";
import type {Attempt} from "./memory";

export type Marking={label:string;result:"clear"|"miss"|"self"|"skip"|"hint";note:string;attempts:Attempt[]};
export type Checkpoint={sheet:Paper;marks:Marking[]};
const key="kaikou.exam.v1";

// Keep only completed checks and the paper in this tab. Translation feedback
// may quote a learner's answer, so rebuild those notes from the model instead.
export function checkpoint(value?:Checkpoint){
 try{
   if(!value){sessionStorage.removeItem(key);return}
   const {batch,seed,story,cycle}=value.sheet;
   const marks=value.marks.map(({result,attempts,note})=>({result,attempts,note:attempts.length===2?note:undefined}));
   sessionStorage.setItem(key,JSON.stringify({ids:batch.map(w=>w.id),seed,story,cycle,marks}));
 }catch{/* The current page can still keep a checkpoint in memory. */}
}

export function pending(sheet:Paper,p:Progress){
 return sheet.cycle>=(p.log["exam-cycle"]||1)&&sheet.batch.every(w=>p.marks[w.id]&&(p.log["exam-"+w.id]||0)<sheet.cycle);
}

export function resumeExam(p:Progress,ui:(s:string)=>string):Checkpoint|undefined{
 try{
   const raw=sessionStorage.getItem(key);
   if(!raw||raw.length>16000)return;
   const {ids,seed,cycle,story,marks}=JSON.parse(raw);
   if(!Array.isArray(ids)||!ids.length||ids.length>5||new Set(ids).size!==ids.length||
     !Number.isSafeInteger(cycle)||cycle<1||cycle>Date.now()+1000||!Number.isSafeInteger(seed)||seed<0||
     ![story.title,story.en,story.zh,story.tip].every(s=>typeof s==="string"&&s.trim()&&s.length<=700)||!/[一-鿿]/.test(story.zh)||
     !Array.isArray(marks)||marks.length>ids.length+1)return;
   const batch=ids.map(id=>index.get(id)!);
   const sheet={batch,seed,cycle,story};
   if(batch.some((w,i)=>!w||w.frame&&i!==batch.length-1)||batch.filter(w=>!w.frame).length>4||!pending(sheet,p))return;
   const restored:Marking[]=[];
   for(const [i,m] of marks.entries()){
     const w=batch[i-1],result=m.result;
     if(!w||w.frame){
       if(!["clear","miss","hint","self"].includes(result))return;
       const model=w?prompt(w,seed):story;
       restored.push({label:w?w.word:"Paragraph",result,note:model.zh+" · "+ui(model.tip),
         attempts:w&&result!=="self"?[{source:"Exam",skill:"pattern",id:w.id,result}]:[]});
     }else{
       const [han,py]=m.attempts;
       if(typeof m.note!=="string"||m.note.length>700||![han,py].every(a=>a.id===w.id&&["clear","miss"].includes(a.result))||
         result!==(han.result==="clear"&&py.result==="clear"?"clear":"miss"))return;
       const sound:Attempt={source:"Exam",id:w.id,skill:"sound",result:py.result};
       if(py.skill==="tone"){
         const {slot,tone,choice}=py;
         if(!Number.isInteger(slot)||!tone||tones(w)[slot]!==tone||![1,2,3,4,5].includes(choice))return;
         Object.assign(sound,{skill:"tone",slot,tone,choice});
       }
       restored.push({label:w.word,result,note:m.note,attempts:[{source:"Exam",id:w.id,skill:"meaning",result:han.result},sound]});
     }
   }
   return {sheet,marks:restored};
 }catch{return}
}
