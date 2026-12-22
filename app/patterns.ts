import {grammar} from "./grammar";
import {books,find,type Entry} from "./study";

// Conservative cues for a related lesson. Match longer constructions first.
// A match is a teaching suggestion, never a judgement on a learner's answer.
const cues:RegExp[][]=[
 [/([一二两三四五六七八九十几]|多少)[个杯本碗张辆家只件次条位块双]/,/上面|下面|旁边|前面|后面|左边|右边/,/明天|今天|昨天|周末|晚上|早上/,/[我你他她]们/,/吗[？?]|什么|谁|哪[个里儿]|怎么|几[点岁]|多少/,/很[大小好坏忙高远近冷热快慢美累贵难多饿]/,/我[喝吃看买读写学爱][\u4e00-\u9fff]/,/常常|经常|每天都/,/去[看买吃喝找学玩]/,/[听看]懂|听清楚|看清楚/,/(明天|今天|晚上).{0,3}在.+[见吃学看]/,/了[。！!？?]/,/在[看听吃喝写学]|在家|在学校/,/从.+到/,/没有|没[看喝去吃来]|不[喝去吃来喜欢忙是会想]/,/也[是有喜欢想会]|还[要有想]/,/想[喝去吃看学买]|要[喝去吃看学买]/,/或者|还是.+[？?]/,/[唱跑说写]得|的[书家名字朋友]/,/会[说写开唱游]|可以|能[不来去帮]/],
 [/越.+越/,/越来越/,/一边.+一边/,/又.+又/,/被.+[了走]/,/把.+[了好上掉开]/,/的时候/,/和.+一样/,/不仅.+而且/,/不管.+都/,/一[到听看回].*就/,/跟[我你他她朋友]/,/[坐站开拿穿看听说笑]着/,/[找听看买等]到/,/[吃做写看学]完/,/因为.+所以/,/要么.+要么/,/比[我你他她昨今]/,/先.+再/,/每.+都/],
 [/[点分]就/,/对.+感兴趣/,/以后/,/不是.+就是/,/不仅.+还/,/可是.+却/,/极了/,/就要.+了/,/和.+交朋友/,/和.+绝交/,/[说跑唱写做]得/,/一下/,/把.+当成/,/看上去像/,/要是.+就/,/对.+有影响/,/对.+来说/,/除了.+还/,/为了/,/不是.+而是/],
 [/只要.+就/,/虽然.+但是/,/在.+的.+下/,/不重要.+重要的是/,/什么.*都/,/什么.+就.*什么/,/向.+学习/,/没想到/,/除了.+都/,/宁愿.+也不/,/就算.+也/,/即使.+也/,/难道.+吗/,/一旦.+就/,/随着/,/连.+都/,/虽然.+却/,/和.+保持联系/,/之一/,/既不.+也不/],
 [/到.+为止/,/对.+而言/,/一方面.+另一方面/,/时而.+时而/,/尽管.+还是/,/既然.+就/,/只有.+才/,/不论.+都/,/不管.+反正/,/受.+爱戴/,/跟.+相比/,/受.+影响/,/自从.+就/,/从.+的角度来看/,/由于/,/首先.+其次.+最后/,/被称为/,/向.+推荐/,/在.+程度上/,/不过是.+罢了/]
];
const order=[13,10,0,17,16,19,4,5,9,14,8,7,15,12,1,18,6,3,2,11];
export function matchingRule(line:string,level:number){
 for(let l=level-1;l>=0;l--){
  const i=l===0?order.find(j=>cues[0][j].test(line)):cues[l].findIndex(re=>re.test(line));
  if(i!=null&&i>=0)return grammar[l][i];
 }
}
export const examplesByRule=new Map<string,{word:Entry;sample:number}[]>();
for(const group of books)for(const word of group)word.examples.forEach(([line],sample)=>{
 const rule=matchingRule(line,word.level);
 if(!rule||word.level!==rule.level)return;
 if(!examplesByRule.has(rule.id))examplesByRule.set(rule.id,[]);
 examplesByRule.get(rule.id)!.push({word,sample});
});
export function patternShelf(level:number){
 const placed=new Set<string>();
 const list:Entry[]=[];
 for(const rule of grammar[level-1]){
   list.push(rule);
   const related=examplesByRule.get(rule.id)?.find(x=>!placed.has(x.word.id)&&!x.sample);
   if(related){list.push(related.word);placed.add(related.word.id)}
 }
 return [...list,...books[level-1].filter(e=>!placed.has(e.id))];
}
export const shelves=books.map((_,i)=>patternShelf(i+1));
export function searchLines(list:Entry[],raw:string){
 if(!raw.trim())return list;
 const hit=new Set(find(list,raw)),term=raw.toLowerCase().trim();
 return list.filter(w=>hit.has(w)||w.examples.some(pair=>pair.some(t=>t.toLowerCase().includes(term))));
}
