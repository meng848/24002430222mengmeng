/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 图文列表控制器
 */
const meng_galleryModel = require('../models/meng_galleryModel');

// GET /api/gallery 查询图文列表
async function meng_getGalleryList(req, res) {
  try {
    const meng_category = (req.query.meng_category || '').trim();
    const meng_list = await meng_galleryModel.meng_findAll(meng_category);
    console.log(`[MENG][gallery] 查询成功，共 ${meng_list.length} 条`);
    res.json({
      code: 0,
      msg: '图文列表查询成功',
      data: {
        meng_total: meng_list.length,
        meng_api: '/api/gallery',
        meng_category,
        meng_list
      }
    });
  } catch (meng_err) {
    console.error('[MENG][gallery] 查询失败：', meng_err.message);
    res.json({ code: 1, msg: '图文列表查询失败：' + meng_err.message, data: {} });
  }
}

module.exports = {
  meng_getGalleryList
};
