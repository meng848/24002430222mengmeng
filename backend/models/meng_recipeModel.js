/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 菜谱数据模型（表：meng_recipe）
 */
const mengPool = require('../config/meng_db');

const meng_LIST_FIELDS = `r.meng_id, r.meng_title, r.meng_category_id, r.meng_cover, r.meng_intro,
  r.meng_prep_minutes, r.meng_cook_minutes, r.meng_difficulty, r.meng_flavor,
  r.meng_favorite_count, r.meng_publish_time, r.meng_status, c.meng_name AS meng_category_name`;

// 组装筛选条件
function meng_buildWhere(meng_categoryId, meng_kw) {
  const meng_where = [];
  const meng_params = [];
  if (meng_categoryId) {
    meng_where.push('r.meng_category_id = ?');
    meng_params.push(meng_categoryId);
  }
  if (meng_kw) {
    meng_where.push('(r.meng_title LIKE ? OR r.meng_intro LIKE ? OR r.meng_ingredients LIKE ?)');
    meng_params.push(`%${meng_kw}%`, `%${meng_kw}%`, `%${meng_kw}%`);
  }
  return { meng_sql: meng_where.length ? ' WHERE ' + meng_where.join(' AND ') : '', meng_params };
}

// 分页列表（前台只取上架）
async function meng_findList({ meng_categoryId = '', meng_kw = '', meng_page = 1, meng_size = 8, meng_onlyOnline = true }) {
  const { meng_sql, meng_params } = meng_buildWhere(meng_categoryId, meng_kw);
  const meng_statusSql = meng_onlyOnline ? (meng_sql ? ' AND r.meng_status = 1' : ' WHERE r.meng_status = 1') : '';

  const [meng_countRows] = await mengPool.query(
    `SELECT COUNT(*) AS meng_total FROM meng_recipe r ${meng_sql}${meng_statusSql}`,
    meng_params
  );

  const meng_offset = (Number(meng_page) - 1) * Number(meng_size);
  const [meng_rows] = await mengPool.query(
    `SELECT ${meng_LIST_FIELDS} FROM meng_recipe r
       LEFT JOIN meng_category c ON c.meng_id = r.meng_category_id
       ${meng_sql}${meng_statusSql}
      ORDER BY r.meng_publish_time DESC, r.meng_id DESC
      LIMIT ? OFFSET ?`,
    [...meng_params, Number(meng_size), meng_offset]
  );

  return { meng_total: meng_countRows[0].meng_total, meng_list: meng_rows };
}

// 详情（含分类名与评论）
async function meng_findDetail(meng_id) {
  const [meng_rows] = await mengPool.query(
    `SELECT r.*, c.meng_name AS meng_category_name
       FROM meng_recipe r LEFT JOIN meng_category c ON c.meng_id = r.meng_category_id
      WHERE r.meng_id = ?`,
    [meng_id]
  );
  return meng_rows[0] || null;
}

// 相关推荐：同分类、排除自身
async function meng_findRecommend(meng_id, meng_limit = 3) {
  const [meng_rows] = await mengPool.query(
    `SELECT ${meng_LIST_FIELDS} FROM meng_recipe r
       LEFT JOIN meng_category c ON c.meng_id = r.meng_category_id
      WHERE r.meng_status = 1 AND r.meng_id <> ?
        AND r.meng_category_id = (SELECT meng_category_id FROM meng_recipe WHERE meng_id = ?)
      ORDER BY RAND() LIMIT ?`,
    [meng_id, meng_id, Number(meng_limit)]
  );
  return meng_rows;
}

// 后台列表（含下架）
async function meng_findAdminList({ meng_kw = '', meng_page = 1, meng_size = 8 }) {
  return meng_findList({ meng_kw, meng_page, meng_size, meng_onlyOnline: false });
}

async function meng_create(meng_data) {
  const [meng_result] = await mengPool.query(
    `INSERT INTO meng_recipe
      (meng_title, meng_category_id, meng_cover, meng_intro, meng_ingredients, meng_steps,
       meng_prep_minutes, meng_cook_minutes, meng_difficulty, meng_flavor, meng_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      meng_data.meng_title,
      meng_data.meng_category_id,
      meng_data.meng_cover || 'images/meng_recipe_1.jpg',
      meng_data.meng_intro || '',
      meng_data.meng_ingredients || '',
      meng_data.meng_steps || '',
      meng_data.meng_prep_minutes || 10,
      meng_data.meng_cook_minutes || 15,
      meng_data.meng_difficulty || '简单',
      meng_data.meng_flavor || '咸香',
      Number(meng_data.meng_status) === 0 ? 0 : 1
    ]
  );
  return meng_result.insertId;
}

async function meng_update(meng_id, meng_data) {
  const [meng_result] = await mengPool.query(
    `UPDATE meng_recipe SET
       meng_title = ?, meng_category_id = ?, meng_cover = ?, meng_intro = ?, meng_ingredients = ?,
       meng_steps = ?, meng_prep_minutes = ?, meng_cook_minutes = ?, meng_difficulty = ?,
       meng_flavor = ?, meng_status = ?
     WHERE meng_id = ?`,
    [
      meng_data.meng_title,
      meng_data.meng_category_id,
      meng_data.meng_cover,
      meng_data.meng_intro || '',
      meng_data.meng_ingredients || '',
      meng_data.meng_steps || '',
      meng_data.meng_prep_minutes || 10,
      meng_data.meng_cook_minutes || 15,
      meng_data.meng_difficulty || '简单',
      meng_data.meng_flavor || '咸香',
      Number(meng_data.meng_status) === 0 ? 0 : 1,
      meng_id
    ]
  );
  return meng_result.affectedRows;
}

async function meng_remove(meng_id) {
  const [meng_result] = await mengPool.query('DELETE FROM meng_recipe WHERE meng_id = ?', [meng_id]);
  return meng_result.affectedRows;
}

async function meng_count() {
  const [meng_rows] = await mengPool.query('SELECT COUNT(*) AS meng_total FROM meng_recipe');
  return meng_rows[0].meng_total;
}

module.exports = {
  meng_findList,
  meng_findDetail,
  meng_findRecommend,
  meng_findAdminList,
  meng_create,
  meng_update,
  meng_remove,
  meng_count
};
