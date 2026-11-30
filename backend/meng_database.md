# 数据库建设记录（meng_database.md）

> 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
>
> 本文件按执行顺序追加记录所有 DDL / DML，仅凭本文件即可在新机器上完整重建数据库。
> 数据库：MySQL 8.0，库名 `meng_tech`，字符集 `utf8mb4`。

---

## 2026-11-30 16:02 初始化数据库与数据表

执行方式：

```bash
mysql -uroot -p --default-character-set=utf8mb4 < meng_init.sql
```

执行的 SQL：

```sql
-- 1. 创建数据库
CREATE DATABASE IF NOT EXISTS meng_tech DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE meng_tech;

-- 2. 科技新闻表
DROP TABLE IF EXISTS meng_news;
CREATE TABLE meng_news (
  meng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻主键',
  meng_title VARCHAR(120) NOT NULL COMMENT '新闻标题',
  meng_summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  meng_source VARCHAR(60) NOT NULL COMMENT '来源媒体',
  meng_author VARCHAR(40) NOT NULL COMMENT '作者',
  meng_cover VARCHAR(255) NOT NULL COMMENT '封面图相对路径',
  meng_publish_time DATETIME NOT NULL COMMENT '发布时间',
  meng_view_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '阅读量',
  meng_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间',
  PRIMARY KEY (meng_id),
  KEY meng_idx_publish (meng_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科技新闻表';

-- 3. 科技新闻测试数据（10 条）
INSERT INTO meng_news (meng_title, meng_summary, meng_source, meng_author, meng_cover, meng_publish_time, meng_view_count) VALUES
('国产开源大模型发布千亿参数新版本，推理成本下降六成', '新版本在中文推理、代码生成与多模态理解三项基准上刷新纪录，同时通过稀疏激活把推理成本降低约六成，中小企业可直接私有化部署。', '科技前线', '孟梦', 'images/meng_news_1.svg', '2026-11-28 09:20:00', 1832),
('国产 GPU 实现 5nm 工艺量产，单卡算力对标国际旗舰', '国内厂商宣布新一代训练卡进入量产阶段，配套的编译器与算子库同步开源，多个智算中心已完成适配测试。', '芯观察', '李一鸣', 'images/meng_news_2.svg', '2026-11-27 14:05:00', 2410),
('量子计算原型机实现 512 比特纠错，稳定性提升一个数量级', '研究团队采用表面码纠错方案，将逻辑量子比特错误率降至万分之一以下，为实用化量子计算再进一步。', '量子实验室', '王思远', 'images/meng_news_3.svg', '2026-11-26 10:40:00', 976),
('L3 级自动驾驶在国内六城开放商业化运营', '首批获准企业覆盖 Robotaxi 与高速货运两个场景，运营里程已突破 500 万公里，事故率低于人类驾驶员平均水平。', '智车日报', '陈可', 'images/meng_news_4.svg', '2026-11-25 18:12:00', 3128),
('深空探测器完成小行星采样，样品预计明年返回地球', '探测器在既定窗口完成悬停、采样与封装，采样量超过设计指标，返回舱计划于明年上半年再入大气层。', '星空探索', '赵云舟', 'images/meng_news_5.svg', '2026-11-24 08:30:00', 1544),
('人形机器人批量进入汽车工厂，单线替代 12 个工位', '该工厂部署的 60 台人形机器人承担搬运、质检与装配任务，连续运行三个月故障率低于 1.5%。', '智造周刊', '孙悦', 'images/meng_news_6.svg', '2026-11-23 16:45:00', 2087),
('6G 试验网完成空天地一体组网验证，时延低至 1 毫秒', '试验网联合低轨卫星与地面基站完成切换测试，在高速移动场景下保持连接稳定，为 6G 标准制定提供关键数据。', '通信世界', '周航', 'images/meng_news_7.svg', '2026-11-22 11:10:00', 865),
('半固态电池实现规模化装车，续航突破 1000 公里', '电池能量密度提升至 360Wh/kg，配合 800V 高压平台实现 12 分钟补能 80%，量产车型将于下季度交付。', '新能源观察', '吴桐', 'images/meng_news_8.svg', '2026-11-21 15:25:00', 2673),
('空间计算终端出货量翻倍，开发者生态突破十万', '新一代头显重量降至 380 克，眼动与手势交互精度提升，教育、医疗与工业巡检成为增长最快的三类应用。', '数字前沿', '郑楠', 'images/meng_news_9.svg', '2026-11-20 09:55:00', 1206),
('零信任架构落地金融行业，攻击拦截率提升至 99.7%', '多家银行完成身份中台改造，通过持续验证与最小权限策略，横向移动攻击成功率显著下降。', '安全内参', '冯磊', 'images/meng_news_10.svg', '2026-11-19 13:35:00', 734);

-- 4. 图文列表
DROP TABLE IF EXISTS meng_gallery;
CREATE TABLE meng_gallery (
  meng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文主键',
  meng_title VARCHAR(120) NOT NULL COMMENT '图文标题',
  meng_description VARCHAR(500) NOT NULL COMMENT '图文描述',
  meng_image VARCHAR(255) NOT NULL COMMENT '图片相对路径',
  meng_category VARCHAR(40) NOT NULL COMMENT '所属分类',
  meng_like_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  meng_sort INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序值',
  meng_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间',
  PRIMARY KEY (meng_id),
  KEY meng_idx_category (meng_category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图文列表';

-- 5. 图文测试数据（8 条）
INSERT INTO meng_gallery (meng_title, meng_description, meng_image, meng_category, meng_like_count, meng_sort) VALUES
('城市大脑：让交通信号学会自我调节', '接入 12 万个路口数据，通过强化学习动态调整配时，试点区域平均通行效率提升 23%。', 'images/meng_gallery_1.svg', '智慧城市', 328, 1),
('分布式算力集群：把数据中心装进集装箱', '模块化机房配合液冷方案，PUE 降至 1.12，交付周期从 9 个月压缩到 45 天。', 'images/meng_gallery_2.svg', '云计算', 412, 2),
('人机协作产线：机器人负责重复，人负责判断', '视觉质检与柔性抓取结合，换线时间缩短至 8 分钟，产品不良率下降 41%。', 'images/meng_gallery_3.svg', '智能制造', 276, 3),
('光伏 + 储能：园区级微电网的日常', '屋顶光伏搭配 2MWh 储能，白天发电供产线、夜间放电调峰，年省电费约 180 万元。', 'images/meng_gallery_4.svg', '绿色能源', 189, 4),
('数字孪生：在虚拟世界里先试错', '产线仿真平台把调试搬到线上，新工艺上线前的验证周期由两周缩短到两天。', 'images/meng_gallery_5.svg', '工业互联网', 234, 5),
('AI 辅助诊断：影像阅片效率提升三倍', '覆盖肺结节、糖网与骨龄三类场景，医生复核工作量下降，报告出具时间明显缩短。', 'images/meng_gallery_6.svg', '智慧医疗', 357, 6),
('低空物流：无人机把快递送进山区', '固定航线常态化运行，单程配送时间由 3 小时缩短至 25 分钟，生鲜损耗率大幅降低。', 'images/meng_gallery_7.svg', '低空经济', 298, 7),
('商业航天：一周两次发射成为常态', '可回收火箭复用次数达到 18 次，单公斤入轨成本较五年前下降七成。', 'images/meng_gallery_8.svg', '太空经济', 465, 8);
```

执行结果校验：

```sql
USE meng_tech;
SELECT COUNT(*) FROM meng_news;     -- 10
SELECT COUNT(*) FROM meng_gallery;  -- 8
```

数据表清单：

| 表名 | 说明 | 测试数据 |
| --- | --- | --- |
| meng_news | 科技新闻 | 10 条 |
| meng_gallery | 图文列表 | 8 条 |

---

## 2026-11-30 16:30 删除科技新闻表与图文列表表

说明：按需求删除（五）（六）相关数据表，库 `meng_tech` 保留，当前不含任何业务表。

执行的 SQL：

```sql
USE meng_tech;
DROP TABLE IF EXISTS meng_news;
DROP TABLE IF EXISTS meng_gallery;
SHOW TABLES;   -- 结果为空
```

执行结果：`meng_news`、`meng_gallery` 已删除，`meng_tech` 库中无表。

