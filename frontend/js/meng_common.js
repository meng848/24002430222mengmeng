/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 全站公共脚本：接口请求封装、登录态、收藏、图标、滚动监听、提示
 */
(function (meng_window) {
  const meng_API_BASE = '/api';
  const meng_TOKEN_KEY = 'meng_token';
  const meng_USER_KEY = 'meng_user';
  const meng_HISTORY_KEY = 'meng_search_history';
  const meng_VIEW_KEY = 'meng_view_history';

  // 以 file:// 直接打开页面时接口请求会被浏览器拦截，提示改用后端服务地址
  if (location.protocol === 'file:') {
    console.error('[MENG] 当前以 file:// 方式打开，接口无法访问，请改用 http://localhost:222/index.html');
    document.addEventListener('DOMContentLoaded', () => {
      const meng_bar = document.createElement('div');
      meng_bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9999;padding:12px 16px;background:#c0392b;color:#fff;font-size:14px;text-align:center;';
      meng_bar.textContent = '当前通过本地文件（file://）打开，登录、数据等接口都无法访问，请访问 http://localhost:222/index.html';
      document.body.appendChild(meng_bar);
    });
  }

  // 统一 fetch 封装：自动携带 token，统一处理 401
  async function meng_api(meng_path, meng_options = {}) {
    const meng_url = meng_path.startsWith('http') ? meng_path : meng_API_BASE + meng_path;
    const meng_headers = { ...(meng_options.headers || {}) };
    if (meng_options.body && !meng_headers['Content-Type']) {
      meng_headers['Content-Type'] = 'application/json';
    }
    const meng_token = meng_getToken();
    if (meng_token) meng_headers.Authorization = 'Bearer ' + meng_token;

    try {
      const meng_res = await fetch(meng_url, { ...meng_options, headers: meng_headers });
      const meng_json = await meng_res.json();
      console.log('[MENG] 接口响应', meng_url, meng_json);
      if (meng_json.code === 401) {
        meng_clearLogin();
        if (!location.pathname.includes('login.html')) {
          location.href = 'login.html?redirect=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
        }
      }
      return meng_json;
    } catch (meng_err) {
      console.error('[MENG] 接口请求失败', meng_url, meng_err);
      return { code: -1, msg: '网络请求失败：' + meng_err.message, data: null };
    }
  }

  function meng_getToken() {
    return localStorage.getItem(meng_TOKEN_KEY) || '';
  }

  function meng_getUser() {
    try {
      return JSON.parse(localStorage.getItem(meng_USER_KEY) || 'null');
    } catch (meng_err) {
      return null;
    }
  }

  function meng_setLogin(meng_token, meng_user) {
    localStorage.setItem(meng_TOKEN_KEY, meng_token);
    localStorage.setItem(meng_USER_KEY, JSON.stringify(meng_user));
  }

  function meng_clearLogin() {
    localStorage.removeItem(meng_TOKEN_KEY);
    localStorage.removeItem(meng_USER_KEY);
  }

  function meng_logout() {
    meng_clearLogin();
    location.href = 'index.html';
  }

  // 图标：引用本地 SVG sprite
  function meng_icon(meng_name, meng_class) {
    return `<svg class="meng_icon ${meng_class || ''}" aria-hidden="true"><use href="images/meng_icons.svg#meng_icon_${meng_name}"></use></svg>`;
  }

  // 生成接口地址（页面展示用）
  function meng_apiUrl(meng_path) {
    return location.origin + meng_API_BASE + meng_path;
  }

  function meng_formatDate(meng_value, meng_withTime) {
    if (!meng_value) return '';
    const meng_d = new Date(meng_value);
    const meng_pad = (meng_n) => String(meng_n).padStart(2, '0');
    const meng_date = `${meng_d.getFullYear()}-${meng_pad(meng_d.getMonth() + 1)}-${meng_pad(meng_d.getDate())}`;
    return meng_withTime ? `${meng_date} ${meng_pad(meng_d.getHours())}:${meng_pad(meng_d.getMinutes())}` : meng_date;
  }

  // 图片地址（数据库存相对路径）
  function meng_img(meng_src) {
    if (!meng_src) return 'images/meng_recipe_1.jpg';
    return /^https?:\/\//i.test(meng_src) ? meng_src : meng_src.replace(/^\.?\//, '');
  }

  // 收藏 / 取消收藏（未登录跳登录页）
  async function meng_toggleFavorite(meng_recipeId, meng_btn) {
    if (!meng_getToken()) {
      location.href = 'login.html?redirect=' + encodeURIComponent('detail.html?id=' + meng_recipeId);
      return;
    }
    const meng_isFaved = meng_btn.classList.contains('meng_faved');
    const meng_json = meng_isFaved
      ? await meng_api('/user/favorite?recipeId=' + meng_recipeId, { method: 'DELETE' })
      : await meng_api('/user/favorite', { method: 'POST', body: JSON.stringify({ meng_recipe_id: meng_recipeId }) });

    if (meng_json.code === 0) {
      meng_btn.classList.toggle('meng_faved', !meng_isFaved);
      meng_btn.innerHTML = meng_icon('heart') + '<span>' + (!meng_isFaved ? '已收藏' : '收藏') + '</span>';
      meng_toast(meng_isFaved ? '已取消收藏' : '收藏成功');
    } else if (meng_json.code !== 401) {
      meng_toast(meng_json.msg || '操作失败');
    }
  }

  // 轻提示
  function meng_toast(meng_text) {
    let meng_box = document.getElementById('meng_toast');
    if (!meng_box) {
      meng_box = document.createElement('div');
      meng_box.id = 'meng_toast';
      meng_box.style.cssText =
        'position:fixed;left:50%;top:88px;transform:translateX(-50%);padding:10px 22px;border-radius:999px;' +
        'background:rgba(58,45,36,0.9);color:#fff;font-size:13.5px;z-index:200;opacity:0;transition:opacity .25s ease;';
      document.body.appendChild(meng_box);
    }
    meng_box.textContent = meng_text;
    meng_box.style.opacity = '1';
    clearTimeout(meng_box.meng_timer);
    meng_box.meng_timer = setTimeout(() => {
      meng_box.style.opacity = '0';
    }, 1800);
  }

  // 搜索历史（localStorage）
  function meng_addHistory(meng_kw) {
    if (!meng_kw) return;
    const meng_list = meng_getHistory().filter((meng_item) => meng_item !== meng_kw);
    meng_list.unshift(meng_kw);
    localStorage.setItem(meng_HISTORY_KEY, JSON.stringify(meng_list.slice(0, 8)));
  }

  function meng_getHistory() {
    try {
      return JSON.parse(localStorage.getItem(meng_HISTORY_KEY) || '[]');
    } catch (meng_err) {
      return [];
    }
  }

  // 浏览历史
  function meng_addView(meng_item) {
    const meng_list = meng_getView().filter((meng_row) => meng_row.meng_id !== meng_item.meng_id);
    meng_list.unshift(meng_item);
    localStorage.setItem(meng_VIEW_KEY, JSON.stringify(meng_list.slice(0, 10)));
  }

  function meng_getView() {
    try {
      return JSON.parse(localStorage.getItem(meng_VIEW_KEY) || '[]');
    } catch (meng_err) {
      return [];
    }
  }

  // 页头：登录态渲染 + 吸顶阴影 + 回到顶部
  function meng_initHeader() {
    const meng_user = meng_getUser();
    const meng_slot = document.getElementById('meng_header_user');
    if (meng_slot) {
      meng_slot.innerHTML = meng_user
        ? `<a class="meng_header-user" href="profile.html"><img class="meng_avatar" src="${meng_img(meng_user.meng_avatar)}" alt="头像" /><span>${meng_user.meng_nickname}</span></a>`
        : '<a class="meng_btn meng_btn-sm meng_btn-ghost" href="login.html">登录 / 注册</a>';
    }

    const meng_header = document.querySelector('.meng_header');
    if (meng_header) {
      window.addEventListener('scroll', () => {
        meng_header.classList.toggle('meng_header-scrolled', window.scrollY > 20);
      });
    }

    const meng_backtop = document.createElement('button');
    meng_backtop.className = 'meng_backtop';
    meng_backtop.innerHTML = '↑';
    meng_backtop.title = '回到顶部';
    document.body.appendChild(meng_backtop);
    meng_backtop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', () => {
      meng_backtop.classList.toggle('meng_show', window.scrollY > 400);
    });
  }

  // 页头搜索框回车搜索
  function meng_initHeaderSearch() {
    const meng_form = document.getElementById('meng_header_search');
    if (!meng_form) return;
    meng_form.addEventListener('submit', (meng_event) => {
      meng_event.preventDefault();
      const meng_kw = meng_form.querySelector('input').value.trim();
      if (!meng_kw) return;
      meng_addHistory(meng_kw);
      location.href = 'search.html?kw=' + encodeURIComponent(meng_kw);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    meng_initHeader();
    meng_initHeaderSearch();
  });

  meng_window.meng_api = meng_api;
  meng_window.meng_getToken = meng_getToken;
  meng_window.meng_getUser = meng_getUser;
  meng_window.meng_setLogin = meng_setLogin;
  meng_window.meng_clearLogin = meng_clearLogin;
  meng_window.meng_logout = meng_logout;
  meng_window.meng_icon = meng_icon;
  meng_window.meng_apiUrl = meng_apiUrl;
  meng_window.meng_formatDate = meng_formatDate;
  meng_window.meng_img = meng_img;
  meng_window.meng_toggleFavorite = meng_toggleFavorite;
  meng_window.meng_toast = meng_toast;
  meng_window.meng_addHistory = meng_addHistory;
  meng_window.meng_getHistory = meng_getHistory;
  meng_window.meng_addView = meng_addView;
  meng_window.meng_getView = meng_getView;
})(window);
