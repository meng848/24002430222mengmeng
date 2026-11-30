/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻列表页逻辑：调用 GET /api/news 渲染数据
 */
(function () {
  const meng_listEl = document.getElementById('meng_news_list');
  const meng_countEl = document.getElementById('meng_news_count');
  const meng_apiEl = document.getElementById('meng_news_api');
  const meng_apiUrl = window.location.origin + '/api/news';

  if (meng_apiEl) {
    meng_apiEl.textContent = meng_apiUrl;
    meng_apiEl.setAttribute('href', meng_apiUrl);
  }

  // 统一拼接图片地址（数据库存的是 frontend 内的相对路径）
  function meng_buildImage(meng_src) {
    if (!meng_src) return 'images/meng_news_1.svg';
    if (/^https?:\/\//i.test(meng_src)) return meng_src;
    return meng_src.replace(/^\.?\//, '');
  }

  function meng_render(meng_list) {
    meng_listEl.innerHTML = '';
    meng_list.forEach((meng_item) => {
      const meng_article = document.createElement('article');
      meng_article.className = 'meng_news-item';
      meng_article.innerHTML = `
        <img class="meng_news-cover" src="${meng_buildImage(meng_item.meng_cover)}" alt="${meng_item.meng_title}" loading="lazy" />
        <div>
          <h3 class="meng_news-title">${meng_item.meng_title}</h3>
          <p class="meng_news-summary">${meng_item.meng_summary}</p>
          <div class="meng_news-meta">
            <span>来源：<em>${meng_item.meng_source}</em></span>
            <span>作者：${meng_item.meng_author}</span>
            <span>发布：${new Date(meng_item.meng_publish_time).toLocaleString('zh-CN')}</span>
            <span>阅读：${meng_item.meng_view_count}</span>
            <span>ID：${meng_item.meng_id}</span>
          </div>
        </div>
      `;
      meng_listEl.appendChild(meng_article);
    });
    meng_countEl.textContent = `共 ${meng_list.length} 条`;
  }

  fetch(meng_apiUrl)
    .then((meng_res) => meng_res.json())
    .then((meng_data) => {
      console.log('[MENG] GET /api/news 返回：', meng_data);
      if (meng_data.code === 0) {
        meng_render(meng_data.data.meng_list);
      } else {
        meng_listEl.innerHTML = `<p class="meng_loading-text">接口返回失败：${meng_data.msg}</p>`;
        meng_countEl.textContent = '加载失败';
      }
    })
    .catch((meng_err) => {
      console.error('[MENG] GET /api/news 请求失败：', meng_err);
      meng_listEl.innerHTML = '<p class="meng_loading-text">请求失败，请确认后端已启动（端口 222）</p>';
      meng_countEl.textContent = '加载失败';
    });
})();
