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

// Daily philosophical fortune: one stable draw per local calendar day.
const fortuneTexts=[
["留白","有些空白，不必急着用别人的期待填满。"],
["长大","长大以后，我开始学着替自己说话。"],
["归途","走远才知道，故乡也会被偷偷带在身上。"],
["取舍","为自己选择一次，也要容得下有人不理解。"],
["自洽","比起处处周全，我更想活得心里踏实。"],
["此刻","买菜路上吹过的风，也值得写进日记。"],
["回声","写下今日的困惑，也是给未来的自己留封信。"],
["慢一点","赶路的人，也有停下来发呆的权利。"],
["变化","曾经保护自己的习惯，未必适合现在的我。"],
["边界","拒绝不属于自己的事，不是辜负责任。"],
["相遇","偶然同行过的几步，未必比长久的约定轻。"],
["耐心","路上的树很久才绿一次，人又何必匆忙。"],
["勇气","若体面要靠沉默换来，那就不必太体面。"],
["专注","想写的时候就写，不必等日子足够值得写。"],
["告别","后来想起一段旧事，也许只剩那天的风。"],
["平常","最想记住的，常常是没什么特别的一天。"],
["选择","到了某个年纪，不等于有了某种义务。"],
["家乡","听见熟悉的口音，才发觉自己已经走了很远。"],
["完整","人可以有许多缺点，依旧值得被认真对待。"],
["时间","小时候盼着长大，如今想慢慢认识自己。"],
["远方","新疆的风很大，吹开了我对远方的想象。"],
["答案","我不是一道选择题，也不必只有一个答案。"],
["丰盛","一顿热饭、一条旧路，也是日子的丰盛。"],
["松弛","今天没有完成什么，也值得好好吃顿饭。"],
["同行","并肩走不等于走成一个人，各自有路也好。"],
["方向","别让别人的时间表，替自己决定下一站。"],
["遗憾","没走过的路，不一定比脚下这条更好。"],
["诚实","先承认我不愿意，才能知道自己想要什么。"],
["等待","想念可以留在原地，人还是要继续赶路。"],
["秋日","银杏落下的下午，我只想把秋天记下来。"]
];
const exchangeMode=document.body.classList.contains("exchange-edition");
const fortuneResult=document.getElementById("fortuneResult");
const fortuneDate=document.getElementById("fortuneDate");
const fortuneButton=document.getElementById("drawFortune");
const fortuneFoot=document.getElementById("fortuneFoot");
function localDayKey(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
function dayHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function readFortune(){try{return localStorage.getItem("liuShuangFortune");}catch{return null;}}
function drawDailyFortune(){
 const day=localDayKey(),saved=readFortune(),sameDay=saved?.startsWith(day+"|");fortuneDate.textContent=day.replaceAll("-",".");
 let pick=sameDay?Number(saved.split("|")[1]):dayHash(day+"-liushuang")%fortuneTexts.length;
 if(!Number.isInteger(pick)||pick<0||pick>=fortuneTexts.length)pick=dayHash(day+"-liushuang")%fortuneTexts.length;
 try{if(!sameDay)localStorage.setItem("liuShuangFortune",day+"|"+pick);}catch{}
 const [title,words]=fortuneTexts[pick];fortuneResult.classList.remove("fortune-reveal");void fortuneResult.offsetWidth;
 const label=document.createElement("span");label.className="fortune-title";label.textContent="今日叶语 · "+title;
 const outsideTheme=document.getElementById("fortuneTheme");
 if(outsideTheme){outsideTheme.textContent="今日叶语 · "+title;fortuneResult.replaceChildren(document.createTextNode(words));}
 else fortuneResult.replaceChildren(label,document.createTextNode(words));
 fortuneResult.classList.add("fortune-reveal");fortuneButton.textContent=exchangeMode?"再拾一片叶子":"再接一片叶子";fortuneButton.disabled=false;fortuneFoot.textContent=outsideTheme?"今天，只拾这一片。":"今天的叶语不会改变，愿它陪你度过今天。";
 document.getElementById("dailyFortune")?.classList.add("has-fortune");
 window.dispatchEvent(new CustomEvent("journal:fortune-revealed"));
}
fortuneDate.textContent=localDayKey().replaceAll("-",".");
fortuneButton.addEventListener("click",()=>{
 if(fortuneButton.dataset.mailReady==="true")window.dispatchEvent(new CustomEvent("journal:fortune-request"));
 else drawDailyFortune();
});
window.addEventListener("journal:fortune-picked",drawDailyFortune);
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

