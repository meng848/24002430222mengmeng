/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 接口路由汇总：前台接口 + 后台管理接口，统一以 /api 为前缀
 */
const express = require('express');
const meng_dbController = require('../controllers/meng_dbController');
const meng_categoryController = require('../controllers/meng_categoryController');
const meng_recipeController = require('../controllers/meng_recipeController');
const meng_userController = require('../controllers/meng_userController');
const meng_commentController = require('../controllers/meng_commentController');
const meng_adminController = require('../controllers/meng_adminController');
const meng_aiController = require('../controllers/meng_aiController');
const { meng_requireAuth, meng_requireAdmin } = require('../utils/meng_auth');

const meng_router = express.Router();

// 健康检查与数据库连接测试
meng_router.get('/health', (req, res) => {
  res.json({ code: 0, msg: '服务运行正常', data: { meng_port: 222, meng_time: new Date().toLocaleString('zh-CN') } });
});
meng_router.post('/db/test', meng_dbController.meng_testConnection);

// 前台：分类与菜谱
meng_router.get('/categories/list', meng_categoryController.meng_list);
meng_router.get('/recipes/list', meng_recipeController.meng_list);
meng_router.get('/recipes/detail', meng_recipeController.meng_detail);
meng_router.get('/recipes/search', meng_recipeController.meng_search);
meng_router.get('/recipes/recommend', meng_recipeController.meng_recommend);

// 前台：用户与鉴权
meng_router.post('/user/register', meng_userController.meng_register);
meng_router.post('/user/login', meng_userController.meng_login);
meng_router.get('/user/info', meng_requireAuth, meng_userController.meng_info);
meng_router.get('/user/favorites', meng_requireAuth, meng_userController.meng_favoriteList);
meng_router.post('/user/favorite', meng_requireAuth, meng_userController.meng_favoriteAdd);
meng_router.delete('/user/favorite', meng_requireAuth, meng_userController.meng_favoriteRemove);

// 前台：评论与 AI
meng_router.get('/comment/list', meng_commentController.meng_list);
meng_router.post('/comment/add', meng_requireAuth, meng_commentController.meng_add);
meng_router.post('/ai/chat', meng_aiController.meng_chat);

// 后台：菜谱管理
meng_router.get('/admin/recipes', meng_requireAdmin, meng_adminController.meng_recipeList);
meng_router.post('/admin/recipes/add', meng_requireAdmin, meng_adminController.meng_recipeAdd);
meng_router.put('/admin/recipes/:id', meng_requireAdmin, meng_adminController.meng_recipeUpdate);
meng_router.delete('/admin/recipes/:id', meng_requireAdmin, meng_adminController.meng_recipeRemove);

// 后台：分类管理
meng_router.get('/admin/categories', meng_requireAdmin, meng_adminController.meng_categoryList);
meng_router.post('/admin/categories/add', meng_requireAdmin, meng_adminController.meng_categoryAdd);
meng_router.put('/admin/categories/:id', meng_requireAdmin, meng_adminController.meng_categoryUpdate);
meng_router.delete('/admin/categories/:id', meng_requireAdmin, meng_adminController.meng_categoryRemove);

// 后台：用户管理
meng_router.get('/admin/users', meng_requireAdmin, meng_adminController.meng_userList);
meng_router.post('/admin/users/add', meng_requireAdmin, meng_adminController.meng_userAdd);
meng_router.put('/admin/users/:id', meng_requireAdmin, meng_adminController.meng_userUpdate);
meng_router.delete('/admin/users/:id', meng_requireAdmin, meng_adminController.meng_userRemove);

// 后台：仪表盘统计
meng_router.get('/admin/stat/overview', meng_requireAdmin, meng_adminController.meng_statOverview);
meng_router.get('/admin/db/overview', meng_requireAdmin, meng_adminController.meng_dbOverview);

module.exports = meng_router;
