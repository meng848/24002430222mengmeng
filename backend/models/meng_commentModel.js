/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 评论与收藏数据模型（表：meng_comment、meng_favorite）
 */
const mengPool = require('../config/meng_db');

async function meng_listByRecipe(meng_recipeId) {
  const [meng_rows] = await mengPool.query(
    `SELECT c.meng_id, c.meng_content, c.meng_like_count, c.meng_create_time,
            u.meng_nickname, u.meng_avatar
       FROM meng_comment c LEFT JOIN meng_user u ON u.meng_id = c.meng_user_id
      WHERE c.meng_recipe_id = ? ORDER BY c.meng_create_time DESC`,
    [meng_recipeId]
  );
  return meng_rows;
}

async function meng_addComment(meng_data) {
  const [meng_result] = await mengPool.query(
    'INSERT INTO meng_comment (meng_recipe_id, meng_user_id, meng_content) VALUES (?, ?, ?)',
    [meng_data.meng_recipe_id, meng_data.meng_user_id, meng_data.meng_content]
  );
  return meng_result.insertId;
}

async function meng_listFavorite(meng_userId) {
  const [meng_rows] = await mengPool.query(
    `SELECT f.meng_id AS meng_favorite_id, f.meng_create_time AS meng_favorite_time,
            r.meng_id, r.meng_title, r.meng_cover, r.meng_intro, r.meng_difficulty,
            r.meng_prep_minutes, r.meng_cook_minutes, r.meng_favorite_count
       FROM meng_favorite f JOIN meng_recipe r ON r.meng_id = f.meng_recipe_id
      WHERE f.meng_user_id = ? ORDER BY f.meng_create_time DESC`,
    [meng_userId]
  );
  return meng_rows;
}

async function meng_isFavorite(meng_userId, meng_recipeId) {
  const [meng_rows] = await mengPool.query(
    'SELECT meng_id FROM meng_favorite WHERE meng_user_id = ? AND meng_recipe_id = ?',
    [meng_userId, meng_recipeId]
  );
  return meng_rows.length > 0;
}

async function meng_addFavorite(meng_userId, meng_recipeId) {
  await mengPool.query(
    'INSERT IGNORE INTO meng_favorite (meng_user_id, meng_recipe_id) VALUES (?, ?)',
    [meng_userId, meng_recipeId]
  );
  await mengPool.query('UPDATE meng_recipe SET meng_favorite_count = meng_favorite_count + 1 WHERE meng_id = ?', [meng_recipeId]);
}

async function meng_removeFavorite(meng_userId, meng_recipeId) {
  const [meng_result] = await mengPool.query(
    'DELETE FROM meng_favorite WHERE meng_user_id = ? AND meng_recipe_id = ?',
    [meng_userId, meng_recipeId]
  );
  if (meng_result.affectedRows > 0) {
    await mengPool.query(
      'UPDATE meng_recipe SET meng_favorite_count = IF(meng_favorite_count > 0, meng_favorite_count - 1, 0) WHERE meng_id = ?',
      [meng_recipeId]
    );
  }
  return meng_result.affectedRows;
}

module.exports = {
  meng_listByRecipe,
  meng_addComment,
  meng_listFavorite,
  meng_isFavorite,
  meng_addFavorite,
  meng_removeFavorite
};
