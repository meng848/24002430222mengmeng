﻿﻿﻿# Tasks

- [x] Task 1: 项目基础与规范同步
  - [x] SubTask 1.1: 更新 `AGENTS.md` 与 `readme.md`：项目名"舌尖味道美食分享"、移动端、后端路径 A、页面清单与运行步骤
  - [x] SubTask 1.2: 建立 `admin/` 目录约定，并在 `backend/app.js` 中确认静态托管可访问 `admin/index.html`
  - [x] SubTask 1.3: 本地化 ECharts（`frontend/js/vendor/echarts.min.js`），确认无 CDN 引用

- [x] Task 2: 数据库设计与建表（依赖 Task 1）
  - [x] SubTask 2.1: 设计并创建 `meng_category`、`meng_recipe`、`meng_user`、`meng_comment`、`meng_favorite` 五张表
  - [x] SubTask 2.2: 每表插入不少于 8 条真实业务测试数据（菜谱含用料、步骤、时长、难度）
  - [x] SubTask 2.3: 将全部 SQL 按执行顺序追加到 `backend/meng_database.md`，并校验可重建

- [x] Task 3: 后端接口与鉴权（依赖 Task 2）
  - [x] SubTask 3.1: 扩展 `config/models/controllers/routes`：分类、菜谱列表、详情、搜索、推荐
  - [x] SubTask 3.2: 实现注册、登录（密码加盐哈希 + token）、用户信息、收藏增删查、评论列表与发表
  - [x] SubTask 3.3: 实现后台管理接口：菜谱/分类/用户 CRUD + 搜索 + 分页，统一 token 校验返回 401
  - [x] SubTask 3.4: 实现 `/api/admin/stat/overview` 统计接口（分类数量、近 7 天新增、收藏总量）
  - [x] SubTask 3.5: 实现 `/api/ai/chat`（有密钥调用大模型，无密钥降级为规则推荐）
  - [x] SubTask 3.6: 逐个接口自测，并把参数与响应示例追加到 `backend/meng_interface.md`

- [x] Task 4: PC 端视觉与公共资源（可与 Task 3 并行）
  - [x] SubTask 4.1: 编写 `frontend/css/mengmeng.css`：暖橙 `#e85d3a` / 暖黄 `#f2ae3d` / 深棕 `#3a2d24` / 米色底，CSS 变量、1200px 内容容器、页头导航、卡片、页脚组件
  - [x] SubTask 4.2: 生成/整理本地图片素材（菜谱封面、画廊、头像等 SVG/PNG，画面不含文字截图）
  - [x] SubTask 4.3: 提供本地自定义图标（≥3 处使用），放入 `frontend/fonts/` 或本地 SVG 图标集
  - [x] SubTask 4.4: 编写公共脚本 `frontend/js/meng_common.js`（请求封装、登录态、收藏、tabbar）

- [x] Task 5: 前台页面开发（依赖 Task 3、Task 4）
  - [x] SubTask 5.1: `index.html` 首页：轮播、热门分类、精选菜谱、美食画廊、地方风味 Tab、页脚
  - [x] SubTask 5.2: `list.html` 列表页：分类筛选、关键词搜索、分页、收藏按钮
  - [x] SubTask 5.3: `detail.html` 详情页：URL `id` 传参、用料、步骤、时长/难度、相关推荐、评论
  - [x] SubTask 5.4: `search.html` 搜索结果页：检索、过滤、搜索历史（localStorage）
  - [x] SubTask 5.5: `login.html`、`register.html`：正则校验、登录态保存、来源页跳回
  - [x] SubTask 5.6: `profile.html` 我的：用户信息、我的收藏、浏览历史、**管理端首页入口**、退出登录
  - [x] SubTask 5.7: `about.html` 关于页与 `chat.html` AI 美食助手页
  - [x] SubTask 5.8: 实现交互与动画：轮播、Tab、搜索过滤、滚动监听、表单校验、收藏联动；卡片 transition、指示点 animation、canvas 粒子

- [x] Task 6: 后台管理页面（依赖 Task 3、Task 4）
  - [x] SubTask 6.1: `admin/login.html` 管理端登录与 token 保存、未登录拦截
  - [x] SubTask 6.2: `admin/index.html` 仪表盘（ECharts 读取统计接口）+ 数据库连接测试入口
  - [x] SubTask 6.3: `admin/recipe.html` 菜谱管理：列表、搜索、分页、新增、编辑、删除
  - [x] SubTask 6.4: `admin/category.html` 分类管理：同上
  - [x] SubTask 6.5: `admin/user.html` 用户管理：同上

- [x] Task 7: 联调与验证（依赖 Task 5、Task 6）
  - [x] SubTask 7.1: 启动后端，验证全部接口（含 401 拦截、分页、搜索、统计）
  - [x] SubTask 7.2: 用浏览器在移动视口逐页验证渲染、跳转、收藏、登录态、管理端入口
  - [x] SubTask 7.3: 校验无 CDN、无多余文件（`node_modules`、`.env` 不入库）、文件头注释完整

- [x] Task 8: 记录与提交（依赖 Task 7）
  - [x] SubTask 8.1: 追加 `mengmeng_prompt.md`、`meng_interface.md`、`meng_database.md` 记录
  - [x] SubTask 8.2: 更新 `readme.md`（页面清单、技术架构、运行步骤、接口一览）
  - [x] SubTask 8.3: 分功能 Git 提交（`feat` / `fix` / `docs` 前缀）

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 2
- Task 4 可与 Task 3 并行
- Task 5 depends on Task 3 与 Task 4
- Task 6 depends on Task 3 与 Task 4
- Task 7 depends on Task 5 与 Task 6
- Task 8 depends on Task 7
