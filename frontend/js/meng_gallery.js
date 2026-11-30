/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 图文列表页逻辑：调用 GET /api/gallery 渲染卡片
 */
(function () {
  const meng_gridEl = document.getElementById('meng_gallery_grid');
  const meng_countEl = document.getElementById('meng_gallery_count');
  const meng_apiEl = document.getElementById('meng_gallery_api');
  const meng_apiUrl = window.location.origin + '/api/gallery';

  if (meng_apiEl) {
    meng_apiEl.textContent = meng_apiUrl;
    meng_apiEl.setAttribute('href', meng_apiUrl);
  }

  function meng_buildImage(meng_src) {
    if (!meng_src) return 'images/meng_gallery_1.svg';
    if (/^https?:\/\//i.test(meng_src)) return meng_src;
    return meng_src.replace(/^\.?\//, '');
  }

  function meng_render(meng_list) {
    meng_gridEl.innerHTML = '';
    meng_list.forEach((meng_item) => {
      const meng_card = document.createElement('article');
      meng_card.className = 'meng_gallery-card';
      meng_card.innerHTML = `
        <img class="meng_gallery-img" src="${meng_buildImage(meng_item.meng_image)}" alt="${meng_item.meng_title}" loading="lazy" />
        <div class="meng_gallery-body">
          <h3 class="meng_gallery-title">${meng_item.meng_title}</h3>
          <p class="meng_gallery-desc">${meng_item.meng_description}</p>
          <div class="meng_gallery-foot">
            <span class="meng_tag">${meng_item.meng_category}</span>
            <span>👍 ${meng_item.meng_like_count}</span>
          </div>
        </div>
      `;
      meng_gridEl.appendChild(meng_card);
    });
    meng_countEl.textContent = `共 ${meng_list.length} 条`;
  }

  fetch(meng_apiUrl)
    .then((meng_res) => meng_res.json())
    .then((meng_data) => {
      console.log('[MENG] GET /api/gallery 返回：', meng_data);
      if (meng_data.code === 0) {
        meng_render(meng_data.data.meng_list);
      } else {
        meng_gridEl.innerHTML = `<p class="meng_loading-text">接口返回失败：${meng_data.msg}</p>`;
        meng_countEl.textContent = '加载失败';
      }
    })
    .catch((meng_err) => {
      console.error('[MENG] GET /api/gallery 请求失败：', meng_err);
      meng_gridEl.innerHTML = '<p class="meng_loading-text">请求失败，请确认后端已启动（端口 222）</p>';
      meng_countEl.textContent = '加载失败';
    });
})();
