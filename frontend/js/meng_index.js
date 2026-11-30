/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 首页逻辑：填充接口地址、统计数据预览、页面链接
 */
(function () {
  const meng_origin = window.location.origin;

  // 把页面里的接口占位替换为当前运行地址，方便直接点击验证
  document.querySelectorAll('[data-meng-api]').forEach((meng_el) => {
    const meng_path = meng_el.getAttribute('data-meng-api');
    meng_el.textContent = meng_origin + meng_path;
    meng_el.setAttribute('href', meng_origin + meng_path);
  });

  // 首页显示接口健康状态
  const meng_statusEl = document.getElementById('meng_api_status');
  fetch(meng_origin + '/api/health')
    .then((meng_res) => meng_res.json())
    .then((meng_data) => {
      console.log('[MENG] /api/health 返回：', meng_data);
      if (meng_statusEl) {
        meng_statusEl.textContent = meng_data.code === 0 ? '后端接口运行正常' : '后端返回异常';
      }
    })
    .catch((meng_err) => {
      console.error('[MENG] /api/health 请求失败：', meng_err);
      if (meng_statusEl) meng_statusEl.textContent = '后端接口未启动';
    });
})();
