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

---

## 记录 6

- 时间：2026-12-07 10:20
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
项目：d:\gaowang\24002430222-孟梦（「舌尖味道」PC 美食网站，原生前端 + Express + MySQL，服务已在 http://localhost:222 运行）。当前所有菜谱封面和轮播图都是手绘 SVG 插画，用户要求换成真实感照片。请完成素材替换，不要改动页面布局、配色和文案。

一、用 GenerateImage 生成照片（必须本地文件，不要任何网络图片/外链）
生成 12 张菜谱封面 meng_recipe_1.jpg ~ meng_recipe_12.jpg（横向约 4:3，写实美食摄影、自然柔光、浅景深、干净餐盘背景、无文字无水印无人物）：香煎西冷牛排配芦笋、黑椒牛柳意面、迷迭香烤牛排配小土豆胡萝卜、牛油果鸡胸沙拉、藜麦时蔬沙拉、轻乳酪芝士蛋糕切片、玛格丽特披萨、手冲黑咖啡、焦糖拿铁、麻婆豆腐、白切鸡斩件、蒜香西兰花小炒。
再生成 3 张轮播横幅 meng_banner_1.jpg、meng_banner_2.jpg、meng_banner_3.jpg（宽幅约 16:7，写实场景、左侧/中部留出可放白色文字的空间、无文字）：西式牛排晚餐场景、甜品与咖啡下午茶场景、中式家常菜餐桌场景。
每张生成后确认文件存在且大小 > 20KB；若某张失败，重试一次，仍失败则记录并在最后汇报。

二、更新数据库封面路径
USE meng_tech;
UPDATE meng_recipe SET meng_cover = CONCAT('images/meng_recipe_', meng_id, '.jpg') WHERE meng_id BETWEEN 1 AND 12;
执行后查询 SELECT meng_id, meng_cover FROM meng_recipe ORDER BY meng_id; 确认 12 条都是 .jpg。把本次执行的 SQL（含注释和时间「2026-12-07」）追加到 backend\meng_database.md 末尾（新增小节「### 2026-12-07 菜谱封面更换为真实照片」，禁止覆盖原内容）。

三、更新前端引用
1. 在 frontend 目录全局搜索 meng_recipe_ 与 meng_banner_，把所有引用里的 .svg 改成 .jpg（包括 index.html、about.html、login.html、register.html、各 js 文件、后台 js 中默认封面值、frontend/js/meng_common.js 中 meng_img 的兜底默认值）。注意 meng_icons.svg、meng_logo.svg、meng_avatar_*.svg 保持不变。
2. 替换完成后，删除已不再被引用的 frontend\images\meng_recipe_1.svg ~ meng_recipe_12.svg 与 meng_banner_1.svg ~ meng_banner_3.svg（删除前先确认全项目已无 .svg 引用；保留 meng_logo.svg、meng_icons.svg、meng_avatar_1~8.svg）。
3. 不要修改 frontend/css/mengmeng.css 的布局与配色（仅可微调 object-fit/object-position 之类的显示细节，且必须保持类名不变）。

四、验证并汇报
1. Invoke-WebRequest 检查 12 张菜谱图、3 张横幅图均返回 200 且 Content-Type 为 image/jpeg。
2. 检查 http://localhost:222/api/recipes/list?page=1&size=12 返回的 meng_cover 全部为 .jpg。
3. 访问 index.html、list.html、detail.html?id=1 返回 200；全站 grep 不再出现 meng_recipe_*.svg / meng_banner_*.svg 引用，也没有 http(s) 外链图片。
4. 汇报：生成了哪些文件、DB 更新结果、改动过的代码文件清单、删除的 SVG 清单、验证结果。
```

- 执行结果：用 GenerateImage 生成 15 张写实照片（12 张菜谱封面 2240x1478、3 张轮播 3200x1232，均 >140KB）并裁掉工具自带的右下角水印；meng_recipe 表 12 条 meng_cover 更新为 images/meng_recipe_{id}.jpg（affectedRows=12），SQL 已追加到 backend/meng_database.md；前端 7 个文件与后台默认封面值改为 .jpg 引用，删除 15 个旧 SVG（保留 logo/icons/avatar）；图片、接口与页面全部验证 200。

## 记录 7

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
分为三大类，前端后端和数据库，三个链接，然后数据库连接有点问题
```

