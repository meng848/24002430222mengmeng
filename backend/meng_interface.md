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


---

## 2026-12-04 10:40 | 项目接口扩展：舌尖味道美食分享（全部新增接口）

> 统一响应：`{ "code": 0, "msg": "ok", "data": {} }`；`code = 0` 成功，`401` 未登录，`403` 无权限。
> 需登录接口请求头：`Authorization: Bearer <token>`（token 由登录接口返回）。

### GET /api/categories/list
- 参数：无
- 响应示例：`{ "code": 0, "msg": "分类查询成功", "data": { "meng_total": 8, "meng_list": [ { "meng_id": 1, "meng_name": "牛排肉食", "meng_icon": "meng_icon_steak", "meng_desc": "…", "meng_sort": 1, "meng_recipe_count": 3 } ] } }`

### GET /api/recipes/list
- 参数：`categoryId`（可选，分类 id）、`page`（默认 1）、`size`（默认 8）、`kw`（可选关键词）
- 请求示例：`/api/recipes/list?categoryId=1&page=1&size=8`
- 响应示例：`{ "code": 0, "msg": "菜谱列表查询成功", "data": { "meng_total": 12, "meng_page": 1, "meng_size": 8, "meng_list": [ { "meng_id": 1, "meng_title": "香煎牛排配芦笋", "meng_category_id": 1, "meng_cover": "images/meng_recipe_1.svg", "meng_intro": "…", "meng_prep_minutes": 10, "meng_cook_minutes": 20, "meng_difficulty": "中等", "meng_flavor": "咸香", "meng_favorite_count": 328, "meng_category_name": "牛排肉食" } ] } }`

### GET /api/recipes/detail?id=3
- 参数：`id`（必填）
- 响应示例：`{ "code": 0, "msg": "菜谱详情查询成功", "data": { "meng_recipe": { "meng_id": 3, "meng_ingredients": "肋眼牛排 2 块；小土豆 200g", "meng_steps": "牛排回温后抹油撒盐；烤箱 120 度预热" }, "meng_comments": [ { "meng_id": 1, "meng_content": "…", "meng_nickname": "小雨", "meng_avatar": "images/meng_avatar_2.svg", "meng_like_count": 12, "meng_create_time": "2026-11-28T12:10:00.000Z" } ], "meng_recommend": [ { "meng_id": 1, "meng_title": "香煎牛排配芦笋" } ] } }`
- 失败示例：`{ "code": 404, "msg": "菜谱不存在", "data": null }`

### GET /api/recipes/search
- 参数：`kw`（必填）、`page`、`size`
- 请求示例：`/api/recipes/search?kw=牛排&page=1`
- 响应示例：`{ "code": 0, "msg": "搜索成功", "data": { "meng_total": 2, "meng_kw": "牛排", "meng_list": [ … ] } }`

### GET /api/recipes/recommend?id=3
- 参数：`id`
- 响应示例：`{ "code": 0, "msg": "相关推荐查询成功", "data": { "meng_list": [ { "meng_id": 1, "meng_title": "香煎牛排配芦笋" } ] } }`

### POST /api/user/register
- 参数（JSON）：`meng_username`（字母开头 3-16 位）、`meng_password`（6-20 位）、`meng_nickname`（可选）、`meng_phone`（可选，11 位）
- 请求示例：`{ "meng_username": "newuser", "meng_password": "123456", "meng_nickname": "新用户", "meng_phone": "13800001009" }`
- 成功：`{ "code": 0, "msg": "注册成功，请登录", "data": { "meng_id": 9, "meng_username": "newuser" } }`
- 失败：`{ "code": 1, "msg": "用户名已存在", "data": null }`

### POST /api/user/login
- 参数（JSON）：`meng_username`、`meng_password`
- 请求示例：`{ "meng_username": "mengmeng", "meng_password": "123456" }`
- 成功：`{ "code": 0, "msg": "登录成功", "data": { "meng_token": "eyJtZW5nX2lkIjox…", "meng_user": { "meng_id": 1, "meng_username": "mengmeng", "meng_nickname": "孟梦", "meng_avatar": "images/meng_avatar_1.svg", "meng_role": "admin" } } }`
- 失败：`{ "code": 1, "msg": "用户名或密码错误", "data": null }`

### GET /api/user/info（需登录）
- 响应示例：`{ "code": 0, "msg": "用户信息查询成功", "data": { "meng_user": { "meng_id": 1, "meng_nickname": "孟梦", "meng_role": "admin" }, "meng_favorite_count": 2 } }`
- 未登录：`{ "code": 401, "msg": "未登录", "data": null }`

