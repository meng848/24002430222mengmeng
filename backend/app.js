/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 后端入口：Express 服务，端口固定 0222，托管 frontend 静态资源，接口统一 /api 前缀
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const meng_router = require('./routes/meng_index');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const meng_app = express();
const MENG_PORT = 222;

// 支持所有跨域访问
meng_app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: '*' }));
meng_app.use(express.json());
meng_app.use(express.urlencoded({ extended: true }));

// 接口统一 /api 前缀
meng_app.use('/api', meng_router);

// 托管 frontend 目录
meng_app.use(express.static(path.join(__dirname, '../frontend')));

// 未匹配到的请求
meng_app.use((req, res) => {
  res.status(404).json({ code: 404, msg: '请求地址不存在：' + req.originalUrl, data: {} });
});

meng_app.listen(MENG_PORT, () => {
  console.log('==============================================');
  console.log(` 舌尖味道美食分享 · 孟梦 24002430222 后端已启动`);
  console.log(` 首页： http://localhost:${MENG_PORT}/index.html`);
  console.log(` 管理端： http://localhost:${MENG_PORT}/admin/index.html`);
  console.log(` 数据库：${process.env.DB_NAME} @ ${process.env.DB_HOST}`);
  console.log('==============================================');
});
