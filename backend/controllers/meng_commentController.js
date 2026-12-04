/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 评论控制器
 */
const meng_commentModel = require('../models/meng_commentModel');
const { meng_success, meng_fail } = require('../utils/meng_auth');

// GET /api/comment/list?recipeId=1
async function meng_list(req, res) {
  try {
    const meng_recipeId = Number(req.query.recipeId);
    if (!meng_recipeId) return meng_fail(res, '缺少菜谱 id');
    const meng_list = await meng_commentModel.meng_listByRecipe(meng_recipeId);
    meng_success(res, { meng_total: meng_list.length, meng_list }, '评论查询成功');
  } catch (meng_err) {
    console.error('[MENG][comment] 查询失败：', meng_err.message);
    meng_fail(res, '评论查询失败：' + meng_err.message);
  }
}

// POST /api/comment/add（需登录）
async function meng_add(req, res) {
  try {
    const meng_recipeId = Number(req.body.meng_recipe_id);
    const meng_content = (req.body.meng_content || '').trim();
    if (!meng_recipeId) return meng_fail(res, '缺少菜谱 id');
    if (meng_content.length < 2) return meng_fail(res, '评论内容至少 2 个字符');
    if (meng_content.length > 200) return meng_fail(res, '评论内容不能超过 200 个字符');

    const meng_id = await meng_commentModel.meng_addComment({
      meng_recipe_id: meng_recipeId,
      meng_user_id: req.meng_user.meng_id,
      meng_content
    });
    meng_success(res, { meng_id }, '评论发表成功');
  } catch (meng_err) {
    console.error('[MENG][comment] 新增失败：', meng_err.message);
    meng_fail(res, '评论发表失败：' + meng_err.message);
  }
}

module.exports = { meng_list, meng_add };
