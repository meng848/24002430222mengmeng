# 舌尖味道 · 家常美食分享（PC 端）

> 高级网页设计 I 三级项目 | 学号：24002430222 | 姓名：孟梦
> 后端路径：路径 A（真实后端 + 真实 MySQL） | 端：PC 端

「舌尖味道」是一个家常美食分享网站，面向喜欢做饭、希望按分类与关键词查找菜谱、查看用料与步骤并收藏内容的用户。
项目使用原生 HTML5 + CSS3 + JavaScript（ES6+）开发，后端 Node.js + Express（RESTful + MVC），数据库 MySQL，图表使用本地 ECharts。

## 一、项目概况

- 前台 9 个页面：首页、列表、详情、搜索、登录、注册、我的、关于、AI 美食助手
- 后台 5 个页面：管理端登录、仪表盘、菜谱管理、分类管理、用户管理
- 5 张数据表：`meng_category`、`meng_recipe`、`meng_user`、`meng_comment`、`meng_favorite`
- 20+ 接口：列表、详情、搜索、注册登录、收藏、评论、AI 问答、后台 CRUD 与统计
- 交互与动画：轮播、Tab 选项卡、搜索过滤、滚动监听、localStorage（搜索历史/收藏/登录态）、表单校验、收藏联动；卡片 transition、指示点 animation、首页 canvas 粒子动画

## 二、技术架构

| 层次 | 技术 |
|---|---|
| 结构 | HTML5 语义化标签，页面设置 viewport |
| 样式 | CSS3、Flex / Grid、CSS 变量、transition / animation，统一外部样式 `frontend/css/mengmeng.css` |
| 脚本 | 原生 JavaScript（ES6+）、fetch、localStorage、URLSearchParams |
| 后端 | Node.js + Express，RESTful + MVC，端口 222，统一 `/api` 前缀 |
| 数据库 | MySQL 8.0，库名 `meng_tech`，mysql2 连接池 |
| 鉴权 | 密码加盐 sha256 哈希 + 自定义 HMAC token（`Authorization: Bearer`），未登录返回 401 |
| 图表 | 本地 ECharts（`frontend/js/vendor/echarts.min.js`） |
| 图标 | 本地 SVG sprite（`frontend/images/meng_icons.svg`） |

不使用 Vue、React、jQuery、Bootstrap 等框架与任何 UI 库，不引入任何 CDN 在线资源。

## 三、目录结构

```
.
├── frontend/                     # 前台 + 后台静态页面
│   ├── index.html                # 首页（轮播、分类、精选、Tab、画廊、canvas）
│   ├── list.html                 # 菜谱列表（筛选、搜索、分页、收藏）
│   ├── detail.html               # 菜谱详情（?id= 传参、用料、步骤、评论、推荐）
│   ├── search.html               # 搜索结果（关键词、历史）
│   ├── login.html / register.html# 登录 / 注册
│   ├── profile.html              # 我的（资料、收藏、浏览历史、管理端首页入口）
│   ├── about.html                # 关于 / 帮助
│   ├── chat.html                 # AI 美食助手
│   ├── database.html             # 数据库连接测试（后台工具页）
│   ├── admin/                    # 后台管理
│   │   ├── login.html            # 管理端登录
│   │   ├── index.html            # 仪表盘（ECharts）
│   │   ├── recipe.html           # 菜谱管理
│   │   ├── category.html         # 分类管理
│   │   └── user.html             # 用户管理
│   ├── css/mengmeng.css          # 全站统一样式
│   ├── js/                       # 公共脚本与各页面脚本（vendor/ 为本地 ECharts）
│   ├── images/                   # 本地 SVG 插画、头像、图标 sprite
│   └── fonts/                    # 图标字体目录（本项目使用本地 SVG 图标）
├── backend/                      # Node.js + Express 后端
│   ├── app.js                    # 服务入口（端口 0222，托管 frontend/）
│   ├── config/meng_db.js         # mysql2 连接池
│   ├── models/                   # 数据模型
│   ├── controllers/              # 控制器
│   ├── routes/meng_index.js      # 接口路由（/api 前缀）
│   ├── utils/meng_auth.js        # 统一响应、密码哈希、token 与鉴权中间件
│   ├── .env                      # 数据库与 AI 密钥（不入库）
│   ├── meng_interface.md         # 接口文档（追加记录）
│   └── meng_database.md          # 数据库文档（可重建）
├── run_backend.bat               # 一键启动后端
├── AGENTS.md                     # 项目开发规则
├── mengmeng_prompt.md            # 提示词记录
└── readme.md                     # 本文件
```

