/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 全部菜谱列表页：分类筛选、关键词搜索、卡片渲染、分页
 */
(function () {
  const meng_SIZE = 8;
  const meng_state = { meng_categoryId: '', meng_kw: '', meng_page: 1 };

  const meng_categoryBox = document.getElementById('meng_category_list');
  const meng_grid = document.getElementById('meng_list_grid');
  const meng_stateBox = document.getElementById('meng_list_state');
  const meng_pagination = document.getElementById('meng_pagination');
  const meng_kwInput = document.getElementById('meng_kw_input');
  const meng_kwBtn = document.getElementById('meng_kw_btn');
  const meng_titleSub = document.getElementById('meng_list_sub');

  // 读取 URL 参数：categoryId / kw / page
  function meng_readUrl() {
    const meng_params = new URLSearchParams(location.search);
    meng_state.meng_categoryId = meng_params.get('categoryId') || '';
    meng_state.meng_kw = (meng_params.get('kw') || '').trim();
    const meng_page = Number(meng_params.get('page'));
    meng_state.meng_page = meng_page > 0 ? meng_page : 1;
    if (meng_kwInput) meng_kwInput.value = meng_state.meng_kw;
  }

  // 同步 URL 参数（categoryId / kw / page）
  function meng_syncUrl() {
    const meng_params = new URLSearchParams();
    if (meng_state.meng_categoryId) meng_params.set('categoryId', meng_state.meng_categoryId);
    if (meng_state.meng_kw) meng_params.set('kw', meng_state.meng_kw);
    meng_params.set('page', String(meng_state.meng_page));
    history.replaceState(null, '', 'list.html?' + meng_params.toString());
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

  // 分类筛选区（含「全部」）
  async function meng_loadCategories() {
    const meng_json = await meng_api('/categories/list');
    console.log('[MENG] 分类列表响应', meng_json);
    if (meng_json.code !== 0 || !meng_json.data) {
      console.error('[MENG] 分类列表加载失败', meng_json);
      meng_categoryBox.innerHTML = '<span class="meng_list-note">分类加载失败</span>';
      return;
    }
    const meng_list = meng_json.data.meng_list || [];
    const meng_total = meng_list.reduce((meng_sum, meng_item) => meng_sum + Number(meng_item.meng_recipe_count || 0), 0);

    let meng_html =
      '<a class="meng_category-item" href="list.html" data-meng-cat=""><strong>全部</strong><span>共 ' + meng_total + ' 道</span></a>';

    meng_list.forEach((meng_item) => {
      const meng_iconName = String(meng_item.meng_icon || 'plate').replace(/^meng_icon_/, '');
      meng_html +=
        '<a class="meng_category-item" href="list.html?categoryId=' + meng_item.meng_id + '" data-meng-cat="' + meng_item.meng_id + '">' +
        meng_icon(meng_iconName) +
        '<strong>' + meng_item.meng_name + '</strong>' +
        '<span>' + Number(meng_item.meng_recipe_count || 0) + ' 道</span>' +
        '</a>';
    });

    meng_categoryBox.innerHTML = meng_html;
    meng_markCategory();
  }

  // 高亮当前分类
  function meng_markCategory() {
    meng_categoryBox.querySelectorAll('[data-meng-cat]').forEach((meng_el) => {
      const meng_isActive = String(meng_el.getAttribute('data-meng-cat')) === String(meng_state.meng_categoryId);
      meng_el.classList.toggle('meng_active', meng_isActive);
    });
  }

  // 加载菜谱列表
  async function meng_loadRecipes() {
    meng_grid.innerHTML = '';
    meng_pagination.innerHTML = '';
    meng_stateBox.innerHTML = '<div class="meng_loading">加载中…</div>';

    const meng_query = new URLSearchParams();
    if (meng_state.meng_categoryId) meng_query.set('categoryId', meng_state.meng_categoryId);
    if (meng_state.meng_kw) meng_query.set('kw', meng_state.meng_kw);
    meng_query.set('page', String(meng_state.meng_page));
    meng_query.set('size', String(meng_SIZE));

    const meng_json = await meng_api('/recipes/list?' + meng_query.toString());
    console.log('[MENG] 菜谱列表响应', meng_json);

    if (meng_json.code !== 0 || !meng_json.data) {
      console.error('[MENG] 菜谱列表加载失败', meng_json);
      meng_stateBox.innerHTML = '<div class="meng_empty">菜谱列表加载失败：' + (meng_json.msg || '请稍后重试') + '</div>';
      meng_titleSub.textContent = '加载失败';
      return;
    }

    const meng_list = meng_json.data.meng_list || [];
    const meng_total = Number(meng_json.data.meng_total || 0);
    const meng_pages = Math.max(1, Math.ceil(meng_total / meng_SIZE));

    // 页码越界时回退到最后一页
    if (meng_state.meng_page > meng_pages) {
      meng_state.meng_page = meng_pages;
      meng_syncUrl();
      return meng_loadRecipes();
    }

    meng_titleSub.textContent =
      '共 ' + meng_total + ' 道菜谱 · 第 ' + meng_state.meng_page + ' / ' + meng_pages + ' 页' +
      (meng_state.meng_kw ? ' · 关键词「' + meng_state.meng_kw + '」' : '');

    if (!meng_list.length) {
      meng_stateBox.innerHTML = '<div class="meng_empty">没有找到符合条件的菜谱，换个分类或关键词试试吧～</div>';
      return;
    }

    meng_stateBox.innerHTML = '';
    meng_grid.innerHTML = meng_list.map(meng_cardHtml).join('');
    meng_renderPagination(meng_total, meng_pages);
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

  function meng_goPage(meng_page) {
    meng_state.meng_page = meng_page;
    meng_syncUrl();
    meng_loadRecipes();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function meng_bindEvents() {
    // 分类点击
    meng_categoryBox.addEventListener('click', (meng_event) => {
      const meng_item = meng_event.target.closest('[data-meng-cat]');
      if (!meng_item) return;
      meng_event.preventDefault();
      meng_state.meng_categoryId = meng_item.getAttribute('data-meng-cat') || '';
      meng_state.meng_page = 1;
      meng_markCategory();
      meng_syncUrl();
      meng_loadRecipes();
    });

    // 关键词搜索（按钮 + 回车）
    const meng_doSearch = () => {
      meng_state.meng_kw = meng_kwInput.value.trim();
      meng_state.meng_page = 1;
      meng_syncUrl();
      meng_loadRecipes();
    };
    meng_kwBtn.addEventListener('click', meng_doSearch);
    meng_kwInput.addEventListener('keydown', (meng_event) => {
      if (meng_event.key === 'Enter') {
        meng_event.preventDefault();
        meng_doSearch();
      }
    });

    // 卡片收藏（阻止冒泡，避免跳转详情）
    meng_grid.addEventListener('click', (meng_event) => {
      const meng_btn = meng_event.target.closest('.meng_fav-btn');
      if (!meng_btn) return;
      meng_event.preventDefault();
      meng_event.stopPropagation();
      meng_toggleFavorite(Number(meng_btn.getAttribute('data-meng-fav')), meng_btn);
    });

    // 分页点击
    meng_pagination.addEventListener('click', (meng_event) => {
      const meng_btn = meng_event.target.closest('button[data-meng-page]');
      if (!meng_btn || meng_btn.disabled) return;
      const meng_page = Number(meng_btn.getAttribute('data-meng-page'));
      if (meng_page >= 1) meng_goPage(meng_page);
    });
  }

  meng_readUrl();
  meng_bindEvents();
  meng_loadCategories();
  meng_loadRecipes();
})();
