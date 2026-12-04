/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 搜索页：关键词搜索、搜索历史标签、结果卡片、分页
 */
(function () {
  const meng_SIZE = 8;
  const meng_HISTORY_KEY = 'meng_search_history';
  const meng_state = { meng_kw: '', meng_page: 1 };

  const meng_form = document.getElementById('meng_search_form');
  const meng_input = document.getElementById('meng_search_input');
  const meng_historyBox = document.getElementById('meng_history_tags');
  const meng_grid = document.getElementById('meng_search_grid');
  const meng_stateBox = document.getElementById('meng_search_state');
  const meng_pagination = document.getElementById('meng_search_pagination');
  const meng_sub = document.getElementById('meng_search_sub');

  // 搜索历史渲染
  function meng_escape(meng_text) {
    return String(meng_text === null || meng_text === undefined ? '' : meng_text).replace(/[&<>"']/g, (meng_c) => {
      const meng_map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return meng_map[meng_c];
    });
  }

  function meng_renderHistory() {
    const meng_history = meng_getHistory();
    if (!meng_history.length) {
      meng_historyBox.innerHTML = '<span class="meng_filter-label">暂无搜索记录</span>';
      return;
    }
    let meng_html = meng_history
      .map((meng_kw) => '<button type="button" data-meng-kw="' + meng_escape(meng_kw) + '">' + meng_escape(meng_kw) + '</button>')
      .join('');
    meng_html += '<button type="button" class="meng_history-clear" id="meng_history_clear">清空</button>';
    meng_historyBox.innerHTML = meng_html;
  }

  // 菜谱卡片模板
  function meng_cardHtml(meng_item) {
    return (
      '<a class="meng_card meng_recipe-card" href="detail.html?id=' + meng_item.meng_id + '">' +
      '<div class="meng_recipe-cover">' +
      '<img src="' + meng_img(meng_item.meng_cover) + '" alt="' + meng_item.meng_title + '" />' +
      '<span class="meng_recipe-tag">' + (meng_item.meng_category_name || '未分类') + '</span>' +
      '</div>' +
      '<div class="meng_recipe-body">' +
      '<div class="meng_recipe-title">' + meng_item.meng_title + '</div>' +
      '<p class="meng_recipe-intro">' + (meng_item.meng_intro || '') + '</p>' +
      '<div class="meng_recipe-meta">' +
      '<span>' + meng_icon('clock') + '准备 ' + meng_item.meng_prep_minutes + ' 分钟</span>' +
      '<span>' + meng_icon('clock') + '烹饪 ' + meng_item.meng_cook_minutes + ' 分钟</span>' +
      '<span>' + meng_item.meng_difficulty + '</span>' +
      '<button class="meng_fav-btn" type="button" data-meng-fav="' + meng_item.meng_id + '">' +
      meng_icon('heart') + '<span>收藏</span></button>' +
      '</div>' +
      '</div>' +
      '</a>'
    );
  }

  // 同步 URL 参数（kw / page）
  function meng_syncUrl() {
    const meng_params = new URLSearchParams();
    if (meng_state.meng_kw) meng_params.set('kw', meng_state.meng_kw);
    meng_params.set('page', String(meng_state.meng_page));
    history.replaceState(null, '', 'search.html?' + meng_params.toString());
  }

  // 分页：上一页 / 页码 / 下一页
  function meng_renderPagination(meng_total, meng_pages) {
    if (meng_pages <= 1) {
      meng_pagination.innerHTML = '';
      return;
    }
    const meng_current = meng_state.meng_page;
    const meng_pageList = [];
    if (meng_pages <= 7) {
      for (let meng_i = 1; meng_i <= meng_pages; meng_i += 1) meng_pageList.push(meng_i);
    } else {
      meng_pageList.push(1);
      if (meng_current > 3) meng_pageList.push('...');
      for (let meng_i = Math.max(2, meng_current - 1); meng_i <= Math.min(meng_pages - 1, meng_current + 1); meng_i += 1) {
        meng_pageList.push(meng_i);
      }
      if (meng_current < meng_pages - 2) meng_pageList.push('...');
      meng_pageList.push(meng_pages);
    }

    let meng_html =
      '<button type="button" data-meng-page="' + (meng_current - 1) + '"' + (meng_current <= 1 ? ' disabled' : '') + '>上一页</button>';
    meng_pageList.forEach((meng_page) => {
      if (meng_page === '...') {
        meng_html += '<button type="button" disabled>…</button>';
      } else {
        meng_html +=
          '<button type="button" data-meng-page="' + meng_page + '"' +
          (meng_page === meng_current ? ' class="meng_active"' : '') + '>' + meng_page + '</button>';
      }
    });
    meng_html +=
      '<button type="button" data-meng-page="' + (meng_current + 1) + '"' + (meng_current >= meng_pages ? ' disabled' : '') + '>下一页</button>';
    meng_pagination.innerHTML = meng_html;
  }

  // 执行搜索
  async function meng_search() {
    if (!meng_state.meng_kw) {
      meng_grid.innerHTML = '';
      meng_pagination.innerHTML = '';
      meng_sub.textContent = '输入关键词开始搜索';
      meng_stateBox.innerHTML = '<div class="meng_empty">请输入菜名或食材关键词，例如「牛排」「番茄」「咖啡」。</div>';
      return;
    }

    meng_grid.innerHTML = '';
    meng_pagination.innerHTML = '';
    meng_stateBox.innerHTML = '<div class="meng_loading">加载中…</div>';

    const meng_query = new URLSearchParams();
    meng_query.set('kw', meng_state.meng_kw);
    meng_query.set('page', String(meng_state.meng_page));
    meng_query.set('size', String(meng_SIZE));

    const meng_json = await meng_api('/recipes/search?' + meng_query.toString());
    console.log('[MENG] 搜索结果响应', meng_json);

    if (meng_json.code !== 0 || !meng_json.data) {
      console.error('[MENG] 搜索失败', meng_json);
      meng_stateBox.innerHTML = '<div class="meng_empty">搜索失败：' + (meng_json.msg || '请稍后重试') + '</div>';
      meng_sub.textContent = '搜索失败';
      return;
    }

    const meng_list = meng_json.data.meng_list || [];
    const meng_total = Number(meng_json.data.meng_total || 0);
    const meng_pages = Math.max(1, Math.ceil(meng_total / meng_SIZE));

    if (meng_state.meng_page > meng_pages) {
      meng_state.meng_page = meng_pages;
      meng_syncUrl();
      return meng_search();
    }

    meng_sub.textContent =
      '关键词「' + meng_state.meng_kw + '」共 ' + meng_total + ' 条结果 · 第 ' + meng_state.meng_page + ' / ' + meng_pages + ' 页';

    if (!meng_list.length) {
      meng_stateBox.innerHTML = '<div class="meng_empty">没有找到与「' + meng_state.meng_kw + '」相关的菜谱，换个关键词试试～</div>';
      return;
    }

    meng_stateBox.innerHTML = '';
    meng_grid.innerHTML = meng_list.map(meng_cardHtml).join('');
    meng_renderPagination(meng_total, meng_pages);
  }

  // 提交关键词
  function meng_doSearch(meng_kw) {
    const meng_word = String(meng_kw || '').trim();
    if (!meng_word) {
      meng_toast('请输入搜索关键词');
      return;
    }
    meng_state.meng_kw = meng_word;
    meng_state.meng_page = 1;
    meng_input.value = meng_word;
    meng_addHistory(meng_word);
    meng_renderHistory();
    meng_syncUrl();
    meng_search();
  }

  meng_form.addEventListener('submit', (meng_event) => {
    meng_event.preventDefault();
    meng_doSearch(meng_input.value);
  });

  meng_historyBox.addEventListener('click', (meng_event) => {
    const meng_item = meng_event.target.closest('[data-meng-kw]');
    if (meng_item) {
      meng_doSearch(meng_item.getAttribute('data-meng-kw'));
      return;
    }
    if (meng_event.target.closest('#meng_history_clear')) {
      localStorage.removeItem(meng_HISTORY_KEY);
      meng_renderHistory();
      meng_toast('已清空搜索历史');
    }
  });

  meng_grid.addEventListener('click', (meng_event) => {
    const meng_btn = meng_event.target.closest('.meng_fav-btn');
    if (!meng_btn) return;
    meng_event.preventDefault();
    meng_event.stopPropagation();
    meng_toggleFavorite(Number(meng_btn.getAttribute('data-meng-fav')), meng_btn);
  });

  meng_pagination.addEventListener('click', (meng_event) => {
    const meng_btn = meng_event.target.closest('button[data-meng-page]');
    if (!meng_btn || meng_btn.disabled) return;
    const meng_page = Number(meng_btn.getAttribute('data-meng-page'));
    if (meng_page < 1) return;
    meng_state.meng_page = meng_page;
    meng_syncUrl();
    meng_search();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 初始化：读取 URL 中的 kw 自动搜索
  (function meng_init() {
    const meng_kw = (new URLSearchParams(location.search).get('kw') || '').trim();
    meng_renderHistory();
    if (meng_kw) {
      meng_input.value = meng_kw;
      meng_doSearch(meng_kw);
    } else {
      meng_stateBox.innerHTML = '<div class="meng_empty">输入关键词开始搜索，也可以点上方历史标签快速再搜。</div>';
    }
  })();
})();