## 四、本地运行步骤

1. 在 `backend` 目录安装依赖（优先 cnpm）：

```bash
cd backend
cnpm i        # 失败或超时改用 npm i
```

2. 配置 `backend/.env`：

```
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_HOST=127.0.0.1
DB_NAME=meng_tech

MENG_TOKEN_SECRET=自定义签名密钥
AI_API_KEY=            # 留空则 AI 助手使用本地规则推荐
AI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
AI_MODEL=qwen-plus
```

3. 按 `backend/meng_database.md` 中的 SQL 初始化数据库（建库、5 张表、测试数据）。

4. 双击根目录 `run_backend.bat` 启动后端（或 `cd backend && npm start`）。

5. 浏览器访问：

- 前台首页：`http://localhost:222/index.html`
- 管理端首页：`http://localhost:222/admin/index.html`（也可在「我的」页面点击「管理端首页」）
- 数据库连接测试：`http://localhost:222/database.html`

## 五、测试账号

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| mengmeng | 123456 | 管理员（可进入后台） |
| xiaoyu | 123456 | 普通用户 |

## 六、接口一览

统一响应：`{ "code": 0, "msg": "ok", "data": {} }`，`code = 0` 成功，`401` 未登录，`403` 无权限。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/health | 健康检查 |
| POST | /api/db/test | 数据库连接测试 |
| GET | /api/categories/list | 分类列表 |
| GET | /api/recipes/list | 菜谱分页列表（categoryId / page / size） |
| GET | /api/recipes/detail?id= | 菜谱详情（含评论与推荐） |
| GET | /api/recipes/search?kw= | 关键词搜索 |
| GET | /api/recipes/recommend?id= | 相关推荐 |
| POST | /api/user/register | 注册 |
| POST | /api/user/login | 登录（返回 token） |
| GET | /api/user/info | 当前用户信息（需 token） |
| GET | /api/user/favorites | 我的收藏（需 token） |
| POST / DELETE | /api/user/favorite | 收藏 / 取消收藏（需 token） |
| GET | /api/comment/list?recipeId= | 评论列表 |
| POST | /api/comment/add | 发表评论（需 token） |
| POST | /api/ai/chat | AI 美食助手问答 |
| GET | /api/admin/recipes | 后台菜谱列表（需管理员） |
| POST / PUT / DELETE | /api/admin/recipes[/add|/:id] | 后台菜谱增删改 |
| GET / POST / PUT / DELETE | /api/admin/categories[/add|/:id] | 后台分类管理 |
| GET / POST / PUT / DELETE | /api/admin/users[/add|/:id] | 后台用户管理 |
| GET | /api/admin/stat/overview | 仪表盘统计 |

详细请求参数与响应示例见 `backend/meng_interface.md`。

## 七、项目规范

- 类名、变量、函数、表名、字段名统一以 `meng` 开头
- 每个文件头部注释：姓名【孟梦】| 学号【24002430222】| 时间 | 大模型
- 图片、图标、字体全部本地，无 CDN 引用
- 记录文件一律追加写入：`mengmeng_prompt.md`、`backend/meng_interface.md`、`backend/meng_database.md`
