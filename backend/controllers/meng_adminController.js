/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：菜谱 / 分类 / 用户 CRUD 与仪表盘统计
 */
const mengPool = require('../config/meng_db');
const meng_recipeModel = require('../models/meng_recipeModel');
const meng_categoryModel = require('../models/meng_categoryModel');
const meng_userModel = require('../models/meng_userModel');
const meng_categoryController = require('./meng_categoryController');
const { meng_success, meng_fail, meng_createSalt, meng_hashPassword } = require('../utils/meng_auth');

// ---------- 菜谱管理 ----------
async function meng_recipeList(req, res) {
  try {
    const meng_result = await meng_recipeModel.meng_findAdminList({
      meng_kw: (req.query.kw || '').trim(),
      meng_page: req.query.page || 1,
      meng_size: req.query.size || 8
    });
    meng_success(res, { ...meng_result, meng_page: Number(req.query.page || 1) }, '后台菜谱列表查询成功');
  } catch (meng_err) {
    console.error('[MENG][admin] 菜谱列表失败：', meng_err.message);
    meng_fail(res, '菜谱列表查询失败：' + meng_err.message);
  }
}

async function meng_recipeAdd(req, res) {
  try {
    if (!(req.body.meng_title || '').trim()) return meng_fail(res, '菜谱标题不能为空');
    const meng_id = await meng_recipeModel.meng_create(req.body);
    meng_success(res, { meng_id }, '菜谱新增成功');
  } catch (meng_err) {
    console.error('[MENG][admin] 菜谱新增失败：', meng_err.message);
    meng_fail(res, '菜谱新增失败：' + meng_err.message);
  }
}

async function meng_recipeUpdate(req, res) {
  try {
    const meng_id = Number(req.params.id);
    if (!meng_id) return meng_fail(res, '缺少菜谱 id');
    const meng_rows = await meng_recipeModel.meng_update(meng_id, req.body);
    meng_success(res, { meng_affected: meng_rows }, '菜谱修改成功');
  } catch (meng_err) {
    console.error('[MENG][admin] 菜谱修改失败：', meng_err.message);
    meng_fail(res, '菜谱修改失败：' + meng_err.message);
  }
}

async function meng_recipeRemove(req, res) {
  try {
    const meng_id = Number(req.params.id);
    if (!meng_id) return meng_fail(res, '缺少菜谱 id');
    const meng_rows = await meng_recipeModel.meng_remove(meng_id);
    meng_success(res, { meng_affected: meng_rows }, '菜谱删除成功');
  } catch (meng_err) {
    console.error('[MENG][admin] 菜谱删除失败：', meng_err.message);
    meng_fail(res, '菜谱删除失败：' + meng_err.message);
  }
}

// ---------- 用户管理 ----------
async function meng_userList(req, res) {
  try {
    const meng_result = await meng_userModel.meng_findAdminList({
      meng_kw: (req.query.kw || '').trim(),
      meng_page: req.query.page || 1,
      meng_size: req.query.size || 8
    });
    meng_success(res, { ...meng_result, meng_page: Number(req.query.page || 1) }, '后台用户列表查询成功');
  } catch (meng_err) {
    console.error('[MENG][admin] 用户列表失败：', meng_err.message);
    meng_fail(res, '用户列表查询失败：' + meng_err.message);
  }
}

async function meng_userAdd(req, res) {
  try {
    const meng_username = (req.body.meng_username || '').trim();
    if (!/^[a-zA-Z][a-zA-Z0-9_]{2,15}$/.test(meng_username)) return meng_fail(res, '用户名格式不正确');
    if ((req.body.meng_password || '').length < 6) return meng_fail(res, '密码至少 6 位');
    const meng_exists = await meng_userModel.meng_findByUsername(meng_username);
    if (meng_exists) return meng_fail(res, '用户名已存在');

    const meng_salt = meng_createSalt();
    const meng_id = await meng_userModel.meng_create({
      meng_username,
      meng_nickname: (req.body.meng_nickname || '').trim() || meng_username,
      meng_password: meng_hashPassword(meng_salt, req.body.meng_password),
      meng_salt,
      meng_phone: req.body.meng_phone || '',
      meng_role: req.body.meng_role === 'admin' ? 'admin' : 'user'
    });
    meng_success(res, { meng_id }, '用户新增成功');
  } catch (meng_err) {
    console.error('[MENG][admin] 用户新增失败：', meng_err.message);
    meng_fail(res, '用户新增失败：' + meng_err.message);
  }
}

