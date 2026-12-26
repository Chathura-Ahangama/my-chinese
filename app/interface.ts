import {createContext,useContext,useEffect,useState} from "react";
import strings from "./mandarin.json";

const dictionary:Record<string,string>=strings;
export function chineseFor(key:string):string{
 if(Object.hasOwn(dictionary,key))return dictionary[key];
 // Captures keep the actual word, syllable or count from the current exercise.
 const tone=key.match(/^Which tone for syllable (\d+) of (.+)\?$/);
 if(tone)return "“"+tone[2]+"”的第 "+tone[1]+" 个音节是几声？";
 const sound=key.match(/^Which tone for (.+) \(syllable (\d+)\)\?$/);
 if(sound)return "第 "+sound[2]+" 个音节 "+sound[1]+" 是几声？";
 const pitch=key.match(/^Syllable (\d+) needs tone (\d+)/);
 if(pitch)return "第 "+pitch[1]+" 个音节应该读"+["","一声，高而平","二声，上扬","三声，低降","四声，下降","轻声，短而轻"][+pitch[2]]+"。";
 const heard=key.match(/^Syllable (\d+) sounded different\. Listen again for (.+) and repeat it slowly\.$/);
 if(heard)return "第 "+heard[1]+" 个音节不同，再听一遍 "+heard[2]+" 并慢慢跟读。";
 const model=key.match(/^Listen for (.+) at syllable (\d+) · /);
 if(model)return "注意第 "+model[2]+" 个音节的发音："+model[1]+"。再听一次，跟着读。";
 const rebuild=key.match(/^Read “(.+)” as one beat\./);
 if(rebuild)return "把“"+rebuild[1]+"”连起来读，遮住句子，再试着按原来的顺序拼出来。";
 if(key.startsWith("In a simple statement, say who,"))return "简单陈述句一般先说谁，再说做什么，最后说动作的对象。";
 if(key.startsWith("You missed this in "))return "上次这里答错了，我们换个方法再练一次。";
 if(key.startsWith("You chose ")&&key.includes(" instead of "))return "上次选错了声调。再听一听，注意声调的变化。";
 if(key.startsWith("Another look · "))return "再练一次 · "+chineseFor(key.slice("Another look · ".length));
 return key;
}
export const lessons=[
 ["Listen","Slow","Stop","Continue","Try again","Hint","Next word","Skip","Check","Done","Replay","Close"],
 ["Lesson","Review","Read aloud","Show reply","Translate","Search entries","Clear","Next question","Record myself","Undo","Show a hint","Start over","Start learning →","Browse packs","Check sentence","Finish round","Show tiles","Change reply","New word","Day-end exam"]
];
export type Steps=[number,number];
export const stepsKey="kaikou.instructions.v1";
export function readSteps(raw:string|null):Steps{
 try{
  const v=JSON.parse(raw||"null");
  if(Array.isArray(v)&&lessons.every((list,i)=>Number.isInteger(v[i])&&v[i]>=0&&v[i]<=list.length))return [v[0],v[1]];
 }catch{/* A bad preference does not affect study data. */}
 return [0,0];
}
export function language(level:number,steps:Steps){
 const paired=new Set([...lessons[0].slice(0,level===1?steps[0]+1:undefined),...lessons[1].slice(0,level===2?steps[1]+1:0)]);
 const mode=level>=4?"zh":level===3?"both":"guided";
 function ui(value:string):string;
 function ui(value:string|undefined):string|undefined;
 function ui(value:string|undefined){
   if(!value)return value;
   const key=value.trim(),zh=chineseFor(key);
   if(zh===key)return value;
   const early=paired.has(key)||paired.has(key.replace(/ →$/,""));
   if(mode==="guided"&&!early)return value;
   if(mode==="zh")return value.replace(key,zh);
   if(mode==="both"&&key.includes(zh)&&key!==zh)return key;
   if(mode==="both"&&key.includes("·")&&/[一-鿿]/.test(key))return key;
   const en=key.replace(/^[✓✕＋←✦]+ */,"").replace(/ *(?:→|↗)$/,"");
   const cn=zh.replace(/ *(?:→|↗)$/,"");
   const joined=level===1?en+" · "+zh:cn+(key.length>45?"  ":" · ")+en+(key.endsWith("→")?" →":"");
   return value.replace(key,joined);
 }
 function pair(en:string,zh:string){
   return level>=4?zh:level===3?zh+" · "+en:en;
 }
 return Object.assign(ui,{level,mode,steps,pair});
}
type InterfaceValue=ReturnType<typeof language>&{advance:(level:number)=>void};
export const Interface=createContext<InterfaceValue|null>(null);
export function useUI(){
 const ui=useContext(Interface);
 if(!ui)throw Error("Missing language provider");
 return ui;
}
export function useInterface(level:number):InterfaceValue{
 const [steps,setSteps]=useState<Steps>([0,0]);
 useEffect(()=>{
    const timer=setTimeout(()=>{try{setSteps(readSteps(localStorage.getItem(stepsKey)))}catch{/* Storage disabled. */}},0);
    return ()=>clearTimeout(timer);
 },[]);
 useEffect(()=>{
    document.documentElement.lang=level>=3?"zh-Hans":"en";
    document.documentElement.dataset.hsk=String(level);
    document.title=level>=4?"开口 · 学中文":level===3?"开口 · Speak Mandarin":"Kāikǒu · Speak Mandarin";
 },[level]);
 function advance(n:number){
   if(n!==1&&n!==2)return;
   const next:Steps=[...steps];
   next[n-1]=Math.min(next[n-1]+1,lessons[n-1].length);
   try{localStorage.setItem(stepsKey,JSON.stringify(next))}catch{/* Session only. */}
   setSteps(next);
 }
 return Object.assign(language(level,steps),{advance});
}
