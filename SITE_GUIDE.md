# 鎏霜集｜网站维护说明

## 当前结构

- `index.html`：网站首页
- `assets/style.css`：日系治愈风视觉与移动端适配
- `assets/app.js`：文章列表、分类筛选与搜索
- `articles.json`：公众号文章目录数据

## 添加一篇文章

编辑 `articles.json`，在数组中添加一个对象：

```json
[
  {
    "title": "文章标题",
    "summary": "文章摘要，建议四十至六十字。",
    "category": "生活随笔",
    "date": "2026.12",
    "url": "https://mp.weixin.qq.com/s/你的文章链接",
    "cover": "https://你的封面图片地址.jpg"
  }
]
```

字段说明：

- `title`：文章标题
- `summary`：首页卡片摘要
- `category`：分类名称，可自定义
- `date`：展示日期
- `url`：微信公众号文章原文链接
- `cover`：封面图片的公开 HTTPS 地址；暂时没有可填写空字符串，网站会使用柔和的渐变插画底色

新增多篇文章时，用逗号分隔对象。保存后网站会自动读取并生成文章卡片。

## 发布到 GitHub Pages

本仓库当前是个人主页仓库（`suan-s/suan-s`）。网站文件提交到 `main` 后，还需要在 GitHub 仓库的 **Settings → Pages** 中启用部署，选择 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)` 并保存。

个人主页仓库通常使用地址：

`https://suan-s.github.io/`

首次部署或配置变更后，请在 **Actions** / **Pages** 页面确认构建成功，再通过上述地址访问。若仓库设置或账号策略不允许 Pages 发布，需要先处理相应权限。

## 内容原则

当前网站只展示文章封面、标题、摘要与分类；点击卡片会在新标签页打开微信公众号原文，不会把全文复制到个人网站。
