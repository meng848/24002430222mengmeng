/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 分类数据模型（表：meng_category）
 */
const mengPool = require('../config/meng_db');

async function meng_findAll() {
  const [meng_rows] = await mengPool.query(
    `SELECT c.meng_id, c.meng_name, c.meng_icon, c.meng_desc, c.meng_sort,
            (SELECT COUNT(*) FROM meng_recipe r WHERE r.meng_category_id = c.meng_id) AS meng_recipe_count
       FROM meng_category c
      ORDER BY c.meng_sort ASC, c.meng_id ASC`
  );
  return meng_rows;
}

async function meng_findById(meng_id) {
  const [meng_rows] = await mengPool.query('SELECT * FROM meng_category WHERE meng_id = ?', [meng_id]);
  return meng_rows[0] || null;
}

async function meng_create(meng_data) {
  const [meng_result] = await mengPool.query(
    'INSERT INTO meng_category (meng_name, meng_icon, meng_desc, meng_sort) VALUES (?, ?, ?, ?)',
    [meng_data.meng_name, meng_data.meng_icon || 'meng_icon_home', meng_data.meng_desc || '', meng_data.meng_sort || 0]
  );
  return meng_result.insertId;
}

async function meng_update(meng_id, meng_data) {
  const [meng_result] = await mengPool.query(
    'UPDATE meng_category SET meng_name = ?, meng_icon = ?, meng_desc = ?, meng_sort = ? WHERE meng_id = ?',
    [meng_data.meng_name, meng_data.meng_icon || 'meng_icon_home', meng_data.meng_desc || '', meng_data.meng_sort || 0, meng_id]
  );
  return meng_result.affectedRows;
}

async function meng_remove(meng_id) {
  const [meng_result] = await mengPool.query('DELETE FROM meng_category WHERE meng_id = ?', [meng_id]);
  return meng_result.affectedRows;
}

module.exports = { meng_findAll, meng_findById, meng_create, meng_update, meng_remove };
