/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻控制器
 */
const meng_newsModel = require('../models/meng_newsModel');

// GET /api/news 查询科技新闻列表
async function meng_getNewsList(req, res) {
  try {
    const meng_keyword = (req.query.meng_keyword || '').trim();
    const meng_list = await meng_newsModel.meng_findAll(meng_keyword);
    console.log(`[MENG][news] 查询成功，共 ${meng_list.length} 条`);
    res.json({
      code: 0,
      msg: '科技新闻查询成功',
      data: {
        meng_total: meng_list.length,
        meng_api: '/api/news',
        meng_keyword,
        meng_list
      }
    });
  } catch (meng_err) {
    console.error('[MENG][news] 查询失败：', meng_err.message);
    res.json({ code: 1, msg: '科技新闻查询失败：' + meng_err.message, data: {} });
  }
}

module.exports = {
  meng_getNewsList
};
