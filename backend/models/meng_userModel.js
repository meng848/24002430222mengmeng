/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 用户数据模型（表：meng_user）
 */
const mengPool = require('../config/meng_db');

async function meng_findByUsername(meng_username) {
  const [meng_rows] = await mengPool.query('SELECT * FROM meng_user WHERE meng_username = ?', [meng_username]);
  return meng_rows[0] || null;
}

async function meng_findById(meng_id) {
  const [meng_rows] = await mengPool.query(
    'SELECT meng_id, meng_username, meng_nickname, meng_phone, meng_avatar, meng_role, meng_create_time FROM meng_user WHERE meng_id = ?',
    [meng_id]
  );
  return meng_rows[0] || null;
}

async function meng_create(meng_data) {
  const [meng_result] = await mengPool.query(
    `INSERT INTO meng_user (meng_username, meng_nickname, meng_password, meng_salt, meng_phone, meng_avatar, meng_role)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      meng_data.meng_username,
      meng_data.meng_nickname,
      meng_data.meng_password,
      meng_data.meng_salt,
      meng_data.meng_phone || '',
      meng_data.meng_avatar || 'images/meng_avatar_1.svg',
      meng_data.meng_role || 'user'
    ]
  );
  return meng_result.insertId;
}

async function meng_findAdminList({ meng_kw = '', meng_page = 1, meng_size = 8 }) {
  const meng_where = meng_kw ? ' WHERE meng_username LIKE ? OR meng_nickname LIKE ?' : '';
  const meng_params = meng_kw ? [`%${meng_kw}%`, `%${meng_kw}%`] : [];

  const [meng_countRows] = await mengPool.query(`SELECT COUNT(*) AS meng_total FROM meng_user${meng_where}`, meng_params);
  const meng_offset = (Number(meng_page) - 1) * Number(meng_size);
  const [meng_rows] = await mengPool.query(
    `SELECT meng_id, meng_username, meng_nickname, meng_phone, meng_avatar, meng_role, meng_create_time
       FROM meng_user${meng_where} ORDER BY meng_id ASC LIMIT ? OFFSET ?`,
    [...meng_params, Number(meng_size), meng_offset]
  );
  return { meng_total: meng_countRows[0].meng_total, meng_list: meng_rows };
}

async function meng_update(meng_id, meng_data) {
  const meng_sets = ['meng_nickname = ?', 'meng_phone = ?', 'meng_role = ?'];
  const meng_params = [meng_data.meng_nickname, meng_data.meng_phone || '', meng_data.meng_role || 'user'];
  if (meng_data.meng_password) {
    meng_sets.push('meng_password = ?', 'meng_salt = ?');
    meng_params.push(meng_data.meng_password, meng_data.meng_salt);
  }
  meng_params.push(meng_id);
  const [meng_result] = await mengPool.query(`UPDATE meng_user SET ${meng_sets.join(', ')} WHERE meng_id = ?`, meng_params);
  return meng_result.affectedRows;
}

async function meng_remove(meng_id) {
  const [meng_result] = await mengPool.query('DELETE FROM meng_user WHERE meng_id = ?', [meng_id]);
  return meng_result.affectedRows;
}

module.exports = { meng_findByUsername, meng_findById, meng_create, meng_findAdminList, meng_update, meng_remove };