- 执行结果：个人中心「设置与入口」改为「三大入口」，给出前端（index.html）、后端（admin/index.html）、数据库（database.html）三个链接；修复数据库连接测试——/api/db/test 在密码留空时自动使用 backend/.env 中的 DB_USER/DB_PASSWORD（避免把真实密码写进页面），database.html 默认密码置空并更新说明，实测空密码返回 code=0（MySQL 8.0.30、meng_tech、5 张表），错误密码仍返回明确报错。

## 记录 8

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
帮我把首页模仿这个做
```

- 执行结果：按「美食天下」布局重构首页——新增深色顶部信息条、logo+标语+主导航+搜索框的主头部、250px 金色菜单 + 950px 轮播的首屏、七列两行「今日推荐」卡片网格（接口失败时用本地 12 条数据兜底，接口异常输出 console.error），原分类/精选/Tab/画廊板块整体下移并统一为白底细边框风格，canvas 背景降至 0.22 透明度；修复头部在窄窗口下 logo 与导航重叠、搜索按钮折行问题。仅改动 index.html、mengmeng.css、meng_index.js。

## 记录 9

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
这个首页和以上前端后端连接起来，包括数据库
```

- 执行结果：结束 3 个卡死且未监听端口的 mysqld 孤儿进程，手动启动 MySQL 8.0.30（3306 已监听）；校验首页依赖接口全部恢复（/api/categories/list 8 条、/api/recipes/list 12 条、分类筛选 3 条、详情正常）；"今日推荐" 去掉真实数据下的兜底补齐，避免标题重复；浏览器实测首页统计 12/8/31/3314、12 张菜谱卡片、8 个分类、6 条精选均来自数据库接口，控制台无报错。

## 记录 10

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
在管理员端加仪表盘，然后前端后端数据库都要有对应的账号密码
```

- 执行结果：管理端仪表盘新增「数据库概览」区块（库名/版本/账号/表数/记录数 + 5 张表卡片），新增接口 GET /api/admin/db/overview（requireAdmin，未登录返回 401）；database.html 连接成功后新增数据库仪表盘（表清单与记录数），/api/db/test 返回 meng_tables；个人中心三大入口标注各自账号类型（前端=平台用户、后端=管理员、数据库=MySQL 账号），三套账号相互独立。

## 记录 11

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
这块我要仪表盘，添加的圆盘形状的仪表盘，类属于扇形图
```

- 执行结果：管理端仪表盘新增圆盘形状的 ECharts gauge（扇形圆弧、橙色渐变进度、灰色底环、中心百分比），展示「菜谱收藏覆盖率」；stat 接口新增 meng_favored_recipe_total / meng_favorite_user_total 字段，当前覆盖率 8/12 = 67%；仪表盘与柱状图并排布局，实测无重叠、无控制台报错。

## 记录 12

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
按照这个形式给我添加仪表盘
```

- 执行结果：管理端仪表盘按参考图重排——顶部 4 张带彩色左边条的统计卡片（橙/绿/蓝/紫，第 4 张标注菜谱收藏覆盖率 67%），中部一行三图（分类菜谱柱状图、近 7 天新增绿色折线图、分类菜谱占比环形图 + 底部图例，统一 230px 高），底部新增「最新菜谱」列表（8 行：方形色块 + 标题 + 橙色「已发布 · MM-DD」徽章），数据库概览保留其后；原 67% gauge 圆盘图由环形占比图替换。仅改 admin/index.html、meng_admin_index.js、mengmeng.css。

## 记录 13

- 时间：2026-12-12
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
如何给我运行起来，我每次打开都看不到前端，都要先启动一下
```

- 执行结果：新增 start_mengmeng.ps1（自动检查并拉起 MySQL 3306 与后端 222，幂等跳过已运行服务，日志 backend/meng_startup.log）与 start_all.bat；run_backend.bat 改为调用该脚本并打开浏览器；注册 Windows 计划任务 mengmeng_start（登录时以最高权限执行，实现开机自启）；MySQL80 服务改为手动启动（本机服务方式启动异常），由脚本以进程方式启动 mysqld；readme 补充开机自启说明。
