import {shuffled} from "./deck";
import type {Entry} from "./study";

// A and B are names printed on the cups. The same relation drives the prompt,
// the solution check and the learner's explanation.
type Relation={
  from:number;words:string[];zh:string;en:string;
  phrase:[chinese:string,pinyin:string,english:string];
  holds:(a:number,b:number,last:number)=>boolean;
};
const relations:Relation[]=[
  {from:0,zh:"A在最左边。",words:["在","最","左边"],en:"A goes on the far left.",phrase:["最左边","zuì zuǒbian","far left"],holds:a=>a===0},
  {from:0,zh:"A在最右边。",words:["在","最","右边"],en:"A goes on the far right.",phrase:["最右边","zuì yòubian","far right"],holds:(a,b,last)=>a===last},
  {from:1,zh:"A在B的左边。",words:["在","的","左边"],en:"A goes anywhere to the left of B.",phrase:["左边","zuǒbian","left side"],holds:(a,b)=>a<b},
  {from:1,zh:"A在B的右边。",words:["在","的","右边"],en:"A goes anywhere to the right of B.",phrase:["右边","yòubian","right side"],holds:(a,b)=>a>b},
  {from:2,zh:"A在B旁边。",words:["在","旁边"],en:"A and B go next to each other.",phrase:["旁边","pángbiān","next to each other"],holds:(a,b)=>Math.abs(a-b)===1},
  {from:2,zh:"A不在最左边。",words:["不","在","最","左边"],en:"Keep A off the far left.",phrase:["不在最左边","bú zài zuì zuǒbian","not on the far left"],holds:a=>a!==0},
  {from:2,zh:"A不在最右边。",words:["不","在","最","右边"],en:"Keep A off the far right.",phrase:["不在最右边","bú zài zuì yòubian","not on the far right"],holds:(a,b,last)=>a!==last},
  {from:3,zh:"A不在B旁边。",words:["不","在","旁边"],en:"Leave space between A and B.",phrase:["不在旁边","bú zài pángbiān","not next to each other"],holds:(a,b)=>Math.abs(a-b)>1},
  {from:4,zh:"A和B之间只有一个杯子。",words:["和","之间","只","有","一","个","杯子"],en:"Leave exactly one cup between A and B.",phrase:["之间","zhījiān","between"],holds:(a,b)=>Math.abs(a-b)===2}
];
type Clue={rule:Relation;a:Entry;b?:Entry};

export function fits(order:Entry[],{rule,a,b}:Clue){
  return rule.holds(order.indexOf(a),b?order.indexOf(b):-1,order.length-1);
}
export function describe({rule,a,b}:Clue,language:"en"|"zh",pinyin=false){
  return rule[language].replace(/[AB]/g,key=>{
    const word=key==="A"?a:b!;
    return "「"+(pinyin?word.py:word.word)+"」";
  });
}
function permutations(words:Entry[]):Entry[][]{
  if(words.length===1)return [words];
  return words.flatMap(w=>permutations(words.filter(v=>v!==w)).map(rest=>[w,...rest]));
}
function puzzle(cards:Entry[],level:number){
  const order=shuffled(cards);
  const choices=shuffled(cards);
  const candidates:Clue[]=[];
  for(const rule of relations){
    if(level<rule.from)continue;
    for(const a of cards){
      if(!rule.zh.includes("B"))candidates.push({rule,a});
      else for(const b of cards)if(a!==b)candidates.push({rule,a,b});
    }
  }
  // At most 4! arrangements. Every clue must rule out a remaining alternative.
  // Even a pair of cups can be uniquely ordered by an edge clue.
  const possibilities=permutations(cards);
  let remaining=possibilities;
  const clues:Clue[]=[];
  const possibleClues=shuffled(candidates.filter(c=>fits(order,c)));
  // Vary the opening clue, then favour the clues that keep the note short.
  while(remaining.length>1){
    let best:Clue|undefined;
    let next=remaining;
    for(const clue of possibleClues){
      const narrower=remaining.filter(test=>fits(test,clue));
      if(narrower.length>=next.length)continue;
      best=clue;next=narrower;
      if(!clues.length||next.length===1)break;
    }
    if(!best)throw Error("Ambiguous tea tray");
    clues.push(best);
    remaining=next;
  }
  // A later clue can render an earlier one redundant. Keep the note short.
  for(let i=clues.length-1;i>=0;i--){
    const rest=clues.filter((_,j)=>j!==i);
    if(possibilities.filter(test=>rest.every(c=>fits(test,c))).length===1)clues.splice(i,1);
  }
  return {order,choices,clues};
}

export function flights(cards:Entry[],level:number){
  const cut=cards.length<=4?cards.length:Math.ceil(cards.length/2);
  return [cards.slice(0,cut),cards.slice(cut)].filter(group=>group.length).map(group=>puzzle(group,level));
}
