/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 个人中心逻辑：登录态判断、个人资料、我的收藏、浏览历史、管理端入口
 */
(function () {
  const meng_guestBox = document.getElementById('meng_profile_guest');
  const meng_mainBox = document.getElementById('meng_profile_main');
  let meng_favCount = 0;

  function meng_escapeHtml(meng_value) {
    return String(meng_value == null ? '' : meng_value).replace(/[&<>"']/g, (meng_char) => {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[meng_char];
    });
  }

  function meng_setText(meng_id, meng_text) {
    const meng_el = document.getElementById(meng_id);
    if (meng_el) meng_el.textContent = meng_text;
  }

  function meng_roleText(meng_role) {
    return meng_role === 'admin' ? '管理员' : '普通用户';
  }

  // 顶部统计与信息表格同步
  function meng_syncCounts() {
    meng_setText('meng_stat_fav', String(meng_favCount));
    meng_setText('meng_stat_view', String(meng_getView().length));
    meng_setText('meng_fav_count', meng_favCount + ' 道');
    meng_setText('meng_info_fav', meng_favCount + ' 道');
  }

  // 页头资料区 + 个人资料表格
  function meng_fillUser(meng_user) {
    const meng_nickname = meng_user.meng_nickname || meng_user.meng_username || '舌尖用户';
    meng_setText('meng_profile_nickname', meng_nickname);
    meng_setText('meng_profile_username', meng_user.meng_username || '-');
    meng_setText('meng_profile_join', meng_formatDate(meng_user.meng_create_time) || '-');
    meng_setText('meng_profile_role', '角色：' + meng_roleText(meng_user.meng_role));
    meng_setText('meng_info_nickname', meng_nickname);
    meng_setText('meng_info_username', meng_user.meng_username || '-');
    meng_setText('meng_info_phone', meng_user.meng_phone || '未填写');
    meng_setText('meng_info_role', meng_roleText(meng_user.meng_role));
    meng_setText('meng_info_time', meng_formatDate(meng_user.meng_create_time) || '-');
    meng_setText('meng_notice_role', meng_roleText(meng_user.meng_role));

    const meng_avatar = document.getElementById('meng_profile_avatar');
    if (meng_avatar) meng_avatar.src = meng_img(meng_user.meng_avatar);
  }

  // 管理端入口：仅管理员可点击
  function meng_initAdminEntry(meng_isAdmin) {
    ['meng_menu_admin', 'meng_notice_admin'].forEach((meng_id) => {
      const meng_link = document.getElementById(meng_id);
      if (!meng_link || meng_link.dataset.mengBound === '1') return;
      meng_link.dataset.mengBound = '1';
      if (!meng_isAdmin) {
        meng_link.style.opacity = '0.65';
        meng_link.style.cursor = 'not-allowed';
        meng_link.addEventListener('click', (meng_event) => {
          meng_event.preventDefault();
          meng_toast('需要管理员账号');
        });
      } else {
        meng_link.title = '进入管理端首页（当前账号为管理员）';
      }
    });
  }

  // GET /api/user/info
  async function meng_loadInfo() {
    const meng_json = await meng_api('/user/info');
    if (meng_json.code !== 0 || !meng_json.data) {
      console.error('[MENG][profile] 用户信息加载失败', meng_json);
      meng_toast(meng_json.msg || '用户信息加载失败');
      return;
    }
    meng_favCount = Number(meng_json.data.meng_favorite_count) || 0;
    meng_fillUser(meng_json.data.meng_user || {});
    meng_initAdminEntry((meng_json.data.meng_user || {}).meng_role === 'admin');
    meng_syncCounts();
  }

  // GET /api/user/favorites + DELETE /api/user/favorite
  async function meng_loadFavorites() {
    const meng_box = document.getElementById('meng_fav_box');
    const meng_json = await meng_api('/user/favorites');
    if (meng_json.code !== 0 || !meng_json.data) {
      console.error('[MENG][profile] 收藏加载失败', meng_json);
      meng_box.innerHTML = '<div class="meng_empty">收藏加载失败：' + meng_escapeHtml(meng_json.msg || '请稍后重试') + '</div>';
      return;
    }

    const meng_list = meng_json.data.meng_list || [];
    meng_favCount = Number(meng_json.data.meng_total) || meng_list.length;
    meng_syncCounts();

    if (!meng_list.length) {
      meng_box.innerHTML = '<div class="meng_empty">还没有收藏任何菜谱，去<a href="list.html" style="color:#e85d3a;">全部菜谱</a>逛逛吧。</div>';
      return;
    }

    meng_box.innerHTML =
      '<ul class="meng_fav-list">' +
      meng_list
        .map((meng_item) => {
          const meng_minutes = (Number(meng_item.meng_prep_minutes) || 0) + (Number(meng_item.meng_cook_minutes) || 0);
          return (
            '<li data-meng-id="' + meng_item.meng_id + '" style="cursor:pointer;">' +
            '<img src="' + meng_img(meng_item.meng_cover) + '" alt="' + meng_escapeHtml(meng_item.meng_title) + '" />' +
            '<div style="flex:1;min-width:0;">' +
            '<div style="font-weight:600;font-size:15px;">' + meng_escapeHtml(meng_item.meng_title) + '</div>' +
            '<div class="meng_recipe-meta">' +
            '<span>' + meng_icon('star') + '难度：' + meng_escapeHtml(meng_item.meng_difficulty || '简单') + '</span>' +
            '<span>' + meng_icon('clock') + '时长：' + meng_minutes + ' 分钟</span>' +
            '<span>' + meng_icon('heart') + (Number(meng_item.meng_favorite_count) || 0) + ' 人收藏</span>' +
            '</div>' +
            '</div>' +
            '<button class="meng_fav-btn meng_faved" type="button" data-meng-remove="' + meng_item.meng_id + '">' +
            meng_icon('heart') + '<span>取消收藏</span>' +
            '</button>' +
            '</li>'
          );
        })
        .join('') +
      '</ul>';

    meng_box.addEventListener('click', async (meng_event) => {
      const meng_removeBtn = meng_event.target.closest('[data-meng-remove]');
      if (meng_removeBtn) {
        meng_event.preventDefault();
        meng_event.stopPropagation();
        const meng_id = meng_removeBtn.getAttribute('data-meng-remove');
        const meng_li = meng_removeBtn.closest('li');
        meng_removeBtn.disabled = true;
        const meng_del = await meng_api('/user/favorite?recipeId=' + meng_id, { method: 'DELETE' });
        if (meng_del.code === 0) {
          meng_li.remove();
          meng_favCount = Math.max(0, meng_favCount - 1);
          meng_syncCounts();
          meng_toast('已取消收藏');
          if (!meng_box.querySelector('li')) {
            meng_box.innerHTML = '<div class="meng_empty">还没有收藏任何菜谱，去<a href="list.html" style="color:#e85d3a;">全部菜谱</a>逛逛吧。</div>';
          }
        } else if (meng_del.code !== 401) {
          meng_removeBtn.disabled = false;
          meng_toast(meng_del.msg || '取消收藏失败');
        }
        return;
      }

      const meng_li = meng_event.target.closest('li[data-meng-id]');
      if (meng_li) location.href = 'detail.html?id=' + meng_li.getAttribute('data-meng-id');
    });
  }

  // 浏览历史（meng_getView 本地记录）
  function meng_renderHistory() {
    const meng_box = document.getElementById('meng_view_box');
    const meng_list = meng_getView();
    if (!meng_list.length) {
      meng_box.innerHTML = '<div class="meng_empty">还没有浏览记录，去<a href="list.html" style="color:#e85d3a;">全部菜谱</a>看看今天做什么。</div>';
      return;
    }

    meng_box.innerHTML =
      '<ul class="meng_history-list">' +
      meng_list
        .map((meng_item) => {
          const meng_id = meng_item.meng_id || meng_item.id;
          const meng_title = meng_item.meng_title || meng_item.title || '菜谱详情';
          const meng_cover = meng_item.meng_cover || meng_item.cover || '';
          return (
            '<li data-meng-id="' + meng_escapeHtml(meng_id) + '" style="cursor:pointer;">' +
            '<img src="' + meng_img(meng_cover) + '" alt="' + meng_escapeHtml(meng_title) + '" />' +
            '<div style="flex:1;min-width:0;">' +
            '<div style="font-weight:600;font-size:15px;">' + meng_escapeHtml(meng_title) + '</div>' +
            '<div style="font-size:12.5px;color:var(--meng-brown-light);">最近浏览 · 点击继续查看详情</div>' +
            '</div>' +
            '<span style="font-size:12.5px;color:#9c8a7b;">' + meng_escapeHtml(meng_item.meng_time || '') + '</span>' +
            '</li>'
          );
        })
        .join('') +
      '</ul>';

    meng_box.addEventListener('click', (meng_event) => {
      const meng_li = meng_event.target.closest('li[data-meng-id]');
      if (meng_li) location.href = 'detail.html?id=' + meng_li.getAttribute('data-meng-id');
    });
  }

  // 侧边菜单：锚点平滑滚动 + 退出登录
  function meng_initMenu() {
    document.querySelectorAll('.meng_side-menu a[data-meng-target]').forEach((meng_link) => {
      meng_link.addEventListener('click', (meng_event) => {
        meng_event.preventDefault();
        document.querySelectorAll('.meng_side-menu a').forEach((meng_item) => meng_item.classList.remove('meng_active'));
        meng_link.classList.add('meng_active');
        const meng_target = document.getElementById(meng_link.getAttribute('data-meng-target'));
        if (meng_target) meng_target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const meng_logoutMenu = document.getElementById('meng_menu_logout');
    if (meng_logoutMenu) {
      meng_logoutMenu.addEventListener('click', (meng_event) => {
        meng_event.preventDefault();
        meng_logout();
      });
    }

    const meng_logoutBtn = document.getElementById('meng_logout_btn');
    if (meng_logoutBtn) {
      meng_logoutBtn.addEventListener('click', () => meng_logout());
    }
  }

  function meng_init() {
    // 未登录：仅展示「请先登录」面板，页面不报错
    if (!meng_getToken()) {
      meng_guestBox.hidden = false;
      meng_mainBox.hidden = true;
      return;
    }

    meng_guestBox.hidden = true;
    meng_mainBox.hidden = false;

    const meng_cachedUser = meng_getUser() || {};
    meng_fillUser(meng_cachedUser);
    meng_renderHistory();
    meng_syncCounts();
    meng_initMenu();

    meng_loadInfo();
    meng_loadFavorites();
  }

  meng_init();
})();
