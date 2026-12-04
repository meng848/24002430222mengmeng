# 舌尖味道美食分享（PC 端）Spec

## Why
三级项目要求以"完整网站"为载体，完成 PC 端 8 个以上前台页面、不少于 5 个接口、登录鉴权、3 个实体后台管理与仪表盘、AI 能力，并配套记录文件与发布。
当前工作区仅有上一轮的"科技资讯站"骨架（Express + MySQL + 连接测试页），需要按《舌尖味道 · 家常美食分享》项目说明重构为 PC 端美食分享站，并复用已有后端骨架与数据库能力。

## What Changes
- **BREAKING**：`frontend/` 由科技资讯站改为"舌尖味道"PC 端站点，桌面宽度布局（内容容器 1200px，Flex/Grid，不做移动端响应式）。
- 新增 PC 端前台 9 个页面：首页、列表、详情、搜索、登录、注册、我的、关于、AI 美食助手。
- **我的页面（profile.html）内新增"管理端首页"入口链接**，地址为 `admin/index.html`（即 `http://localhost:222/admin/index.html`），并显示完整地址文本。
- 复用 `backend/`（Express + MVC、端口 222、`/api` 前缀、托管 `frontend/`），新增菜谱 / 分类 / 用户 / 评论 / 收藏数据表与接口。
- 新增后台管理 5 个页面：管理端登录、仪表盘首页（ECharts）、菜谱管理、分类管理、用户管理（各含列表、搜索、分页、新增、编辑、删除）。
- 新增登录鉴权（token + 密码加密存储）、AI 美食助手接口（密钥仅在 `backend/.env`）。
- 保留并改造现有 `frontend/database.html` 数据库连接测试页为后台工具页，入口放在管理端。
- 静态资源全部本地化：`frontend/images/`（自绘 SVG 插画）、`frontend/fonts/`（本地图标）、`frontend/js/vendor/`（本地 ECharts），禁止 CDN。

## Impact
- Affected specs：前台页面与交互、接口层、数据层、后台管理、AI 能力、项目规范与记录文件。
- Affected code：
  - `frontend/*.html`、`frontend/css/mengmeng.css`、`frontend/js/*`、`frontend/images/*`、`frontend/fonts/*`
  - `backend/app.js`、`backend/routes/`、`backend/controllers/`、`backend/models/`、`backend/config/`、`backend/.env`
  - 记录文件：`mengmeng_prompt.md`、`backend/meng_interface.md`、`backend/meng_database.md`、`AGENTS.md`、`readme.md`
- 数据库：`meng_tech` 库中新建 5 张 `meng_` 前缀表，每表不少于 8 条真实业务测试数据。
- 后端路径确定：**路径 A（真实后端 + 真实 MySQL）**，不使用 mock。

## ADDED Requirements

### Requirement: PC 端前台页面
系统 SHALL 提供不少于 8 个结构完整（页头、主体、页脚）、风格统一、适配 PC 桌面宽度的页面，统一引用 `frontend/css/mengmeng.css`。

页面清单（前台 9 页）：

| 序号 | 文件 | 名称 | 层级 | 主要功能 |
|---|---|---|---|---|
| 1 | `index.html` | 首页 | 一级 | 轮播、热门分类、精选菜谱、美食画廊、地方风味 Tab、页脚 |
| 2 | `list.html` | 菜谱列表 | 二级 | 分类筛选、关键词搜索、卡片列表、分页、收藏按钮 |
| 3 | `detail.html` | 菜谱详情 | 三级 | `?id=` 传参、用料、步骤、时长/难度、相关推荐、评论 |
| 4 | `search.html` | 搜索结果 | — | 关键词检索、结果过滤、搜索历史 |
| 5 | `login.html` | 登录 | — | 表单校验、登录、token 保存、来源页跳回 |
| 6 | `register.html` | 注册 | — | 表单校验、用户名唯一性校验 |
| 7 | `profile.html` | 我的 | — | 用户信息、我的收藏、浏览历史、**管理端首页入口**、退出登录 |
| 8 | `about.html` | 关于 / 帮助 | — | 站点介绍、分类说明、联系方式 |
| 9 | `chat.html` | AI 美食助手 | — | 输入食材/口味/场景，返回推荐与搭配建议 |

#### Scenario: PC 端浏览首页
- **WHEN** 在 1440×900 桌面浏览器访问 `/index.html`
- **THEN** 内容区宽度约 1200px 居中，轮播与卡片多列排布，页头导航与页脚完整

#### Scenario: 列表进入详情
- **WHEN** 在列表页点击任一菜谱卡片
- **THEN** 跳转 `detail.html?id=<菜谱id>`，详情页按 id 调用详情接口渲染，内容多于列表项

