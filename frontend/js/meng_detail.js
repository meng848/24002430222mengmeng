/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 菜谱详情页：详情渲染、分号拆分用料与步骤、评论区、相关推荐、浏览历史
 */
(function () {
  const meng_id = Number(new URLSearchParams(location.search).get('id'));
  const meng_root = document.getElementById('meng_detail_root');
  const meng_stateBox = document.getElementById('meng_detail_state');
  const meng_crumbCurrent = document.getElementById('meng_crumb_current');
  const meng_apiNote = document.getElementById('meng_api_note');

  // 防止用户输入内容被当作 HTML 解析
  function meng_escape(meng_text) {
    return String(meng_text === null || meng_text === undefined ? '' : meng_text).replace(/[&<>"']/g, (meng_c) => {
      const meng_map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return meng_map[meng_c];
    });
  }

  // 把「；」分隔的文本拆成数组
  function meng_split(meng_text) {
    return String(meng_text || '')
      .split(/[；;]/)
      .map((meng_item) => meng_item.trim())
      .filter((meng_item) => meng_item);
  }

  // 菜谱卡片（推荐区复用）
  function meng_cardHtml(meng_item) {
    return (
      '<a class="meng_card meng_recipe-card" href="detail.html?id=' + meng_item.meng_id + '">' +
      '<div class="meng_recipe-cover">' +
      '<img src="' + meng_img(meng_item.meng_cover) + '" alt="' + meng_escape(meng_item.meng_title) + '" />' +
      '<span class="meng_recipe-tag">' + meng_escape(meng_item.meng_category_name || '未分类') + '</span>' +
      '</div>' +
      '<div class="meng_recipe-body">' +
      '<div class="meng_recipe-title">' + meng_escape(meng_item.meng_title) + '</div>' +
      '<p class="meng_recipe-intro">' + meng_escape(meng_item.meng_intro) + '</p>' +
      '<div class="meng_recipe-meta">' +
      '<span>' + meng_icon('clock') + '准备 ' + meng_item.meng_prep_minutes + ' 分钟</span>' +
      '<span>' + meng_icon('clock') + '烹饪 ' + meng_item.meng_cook_minutes + ' 分钟</span>' +
      '<span>' + meng_escape(meng_item.meng_difficulty) + '</span>' +
      '<button class="meng_fav-btn" type="button" data-meng-fav="' + meng_item.meng_id + '">' +
      meng_icon('heart') + '<span>收藏</span></button>' +
      '</div>' +
      '</div>' +
      '</a>'
    );
  }

  // 评论列表渲染
  function meng_renderComments(meng_list) {
    const meng_box = document.getElementById('meng_comment_list');
    const meng_count = document.getElementById('meng_comment_count');
    if (!meng_box) return;
    if (meng_count) meng_count.textContent = '共 ' + meng_list.length + ' 条评论';

    if (!meng_list.length) {
      meng_box.innerHTML = '<div class="meng_empty">还没有评论，来分享你的第一手做法心得吧～</div>';
      return;
    }
    meng_box.innerHTML = meng_list
      .map(
        (meng_item) =>
          '<div class="meng_comment-item">' +
          '<img src="' + meng_img(meng_item.meng_avatar) + '" alt="' + meng_escape(meng_item.meng_nickname || '匿名用户') + '" />' +
          '<div>' +
          '<div><span class="meng_comment-name">' + meng_escape(meng_item.meng_nickname || '匿名用户') + '</span>' +
          '<span class="meng_comment-time">' + meng_formatDate(meng_item.meng_create_time, true) + '</span></div>' +
          '<div class="meng_comment-text">' + meng_escape(meng_item.meng_content) + '</div>' +
          '</div>' +
          '</div>'
      )
      .join('');
  }

  // 单独刷新评论（发表成功后调用）
  async function meng_loadComments() {
    const meng_json = await meng_api('/comment/list?recipeId=' + meng_id);
    console.log('[MENG] 评论列表响应', meng_json);
    if (meng_json.code === 0 && meng_json.data) {
      meng_renderComments(meng_json.data.meng_list || []);
    } else {
      console.error('[MENG] 评论列表加载失败', meng_json);
      meng_toast(meng_json.msg || '评论列表加载失败');
    }
  }

  function meng_bindCommentForm() {
    const meng_form = document.getElementById('meng_comment_form');
    const meng_input = document.getElementById('meng_comment_input');
    if (!meng_form || !meng_input) return;

    meng_form.addEventListener('submit', async (meng_event) => {
      meng_event.preventDefault();
      const meng_content = meng_input.value.trim();

      if (!meng_getToken()) {
        meng_toast('请先登录后再发表评论');
        location.href = 'login.html?redirect=' + encodeURIComponent('detail.html?id=' + meng_id);
        return;
      }
      if (meng_content.length < 2) {
        meng_toast('评论内容至少 2 个字符');
        return;
      }
      if (meng_content.length > 200) {
        meng_toast('评论内容不能超过 200 个字符');
        return;
      }

      const meng_btn = meng_form.querySelector('button[type="submit"]');
      meng_btn.disabled = true;
      const meng_json = await meng_api('/comment/add', {
        method: 'POST',
        body: JSON.stringify({ meng_recipe_id: meng_id, meng_content })
      });
      meng_btn.disabled = false;
      console.log('[MENG] 发表评论响应', meng_json);

      if (meng_json.code === 0) {
        meng_input.value = '';
        meng_toast('评论发表成功');
        meng_loadComments();
      } else if (meng_json.code !== 401) {
        console.error('[MENG] 发表评论失败', meng_json);
        meng_toast(meng_json.msg || '评论发表失败');
      }
    });
  }

  // 渲染整页详情
  function meng_renderDetail(meng_data) {
    const meng_recipe = meng_data.meng_recipe;
    const meng_ingredients = meng_split(meng_recipe.meng_ingredients);
    const meng_steps = meng_split(meng_recipe.meng_steps);
    const meng_isLogin = !!meng_getToken();

    meng_crumbCurrent.textContent = meng_recipe.meng_title;
    document.title = meng_recipe.meng_title + ' | 舌尖味道';

    meng_root.innerHTML =
      '<section class="meng_detail-top">' +
      '<div class="meng_detail-cover"><img src="' + meng_img(meng_recipe.meng_cover) + '" alt="' +
      meng_escape(meng_recipe.meng_title) + '" /></div>' +
      '<div>' +
      '<a class="meng_detail-cat" href="list.html?categoryId=' + meng_recipe.meng_category_id + '">' +
      meng_escape(meng_recipe.meng_category_name || '未分类') + '</a>' +
      '<h1 class="meng_detail-title">' + meng_escape(meng_recipe.meng_title) + '</h1>' +
      '<p class="meng_detail-intro">' + meng_escape(meng_recipe.meng_intro) + '</p>' +
      '<div class="meng_meta-row">' +
      '<div class="meng_meta-item">准备时长<strong>' + meng_recipe.meng_prep_minutes + ' 分钟</strong></div>' +
      '<div class="meng_meta-item">烹饪时长<strong>' + meng_recipe.meng_cook_minutes + ' 分钟</strong></div>' +
      '<div class="meng_meta-item">难度<strong>' + meng_escape(meng_recipe.meng_difficulty) + '</strong></div>' +
      '<div class="meng_meta-item">口味<strong>' + meng_escape(meng_recipe.meng_flavor) + '</strong></div>' +
      '<div class="meng_meta-item">收藏数<strong>' + Number(meng_recipe.meng_favorite_count || 0) + '</strong></div>' +
      '</div>' +
      '<div class="meng_detail-actions">' +
      '<button class="meng_fav-btn meng_fav-btn-lg" type="button" id="meng_detail_fav" data-meng-fav="' +
      meng_recipe.meng_id + '">' + meng_icon('heart') + '<span>收藏</span></button>' +
      '<a class="meng_btn meng_btn-ghost meng_btn-sm" href="list.html?categoryId=' +
      meng_recipe.meng_category_id + '">查看更多同类菜谱</a>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="meng_detail-block">' +
      '<h2 class="meng_block-title">' + meng_icon('plate') + '用料清单</h2>' +
      '<ul class="meng_ingredient-list">' +
      (meng_ingredients.length
        ? meng_ingredients.map((meng_item) => '<li>' + meng_escape(meng_item) + '</li>').join('')
        : '<li>暂无用料信息</li>') +
      '</ul>' +
      '</section>' +

      '<section class="meng_detail-block">' +
      '<h2 class="meng_block-title">' + meng_icon('pan') + '制作步骤</h2>' +
      '<ol class="meng_step-list">' +
      (meng_steps.length
        ? meng_steps.map((meng_item) => '<li>' + meng_escape(meng_item) + '</li>').join('')
        : '<li>暂无步骤信息</li>') +
      '</ol>' +
      '</section>' +

      '<section class="meng_detail-block">' +
      '<h2 class="meng_block-title">' + meng_icon('comment') + '评论区' +
      '<span class="meng_comment-head" id="meng_comment_count"></span></h2>' +
      '<div id="meng_comment_list"></div>' +
      '<form class="meng_comment-form" id="meng_comment_form">' +
      '<textarea class="meng_textarea" id="meng_comment_input" maxlength="200" placeholder="说说你的做法心得，2~200 字"></textarea>' +
      '<button class="meng_btn meng_comment-submit" type="submit">发表评论</button>' +
      '</form>' +
      (meng_isLogin
        ? ''
        : '<p class="meng_comment-guest">当前未登录，<a href="login.html?redirect=' +
          encodeURIComponent('detail.html?id=' + meng_id) + '">去登录</a> 后即可发表评论。</p>') +
      '</section>' +

      '<section class="meng_detail-block">' +
      '<h2 class="meng_block-title">' + meng_icon('star') + '相关推荐</h2>' +
      '<div class="meng_grid-3" id="meng_recommend_grid"></div>' +
      '</section>';

    meng_renderComments(meng_data.meng_comments || []);
    meng_bindCommentForm();

    const meng_recommendBox = document.getElementById('meng_recommend_grid');
    const meng_recommend = meng_data.meng_recommend || [];
    meng_recommendBox.innerHTML = meng_recommend.length
      ? meng_recommend.map(meng_cardHtml).join('')
      : '<div class="meng_empty">暂无同类推荐</div>';

    // 记录浏览历史
    meng_addView({
      meng_id: meng_recipe.meng_id,
      meng_title: meng_recipe.meng_title,
      meng_cover: meng_recipe.meng_cover
    });
  }

  // 收藏按钮事件代理：详情页大按钮 + 推荐卡片上的收藏按钮（阻止冒泡）
  meng_root.addEventListener('click', (meng_event) => {
    const meng_btn = meng_event.target.closest('.meng_fav-btn');
    if (!meng_btn) return;
    meng_event.preventDefault();
    meng_event.stopPropagation();
    meng_toggleFavorite(Number(meng_btn.getAttribute('data-meng-fav')), meng_btn);
  });

  async function meng_loadDetail() {
    meng_apiNote.textContent = '当前接口：' + location.origin + '/api/recipes/detail?id=' + (meng_id || '');

    if (!meng_id) {
      meng_stateBox.innerHTML = '<div class="meng_empty">缺少菜谱 id，请从列表页进入详情页。</div>';
      return;
    }

    meng_stateBox.innerHTML = '<div class="meng_loading">加载中…</div>';
    const meng_json = await meng_api('/recipes/detail?id=' + meng_id);
    console.log('[MENG] 菜谱详情响应', meng_json);

    if (meng_json.code !== 0 || !meng_json.data || !meng_json.data.meng_recipe) {
      console.error('[MENG] 菜谱详情加载失败', meng_json);
      meng_stateBox.innerHTML = '<div class="meng_empty">' + meng_escape(meng_json.msg || '菜谱不存在或已下架') + '</div>';
      return;
    }

    meng_stateBox.innerHTML = '';
    meng_renderDetail(meng_json.data);
  }

  meng_loadDetail();
})();
