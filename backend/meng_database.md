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


---

## 2026-12-04 10:20 新建美食分享五张数据表与测试数据

说明：项目切换为「舌尖味道美食分享」，重建 5 张 meng_ 前缀数据表并写入测试数据（分类 8、菜谱 12、用户 8、评论 10、收藏 10）。用户初始密码统一为 123456，存储为 sha256(salt+密码)。

执行的 SQL：

```sql
SET NAMES utf8mb4;
USE meng_tech;

DROP TABLE IF EXISTS meng_favorite;
DROP TABLE IF EXISTS meng_comment;
DROP TABLE IF EXISTS meng_recipe;
DROP TABLE IF EXISTS meng_category;
DROP TABLE IF EXISTS meng_user;

CREATE TABLE meng_category (
  meng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  meng_name VARCHAR(40) NOT NULL COMMENT '分类名称',
  meng_icon VARCHAR(80) NOT NULL DEFAULT 'meng_icon_home' COMMENT '图标标识',
  meng_desc VARCHAR(200) NOT NULL DEFAULT '' COMMENT '分类简介',
  meng_sort INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '排序值',
  meng_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (meng_id),
  UNIQUE KEY meng_uniq_name (meng_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜谱分类表';

INSERT INTO meng_category (meng_name, meng_icon, meng_desc, meng_sort) VALUES
('牛排肉食', 'meng_icon_steak', '选肉、回温、掌握火候，在家也能煎出餐厅级牛排', 1),
('轻食沙拉', 'meng_icon_salad', '低油低盐的轻食组合，适合日常控卡与健身餐', 2),
('甜品烘焙', 'meng_icon_cake', '蛋糕、挞派与布丁，烤箱新手也能成功的基础配方', 3),
('咖啡饮品', 'meng_icon_coffee', '手冲、拿铁与冷萃，从研磨度到水温的完整参数', 4),
('川菜', 'meng_icon_chili', '麻辣鲜香的家常川菜，重口味下饭首选', 5),
('粤菜', 'meng_icon_soup', '讲究原味与火候，清淡鲜甜的老广家常做法', 6),
('西餐', 'meng_icon_plate', '意面、披萨与烤物，周末西式餐桌的完整方案', 7),
('家常小炒', 'meng_icon_pan', '十五分钟出锅的快手家常小炒，工作日救急', 8);

CREATE TABLE meng_recipe (
  meng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '菜谱主键',
  meng_title VARCHAR(100) NOT NULL COMMENT '菜谱标题',
  meng_category_id INT UNSIGNED NOT NULL COMMENT '分类 id',
  meng_cover VARCHAR(200) NOT NULL COMMENT '封面图相对路径',
  meng_intro VARCHAR(500) NOT NULL COMMENT '菜谱简介',
  meng_ingredients TEXT NOT NULL COMMENT '用料，分号分隔',
  meng_steps TEXT NOT NULL COMMENT '步骤，分号分隔',
  meng_prep_minutes INT UNSIGNED NOT NULL DEFAULT 10 COMMENT '准备时长（分钟）',
  meng_cook_minutes INT UNSIGNED NOT NULL DEFAULT 15 COMMENT '烹饪时长（分钟）',
  meng_difficulty VARCHAR(10) NOT NULL DEFAULT '简单' COMMENT '难度：简单/中等/困难',
  meng_flavor VARCHAR(20) NOT NULL DEFAULT '咸香' COMMENT '口味',
  meng_favorite_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '收藏数',
  meng_publish_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  meng_status TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '状态：1 上架 0 下架',
  PRIMARY KEY (meng_id),
  KEY meng_idx_category (meng_category_id),
  KEY meng_idx_publish (meng_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜谱主表';

INSERT INTO meng_recipe (meng_title, meng_category_id, meng_cover, meng_intro, meng_ingredients, meng_steps, meng_prep_minutes, meng_cook_minutes, meng_difficulty, meng_flavor, meng_favorite_count, meng_publish_time) VALUES
('香煎牛排配芦笋', 1, 'images/meng_recipe_1.svg', '厚切西冷配黄油迷迭香，外壳焦香内里粉嫩，配一根清甜芦笋就是完整的一餐。', '西冷牛排 1 块（约 250g）；芦笋 6 根；黄油 20g；迷迭香 2 支；海盐 3g；黑胡椒 2g；橄榄油 10ml', '牛排提前 20 分钟回温并擦干表面水分；两面均匀撒海盐与黑胡椒；大火烧热平底锅后下橄榄油；牛排下锅煎 90 秒后翻面再煎 60 秒；加入黄油与迷迭香，用勺把融化黄油反复淋在表面 30 秒；出锅静置 3 分钟再切；芦笋焯水 60 秒后同盘摆放', 10, 20, '中等', '咸香', 328, '2026-11-28 10:00:00'),
('黑椒牛柳意面', 1, 'images/meng_recipe_2.svg', '牛柳先腌后快炒，黑椒汁裹住每一根意面，十五分钟搞定的高蛋白主食。', '意大利面 150g；牛里脊 150g；洋葱 1/4 个；黑胡椒碎 5g；生抽 10ml；蚝油 10g；淀粉 5g；黄油 10g', '牛里脊逆纹切片，加生抽、淀粉抓匀腌 10 分钟；意面下沸水加盐煮 8 分钟捞出留半碗面汤；热锅下黄油炒香洋葱；下牛柳大火快炒至变色；加黑胡椒碎与蚝油炒匀；倒入意面与少量面汤拌炒收汁', 12, 12, '简单', '咸鲜', 256, '2026-11-27 18:30:00'),
('迷迭香烤牛排配时蔬', 1, 'images/meng_recipe_3.svg', '烤箱低温慢烤再高温上色，油脂香气更集中，适合一次做双人份。', '肋眼牛排 2 块；小土豆 200g；胡萝卜 1 根；橄榄油 20ml；迷迭香 3 支；蒜 3 瓣；海盐 5g', '牛排回温后抹油撒盐；烤箱 120 度预热；牛排与土豆、胡萝卜同盘，铺迷迭香与蒜片；低温烤 18 分钟；取出后平底锅大火每面 30 秒上色；静置 5 分钟后切片装盘', 15, 25, '中等', '香草', 198, '2026-11-26 19:10:00'),
('牛油果鸡胸沙拉', 2, 'images/meng_recipe_4.svg', '煎鸡胸配牛油果与小番茄，淋柠檬油醋汁，一份约 420 大卡的轻食正餐。', '鸡胸肉 200g；牛油果 1 个；小番茄 8 颗；生菜 100g；柠檬 半个；橄榄油 15ml；黑胡椒 2g；海盐 2g', '鸡胸横切成两片，用盐与黑胡椒腌 10 分钟；平底锅少油，中火每面煎 4 分钟；牛油果切块，小番茄对半切；生菜洗净沥干铺底；柠檬汁与橄榄油调成油醋汁；鸡胸切片后摆盘淋汁', 10, 10, '简单', '清爽', 412, '2026-11-25 12:20:00'),
('藜麦时蔬沙拉', 2, 'images/meng_recipe_5.svg', '藜麦煮到粒粒开花，配烤南瓜与鹰嘴豆，饱腹感强又不腻。', '藜麦 80g；南瓜 150g；鹰嘴豆 80g；小黄瓜 1 根；橄榄油 15ml；蜂蜜 5g；苹果醋 10ml；海盐 2g', '藜麦冲洗后加 1.5 倍水煮 15 分钟；南瓜切块拌油入烤箱 200 度烤 20 分钟；鹰嘴豆焯水沥干；黄瓜切片；蜂蜜、苹果醋与橄榄油调汁；所有食材混合，淋汁拌匀', 10, 20, '简单', '清甜', 186, '2026-11-24 11:45:00'),
('轻乳酪芝士蛋糕', 3, 'images/meng_recipe_6.svg', '水浴烤出的轻乳酪，入口即化，冷藏一夜风味更佳。', '奶油奶酪 200g；鸡蛋 3 个；细砂糖 60g；牛奶 60ml；低筋面粉 30g；黄油 25g；柠檬汁 5ml', '奶油奶酪室温软化后加糖打顺滑；分次加入蛋黄拌匀；加入牛奶、融化黄油与柠檬汁；筛入低筋面粉拌匀；蛋白分三次加糖打发至湿性发泡后翻拌入糊；倒入模具水浴 150 度烤 55 分钟；冷藏 4 小时以上再切', 25, 55, '中等', '甜香', 365, '2026-11-23 20:00:00'),
('玛格丽特披萨', 7, 'images/meng_recipe_7.svg', '番茄、罗勒与马苏里拉的三色经典，饼底薄脆，家用烤箱也能复刻。', '高筋面粉 200g；酵母 3g；温水 120ml；番茄酱 80g；马苏里拉芝士 150g；罗勒叶 8 片；橄榄油 10ml；盐 3g', '面粉、酵母、盐与水揉成光滑面团；室温发酵 1 小时至两倍大；擀成圆饼，边缘略厚；抹番茄酱铺芝士；烤箱 230 度预热后烤 10 分钟；出炉撒罗勒叶淋橄榄油', 20, 15, '中等', '酸甜', 302, '2026-11-22 18:00:00'),
('手冲黑咖啡', 4, 'images/meng_recipe_8.svg', '中浅烘焙豆 15g，水温 92 度，三段式注水，风味干净明亮。', '咖啡豆 15g；热水 240ml；滤纸 1 张；手冲壶 1 个', '滤纸用热水润洗并温杯；咖啡粉研磨至中细；闷蒸注水 30ml 静置 30 秒；分两段注水至 240ml；总萃取时间控制在 2 分 15 秒左右', 5, 5, '简单', '果酸', 154, '2026-11-21 09:15:00'),
('焦糖拿铁', 4, 'images/meng_recipe_9.svg', '双份浓缩配蒸奶与自熬焦糖，甜度可调，比外面买的更干净。', '浓缩咖啡 60ml；牛奶 200ml；细砂糖 40g；淡奶油 30ml；冰块适量', '砂糖加少量水小火熬成焦糖液；杯中倒入焦糖液；萃取双份浓缩备用；牛奶加热打发至细腻奶泡；先倒浓缩再缓缓注入牛奶；表面淋少量焦糖装饰', 8, 8, '简单', '甜香', 221, '2026-11-20 15:40:00'),
('麻婆豆腐', 5, 'images/meng_recipe_10.svg', '豆腐嫩、牛肉酥、豆瓣香，勾芡两次让汤汁牢牢挂在豆腐上。', '嫩豆腐 1 盒；牛肉末 80g；郫县豆瓣酱 15g；豆豉 8g；蒜末 10g；花椒粉 3g；淀粉 10g；葱花 5g', '豆腐切块，加盐水浸 5 分钟；牛肉末下锅煸酥；加豆瓣酱与豆豉炒出红油；下蒜末炒香后加水烧开；轻轻推入豆腐煮 3 分钟；分两次勾芡；出锅撒花椒粉与葱花', 10, 12, '中等', '麻辣', 486, '2026-11-19 19:30:00'),
('白切鸡', 6, 'images/meng_recipe_11.svg', '浸煮加冰镇，皮爽肉滑，蘸姜葱蓉才是正宗吃法。', '三黄鸡 1 只（约 1kg）；姜 60g；葱 4 根；盐 5g；花生油 30ml；冰水 1 盆', '整鸡洗净去除内脏；水烧至微沸，放入鸡浸煮 1 分钟后提起；重复三次后整只浸煮 22 分钟；捞出立即放入冰水浸 10 分钟；姜葱剁蓉加盐，淋热花生油；鸡斩件装盘配姜葱蓉', 15, 30, '中等', '清淡', 274, '2026-11-18 18:40:00'),
('蒜香西兰花小炒', 8, 'images/meng_recipe_12.svg', '焯水保色、大火快炒，八分钟出锅的清爽配菜。', '西兰花 1 颗；蒜 4 瓣；蚝油 10g；盐 2g；食用油 15ml；水淀粉 10ml', '西兰花切小朵用盐水泡 5 分钟；沸水加盐焯 40 秒后过凉水；热锅下油炒香蒜片；下西兰花大火翻炒；加蚝油与盐调味；淋水淀粉勾薄芡出锅', 8, 6, '简单', '清鲜', 132, '2026-11-17 17:50:00');

CREATE TABLE meng_user (
  meng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  meng_username VARCHAR(32) NOT NULL COMMENT '登录用户名',
  meng_nickname VARCHAR(32) NOT NULL COMMENT '昵称',
  meng_password CHAR(64) NOT NULL COMMENT '密码哈希：sha256(salt+password)',
  meng_salt CHAR(16) NOT NULL COMMENT '密码盐',
  meng_phone VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号',
  meng_avatar VARCHAR(200) NOT NULL DEFAULT 'images/meng_avatar_1.svg' COMMENT '头像路径',
  meng_role VARCHAR(10) NOT NULL DEFAULT 'user' COMMENT '角色：user/admin',
  meng_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (meng_id),
  UNIQUE KEY meng_uniq_username (meng_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

INSERT INTO meng_user (meng_username, meng_nickname, meng_password, meng_salt, meng_phone, meng_avatar, meng_role, meng_create_time) VALUES
('mengmeng', '孟梦', SHA2('m3ngs4lt00000001123456', 256), 'm3ngs4lt00000001', '13800001001', 'images/meng_avatar_1.svg', 'admin', '2026-11-10 09:00:00'),
('xiaoyu', '小雨', SHA2('m3ngs4lt00000002123456', 256), 'm3ngs4lt00000002', '13800001002', 'images/meng_avatar_2.svg', 'user', '2026-11-11 10:20:00'),
('kitchen_wang', '王师傅', SHA2('m3ngs4lt00000003123456', 256), 'm3ngs4lt00000003', '13800001003', 'images/meng_avatar_3.svg', 'user', '2026-11-12 11:35:00'),
('foodie_lin', '林小厨', SHA2('m3ngs4lt00000004123456', 256), 'm3ngs4lt00000004', '13800001004', 'images/meng_avatar_4.svg', 'user', '2026-11-13 14:10:00'),
('coffee_zhao', '赵咖啡', SHA2('m3ngs4lt00000005123456', 256), 'm3ngs4lt00000005', '13800001005', 'images/meng_avatar_5.svg', 'user', '2026-11-14 16:45:00'),
('bake_chen', '陈烘焙', SHA2('m3ngs4lt00000006123456', 256), 'm3ngs4lt00000006', '13800001006', 'images/meng_avatar_6.svg', 'user', '2026-11-15 09:50:00'),
('salad_liu', '刘轻食', SHA2('m3ngs4lt00000007123456', 256), 'm3ngs4lt00000007', '13800001007', 'images/meng_avatar_7.svg', 'user', '2026-11-16 13:05:00'),
('home_sun', '孙家常', SHA2('m3ngs4lt00000008123456', 256), 'm3ngs4lt00000008', '13800001008', 'images/meng_avatar_8.svg', 'user', '2026-11-17 20:25:00');

CREATE TABLE meng_comment (
  meng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论主键',
  meng_recipe_id INT UNSIGNED NOT NULL COMMENT '菜谱 id',
  meng_user_id INT UNSIGNED NOT NULL COMMENT '用户 id',
  meng_content VARCHAR(500) NOT NULL COMMENT '评论内容',
  meng_like_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  meng_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (meng_id),
  KEY meng_idx_recipe (meng_recipe_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜谱评论表';

INSERT INTO meng_comment (meng_recipe_id, meng_user_id, meng_content, meng_like_count, meng_create_time) VALUES
(1, 2, '照着做了两次，第二次把时间缩短到 70 秒，火候刚好，孩子很喜欢。', 12, '2026-11-28 20:10:00'),
(1, 5, '静置这一步很关键，切开几乎不出血水，配芦笋确实清爽。', 8, '2026-11-28 21:30:00'),
(2, 3, '牛柳腌十分钟就够嫩，黑胡椒建议现磨，香味差别很大。', 6, '2026-11-27 19:50:00'),
(4, 7, '柠檬油醋汁比例很实用，换成三文鱼也很好吃。', 15, '2026-11-25 13:10:00'),
(5, 4, '藜麦要冲洗干净，不然会有涩味，这个配方一次成功。', 5, '2026-11-24 12:30:00'),
(6, 6, '水浴烤的蛋糕确实更细腻，冷藏过夜口感更好。', 21, '2026-11-23 22:15:00'),
(7, 4, '饼底薄一点更好吃，家用烤箱 230 度 10 分钟刚好。', 9, '2026-11-22 19:20:00'),
(10, 8, '分两次勾芡是重点，汤汁能挂住豆腐，下饭神器。', 18, '2026-11-19 21:00:00'),
(11, 2, '冰水这一步不能省，鸡皮脆弹，姜葱蓉要热油激香。', 14, '2026-11-18 19:40:00'),
(12, 3, '焯水 40 秒颜色翠绿，蒜片先炒香再下锅，很清爽。', 4, '2026-11-17 18:35:00');

CREATE TABLE meng_favorite (
  meng_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  meng_user_id INT UNSIGNED NOT NULL COMMENT '用户 id',
  meng_recipe_id INT UNSIGNED NOT NULL COMMENT '菜谱 id',
  meng_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (meng_id),
  UNIQUE KEY meng_uniq_user_recipe (meng_user_id, meng_recipe_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏关联表';

INSERT INTO meng_favorite (meng_user_id, meng_recipe_id, meng_create_time) VALUES
(1, 1, '2026-11-28 20:05:00'),
(1, 10, '2026-11-20 12:00:00'),
(2, 1, '2026-11-28 20:08:00'),
(2, 6, '2026-11-24 09:30:00'),
(3, 2, '2026-11-27 19:45:00'),
(4, 5, '2026-11-24 12:25:00'),
(5, 9, '2026-11-20 16:20:00'),
(6, 6, '2026-11-23 22:10:00'),
(7, 4, '2026-11-25 13:05:00'),
(8, 12, '2026-11-17 18:30:00');


```

### 2026-12-07 菜谱封面更换为真实照片

说明：`frontend/images/` 下的菜谱封面与轮播图由手绘 SVG 插画替换为写实照片（`meng_recipe_1.jpg` ~ `meng_recipe_12.jpg`、`meng_banner_1.jpg` ~ `meng_banner_3.jpg`），因此把 `meng_recipe` 表中的封面路径统一改为 `.jpg`。

```sql
USE meng_tech;

-- 2026-12-07 把 12 条菜谱的封面路径从 .svg 改为 .jpg（图片数量与菜谱 id 一一对应）
UPDATE meng_recipe
SET meng_cover = CONCAT('images/meng_recipe_', meng_id, '.jpg')
WHERE meng_id BETWEEN 1 AND 12;

-- 执行后校验：12 条记录应全部为 .jpg
SELECT meng_id, meng_cover FROM meng_recipe ORDER BY meng_id;
```

执行结果：`affectedRows = 12`，`meng_id` 1~12 的 `meng_cover` 依次为 `images/meng_recipe_1.jpg` ~ `images/meng_recipe_12.jpg`。

