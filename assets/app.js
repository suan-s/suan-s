const grid=document.getElementById("articleGrid");
const filters=document.getElementById("categoryFilters");
const searchInput=document.getElementById("searchInput");
const menuToggle=document.getElementById("menuToggle");
const mainNav=document.getElementById("mainNav");
const count=document.getElementById("articleCount");
let articles=[];
let activeCategory="全部";
const coverImages=[
 "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85",
 "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85",
 "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=85",
 "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=85"
];
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
function renderFilters(){const cats=["全部",...new Set(articles.map(a=>a.category).filter(Boolean))];filters.innerHTML=cats.map(c=>`<button class="filter ${c===activeCategory?"active":""}" data-category="${escapeHTML(c)}">${c==="全部"?"全部篇章":escapeHTML(c)}</button>`).join("");}
function renderArticles(){
 const query=searchInput.value.trim().toLowerCase();
 const shown=articles.map((a,i)=>({...a,_index:i})).filter(a=>(activeCategory==="全部"||a.category===activeCategory)&&[a.title,a.summary,a.category,a.date].join(" ").toLowerCase().includes(query));
 count.textContent=String(shown.length).padStart(2,"0");
 if(!shown.length){grid.innerHTML=`<div class="empty-state"><h3>${articles.length?"没有找到这段文字":"故事正在整理中"}</h3><p>${articles.length?"试试其他关键词，或切换一个分类。":"很快，这里就会有新的篇章。"}</p></div>`;return;}
 grid.innerHTML=shown.map((a,i)=>{
  const image=a.cover||coverImages[a._index%coverImages.length];
  const date=a.date||"JOURNAL";
  return `<a class="article-card" href="${escapeHTML(a.url)}" target="_blank" rel="noopener noreferrer" aria-label="阅读：${escapeHTML(a.title)}">
   <div class="article-cover"><img src="${escapeHTML(image)}" alt="" loading="lazy"><span class="cover-label">NO. ${String(a._index+1).padStart(2,"0")}</span></div>
   <div class="article-meta"><span>${escapeHTML(a.category||"随笔")}</span><span>${escapeHTML(date)}</span></div>
   <h3>${escapeHTML(a.title)}</h3><p>${escapeHTML(a.summary)}</p><span class="read-more">翻开这一页 <span>↗</span></span><span class="article-leaf-bookmark" aria-hidden="true"><img src="/suan-s/assets/ginkgo-leaf.webp" alt=""><span>书签</span></span>
  </a>`;
 }).join("");
}
filters.addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;activeCategory=b.dataset.category;renderFilters();renderArticles();});
searchInput.addEventListener("input",renderArticles);
menuToggle.addEventListener("click",()=>{const open=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.textContent=open?"×":"☰";});
mainNav.addEventListener("click",e=>{if(e.target.closest("a")){mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");menuToggle.textContent="☰";}});
fetch("./articles.json").then(r=>{if(!r.ok)throw Error("data");return r.json();}).then(data=>{articles=Array.isArray(data)?data:[];renderFilters();renderArticles();}).catch(()=>{renderFilters();renderArticles();});

// Daily philosophical fortune: one stable draw per local calendar day.
const fortuneTexts=[
["留白","不必让每一段时间都有答案，留白也是一种安排。"],
["生长","你看不见的变化，也许正在悄悄发生。"],
["远行","不必急着抵达，走过的路也会成为风景。"],
["取舍","每一次选择，都意味着把有限的时间交给真正重要的事。"],
["自洽","不必成为所有人眼中的答案，先成为自己能够接受的人。"],
["此刻","生活不是等待某个时刻到来，而是让此刻值得被记住。"],
["回声","你认真对待世界的方式，终会成为世界的一部分。"],
["慢一点","有些事情不是慢了，而是在用自己的节奏抵达。"],
["变化","允许自己改变，也允许曾经的自己有当时的理由。"],
["边界","温柔不等于没有边界，坚定也不妨碍善良。"],
["相遇","每一次相遇都不必有结果，有时相遇本身就是意义。"],
["耐心","种子不会因为被频繁查看，就更快长成树。"],
["勇气","勇气不是没有犹豫，而是在犹豫之后仍愿意向前。"],
["专注","把目光收回眼前，远方自然会在脚下展开。"],
["告别","告别不是否定曾经，而是给新的章节留出位置。"],
["平凡","寻常日子并不寻常，认真感受的人总能发现微光。"],
["选择","不选择也是一种选择，愿你清楚自己正在交付什么。"],
["倾听","安静下来，才能听见那些被忙碌盖住的声音。"],
["完整","不必时时完整，允许裂缝存在，光也有地方经过。"],
["时间","时间不会替你决定方向，却会让真正重要的事逐渐清晰。"],
["距离","有时向前一步需要勇气，停在原地也需要判断。"],
["答案","答案未必在问题之外，也可能藏在你如何生活之中。"],
["丰盛","拥有很多不一定丰盛，知道珍惜已有的也算丰盛。"],
["松弛","不必把每件事都握紧，手心空出来，才能接住新的东西。"],
["同行","不必走同一条路，仍然可以在某一段彼此照亮。"],
["方向","方向比速度更重要，但方向也可以在行走中修正。"],
["遗憾","遗憾提醒我们曾经认真在意，也提醒我们仍有选择。"],
["诚实","对自己诚实，是许多改变真正开始的地方。"],
["等待","等待不是停滞，有些成熟需要不被催促的时间。"],
["微光","不必成为太阳，做一束稳定的微光也很好。"]
];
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
 fortuneResult.replaceChildren(label,document.createTextNode(words));
 fortuneResult.classList.add("fortune-reveal");fortuneButton.textContent="再摘一片叶子";fortuneButton.disabled=false;fortuneFoot.textContent="今天的叶语不会改变，愿它陪你度过今天。";
 document.getElementById("dailyFortune")?.classList.add("has-fortune");
 window.dispatchEvent(new CustomEvent("journal:fortune-revealed"));
}
fortuneDate.textContent=localDayKey().replaceAll("-",".");
fortuneButton.addEventListener("click",()=>{
 if(fortuneButton.dataset.treeReady==="true")window.dispatchEvent(new CustomEvent("journal:fortune-request"));
 else drawDailyFortune();
});
window.addEventListener("journal:fortune-picked",drawDailyFortune);
if(readFortune()?.startsWith(localDayKey()+"|"))drawDailyFortune();

// Guestbook powered by Supabase. Configure the public project URL and anon key below.
const SUPABASE_URL="https://vbkbquybbnzkrlyyodjt.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_PnSycGnUS8IjXkPkwYvwUA_ynyByu38";
 
// Load homepage image slots managed from the admin media library.
async function loadHomepageImages(){
 try{
  // Use the official Supabase client so publishable-key authentication and PostgREST encoding are handled consistently.
  const publicClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data:rows,error}=await publicClient.from("site_images").select("slot,public_url").eq("is_visible",true).in("slot",["home-cover","home-about"]);
  if(error)throw error;
  const bySlot=Object.fromEntries((rows||[]).map(item=>[item.slot,item.public_url]));
  const hero=document.querySelector(".hero-photo");
  const about=document.querySelector(".about-photo");
  if(hero&&bySlot["home-cover"])hero.style.backgroundImage="url("+JSON.stringify(bySlot["home-cover"])+")";
  if(about&&bySlot["home-about"])about.style.backgroundImage="url("+JSON.stringify(bySlot["home-about"])+")";
  if(!bySlot["home-cover"]&&!bySlot["home-about"])console.warn("Supabase returned no visible homepage image slots. Found rows:",rows);
 }catch(error){console.error("Homepage image sync unavailable:",error);}
}
loadHomepageImages();

const guestForm=document.getElementById("guestbookForm");
const guestMessages=document.getElementById("guestMessages");
const guestStatus=document.getElementById("guestStatus");
const guestCount=document.getElementById("guestCount");
const loadMoreGuests=document.getElementById("loadMoreGuests");
const wishTreeStatus=document.getElementById("wishTreeStatus");
function setTreeStatus(text){if(wishTreeStatus)wishTreeStatus.textContent=text;}
let guestOffset=0;const guestPageSize=6;let guestTotal=0;let guestBusy=false;
function supabaseReady(){return /^https:\/\//.test(SUPABASE_URL)&&SUPABASE_ANON_KEY.length>20;}
function guestHeaders(extra={}){return {"apikey":SUPABASE_ANON_KEY,"Authorization":"Bearer "+SUPABASE_ANON_KEY,...extra};}
function guestDate(value){const d=new Date(value);return Number.isNaN(d.getTime())?"刚刚":d.toLocaleDateString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit"});}
function renderGuestNotes(rows,append=false){
 if(!append)guestMessages.innerHTML="";
 if(!rows.length&&!append){guestMessages.innerHTML='<p class="guest-empty">还没有留言。愿你成为第一个留下故事的人。</p>';return;}
 rows.forEach(item=>{const article=document.createElement("article");article.className="guest-note";article.dataset.guestId=String(item.id??"");const p=document.createElement("p");p.textContent=item.message;const footer=document.createElement("footer");const name=document.createElement("span");name.textContent=item.name;const date=document.createElement("time");date.textContent=guestDate(item.created_at);footer.append(name,date);article.append(p,footer);guestMessages.append(article);});
}
async function loadGuestNotes(reset=false){
 if(!supabaseReady()){guestMessages.innerHTML='<p class="guest-empty">留言板即将开放。站点管理员完成数据库配置后，就可以在这里留下话语。</p>';setTreeStatus("留言功能待配置。你仍可以试挂纸笺。");return;}
 if(guestBusy)return;guestBusy=true;if(reset)guestOffset=0;
 try{const url=SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/guestbook?select=id,name,message,created_at&order=created_at.desc&limit="+guestPageSize+"&offset="+guestOffset;
 const response=await fetch(url,{headers:guestHeaders({"Prefer":"count=exact","Range-Unit":"items","Range":guestOffset+"-"+(guestOffset+guestPageSize-1)})});
 if(!response.ok)throw Error("读取留言失败");const rows=await response.json();const range=response.headers.get("content-range");const match=range&&range.match(/\/(\d+)$/);if(match)guestTotal=Number(match[1]);
 renderGuestNotes(rows,!reset);guestOffset+=rows.length;guestCount.textContent=(guestTotal||guestOffset)+" 条留言";loadMoreGuests.hidden=guestOffset>=guestTotal||rows.length<guestPageSize;setTreeStatus(guestOffset?"点击树枝上的纸笺，阅读偶然相遇的故事。":"树枝还空着，等你留下第一份故事。");
 }catch(error){setTreeStatus("暂时无法读取树上的留言，可以先体验试挂。");if(reset)guestMessages.innerHTML='<p class="guest-empty">留言暂时没有加载成功，请稍后刷新。</p>';}finally{guestBusy=false;}
}
guestForm.addEventListener("submit",async event=>{
 event.preventDefault();if(guestBusy)return;
 const data=new FormData(guestForm);if(String(data.get("website")||"").trim())return;
 const name=String(data.get("name")||"").trim();const message=String(data.get("message")||"").trim();
 if(!name||!message||name.length>24||message.length>500){guestStatus.textContent="请检查昵称和留言长度。";return;}
 if(!supabaseReady()){guestStatus.textContent="留言功能尚未配置完成，暂时无法提交。";return;}
 guestBusy=true;const submit=guestForm.querySelector('button[type="submit"]');submit.disabled=true;guestStatus.textContent="正在送达……";
 try{const response=await fetch(SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/guestbook",{method:"POST",headers:guestHeaders({"Content-Type":"application/json","Prefer":"return=minimal"}),body:JSON.stringify({name,message})});
 if(!response.ok)throw Error("提交失败");window.dispatchEvent(new CustomEvent("journal:guest-posted",{detail:{name,message}}));guestForm.reset();guestStatus.textContent="谢谢你，纸笺已经挂上树枝。";guestBusy=false;await loadGuestNotes(true);
 }catch(error){guestStatus.textContent="留言未保存，内容已保留。可以试挂预览，稍后再发布。";}finally{guestBusy=false;submit.disabled=false;}
});
loadMoreGuests.addEventListener("click",()=>loadGuestNotes(false));
loadGuestNotes(true);


// Gentle diary-like entrance as the reader moves through the page.
(function initJournalMotion(){
 const reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const revealTargets=()=>document.querySelectorAll(".manifesto-inner,.section-heading,.article-card,.about-photo,.about-copy,.guestbook-form,.guestbook-notes,.contact");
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
