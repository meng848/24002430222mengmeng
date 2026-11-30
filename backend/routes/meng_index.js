/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 接口路由汇总，统一以 /api 为前缀
 */
const express = require('express');
const meng_newsController = require('../controllers/meng_newsController');
const meng_galleryController = require('../controllers/meng_galleryController');
const meng_dbController = require('../controllers/meng_dbController');

const meng_router = express.Router();

// 服务健康检查
meng_router.get('/health', (req, res) => {
  res.json({ code: 0, msg: '服务运行正常', data: { meng_port: 222, meng_time: new Date().toLocaleString('zh-CN') } });
});

// 数据库连接测试
meng_router.post('/db/test', meng_dbController.meng_testConnection);

// 科技新闻列表
meng_router.get('/news', meng_newsController.meng_getNewsList);

// 图文列表
meng_router.get('/gallery', meng_galleryController.meng_getGalleryList);

module.exports = meng_router;
