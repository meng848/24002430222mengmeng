/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 图文列表数据模型（表：meng_gallery）
 */
const mengPool = require('../config/meng_db');

// 查询全部图文，支持按分类筛选
async function meng_findAll(meng_category) {
  let meng_sql = 'SELECT meng_id, meng_title, meng_description, meng_image, meng_category, meng_like_count, meng_create_time FROM meng_gallery';
  const meng_params = [];
  if (meng_category) {
    meng_sql += ' WHERE meng_category = ?';
    meng_params.push(meng_category);
  }
  meng_sql += ' ORDER BY meng_sort ASC, meng_id ASC';
  const [meng_rows] = await mengPool.query(meng_sql, meng_params);
  return meng_rows;
}

module.exports = {
  meng_findAll
};