async function meng_userUpdate(req, res) {
  try {
    const meng_id = Number(req.params.id);
    if (!meng_id) return meng_fail(res, '缺少用户 id');
    const meng_data = { ...req.body };
    if (meng_data.meng_password) {
      meng_data.meng_salt = meng_createSalt();
      meng_data.meng_password = meng_hashPassword(meng_data.meng_salt, meng_data.meng_password);
    }
    const meng_rows = await meng_userModel.meng_update(meng_id, meng_data);
    meng_success(res, { meng_affected: meng_rows }, '用户修改成功');
  } catch (meng_err) {
    console.error('[MENG][admin] 用户修改失败：', meng_err.message);
    meng_fail(res, '用户修改失败：' + meng_err.message);
  }
}

async function meng_userRemove(req, res) {
  try {
    const meng_id = Number(req.params.id);
    if (!meng_id) return meng_fail(res, '缺少用户 id');
    const meng_rows = await meng_userModel.meng_remove(meng_id);
    meng_success(res, { meng_affected: meng_rows }, '用户删除成功');
  } catch (meng_err) {
    console.error('[MENG][admin] 用户删除失败：', meng_err.message);
    meng_fail(res, '用户删除失败：' + meng_err.message);
  }
}

// ---------- 仪表盘统计 ----------
async function meng_statOverview(req, res) {
  try {
    const [meng_categoryRows] = await mengPool.query(
      `SELECT c.meng_name, COUNT(r.meng_id) AS meng_count
         FROM meng_category c LEFT JOIN meng_recipe r ON r.meng_category_id = c.meng_id
        GROUP BY c.meng_id, c.meng_name ORDER BY c.meng_sort ASC`
    );
    const [meng_recentRows] = await mengPool.query(
      `SELECT DATE_FORMAT(meng_publish_time, '%Y-%m-%d') AS meng_date, COUNT(*) AS meng_count
         FROM meng_recipe WHERE meng_publish_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY meng_date ORDER BY meng_date ASC`
    );
    const [meng_totalRows] = await mengPool.query(
      `SELECT
         (SELECT COUNT(*) FROM meng_recipe) AS meng_recipe_total,
         (SELECT COUNT(*) FROM meng_category) AS meng_category_total,
         (SELECT COUNT(*) FROM meng_user) AS meng_user_total,
         (SELECT COUNT(*) FROM meng_comment) AS meng_comment_total,
         (SELECT COUNT(*) FROM meng_favorite) AS meng_favorite_total`
    );

    // 补齐近 7 天没有数据的日期
    const meng_days = [];
    for (let meng_i = 6; meng_i >= 0; meng_i--) {
      const meng_d = new Date();
      meng_d.setDate(meng_d.getDate() - meng_i);
      const meng_key = `${meng_d.getFullYear()}-${String(meng_d.getMonth() + 1).padStart(2, '0')}-${String(meng_d.getDate()).padStart(2, '0')}`;
      const meng_hit = meng_recentRows.find((meng_row) => meng_row.meng_date === meng_key);
      meng_days.push({ meng_date: meng_key.slice(5), meng_count: meng_hit ? meng_hit.meng_count : 0 });
    }

    meng_success(
      res,
      {
        meng_category_stat: meng_categoryRows,
        meng_recent_stat: meng_days,
        meng_totals: meng_totalRows[0]
      },
      '统计查询成功'
    );
  } catch (meng_err) {
    console.error('[MENG][admin] 统计失败：', meng_err.message);
    meng_fail(res, '统计查询失败：' + meng_err.message);
  }
}

module.exports = {
  meng_recipeList,
  meng_recipeAdd,
  meng_recipeUpdate,
  meng_recipeRemove,
  meng_categoryList: meng_categoryController.meng_list,
  meng_categoryAdd: meng_categoryController.meng_add,
  meng_categoryUpdate: meng_categoryController.meng_update,
  meng_categoryRemove: meng_categoryController.meng_remove,
  meng_userList,
  meng_userAdd,
  meng_userUpdate,
  meng_userRemove,
  meng_statOverview,
  meng_categoryModel
};
