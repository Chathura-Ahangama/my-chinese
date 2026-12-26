export const sections=[
 {label:"My learning",items:[
   {id:"progress",icon:"flame",name:"My progress"},
   {id:"memory",icon:"Think",name:"Learning memory"},
   {id:"calendar",icon:"calendar",name:"Study calendar"},
   {id:"journal",icon:"lantern",name:"My lanterns"},
 ]},
 {label:"Preferences",items:[
   {id:"study",icon:"Listening",name:"Study aids"},
   {id:"display",icon:"moon",name:"Appearance"},
   {id:"tutor",icon:"Scenes",name:"Coaching"},
 ]},
 {label:"My data",items:[
   {id:"book",icon:"Words",name:"Bookmarks"},
   {id:"backup",icon:"review",name:"Backup & sync"},
 ]},
] as const;
export const settingsPages=sections.flatMap(s=>[...s.items]);
export const settingsKeywords={
 progress:"streak reviews stars 连续学习 复习 星星",
 memory:"focus round history 记录 专项练习",
 calendar:"month days 日历",
 journal:"spoken sentences journal 说过的句子",
 study:"audio voice playback pinyin english translations pronunciation 拼音 声音 语音 英文",
 display:"theme dark moonlight paper low power mode motion sidebar 外观 深色 夜间 省电 侧边栏",
 tutor:"gemini daily story issue sentence garden 自动 每日 故事 句子花园",
 book:"set my place word number 进度 词条编号",
 backup:"export import neon data 导出 导入 同步",
};
export type Panel=typeof settingsPages[number]["id"]|"menu"|"focus";
