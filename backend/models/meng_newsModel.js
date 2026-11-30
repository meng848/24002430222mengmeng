/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻数据模型（表：meng_news）
 */
const mengPool = require('../config/meng_db');

// 查询全部科技新闻，支持关键词模糊搜索
async function meng_findAll(meng_keyword) {
  let meng_sql = 'SELECT meng_id, meng_title, meng_summary, meng_source, meng_author, meng_cover, meng_publish_time, meng_view_count FROM meng_news';
  const meng_params = [];
  if (meng_keyword) {
    meng_sql += ' WHERE meng_title LIKE ? OR meng_summary LIKE ?';
    meng_params.push(`%${meng_keyword}%`, `%${meng_keyword}%`);
  }
  meng_sql += ' ORDER BY meng_publish_time DESC, meng_id DESC';
  const [meng_rows] = await mengPool.query(meng_sql, meng_params);
  return meng_rows;
}

module.exports = {
  meng_findAll
};
