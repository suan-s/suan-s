# 鎏霜集互动功能配置

## 已加入
- 首页今日一签：30 条哲理签文；按本地日期固定每日签文，使用浏览器 localStorage 保存当天结果。
- 来访者留言板：昵称、留言、日期、分页；访客无需登录。
- 留言内容通过 textContent 渲染，避免把访客输入当作 HTML 执行。

## 启用留言板（必须完成）
GitHub Pages 是静态托管，不能直接保存所有访客的留言。留言板使用 Supabase 免费层作为数据存储。

1. 在 https://supabase.com/ 创建项目。
2. 打开项目的 SQL Editor，将仓库中的 `supabase/guestbook.sql` 全部执行。
3. 在 Supabase 项目 Settings → API 中复制 Project URL 和 anon/public key。anon key 会公开给浏览器，安全性依赖上面的 RLS 策略；绝不能填写 service_role key。
4. 编辑 `assets/app.js` 顶部的 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY` 两个空字符串，填入项目 URL 和 anon/public key。
5. 提交后等待 GitHub Pages 部署完成，再测试留言读取和提交。

## 上线前的安全提醒
- 当前 SQL 允许匿名访客公开读取和新增留言，不允许匿名访客修改或删除。
- 前端包含基础长度校验和隐藏 honeypot 字段，但这不是强防刷系统。正式公开前建议在 Supabase 前增加 Cloudflare Turnstile / Edge Function 限流，并定期清理垃圾留言。
- 公开留言板会展示昵称和留言，请在页面提示访客不要提交手机号、地址等隐私信息。
