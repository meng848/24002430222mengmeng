# 科技资讯站

- 学号：24002430222
- 姓名：孟梦

科技新闻聚合与图文展示项目：后端 Node.js + Express（RESTful + MVC），前端原生 HTML/CSS/JavaScript，数据库 MySQL。

## 目录结构

```
.
├── frontend/            原生前端
│   ├── css/             样式
│   ├── js/              脚本
│   ├── fonts/           iconfont 图标文件（可选）
│   ├── images/          本地 SVG 配图
│   ├── index.html       首页（canvas 背景动画 + 页面导航）
│   ├── database.html    数据库连接测试
│   ├── news.html        科技新闻列表
│   └── gallery.html     图文列表
├── backend/             Node.js + Express 后端
│   ├── config/          数据库连接池
│   ├── models/          数据模型
│   ├── controllers/     控制器
│   ├── routes/          接口路由（/api 前缀）
│   ├── app.js           服务入口（端口 0222）
│   ├── .env             数据库凭据（不入库）
│   ├── meng_interface.md  接口记录
│   └── meng_database.md   数据库记录
├── run_backend.bat      一键启动后端
├── AGENTS.md            开发规则
├── mengmeng_prompt.md   提示词记录
└── README.md            本文件
```

## 快速开始

1. 安装后端依赖（在 `backend` 目录执行）：

```bash
cnpm i          # 失败或超时则使用 npm i
```

2. 在 `backend/.env` 中填写数据库信息：

```
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_HOST=127.0.0.1
DB_NAME=meng_tech
```

3. 按 `backend/meng_database.md` 中的 SQL 初始化数据库（建库、建表、插入测试数据）。

4. 双击根目录 `run_backend.bat` 启动后端，或在 `backend` 目录执行 `npm start`。

5. 浏览器访问 `http://localhost:222/index.html`。

## 接口一览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/health | 服务健康检查 |
| POST | /api/db/test | 数据库连接测试 |
| GET | /api/news | 科技新闻列表（meng_news） |
| GET | /api/gallery | 图文列表（meng_gallery） |

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`，`code = 0` 表示成功。
