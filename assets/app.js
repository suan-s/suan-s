const grid=document.getElementById("articleGrid");
const filters=document.getElementById("categoryFilters");
const searchInput=document.getElementById("searchInput");
const menuToggle=document.getElementById("menuToggle");
const mainNav=document.getElementById("mainNav");
const count=document.getElementById("articleCount");
let articles=[];
let activeCategory="全部";
const coverImages=[
 "/suan-s/assets/crayon-year.webp",
 "/suan-s/assets/crayon-travel.webp",
 "/suan-s/assets/crayon-life.webp"
];
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
function renderFilters(){const cats=["全部",...new Set(articles.map(a=>a.category).filter(Boolean))];filters.innerHTML=cats.map(c=>`<button class="filter ${c===activeCategory?"active":""}" data-category="${escapeHTML(c)}">${c==="全部"?"全部篇章":escapeHTML(c)}</button>`).join("");}
function renderArticles(){
 const query=searchInput.value.trim().toLowerCase();
 const shown=articles.map((a,i)=>({...a,_index:i})).filter(a=>(activeCategory==="全部"||a.category===activeCategory)&&[a.title,a.summary,a.category,a.date].join(" ").toLowerCase().includes(query));
 count.textContent=String(shown.length).padStart(2,"0");
 if(!shown.length){grid.innerHTML=`<div class="empty-state"><h3>${articles.length?"没有找到这段文字":"故事正在整理中"}</h3><p>${articles.length?"试试其他关键词，或切换一个分类。":"很快，这里就会有新的篇章。"}</p></div>`;return;}
 const groups=new Map();
 for(const article of shown){const category=article.category||"随笔";if(!groups.has(category))groups.set(category,[]);groups.get(category).push(article);}
 const card=a=>{
  const image=a.cover||(a.category==="旅行记录"?coverImages[1]:a.category==="年度总结"?coverImages[0]:coverImages[a._index%coverImages.length]);
  const date=a.date||"";
  const index=String(a.seriesIndex||a._index+1).padStart(2,"0");
  return `<a class="article-card" href="${escapeHTML(a.url)}" target="_blank" rel="noopener noreferrer" aria-label="阅读：${escapeHTML(a.title)}">
   <div class="article-cover"><img src="${escapeHTML(image)}" alt="" loading="lazy"></div>
   <div class="article-meta"><span>${a.seriesIndex?"第 "+index+" 篇":escapeHTML(a.category||"随笔")}</span>${date?`<span>${escapeHTML(date)}</span>`:""}</div>
   <h3>${escapeHTML(a.title)}</h3>${a.summary?`<p>${escapeHTML(a.summary)}</p>`:""}<span class="read-more">翻开这一页 <span>↗</span></span><span class="article-leaf-bookmark" aria-hidden="true"><img src="/suan-s/assets/ginkgo-leaf.webp" alt=""></span>
  </a>`;
 };
 grid.innerHTML=[...groups.entries()].map(([category,items])=>`<section class="article-series" aria-label="${escapeHTML(category)}"><header class="article-series-heading"><h3>${escapeHTML(category)}</h3><span>${items.length} 篇</span></header><div class="article-series-grid">${items.map(card).join("")}</div></section>`).join("");
}
filters.addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;activeCategory=b.dataset.category;renderFilters();renderArticles();});
searchInput.addEventListener("input",renderArticles);
menuToggle.addEventListener("click",()=>{const open=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.textContent=open?"×":"☰";});
mainNav.addEventListener("click",e=>{if(e.target.closest("a")){mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");menuToggle.textContent="☰";}});
fetch("./articles.json?v=24").then(r=>{if(!r.ok)throw Error("data");return r.json();}).then(data=>{articles=Array.isArray(data)?data:[];renderFilters();renderArticles();}).catch(()=>{renderFilters();renderArticles();});

// Daily song fragment: short attributed selections, stable for each local calendar day.
const fortuneTexts=[
 {
  "artist": "陈绮贞",
  "song": "旅行的意义",
  "text": "你离开我，就是旅行的意义。",
  "lines": [
   "你离开我，",
   "就是旅行的意义。"
  ]
 },
 {
  "artist": "陈绮贞",
  "song": "",
  "text": "那些下午你决定要走，一无所有，只能留给你雨水一盒。",
  "lines": [
   "那些下午你决定要走，",
   "一无所有，",
   "只能留给你雨水一盒。"
  ]
 },
 {
  "artist": "陈绮贞",
  "song": "鱼",
  "text": "带不走的丢不掉的，让大雨侵蚀吧。",
  "lines": [
   "带不走的丢不掉的，",
   "让大雨侵蚀吧。"
  ]
 },
 {
  "artist": "陈绮贞",
  "song": "鱼",
  "text": "如果有一个世界浑浊得不像话，我会疯狂的爱上。",
  "lines": [
   "如果有一个世界",
   "浑浊得不像话，",
   "我会疯狂的爱上。"
  ]
 },
 {
  "artist": "郑宜农",
  "song": "",
  "text": "你的伤是金黄色的，如果有光透进窗里就能看见，像飞舞的棉絮，我想和这样的你跳舞好吗，我们能短暂的笑得像个奇迹。",
  "lines": [
   "你的伤是金黄色的，",
   "如果有光透进窗里",
   "就能看见，像飞舞的棉絮，",
   "我想和这样的你",
   "跳舞好吗，我们能",
   "短暂的笑得像个奇迹。"
  ]
 },
 {
  "artist": "郑宜农",
  "song": "",
  "text": "不必再去想怎么进去这世界，因为你就是，你就是我生命的庆典。",
  "lines": [
   "不必再去想",
   "怎么进去这世界，",
   "因为你就是，",
   "你就是我生命的庆典。"
  ]
 },
 {
  "artist": "郑宜农",
  "song": "",
  "text": "人以及万物存活的初衷，都是深深的深深的深深的冀盼。",
  "lines": [
   "人以及万物存活的初衷，",
   "都是深深的深深的",
   "深深的冀盼。"
  ]
 },
 {
  "artist": "郑宜农",
  "song": "",
  "text": "或许我从来没有变成一个大人，但我想牵你的手。",
  "lines": [
   "或许我从来没有",
   "变成一个大人，",
   "但我想牵你的手。"
  ]
 },
 {
  "artist": "郑宜农",
  "song": "",
  "text": "眼泪是一颗将死去的星星，它的诞生只为变碎片。",
  "lines": [
   "眼泪是一颗",
   "将死去的星星，",
   "它的诞生只为变碎片。"
  ]
 },
 {
  "artist": "张悬（安溥）",
  "song": "关于我爱你",
  "text": "我拥有的都是侥幸啊，我失去的都是人生。",
  "lines": [
   "我拥有的",
   "都是侥幸啊，",
   "我失去的都是人生。"
  ]
 },
 {
  "artist": "张悬（安溥）",
  "song": "",
  "text": "深深的话要浅浅地说，长长的路要挥霍地走，大大的世界要率真地感受，会痛的伤口要轻轻地揉。",
  "lines": [
   "深深的话要浅浅地说，",
   "长长的路要挥霍地走，",
   "大大的世界要率真地感受，",
   "会痛的伤口要轻轻地揉。"
  ]
 },
 {
  "artist": "张悬（安溥）",
  "song": "",
  "text": "你经过了我吧，就带我走吧，你懂不懂你懂不懂。",
  "lines": [
   "你经过了我吧，",
   "就带我走吧，",
   "你懂不懂你懂不懂。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "沙龙",
  "text": "拍下过，记住过，好过拥有。",
  "lines": [
   "拍下过，记住过，",
   "好过拥有。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "我们万岁",
  "text": "常为碎事而庆祝。",
  "lines": [
   "常为碎事而庆祝。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "沙龙",
  "text": "其实人生并非虚耗。",
  "lines": [
   "其实人生",
   "并非虚耗。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "沙龙",
  "text": "镜头里总有丰收。",
  "lines": [
   "镜头里总有丰收。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "葡萄成熟时",
  "text": "你要静候，再静候，就算失收，始终要守。",
  "lines": [
   "你要静候，再静候，",
   "就算失收，始终要守。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "路…一直都在",
  "text": "穿过人潮汹涌，灯火阑珊，我知道路一直都在。",
  "lines": [
   "穿过人潮汹涌，",
   "灯火阑珊，",
   "我知道路一直都在。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "人生马拉松",
  "text": "时间只负责流动，不负责育你成长。",
  "lines": [
   "时间只负责流动，",
   "不负责育你成长。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "苦瓜",
  "text": "开始时捱一些苦，栽种绝处的花。",
  "lines": [
   "开始时捱一些苦，",
   "栽种绝处的花。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "无条件",
  "text": "幸得伴着你我，是窝心的自然。",
  "lines": [
   "幸得伴着你我，",
   "是窝心的自然。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "陪你度过漫长岁月",
  "text": "陪伴是最长情的告白。",
  "lines": [
   "陪伴是",
   "最长情的告白。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "不要说话",
  "text": "请用心听，不要说话。",
  "lines": [
   "请用心听，",
   "不要说话。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "无条件",
  "text": "因世上的至爱，是不计较条件。",
  "lines": [
   "因世上的至爱，",
   "是不计较条件。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "孤独患者",
  "text": "活像个孤独患者，自我拉扯。",
  "lines": [
   "活像个孤独患者，",
   "自我拉扯。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "月球上的人",
  "text": "从月球观看，地球没有悲喜。",
  "lines": [
   "从月球观看，",
   "地球没有悲喜。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "你给我听好",
  "text": "你给我听好，想哭就要笑。",
  "lines": [
   "你给我听好，",
   "想哭就要笑。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "任我行",
  "text": "不要紧，山野都有雾灯。",
  "lines": [
   "不要紧，",
   "山野都有雾灯。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "富士山下",
  "text": "谁能凭爱意要富士山私有。",
  "lines": [
   "谁能凭爱意",
   "要富士山私有。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "不如不见",
  "text": "即使再见面，成熟地表演，不如不见。",
  "lines": [
   "即使再见面，",
   "成熟地表演，",
   "不如不见。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "爱情转移",
  "text": "回忆是抓不到的月光，握紧就变黑暗。",
  "lines": [
   "回忆是",
   "抓不到的月光，",
   "握紧就变黑暗。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "最佳损友",
  "text": "来年陌生的，是昨日最亲的某某。",
  "lines": [
   "来年陌生的，",
   "是昨日最亲的某某。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "K歌之王",
  "text": "我非你杯茶，也可尽情地喝吧。",
  "lines": [
   "我非你杯茶，",
   "也可尽情地喝吧。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "红玫瑰",
  "text": "得不到的永远在骚动。",
  "lines": [
   "得不到的",
   "永远在骚动。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "今日",
  "text": "怀着乐观，总有转机。",
  "lines": [
   "怀着乐观，",
   "总有转机。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "一丝不挂",
  "text": "这趟旅行若算开心，亦是无负这一生。",
  "lines": [
   "这趟旅行若算开心，",
   "亦是无负这一生。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "今天只做一件事",
  "text": "慢慢地迈向听朝，静静地怀念昨日。",
  "lines": [
   "慢慢地迈向听朝，",
   "静静地怀念昨日。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "明年今日",
  "text": "人总需要勇敢生存，我还是重新许愿。",
  "lines": [
   "人总需要勇敢生存，",
   "我还是重新许愿。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "夕阳无限好",
  "text": "好风景多的是，夕阳平常事。",
  "lines": [
   "好风景多的是，",
   "夕阳平常事。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "人生马拉松",
  "text": "应不应该，精不精彩，总结在，我爱。",
  "lines": [
   "应不应该，",
   "精不精彩，",
   "总结在，我爱。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "我们万岁",
  "text": "特别鸣谢你制造更快乐的我。",
  "lines": [
   "特别鸣谢你",
   "制造更快乐的我。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "任我行",
  "text": "世上有多少个缤纷乐园，任你行。",
  "lines": [
   "世上有多少个",
   "缤纷乐园，任你行。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "给儿子的信",
  "text": "不用太听我们的话，不要让任何人告诉你，你该怎样对待世界。",
  "lines": [
   "不用太听我们的话，",
   "不要让任何人告诉你，",
   "你该怎样对待世界。"
  ]
 },
 {
  "artist": "陈奕迅",
  "song": "Baby Song",
  "text": "小小的你，在你小小的梦里，把我所有大大的事情，都吹进风里。",
  "lines": [
   "小小的你，",
   "在你小小的梦里，",
   "把我所有大大的事情，",
   "都吹进风里。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "理想",
  "text": "理想今年你几岁，你总是诱惑着年轻的朋友。",
  "lines": [
   "理想今年你几岁，",
   "你总是诱惑着",
   "年轻的朋友。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "理想",
  "text": "又一个四季在轮回，而我一无所获的坐在街头，只有理想在支撑着那些麻木的血肉。",
  "lines": [
   "又一个四季在轮回，",
   "而我一无所获的",
   "坐在街头，",
   "只有理想在支撑着",
   "那些麻木的血肉。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "",
  "text": "时间是带走青春的电车。",
  "lines": [
   "时间是",
   "带走青春的电车。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "",
  "text": "做个小孩做个小孩，永远不被伤害。",
  "lines": [
   "做个小孩做个小孩，",
   "永远不被伤害。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "我记得",
  "text": "时空是个圆圈，直行或是转弯，我们最终都会相见。",
  "lines": [
   "时空是个圆圈，",
   "直行或是转弯，",
   "我们最终都会相见。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "我记得",
  "text": "我们总这样重复分离，却要重新开始，相互送别对方，说着来世再见。",
  "lines": [
   "我们总这样重复分离，",
   "却要重新开始，",
   "相互送别对方，",
   "说着来世再见。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "程艾影",
  "text": "拨开面纱回望故乡，只见潮湿的月亮。",
  "lines": [
   "拨开面纱回望故乡，",
   "只见潮湿的月亮。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "",
  "text": "明天在哪里，谁会在意你。",
  "lines": [
   "明天在哪里，",
   "谁会在意你。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "鼓楼",
  "text": "我是个沉默不语的靠着墙壁晒太阳的过客。",
  "lines": [
   "我是个沉默不语的",
   "靠着墙壁晒太阳的",
   "过客。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "少年锦时",
  "text": "钟声敲响了日落，柏油路越过山坡。",
  "lines": [
   "钟声敲响了日落，",
   "柏油路越过山坡。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "",
  "text": "雨后的阳光散落，人们都出来了。",
  "lines": [
   "雨后的阳光散落，",
   "人们都出来了。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "程艾影",
  "text": "路海长青夜旷，越过群山追斜阳。",
  "lines": [
   "路海长青夜旷，",
   "越过群山追斜阳。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "八十年代的歌",
  "text": "你一定要像晨曦一样活，不必在意我的哀与乐。",
  "lines": [
   "你一定要像晨曦",
   "一样活，",
   "不必在意我的哀与乐。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "程艾影",
  "text": "永远都像初次见你那样，使我心荡漾。",
  "lines": [
   "永远都像初次",
   "见你那样，",
   "使我心荡漾。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "朵",
  "text": "最美的是月亮，岁月无法改变她的模样。",
  "lines": [
   "最美的是月亮，",
   "岁月无法改变她的模样。"
  ]
 },
 {
  "artist": "赵雷",
  "song": "少女",
  "text": "树影拂掠过末班车的眼睛，孤单的人坐在最后一排座椅。",
  "lines": [
   "树影拂掠过",
   "末班车的眼睛，",
   "孤单的人坐在",
   "最后一排座椅。"
  ]
 }
];
const exchangeMode=document.body.classList.contains("exchange-edition");
const fortuneResult=document.getElementById("fortuneResult");
const fortuneDate=document.getElementById("fortuneDate");
const fortuneButton=document.getElementById("drawFortune");
const fortuneFoot=document.getElementById("fortuneFoot");
function localDayKey(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
function dayHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function readFortune(){try{return localStorage.getItem("liuShuangSongLeafV2");}catch{return null;}}
const leafSelection={day:null,pick:null,seen:new Set()};
function isLeafIndex(i){return Number.isInteger(i)&&i>=0&&i<fortuneTexts.length;}
function selectLeaf(day,swap=false){
 if(leafSelection.day!==day){
  leafSelection.day=day;leafSelection.pick=null;leafSelection.seen=new Set();
  try{
   const history=JSON.parse(localStorage.getItem("liuShuangLeafSeenV2")||"null");
   if(history?.day===day&&Array.isArray(history.seen))leafSelection.seen=new Set(history.seen.filter(isLeafIndex));
  }catch{}
 }
 const saved=readFortune(),sameDay=saved?.startsWith(day+"|");
 let pick=isLeafIndex(leafSelection.pick)?leafSelection.pick:sameDay?Number(saved.split("|")[1]):dayHash(day+"-liushuang-song-leaf-v2")%fortuneTexts.length;
 if(!isLeafIndex(pick))pick=dayHash(day+"-liushuang-song-leaf-v2")%fortuneTexts.length;
 leafSelection.seen.add(pick);
 if(swap&&fortuneTexts.length>1){
  if(leafSelection.seen.size>=fortuneTexts.length){leafSelection.seen.clear();leafSelection.seen.add(pick);}
  const available=fortuneTexts.map((_,i)=>i).filter(i=>!leafSelection.seen.has(i));
  pick=available[Math.floor(Math.random()*available.length)];
  leafSelection.seen.add(pick);
 }
 leafSelection.pick=pick;
 try{
  localStorage.setItem("liuShuangSongLeafV2",day+"|"+pick);
  localStorage.setItem("liuShuangLeafSeenV2",JSON.stringify({day,seen:[...leafSelection.seen]}));
 }catch{}
 return pick;
}
function drawDailyFortune(swap=false){
 const day=localDayKey();fortuneDate.textContent=day.replaceAll("-",".");
 const pick=selectLeaf(day,swap===true);
 const song=fortuneTexts[pick],words=song.text;fortuneResult.classList.remove("fortune-reveal");void fortuneResult.offsetWidth;
 const label=document.createElement("span");label.className="fortune-title";label.textContent="今日叶语";
 const outsideTheme=document.getElementById("fortuneTheme");
 if(outsideTheme){
  outsideTheme.textContent="今日叶语";fortuneResult.replaceChildren();fortuneResult.classList.add("song-leaf-result");
  const spoken=document.createElement("span");spoken.className="leaf-song-sr";spoken.textContent=words;fortuneResult.append(spoken);
  const lines=song.lines,rowCount=lines.length;
  const longest=Math.max(...lines.map(line=>Array.from(line).length));
  // Longer handwritten passages use the same leaf, with a deeper fan.
  const expanded=rowCount>=4 || longest>=12;
  fortuneResult.closest(".mail-fortune-leaf")?.classList.toggle("long-reading-leaf",expanded);
  const pct=Math.min(7.4,(expanded?63:54)*.92/longest,(expanded?47:26.1)*.91/(rowCount*1.18));
  fortuneResult.style.setProperty("--leaf-text-size",pct.toFixed(2)+"cqw");
  lines.forEach((line,i)=>{const row=document.createElement("span");row.className="leaf-song-line";row.setAttribute("aria-hidden","true");for(const char of Array.from(line)){const glyph=document.createElement("span");glyph.className="leaf-song-char";glyph.textContent=char;row.append(glyph);}fortuneResult.append(row);});
 }else fortuneResult.replaceChildren(label,document.createTextNode(words));
 fortuneResult.classList.add("fortune-reveal");fortuneButton.textContent=exchangeMode?"再拾一片叶子":"再接一片叶子";fortuneButton.disabled=false;
 const source=document.createElement("span");source.className="leaf-song-credit";source.textContent="— "+song.artist+(song.song?"《"+song.song+"》":"");
 source.title="选句及出处按个人歌词笔记整理";fortuneFoot.replaceChildren(source);
 document.getElementById("dailyFortune")?.classList.add("has-fortune");
 window.dispatchEvent(new CustomEvent("journal:fortune-revealed"));
}
fortuneDate.textContent=localDayKey().replaceAll("-",".");
fortuneButton.addEventListener("click",()=>{
 if(fortuneButton.dataset.mailReady==="true")window.dispatchEvent(new CustomEvent("journal:fortune-request"));
 else drawDailyFortune();
});
window.addEventListener("journal:fortune-picked",()=>drawDailyFortune());
document.getElementById("swapFortune")?.addEventListener("click",()=>{
 drawDailyFortune(true);
 const receiver=document.getElementById("fortuneLeafReceiver");
 if(receiver?.animate&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  receiver.getAnimations().forEach(animation=>animation.cancel());
  receiver.animate([{opacity:.45,transform:"rotate(-2deg) scale(.98)"},{opacity:1,transform:"rotate(0) scale(1)"}],{duration:360,easing:"ease-out"});
 }
});
if(readFortune()?.startsWith(localDayKey()+"|"))drawDailyFortune();

// Guestbook powered by Supabase. Configure the public project URL and anon key below.
const SUPABASE_URL="https://vbkbquybbnzkrlyyodjt.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_PnSycGnUS8IjXkPkwYvwUA_ynyByu38";
 
const guestForm=document.getElementById("guestbookForm");
const guestMessages=document.getElementById("guestMessages");
const guestStatus=document.getElementById("guestStatus");
const guestCount=document.getElementById("guestCount");
const loadMoreGuests=document.getElementById("loadMoreGuests");
const mailStatus=document.getElementById("mailStatus");
function setMailStatus(text){if(mailStatus)mailStatus.textContent=text;}
let guestOffset=0;const guestPageSize=6;let guestTotal=0;let guestBusy=false;
function supabaseReady(){return /^https:\/\//.test(SUPABASE_URL)&&SUPABASE_ANON_KEY.length>20;}
function guestHeaders(extra={}){return {"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY,"Accept-Profile":"public","Content-Profile":"public",...extra};}
function guestDate(value){const d=new Date(value);return Number.isNaN(d.getTime())?"刚刚":d.toLocaleDateString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit"});}
function renderGuestNotes(rows,append=false){
 if(!append)guestMessages.innerHTML="";
 if(!rows.length&&!append){guestMessages.innerHTML='<p class="guest-empty">还没有留言。愿你成为第一个留下故事的人。</p>';return;}
 rows.forEach(item=>{const article=document.createElement("article");article.className="guest-note";article.dataset.guestId=String(item.id??"");const p=document.createElement("p");p.textContent=item.message;const footer=document.createElement("footer");const name=document.createElement("span");name.textContent=item.name;const date=document.createElement("time");date.textContent=guestDate(item.created_at);footer.append(name,date);article.append(p,footer);guestMessages.append(article);});
}
async function loadGuestNotes(reset=false){
 if(!supabaseReady()){guestMessages.innerHTML='<p class="guest-empty">留言板即将开放。站点管理员完成数据库配置后，就可以在这里留下话语。</p>';setMailStatus(exchangeMode?"留言功能待配置，仍可试放一片叶。":"留言功能待配置。你仍可以试投一封信。");return;}
 if(guestBusy)return;guestBusy=true;if(reset)guestOffset=0;
 try{const url=SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/guestbook?select=id,name,message,created_at&order=created_at.desc&limit="+guestPageSize+"&offset="+guestOffset;
 const response=await fetch(url,{headers:guestHeaders({"Prefer":"count=exact","Range-Unit":"items","Range":guestOffset+"-"+(guestOffset+guestPageSize-1)})});
 if(!response.ok)throw Error("读取留言失败");const rows=await response.json();const range=response.headers.get("content-range");const match=range&&range.match(/\/(\d+)$/);if(match)guestTotal=Number(match[1]);
 renderGuestNotes(rows,!reset);guestOffset+=rows.length;guestCount.textContent=(guestTotal||guestOffset)+(exchangeMode?" 片心意":" 封来信");loadMoreGuests.hidden=guestOffset>=guestTotal||rows.length<guestPageSize;setMailStatus(exchangeMode?(guestOffset?"拾起一片叶，读一读偶然相遇的故事。":"等待第一位来访者留下一片心意。"):(guestOffset?"打开信箱，读一读偶然相遇的故事。":"信箱还空着，等你寄来第一封信。"));
 }catch(error){setMailStatus(exchangeMode?"暂时无法读取留言，可以先体验试放。":"暂时无法读取来信，可以先体验试投。");if(reset)guestMessages.innerHTML='<p class="guest-empty">留言暂时没有加载成功，请稍后刷新。</p>';}finally{guestBusy=false;}
}
guestForm.addEventListener("submit",async event=>{
 event.preventDefault();if(guestBusy)return;
 const data=new FormData(guestForm);if(String(data.get("website")||"").trim())return;
 const name=String(data.get("name")||"").trim();const message=String(data.get("message")||"").trim();
 if(!name||!message||name.length>24||message.length>500){guestStatus.textContent="请检查昵称和留言长度。";return;}
 if(!supabaseReady()){guestStatus.textContent="留言功能尚未配置完成，暂时无法提交。";return;}
 guestBusy=true;const submit=guestForm.querySelector('button[type="submit"]');submit.disabled=true;guestStatus.textContent="正在送达……";
 try{const response=await fetch(SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/guestbook",{method:"POST",headers:guestHeaders({"Content-Type":"application/json","Prefer":"return=minimal"}),body:JSON.stringify({name,message})});
 if(!response.ok)throw Error("提交失败");window.dispatchEvent(new CustomEvent("journal:guest-posted",{detail:{name,message}}));guestForm.reset();guestStatus.textContent=exchangeMode?"谢谢你，你的银杏叶已经留下。":"谢谢你，你的信已经收到。";guestBusy=false;await loadGuestNotes(true);
 }catch(error){guestStatus.textContent=exchangeMode?"留言未保存，内容已保留。可以试放预览，稍后再发布。":"留言未保存，内容已保留。可以试投预览，稍后再发布。";}finally{guestBusy=false;submit.disabled=false;}
});
loadMoreGuests.addEventListener("click",()=>loadGuestNotes(false));
loadGuestNotes(true);


// Gentle diary-like entrance as the reader moves through the page.
(function initJournalMotion(){
 const reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const revealTargets=()=>document.querySelectorAll(".section-heading,.article-card,.guestbook-form,.guestbook-notes,.contact");
 if(reduceMotion||!("IntersectionObserver" in window)){revealTargets().forEach(el=>el.classList.add("is-visible"));return;}
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
 }),{threshold:.12,rootMargin:"0px 0px -35px 0px"});
 const observe=()=>revealTargets().forEach((el,index)=>{
  if(el.classList.contains("reveal-on-scroll"))return;
  el.classList.add("reveal-on-scroll");
  if(el.classList.contains("article-card"))el.style.setProperty("--card-tilt",index%2===0?"-.65deg":"1deg");
  observer.observe(el);
 });
 observe();
 const articleObserver=new MutationObserver(()=>observe());
 const articleGrid=document.getElementById("articleGrid");
 if(articleGrid)articleObserver.observe(articleGrid,{childList:true});
})();

