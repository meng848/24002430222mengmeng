/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 菜谱控制器（前台：列表 / 详情 / 搜索 / 推荐）
 */
const meng_recipeModel = require('../models/meng_recipeModel');
const meng_commentModel = require('../models/meng_commentModel');
const { meng_success, meng_fail } = require('../utils/meng_auth');

// GET /api/recipes/list
async function meng_list(req, res) {
  try {
    const meng_result = await meng_recipeModel.meng_findList({
      meng_categoryId: req.query.categoryId || '',
      meng_kw: (req.query.kw || '').trim(),
      meng_page: req.query.page || 1,
      meng_size: req.query.size || 8
    });
    console.log('[MENG][recipe] 列表查询：', meng_result.meng_total);
    meng_success(res, { ...meng_result, meng_page: Number(req.query.page || 1), meng_size: Number(req.query.size || 8) }, '菜谱列表查询成功');
  } catch (meng_err) {
    console.error('[MENG][recipe] 列表失败：', meng_err.message);
    meng_fail(res, '菜谱列表查询失败：' + meng_err.message);
  }
}

// GET /api/recipes/detail?id=3
async function meng_detail(req, res) {
  try {
    const meng_id = Number(req.query.id);
    if (!meng_id) return meng_fail(res, '缺少菜谱 id');
    const meng_recipe = await meng_recipeModel.meng_findDetail(meng_id);
    if (!meng_recipe) return meng_fail(res, '菜谱不存在', 404);
    const meng_comments = await meng_commentModel.meng_listByRecipe(meng_id);
    const meng_recommend = await meng_recipeModel.meng_findRecommend(meng_id, 3);
    meng_success(
      res,
      { meng_recipe, meng_comments, meng_recommend },
      '菜谱详情查询成功'
    );
  } catch (meng_err) {
    console.error('[MENG][recipe] 详情失败：', meng_err.message);
    meng_fail(res, '菜谱详情查询失败：' + meng_err.message);
  }
}

// GET /api/recipes/search?kw=牛排&page=1
async function meng_search(req, res) {
  try {
    const meng_kw = (req.query.kw || '').trim();
    if (!meng_kw) return meng_success(res, { meng_total: 0, meng_list: [], meng_kw: '' }, '关键词为空');
    const meng_result = await meng_recipeModel.meng_findList({
      meng_kw,
      meng_page: req.query.page || 1,
      meng_size: req.query.size || 8
    });
    console.log('[MENG][recipe] 搜索：', meng_kw, meng_result.meng_total);
    meng_success(res, { ...meng_result, meng_kw }, '搜索成功');
  } catch (meng_err) {
    console.error('[MENG][recipe] 搜索失败：', meng_err.message);
    meng_fail(res, '搜索失败：' + meng_err.message);
  }
}

// GET /api/recipes/recommend?id=3
async function meng_recommend(req, res) {
  try {
    const meng_id = Number(req.query.id);
    const meng_list = await meng_recipeModel.meng_findRecommend(meng_id || 1, 3);
    meng_success(res, { meng_list }, '相关推荐查询成功');
  } catch (meng_err) {
    console.error('[MENG][recipe] 推荐失败：', meng_err.message);
    meng_fail(res, '相关推荐查询失败：' + meng_err.message);
  }
}

module.exports = { meng_list, meng_detail, meng_search, meng_recommend };