### GET /api/user/favorites（需登录）
- 响应示例：`{ "code": 0, "msg": "收藏列表查询成功", "data": { "meng_total": 2, "meng_list": [ { "meng_id": 1, "meng_title": "香煎牛排配芦笋", "meng_cover": "images/meng_recipe_1.svg", "meng_difficulty": "中等", "meng_prep_minutes": 10, "meng_cook_minutes": 20 } ] } }`

### POST /api/user/favorite（需登录）
- 参数（JSON）：`meng_recipe_id`
- 请求示例：`{ "meng_recipe_id": 3 }`
- 响应示例：`{ "code": 0, "msg": "收藏成功", "data": { "meng_favorite": true } }`

### DELETE /api/user/favorite?recipeId=3（需登录）
- 响应示例：`{ "code": 0, "msg": "已取消收藏", "data": { "meng_favorite": false } }`

### GET /api/comment/list?recipeId=1
- 响应示例：`{ "code": 0, "msg": "评论查询成功", "data": { "meng_total": 2, "meng_list": [ { "meng_id": 1, "meng_content": "照着做了两次…", "meng_nickname": "小雨", "meng_like_count": 12 } ] } }`

### POST /api/comment/add（需登录）
- 参数（JSON）：`meng_recipe_id`、`meng_content`（2-200 字）
- 响应示例：`{ "code": 0, "msg": "评论发表成功", "data": { "meng_id": 11 } }`

### POST /api/ai/chat
- 参数（JSON）：`meng_question`（1-300 字）
- 请求示例：`{ "meng_question": "我有鸡胸肉和牛油果能做什么" }`
- 响应示例（本地降级）：`{ "code": 0, "msg": "当前为本地推荐模式（未配置大模型密钥）", "data": { "meng_answer": "先从站内这几道菜入手…", "meng_mode": "local", "meng_recipes": [ { "meng_id": 4, "meng_title": "牛油果鸡胸沙拉" } ] } }`
- 响应示例（大模型）：`{ "code": 0, "msg": "大模型回答成功", "data": { "meng_answer": "…", "meng_mode": "llm", "meng_model": "qwen-plus" } }`

### 后台接口（均需管理员 token，未登录返回 401，非管理员返回 403）

| 方法 | 路径 | 参数 | 响应示例 |
| --- | --- | --- | --- |
| GET | /api/admin/recipes | kw、page、size | `{ "code":0, "msg":"后台菜谱列表查询成功", "data": { "meng_total":12, "meng_page":1, "meng_list":[ { "meng_id":1, "meng_title":"香煎牛排配芦笋", "meng_status":1 } ] } }` |
| POST | /api/admin/recipes/add | meng_title、meng_category_id、meng_cover、meng_intro、meng_ingredients、meng_steps、meng_prep_minutes、meng_cook_minutes、meng_difficulty、meng_flavor、meng_status | `{ "code":0, "msg":"菜谱新增成功", "data": { "meng_id":13 } }` |
| PUT | /api/admin/recipes/:id | 同上 | `{ "code":0, "msg":"菜谱修改成功", "data": { "meng_affected":1 } }` |
| DELETE | /api/admin/recipes/:id | 路径 id | `{ "code":0, "msg":"菜谱删除成功", "data": { "meng_affected":1 } }` |
| GET | /api/admin/categories | page、size | `{ "code":0, "msg":"分类查询成功", "data": { "meng_total":8, "meng_list":[ { "meng_id":1, "meng_name":"牛排肉食", "meng_recipe_count":3 } ] } }` |
| POST | /api/admin/categories/add | meng_name、meng_icon、meng_desc、meng_sort | `{ "code":0, "msg":"分类新增成功", "data": { "meng_id":9 } }` |
| PUT | /api/admin/categories/:id | 同上 | `{ "code":0, "msg":"分类修改成功", "data": { "meng_affected":1 } }` |
| DELETE | /api/admin/categories/:id | 路径 id | `{ "code":0, "msg":"分类删除成功", "data": { "meng_affected":1 } }` |
| GET | /api/admin/users | kw、page、size | `{ "code":0, "msg":"后台用户列表查询成功", "data": { "meng_total":8, "meng_list":[ { "meng_id":1, "meng_username":"mengmeng", "meng_role":"admin" } ] } }` |
| POST | /api/admin/users/add | meng_username、meng_nickname、meng_password、meng_phone、meng_role | `{ "code":0, "msg":"用户新增成功", "data": { "meng_id":9 } }` |
| PUT | /api/admin/users/:id | meng_nickname、meng_phone、meng_role、meng_password（可空） | `{ "code":0, "msg":"用户修改成功", "data": { "meng_affected":1 } }` |
| DELETE | /api/admin/users/:id | 路径 id | `{ "code":0, "msg":"用户删除成功", "data": { "meng_affected":1 } }` |
| GET | /api/admin/stat/overview | 无 | `{ "code":0, "msg":"统计查询成功", "data": { "meng_category_stat":[ { "meng_name":"牛排肉食", "meng_count":3 } ], "meng_recent_stat":[ { "meng_date":"11-28", "meng_count":1 } ], "meng_totals":{ "meng_recipe_total":12, "meng_category_total":8, "meng_user_total":8, "meng_comment_total":10, "meng_favorite_total":10 } } }` |

