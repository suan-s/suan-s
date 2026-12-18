# 鎏霜集 CMS（第一阶段）

本次新增独立管理后台，不修改现有首页视觉与访客功能。

## 新增文件
- `admin/index.html`：后台登录与管理界面
- `admin/admin.css`：后台样式
- `admin/admin.js`：Supabase 登录、图片、文章、项目、留言和首页配置管理
- `supabase/cms.sql`：CMS 数据表、RLS 和 Storage 策略

## 上线前必须完成的配置
1. 在 Supabase Dashboard > Authentication > Users 中创建管理员用户（邮箱+密码）。
2. 打开 `supabase/cms.sql`，将 `YOUR_ADMIN_EMAIL@example.com` 替换为管理员邮箱。
3. 在 Supabase SQL Editor 执行整个脚本。
4. 访问 `https://suan-s.github.io/suan-s/admin/` 登录。

## 安全说明
- 前端只使用 Supabase publishable key，不包含 service_role/secret key。
- 数据库写操作由 RLS 与管理员邮箱校验保护。
- Storage 的 site-images 桶公开读取，上传/更新/删除仅管理员可执行。
- 不要把管理员密码、service_role key 或其他私钥提交到 GitHub。

## 当前阶段范围
后台已提供登录、图片素材库、文章 CRUD、项目 CRUD、留言审核、首页配置编辑。
首页前台仍保持原样；下一阶段会将首页图片、文案、文章和项目逐步切换为从 CMS 读取，并验证旧留言兼容性。
