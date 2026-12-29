import {shuffled} from "./deck";
import type {Entry} from "./study";

export const clues=[
  [["我系着红围巾。","I’m wearing a red scarf.","Wǒ jìzhe hóng wéijīn.",["我","系","着","红","围巾"]],["我系着蓝围巾。","I’m wearing a blue scarf.","Wǒ jìzhe lán wéijīn.",["我","系","着","蓝","围巾"]]],
  [["我戴着眼镜。","I’m wearing glasses.","Wǒ dàizhe yǎnjìng.",["我","戴","着","眼镜"]],["我没戴眼镜。","I’m not wearing glasses.","Wǒ méi dài yǎnjìng.",["我","没","戴","眼镜"]]],
  [["我戴着帽子。","I’m wearing a hat.","Wǒ dàizhe màozi.",["我","戴","着","帽子"]],["我没戴帽子。","I’m not wearing a hat.","Wǒ méi dài màozi.",["我","没","戴","帽子"]]],
] as const;
export const animals=["fox","panda","bear","rabbit","cat","frog"] as const;
export type Animal=typeof animals[number];
export type Guest={animal:Animal;word:Entry;features:number[]};

// Each badge occurs twice. At higher levels the lookalike differs in only
// one of two traits. Neither the description nor the password alone suffices.
export function delivery(word:Entry,cards:Entry[],level:number,turn:number){
 const badges=[word,...shuffled(cards.filter(c=>c!==word)).slice(0,level<2?1:2)];
 const traits=shuffled([0,1,2]);
 if(level<2)traits.sort((a,b)=>Number(b===turn%3)-Number(a===turn%3));
 const tested=traits.slice(0,level>=2?2:1);
 const identity=()=>clues.map(()=>Math.random()<.5?0:1);
 const desired=identity(),faces=shuffled(animals);
 const guests:Guest[]=[];
 badges.forEach((badge,i)=>{
   for(let copy=0;copy<2;copy++){
     const features=identity();
     for(const t of tested)features[t]=desired[t];
     if(copy){
       const different=tested[(turn+i)%tested.length];
       features[different]=desired[different]===0?1:0;
     }
     guests.push({animal:faces[guests.length],word:badge,features});
   }
 });
 const lines=tested.map(t=>clues[t][desired[t]]);
 return {word,tested,lines,target:guests[0],guests:shuffled(guests),phonetic:level>0&&turn%2===1};
}

export function adjacent(a:number,b:number,n:number){
 return Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
}

// Start with a snake through every square. Joining its head to an adjacent
// square and reversing the prefix preserves a single path with no overlaps.
export function pond(words:Entry[]){
 const n=words.length===2?4:5;
 const cells=Array.from({length:n*n},(_,i)=>Math.floor(i/n)%2?i+n-1-2*(i%n):i);
 for(let k=0;k<64;k++){
   const i=cells.findIndex((c,j)=>j>1&&adjacent(c,cells[0],n));
   if(i>1)cells.splice(0,i,...cells.slice(0,i).reverse());
   if(Math.random()<.65)cells.reverse();
 }
 const routes=words.map((word,i)=>{
   const part=cells.slice(Math.round(i*cells.length/words.length),Math.round((i+1)*cells.length/words.length));
   if(Math.random()<.5)part.reverse();
   // A folded section may end next to its start. Shorten it to avoid a one-tap puzzle.
   if(adjacent(part[0],part.at(-1)!,n))part.pop();
   return {word,solution:part,start:part[0],goal:part.at(-1)!};
 });
 return {n,routes:shuffled(routes)};
}

export function ponds(cards:Entry[]){
 const cut=cards.length<=4?cards.length:Math.ceil(cards.length/2);
 return [cards.slice(0,cut),cards.slice(cut)].filter(list=>list.length).map(pond);
}

export function extend(path:number[],cell:number,n:number,blocked:Set<number>){
 if(cell<0||cell>=n*n||blocked.has(cell)||path.at(-1)===cell)return path;
 if(path.includes(cell))return path.slice(0,path.indexOf(cell)+1);
 if(!adjacent(path.at(-1)!,cell,n))return path;
 return [...path,cell];
}