### 已移除接口
- 2026-12-04 项目切换为美食分享：`/api/news`、`/api/gallery` 已于上一轮删除，现有接口仅 `GET /api/health`、`POST /api/db/test`、美食相关接口与后台接口。

### 2026-12-10 | POST /api/db/test 行为调整（数据库连接测试）

- 接口路径：`POST /api/db/test`
- HTTP 方法：POST
- 请求参数：
  - `meng_user`（string，选填）：数据库用户名，留空时使用后端 `.env` 的 `DB_USER`
  - `meng_password`（string，选填）：数据库密码，留空时使用后端 `.env` 的 `DB_PASSWORD`
- 请求示例（使用 .env 配置）：`{ "meng_user": "root", "meng_password": "" }`
- 请求示例（手动指定）：`{ "meng_user": "root", "meng_password": "自定义密码" }`
- 响应格式（成功）：
```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "meng_user": "root",
    "meng_host": "127.0.0.1",
    "meng_password_length": 8,
    "meng_password_from_env": true,
    "meng_server_version": "8.0.30",
    "meng_database": "meng_tech",
    "meng_table_count": 5
  }
}
```
- 响应格式（失败）：
```json
{ "code": 1, "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)", "data": { "meng_user": "root", "meng_host": "127.0.0.1" } }
```
- 修改时间：2026-12-10
- 说明：新增 `meng_password_from_env` 字段标识是否使用了 .env 密码；页面 database.html 默认密码置空并提示「留空则使用 .env 中配置的密码」，凭据不出现在前端代码中。

### 2026-12-10 | 管理端数据库概览与数据库测试仪表盘

- 新增接口：`GET /api/admin/db/overview`
- HTTP 方法：GET
- 请求参数：无（需请求头 `Authorization: Bearer <管理员 token>`）
- 响应格式：
```json
{
  "code": 0,
  "msg": "数据库概览查询成功",
  "data": {
    "meng_database": "meng_tech",
    "meng_version": "8.0.30",
    "meng_user": "root",
    "meng_host": "127.0.0.1",
    "meng_table_count": 5,
    "meng_row_total": 48,
    "meng_tables": [
      { "meng_table": "meng_category", "meng_rows": 8 },
      { "meng_table": "meng_comment", "meng_rows": 10 },
      { "meng_table": "meng_favorite", "meng_rows": 10 },
      { "meng_recipe", "meng_rows": 12 }
    ]
  }
}
```
- 说明：仅管理员可访问，未登录返回 `{ "code": 401, "msg": "未登录" }`；用于管理端仪表盘「数据库概览」区块。
- 修改接口：`POST /api/db/test` 成功响应新增 `meng_tables` 字段（各表记录数），供 database.html 连接成功后展示数据库仪表盘。
- 修改时间：2026-12-10

### 2026-12-10 | 管理端仪表盘新增圆盘仪表盘（菜谱收藏覆盖率）

- 修改接口：`GET /api/admin/stat/overview`
- HTTP 方法：GET（需 `Authorization: Bearer <管理员 token>`）
- 响应新增字段：
  - `meng_totals.meng_favored_recipe_total`：被收藏过的菜谱数（COUNT DISTINCT meng_recipe_id）
  - `meng_totals.meng_favorite_user_total`：产生收藏行为的用户数（COUNT DISTINCT meng_user_id）
- 响应示例（节选）：
```json
{ "code": 0, "msg": "统计查询成功", "data": { "meng_totals": { "meng_recipe_total": 12, "meng_category_total": 8, "meng_user_total": 8, "meng_comment_total": 10, "meng_favorite_total": 10, "meng_favored_recipe_total": 8, "meng_favorite_user_total": 8 } } }
```
- 说明：管理端仪表盘新增「菜谱收藏覆盖率」ECharts gauge 圆盘图表（扇形圆弧 + 橙色渐变 + 灰色底环），覆盖率 = 被收藏菜谱数 / 菜谱总数，当前 8/12 = 67%。
- 修改时间：2026-12-10
