import {createContext,useContext,useEffect,useState} from "react";

// Device choices are separate from the progress that follows a learner across devices.
const choices={
 moon:["appearance","moon","paper","moon"],
 compact:["sidebar","compact","full","compactRail"],
 motion:["motion","on","off","motion"],
 original:["voice","original","low"],
 issue:["daily.issue.auto","yes","no"],
 coach:["daily.coach","yes","no"],
 garden:["garden.tutor","on","off"],
} as const;
type Choice=keyof typeof choices;
const defaults={moon:false,compact:false,motion:false,original:false,issue:false,coach:false,garden:false};
export function useDevicePreferences(){
 const [settings,set]=useState(defaults);
 const [temporary,warn]=useState(false);
 useEffect(()=>{
   const id=setTimeout(()=>{
     const restored={...defaults};
     try{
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
 return {...settings,temporary,change};
}
export const Device=createContext<ReturnType<typeof useDevicePreferences>|null>(null);
export function useDevice(){
 const device=useContext(Device);
 if(!device)throw Error("Missing device provider");
 return device;
}
