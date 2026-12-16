const grid = document.getElementById("articleGrid");
const filters = document.getElementById("categoryFilters");
const searchInput = document.getElementById("searchInput");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
let articles = [];
let activeCategory = "全部";

const palettes = [
  ["#d9dfd1","#aebba7","#7f927e"],
  ["#e9dfd2","#cdbba5","#9d9d83"],
  ["#dce5e1","#a9c0b5","#819b91"],
  ["#e9e5d9","#c9c6ad","#a6a58d"]
];

function renderFilters() {
  const categories = ["全部", ...new Set(articles.map(a => a.category).filter(Boolean))];
  filters.innerHTML = categories.map(category =>
    `<button class="filter ${category === activeCategory ? "active" : ""}" data-category="${escapeHTML(category)}">${escapeHTML(category)}</button>`
  ).join("");
}

function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

function renderArticles() {
  const query = searchInput.value.trim().toLowerCase();
  const shown = articles.filter(article => {
    const categoryMatch = activeCategory === "全部" || article.category === activeCategory;
    const text = [article.title, article.summary, article.category, article.date].join(" ").toLowerCase();
    return categoryMatch && text.includes(query);
  });

  if (!shown.length) {
    grid.innerHTML = `<div class="empty-state"><span class="empty-flower">✳</span><h3>${articles.length ? "没有找到这段文字" : "第一篇文字，正在路上"}</h3><p>${articles.length ? "试试其他关键词，或切换一个分类。" : "这里会陈列文章封面、摘要与分类。<br>添加公众号文章链接后，读者便能从这里出发。"}</p></div>`;
    return;
  }

  grid.innerHTML = shown.map((article, index) => {
    const palette = palettes[index % palettes.length];
    const cover = article.cover
      ? `<div class="article-cover" style="background-image:url('${escapeHTML(article.cover)}');background-size:cover;background-position:center"></div>`
      : `<div class="article-cover" style="background:linear-gradient(145deg,${palette[0]},${palette[1]})"><span class="cover-shape" style="width:170px;height:170px;right:-15px;bottom:-65px;background:${palette[2]}88"></span><span class="cover-shape" style="width:95px;height:95px;left:18%;top:18%;background:#f7f3e8aa"></span></div>`;
    return `<a class="article-card" href="${escapeHTML(article.url)}" target="_blank" rel="noopener noreferrer" aria-label="阅读：${escapeHTML(article.title)}">
      ${cover}<div class="article-meta"><span>${escapeHTML(article.category || "随笔")}</span><span>${escapeHTML(article.date || "")}</span></div>
      <h3>${escapeHTML(article.title)}</h3><p>${escapeHTML(article.summary)}</p><span class="read-more">阅读全文 ↗</span>
    </a>`;
  }).join("");
}

filters.addEventListener("click", event => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderFilters();
  renderArticles();
});
searchInput.addEventListener("input", renderArticles);
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "×" : "☰";
});
mainNav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }
});

fetch("./articles.json")
  .then(response => { if (!response.ok) throw new Error("文章数据暂不可用"); return response.json(); })
  .then(data => { articles = Array.isArray(data) ? data : []; renderFilters(); renderArticles(); })
  .catch(() => { renderFilters(); renderArticles(); });