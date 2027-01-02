import {createContext,useContext,useEffect,useState} from "react";

// Device choices are separate from the progress that follows a learner across devices.
const choices={
 moon:["appearance","moon","paper","moon"],
 compact:["sidebar","compact","full","compactRail"],
 motion:["motion","on","off","motion"],
 issue:["daily.issue.auto","yes","no"],
 coach:["daily.coach","yes","no"],
 garden:["garden.tutor","on","off"],
} as const;
type Choice=keyof typeof choices;
const defaults={moon:false,compact:false,motion:false,issue:false,coach:false,garden:false};
export type Voice="female"|"original"|"low";
export function useDevicePreferences(){
 const [voice,setVoice]=useState<Voice>("female");
 const [settings,set]=useState(defaults);
 const [temporary,warn]=useState(false);
 useEffect(()=>{
   const id=setTimeout(()=>{
     const restored={...defaults};
     try{
       const saved=localStorage.getItem("kaikou.voice");
       if(saved==="low"||saved==="original")setVoice(saved);
       for(const key of Object.keys(choices) as Choice[]){
         const [name,on,off]=choices[key],value=localStorage.getItem("kaikou."+name);
         restored[key]=key==="garden"?value!==off:value===on;
       }
     }catch{warn(true)}
     set(restored);
   },0);
   return ()=>clearTimeout(id);
 },[]);
 function change(key:Choice,value:boolean){
   const [name,on,off,css]=choices[key];
   if(css)document.documentElement.classList.toggle(css,value);
   try{localStorage.setItem("kaikou."+name,value?on:off)}catch{warn(true)}
   set(old=>({...old,[key]:value}));
 }
 function changeVoice(value:string){
   if(value!=="female"&&value!=="low"&&value!=="original")return;
   try{localStorage.setItem("kaikou.voice",value)}catch{warn(true)}
   setVoice(value);
 }
 return {...settings,temporary,change,voice,changeVoice};
}
export const Device=createContext<ReturnType<typeof useDevicePreferences>|null>(null);
export function useDevice(){
 const device=useContext(Device);
 if(!device)throw Error("Missing device provider");
 return device;
}
