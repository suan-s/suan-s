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
   <div class="article-cover"><img src="${escapeHTML(image)}" alt="" loading="lazy"><span class="cover-label">LIU SHUANG JOURNAL&nbsp; / &nbsp;0${a._index+1}</span></div>
   <div class="article-meta"><span>${escapeHTML(a.category||"随笔")}</span><span>${escapeHTML(date)}</span></div>
   <h3>${escapeHTML(a.title)}</h3><p>${escapeHTML(a.summary)}</p><span class="read-more">继续阅读 <span>↗</span></span>
  </a>`;
 }).join("");
}
filters.addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;activeCategory=b.dataset.category;renderFilters();renderArticles();});
searchInput.addEventListener("input",renderArticles);
menuToggle.addEventListener("click",()=>{const open=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.textContent=open?"×":"☰";});
mainNav.addEventListener("click",e=>{if(e.target.closest("a")){mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");menuToggle.textContent="☰";}});
fetch("./articles.json").then(r=>{if(!r.ok)throw Error("data");return r.json();}).then(data=>{articles=Array.isArray(data)?data:[];renderFilters();renderArticles();}).catch(()=>{renderFilters();renderArticles();});