# mengmeng_prompt.md

<!-- 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash -->

开发指令记录（一律追加写入，禁止覆盖已有内容）。

---

## 记录 1

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（supabase和eecharts可以用）
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 0222，
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库： MySQL （用户名root、密码：123456）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 meng_ 开头
- 每个文件头部包含注释块：
  姓名：【孟梦】 | 学号：【24002430222】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- mengmeng_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/meng_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/meng_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
```

---

## 记录 2

- 时间：2026-11-30 15:56
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
我怎么没有mm-prompt
```

---

## 记录 3

- 时间：2026-11-30 15:58
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名孟梦、学号24002430222、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。 
（三）运行和查看项目。
创建运行后台的bat文件，在根目录下。
（四）测试数据库链接（mysql数据库需要，sqllite不需要）。
创建database.html页面，输入用户名，密码，链接数据库，数据库使用mysql，成功和错误都有提示，默认用户名root，密码root。
（五）完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。
（六）完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。。
```

- 执行结果：完成 git 仓库初始化与 .gitignore；backend（Express + MVC + mysql2，端口 222）与 frontend（css/js/fonts/images）骨架及依赖安装；数据库 meng_tech 建表并写入 10 条新闻、8 条图文；4 个 /api 接口；首页 index.html（canvas 粒子动画 + 导航）、database.html、news.html、gallery.html；readme.md 与 run_backend.bat。

---

## 记录 4

- 时间：2026-11-30 16:28
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
五）完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。
（六）完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。。
五六的内容删除一下
```

- 执行结果：按确认的删除范围回滚（五）（六）：删除 news.html、gallery.html 及对应 js 与配图；删除 /api/news、/api/gallery 接口及控制器、模型；DROP 表 meng_news、meng_gallery；同步清理首页与 database.html 的导航入口及 readme.md 说明。



---

## 记录 5

- 时间：2026-12-04 09:40
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
好的，按这个方案开始实现
好的，按这个方案开始实现，但是用PC端
```

- 执行结果：按批准方案实现「舌尖味道美食分享」并改为 PC 端布局：新建 5 张数据表与测试数据（分类 8、菜谱 12、用户 8、评论 10、收藏 10）；后端 20+ 接口（列表/详情/搜索/推荐、注册登录 token 鉴权、收藏、评论、AI 问答、后台 CRUD 与统计）；前台 9 页（首页轮播+分类+精选+Tab+画廊+canvas、列表、详情、搜索、登录、注册、我的含管理端入口、关于、AI 助手）；后台 5 页（登录、ECharts 仪表盘、菜谱/分类/用户管理）；本地 SVG 插画与图标 sprite、本地 ECharts；更新 readme 与接口/数据库记录。
