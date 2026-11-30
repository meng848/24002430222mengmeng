# 接口记录（meng_interface.md）

> 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
>
> 服务地址：`http://localhost:222`，所有接口以 `/api` 为前缀，统一响应格式：
> `{ "code": 0, "msg": "提示信息", "data": { ... } }`，`code = 0` 表示成功，非 0 表示失败。

---

## 2026-11-30 16:05 | GET /api/health | 服务健康检查

- 请求参数：无

请求示例：

```
GET http://localhost:222/api/health
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "meng_port": 222,
    "meng_time": "2026/11/30 16:05:21"
  }
}
```

---

## 2026-11-30 16:05 | POST /api/db/test | 数据库连接测试

- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| meng_user | string | 是 | MySQL 用户名，页面默认 root |
| meng_password | string | 是 | MySQL 密码，页面默认 root |
| meng_host | string | 否 | 数据库地址，默认取 .env 的 DB_HOST |

请求示例：

```json
{
  "meng_user": "root",
  "meng_password": "12345678"
}
```

- 成功响应：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "meng_user": "root",
    "meng_host": "127.0.0.1",
    "meng_password_length": 8,
    "meng_server_version": "8.0.30",
    "meng_database": "meng_tech",
    "meng_table_count": 2
  }
}
```

- 失败响应（密码错误）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": {
    "meng_user": "root",
    "meng_host": "127.0.0.1"
  }
}
```

---

## 2026-11-30 16:05 | GET /api/news | 科技新闻列表

- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| meng_keyword | string | 否 | 标题/摘要模糊搜索关键词 |

请求示例：

```
GET http://localhost:222/api/news
GET http://localhost:222/api/news?meng_keyword=量子
```

- 响应格式（数据来自表 meng_news）：

```json
{
  "code": 0,
  "msg": "科技新闻查询成功",
  "data": {
    "meng_total": 10,
    "meng_api": "/api/news",
    "meng_keyword": "",
    "meng_list": [
      {
        "meng_id": 1,
        "meng_title": "国产开源大模型发布千亿参数新版本，推理成本下降六成",
        "meng_summary": "新版本在中文推理、代码生成与多模态理解三项基准上刷新纪录……",
        "meng_source": "科技前线",
        "meng_author": "孟梦",
        "meng_cover": "images/meng_news_1.svg",
        "meng_publish_time": "2026-11-28T09:20:00.000Z",
        "meng_view_count": 1832
      }
    ]
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "科技新闻查询失败：具体错误信息", "data": {} }
```

---

## 2026-11-30 16:05 | GET /api/gallery | 图文列表

- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| meng_category | string | 否 | 按分类精确筛选，如 智慧城市 |

请求示例：

```
GET http://localhost:222/api/gallery
GET http://localhost:222/api/gallery?meng_category=智慧城市
```

- 响应格式（数据来自表 meng_gallery）：

```json
{
  "code": 0,
  "msg": "图文列表查询成功",
  "data": {
    "meng_total": 8,
    "meng_api": "/api/gallery",
    "meng_category": "",
    "meng_list": [
      {
        "meng_id": 1,
        "meng_title": "城市大脑：让交通信号学会自我调节",
        "meng_description": "接入 12 万个路口数据，通过强化学习动态调整配时，试点区域平均通行效率提升 23%。",
        "meng_image": "images/meng_gallery_1.svg",
        "meng_category": "智慧城市",
        "meng_like_count": 328,
        "meng_create_time": "2026-11-30T08:02:00.000Z"
      }
    ]
  }
}
```

- 失败响应：

```json
{ "code": 1, "msg": "图文列表查询失败：具体错误信息", "data": {} }
```

---

## 2026-11-30 16:30 | 删除接口：GET /api/news、GET /api/gallery

- 说明：按需求删除（五）（六）相关内容，同时移除科技新闻与图文列表接口及其控制器、数据模型。
- 当前保留接口：`GET /api/health`、`POST /api/db/test`。
- 访问已删除接口的返回（由全局兜底处理）：

```json
{ "code": 404, "msg": "请求地址不存在：/api/news", "data": {} }
```

