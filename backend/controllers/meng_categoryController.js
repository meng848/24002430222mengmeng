/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 分类控制器
 */
const meng_categoryModel = require('../models/meng_categoryModel');
const { meng_success, meng_fail } = require('../utils/meng_auth');

async function meng_list(req, res) {
  try {
    const meng_list = await meng_categoryModel.meng_findAll();
    console.log('[MENG][category] 分类列表：', meng_list.length);
    meng_success(res, { meng_total: meng_list.length, meng_list }, '分类查询成功');
  } catch (meng_err) {
    console.error('[MENG][category] 查询失败：', meng_err.message);
    meng_fail(res, '分类查询失败：' + meng_err.message);
  }
}

async function meng_add(req, res) {
  try {
    const meng_name = (req.body.meng_name || '').trim();
    if (!meng_name) return meng_fail(res, '分类名称不能为空');
    const meng_id = await meng_categoryModel.meng_create(req.body);
    meng_success(res, { meng_id }, '分类新增成功');
  } catch (meng_err) {
    console.error('[MENG][category] 新增失败：', meng_err.message);
    meng_fail(res, '分类新增失败：' + meng_err.message);
  }
}

async function meng_update(req, res) {
  try {
    const meng_id = Number(req.params.id || req.body.meng_id);
    if (!meng_id) return meng_fail(res, '缺少分类 id');
    const meng_rows = await meng_categoryModel.meng_update(meng_id, req.body);
    meng_success(res, { meng_affected: meng_rows }, '分类修改成功');
  } catch (meng_err) {
    console.error('[MENG][category] 修改失败：', meng_err.message);
    meng_fail(res, '分类修改失败：' + meng_err.message);
  }
}

async function meng_remove(req, res) {
  try {
    const meng_id = Number(req.params.id || req.query.id);
    if (!meng_id) return meng_fail(res, '缺少分类 id');
    const meng_rows = await meng_categoryModel.meng_remove(meng_id);
    meng_success(res, { meng_affected: meng_rows }, '分类删除成功');
  } catch (meng_err) {
    console.error('[MENG][category] 删除失败：', meng_err.message);
    meng_fail(res, '分类删除失败：' + meng_err.message);
  }
}

module.exports = { meng_list, meng_add, meng_update, meng_remove };