### Requirement: 我的页面包含管理端首页入口
`profile.html` SHALL 在"设置/更多"区域提供"管理端首页"入口，链接到 `admin/index.html`，并展示完整地址 `http://localhost:222/admin/index.html`。

#### Scenario: 从我的页面进入管理端
- **WHEN** 用户在"我的"页面点击"管理端首页"
- **THEN** 打开管理端首页；未登录管理端时先跳转 `admin/login.html`

#### Scenario: 未登录访问管理端
- **WHEN** 直接在未登录状态访问 `admin/index.html`
- **THEN** 页面自动跳转 `admin/login.html`

### Requirement: 数据驱动与接口
系统 SHALL 提供不少于 5 个前端接口（含列表、详情、搜索），风格接近 RESTful，统一响应 `{ "code": 0, "message": "ok", "data": {} }`，失败时 `code` 非 0。

接口清单：

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/categories/list` | 分类列表 |
| GET | `/api/recipes/list?categoryId=&page=1&size=10` | 分页列表，返回 total 与 list |
| GET | `/api/recipes/detail?id=3` | 详情（含用料、步骤、评论数） |
| GET | `/api/recipes/search?kw=牛排&page=1` | 关键词搜索并分页 |
| GET | `/api/recipes/recommend?id=3` | 相关推荐（同分类） |
| POST | `/api/user/register` | 注册，校验用户名唯一 |
| POST | `/api/user/login` | 登录，返回 token 与用户信息 |
| GET | `/api/user/info` | 当前用户信息（需 token） |
| GET/POST/DELETE | `/api/user/favorite` | 收藏列表 / 添加 / 取消（需 token） |
| GET/POST | `/api/comment/list`、`/api/comment/add` | 评论列表与发表 |
| POST | `/api/ai/chat` | AI 美食助手问答 |
| GET | `/api/admin/recipes?kw=&page=1&size=10` | 后台菜谱列表（需 token） |
| POST | `/api/admin/recipes/add` | 新增菜谱（需 token） |
| PUT | `/api/admin/recipes/:id` | 修改菜谱（需 token） |
| DELETE | `/api/admin/recipes/:id` | 删除菜谱（需 token） |
| GET/POST/PUT/DELETE | `/api/admin/categories`、`/api/admin/users` 系列 | 分类、用户管理（需 token） |
| GET | `/api/admin/stat/overview` | 仪表盘统计（分类数量、近 7 天新增、收藏总量） |

#### Scenario: 未登录调用管理接口
- **WHEN** 请求头缺少或携带无效 token 调用 `/api/admin/*`
- **THEN** 返回 `{ "code": 401, "message": "未登录", "data": null }`，前端跳转登录页

#### Scenario: 分页列表
- **WHEN** 请求 `/api/recipes/list?page=2&size=6`
- **THEN** `data` 返回 `total` 与当前页 `list` 数组

### Requirement: 登录注册与鉴权
系统 SHALL 提供登录、注册页面与接口，包含正则校验（用户名 3–16 位、密码 6–20 位、手机号/邮箱），密码加盐哈希存储，登录成功返回 token 并存入 `localStorage`，刷新后保持登录态。

#### Scenario: 注册用户名重复
- **WHEN** 提交已存在的用户名
- **THEN** 接口返回非 0 code 与"用户名已存在"提示，页面显示错误信息

#### Scenario: 登录态保持
- **WHEN** 登录成功后刷新任意前台页面
- **THEN** 页头仍显示用户昵称，收藏与个人中心可正常访问

### Requirement: 后台管理
系统 SHALL 提供至少 3 个实体（菜谱、分类、用户）的管理，每实体具备列表、搜索、分页、新增、编辑、删除；字段覆盖前台列表与详情主要内容；未登录访问被拦截。

管理端页面：`admin/login.html`、`admin/index.html`（仪表盘）、`admin/recipe.html`、`admin/category.html`、`admin/user.html`。

#### Scenario: 新增菜谱
- **WHEN** 在菜谱管理页填写标题、分类、封面、简介、用料、步骤等并提交
- **THEN** 列表出现新记录，前台列表/详情可查到该菜谱

#### Scenario: 搜索与分页
- **WHEN** 在管理列表输入关键词并切换页码
- **THEN** 仅返回匹配记录，分页信息正确

### Requirement: 仪表盘图表
`admin/index.html` SHALL 使用本地 ECharts 展示不少于 1 个图表（各分类菜谱数量、近 7 天新增），数据来自 `/api/admin/stat/overview`，不得写死。

#### Scenario: 图表数据来源
- **WHEN** 数据库新增一条菜谱后刷新仪表盘
- **THEN** 图表数量随之变化

### Requirement: 交互与动画
系统 SHALL 实现不少于 6 个 JavaScript 效果与不少于 3 处动画（至少覆盖 transition / animation / canvas 中两类）。

JS 效果：轮播图、Tab 选项卡、搜索过滤、滚动监听（页头吸顶/返回顶部/版块高亮）、localStorage（搜索历史、收藏、登录态）、表单校验、收藏联动。
动画：卡片 hover transition、轮播指示点呼吸 animation、首页 canvas 漂浮食材粒子。

#### Scenario: 收藏联动
- **WHEN** 在列表页点击某菜谱收藏按钮
- **THEN** 按钮状态切换，刷新后状态保持，"我的-收藏"同步可见

### Requirement: AI 美食助手
系统 SHALL 在 `chat.html` 提供 AI 美食问答入口，前端请求 `/api/ai/chat`，由后端使用 `backend/.env` 中的密钥调用大模型，密钥不下发前端；无密钥时返回基于规则的本地推荐，保证演示可用。

#### Scenario: 无密钥降级
- **WHEN** `AI_API_KEY` 未配置时提交问题
- **THEN** 返回本地规则推荐结果并在页面提示"当前为本地推荐模式"

### Requirement: 数据库与测试数据
系统 SHALL 在 `meng_tech` 库中建立 5 张 `meng_` 前缀表并各插入不少于 8 条真实业务数据。

表结构：

| 表 | 关键字段 | 说明 |
|---|---|---|
| `meng_category` | meng_id、meng_name、meng_icon、meng_desc、meng_sort | 菜谱分类 |
| `meng_recipe` | meng_id、meng_title、meng_category_id、meng_cover、meng_intro、meng_ingredients、meng_steps、meng_prep_minutes、meng_cook_minutes、meng_difficulty、meng_flavor、meng_favorite_count、meng_publish_time | 菜谱主表 |
| `meng_user` | meng_id、meng_username、meng_nickname、meng_password、meng_salt、meng_phone、meng_avatar、meng_role、meng_create_time | 用户 |
| `meng_comment` | meng_id、meng_recipe_id、meng_user_id、meng_content、meng_like_count、meng_create_time | 评论 |
| `meng_favorite` | meng_id、meng_user_id、meng_recipe_id、meng_create_time | 收藏关联 |

#### Scenario: 数据库可重建
- **WHEN** 在新机器按 `backend/meng_database.md` 顺序执行全部 SQL
- **THEN** 库、表与测试数据完整重建，前台列表/后台管理可直接使用

### Requirement: 资源本地化与规范
系统 SHALL 满足：图片/图标/字体全部本地（无 CDN）；自定义 SVG 图标不少于 3 处；类名、变量、函数、表名以 `meng` 开头；每个文件头部含"姓名【孟梦】| 学号【24002430222】| 时间 | 大模型"注释块；根目录 `AGENTS.md` 与 `readme.md` 保持有效。

#### Scenario: 无 CDN 引用
- **WHEN** 全文检索 `http://` 与 `https://` 资源引用（接口地址除外）
- **THEN** 无第三方在线静态资源引用

### Requirement: 记录文件
系统 SHALL 持续追加记录：`mengmeng_prompt.md`（时间 | 提示词 | 大模型）、`backend/meng_interface.md`（接口参数与响应示例）、`backend/meng_database.md`（可重建库的 SQL 与测试数据），一律追加不覆盖。

#### Scenario: 新增接口后
- **WHEN** 新增或修改任一接口
- **THEN** `meng_interface.md` 追加对应记录且含 JSON 示例

## MODIFIED Requirements

### Requirement: 数据库连接测试页
`frontend/database.html` 保留为后台工具页（校验数据库连通性），入口从首页导航移到管理端登录页/仪表盘，默认账号密码保持 `root`，成功与失败均有提示。

### Requirement: 服务与静态托管
`backend/app.js` 继续以端口 `0222` 启动、支持全部跨域、以 `express.static` 托管 `frontend/`，接口统一 `/api` 前缀；静态目录需额外托管 `admin/`，保证 `admin/index.html` 可直接访问。

## REMOVED Requirements

### Requirement: 科技资讯站前台内容
**Reason**：课程项目更换为"舌尖味道美食分享"，同一仓库需承载新选题。
**Migration**：`frontend/index.html` 与首页导航重写为美食站结构；原科技新闻相关页面与接口已在上一次变更中删除，无需额外迁移。
