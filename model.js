const STORE='campus-bloom-demo-v1';
const mods={shuttle:'接驳车',inbox:'消息与日程',qa:'校园问答',feedback:'意见反馈',garden:'我的花房'};
const groups=['书院交流群','物理实验小组','摄影社'];
const cats=['校园生活','学业交流','活动组队'];
const depts=['后勤服务','教务处','信息中心','学生事务'];
const me='小花同学';
function day(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dateAt(s){return new Date(s+'T12:00:00')}
function shift(s,n){let d=dateAt(s);d.setDate(d.getDate()+n);return day(d)}
function monday(s){return shift(s,-((dateAt(s).getDay()+6)%7))}
const today=day(), week=monday(today);
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const x=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function init(){
 let p=(id,title,body,cat,author,art,likes,ago,reply=[])=>({id,title,body,cat,author,art,likes,created:Date.now()-ago*60000,replies:reply.map(([author,text])=>({author,text})),state:'public'});
 return {selected:Object.keys(mods),groups:groups.slice(0,2),likes:[],marks:[],coins:12,water:0,shards:0,skins:[],skin:'原色',link:'',read:[],feedback:[],
 posts:[p('p1','书院附近，哪里适合安静地读一下午？','想找一个有自然光、能摊开书本的位置。大家最近发现了哪些宝藏角落？','校园生活','小满','campus',24,18,[['青禾','我喜欢窗边的长桌，下午光线很好。'],['阿桥','带上一本书一起探座位！']]),p('p2','大学物理实验，想找个搭子一起预习','这周想先过一遍实验步骤，再一起核对数据记录表。有同学也在准备吗？','学业交流','阿栗','book',16,48,[['牧牧','我也在做预习，周三可以。']]),p('p3','日落之前，来一场校园散步吧','周五傍晚带相机去水边走走，新手也欢迎。回帖留个脚印，我们一起出发。','活动组队','风起时','sun',32,103,[['小鱼','带上我！']]),p('p4','新学校的第一本生活手册，你想写下什么？','把那些刚入学时费了好久才弄懂的小事，留给下一届同学吧。','校园生活','椰青','',8,170)],
 questions:[{id:'q1',title:'研讨室预约后，在哪里看确认消息？',author:'栗子',body:'在演示校园里预约研讨室后，想确认申请有没有通过。',answers:[{id:'a1',author:'阿桥',text:'查看校内邮箱的预约回执，里面有预约时段。',source:'示例服务指南 · 研讨室',verified:true}]},{id:'q2',title:'周末的图书漂流活动还收散文集吗？',author:'夏木',body:'我这里有两本读完的散文集。',answers:[]}],
 tasks:[{id:'c1',date:today,start:'08:30',end:'10:00',name:'大学物理',src:'学习通课表',done:false},{id:'c2',date:today,start:'14:00',end:'15:30',name:'设计思维研讨课',src:'校历',done:false},{id:'c3',date:shift(today,1),start:'19:00',end:'19:30',name:'物理实验预习',src:'学习通作业',done:false}],
 messages:[{id:'m1',src:'邮箱',title:'研讨室预约回执',body:'你的预约已确认。请按预约时段到场，并在结束后整理桌面。',time:'09:18'},{id:'m2',src:'微信群',group:groups[0],title:'书院周末散步集合',body:'周六下午三点，书院门口见。欢迎带相机和速写本。',time:'09:05'},{id:'m3',src:'学习通',title:'大学物理 · 实验预习作业',body:'请于明晚前完成预习，建议留出半小时检查记录表。',time:'08:40',task:'c3'},{id:'m4',src:'微信群',group:groups[1],title:'实验记录表互查',body:'周三实验前可以组队核对记录表。',time:'08:25'},{id:'m5',src:'微信群',group:groups[2],title:'校园摄影征集',body:'本周主题是水边的建筑，欢迎投稿。',time:'08:10'}]}
}
let S;try{S=JSON.parse(localStorage.getItem(STORE))||init()}catch{S=init()}
function save(){try{localStorage.setItem(STORE,JSON.stringify(S))}catch{document.body.dataset.storage='volatile'}}
function mod(text){if(/加微信.*(返利|刷单)|刷单返利|代考|傻[逼比]|滚你|去死|https?:\/\/\S+.*https?:\/\//i.test(text))return 'review';return 'public'}
const minTime=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const tm=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function cnNum(s){let a='零一二三四五六七八九',n=s.replace(/两/g,'二');if(n==='半')return 30;if(n.includes('十')){let [l,r]=n.split('十');return (l?a.indexOf(l):1)*10+(r?a.indexOf(r):0)}return a.indexOf(n)}
function parseTask(raw){
 let t=raw.trim().replace(/([零一二两三四五六七八九十]+)(?=点|小时|分钟)/g,(_,v)=>String(cnNum(v))).replace(/^[•·\-\s]+/,'').replace(/：/g,':'),d=t.match(/\d{4}-\d{2}-\d{2}/),date=d?d[0]:today;
 if(!d){let wd=t.match(/(下|本|这)?(?:周|星期)([一二三四五六日天])/);if(wd)date=shift(week,('一二三四五六日'.indexOf(wd[2]==='天'?'日':wd[2]))+(wd[1]==='下'?7:0));else date=shift(today,t.includes('后天')?2:t.includes('明天')?1:0)}
 let found=[...t.matchAll(/(早上|上午|中午|下午|晚上|晚间)?\s*(\d{1,2})(?:\s*:\s*(\d{1,2})|[点时](半|\d{1,2}分?)?)/g)];
 function time(m,period){if(!m)return '';let h=Number(m[2]),mi=m[3]?Number(m[3]):m[4]==='半'?30:parseInt(m[4]||0);if(/下午|晚上|晚间|中午/.test(m[1]||period)&&h<12&&h>0)h+=12;return h<24&&mi<60?tm(h*60+mi):''}
 let start=time(found[0]),end=time(found[1],found[0]?.[1]||'');if(!end&&start&&!found[1]){const duration=t.match(/(\d+(?:\.\d+)?)\s*(分钟|小时)/);const delta=duration?Number(duration[1])*(duration[2]==='小时'?60:1):30;end=tm(Math.min(1439,minTime(start)+Math.round(delta)))}
 let name=t;for(let m of found)name=name.replace(m[0],' ');name=name.replace(/\d{4}-\d{2}-\d{2}|今天|明天|后天|(?:下|本|这)?(?:周|星期)[一二三四五六日天]|\d+(?:\.\d+)?\s*(?:分钟|小时)/g,'').replace(/^[\s至到，,、－—\-]+|[\s至到，,、－—\-]+$/g,'').trim();
 const dur=t.match(/(\d+(?:\.\d+)?)\s*(分钟|小时)/);let duration=dur?Math.round(Number(dur[1])*(dur[2]==='小时'?60:1)):30;
 return {id:uid(),date,start,end,duration,name,src:'个人安排',done:false}
}
function fillFreeSlots(tasks,existing){let occupied=[...existing,...tasks.filter(t=>t.start&&t.end)];for(const t of tasks){if(t.start||t.end)continue;for(let n=480;n+t.duration<=1320;n+=15){let proposal={...t,start:tm(n),end:tm(n+t.duration)};if(!conflicts(proposal,occupied)){t.start=proposal.start;t.end=proposal.end;occupied.push(proposal);break}}}}
function conflicts(t,list){return list.some(b=>b.id!==t.id&&b.date===t.date&&b.start<t.end&&b.end>t.start)}
const validLink=s=>{try{const u=new URL(s);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
function classifyAnswer(q,body){let s=body.trim();if(mod(s)==='review'||s.length<5||q.answers.some(a=>a.text===s)||/不知道|不清楚|随便|测试测试/.test(s))return '待复核';if(q.id==='q1'&&/(校内邮箱|校园邮箱)/.test(s)&&/回执/.test(s)&&!/(不|没|别|无)/.test(s))return '示例指南匹配';let pairs=new Set(Array.from({length:Math.max(0,q.title.length-1)},(_,i)=>q.title.slice(i,i+2)));return s.length>=10&&[...pairs].some(p=>s.includes(p))?'相关线索，待核实':'相关性待复核'}
function summarize(q){let verified=q.answers.filter(a=>a.verified||a.accepted);let pending=q.answers.filter(a=>!a.verified&&!a.accepted);return {text:verified.length?[...new Set(verified.map(a=>a.text))].join('；'):'目前没有足够依据，暂时无法给出确定答复。',references:verified.map(a=>a.author+' · '+(a.source||'提问者采纳')),pending:pending.length}}
function pendingNotes(q){const notes=q.answers.filter(a=>!a.verified&&!a.accepted&&a.status==='相关线索，待核实');return notes.length?'<details><summary>查看未核实线索</summary>'+notes.map(a=>'<p>'+x(a.author)+'：'+x(a.text)+'</p>').join('')+'</details>':''}
function grow(n){S.coins+=n;S.water++;if(S.water%3===0)S.shards++}
function messages(){return S.messages.filter(m=>m.src!=='微信群'||S.groups.includes(m.group))}
function stage(){return Math.min(3,1+Math.floor(S.water/3))}
function batches(){const b={};for(const f of S.feedback){const k=monday(f.date);(b[k]??=[]).push(f)}return b}

