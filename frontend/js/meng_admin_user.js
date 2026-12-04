/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台用户管理：列表 / 关键词搜索 / 分页 / 新增用户 / 编辑用户 / 删除用户
 */
(function () {
  function meng_admImg(meng_src) {
    if (!meng_src) return '../images/meng_avatar_1.svg';
    return /^https?:\/\//i.test(meng_src) ? meng_src : '../' + meng_src.replace(/^\.?\//, '');
  }

  function meng_admEsc(meng_text) {
    return String(meng_text === null || meng_text === undefined ? '' : meng_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------- 鉴权 ----------
  const meng_user = meng_getUser();
  if (!meng_getToken() || !meng_user || meng_user.meng_role !== 'admin') {
    location.href = 'login.html';
    return;
  }

  document.getElementById('meng_admin_nickname').textContent = meng_user.meng_nickname || meng_user.meng_username;
  document.getElementById('meng_admin_avatar').src = meng_admImg(meng_user.meng_avatar);

  const meng_logoutEl = document.getElementById('meng_admin_logout');
  meng_logoutEl.addEventListener('click', (meng_event) => {
    meng_event.preventDefault();
    meng_clearLogin();
    location.href = 'login.html';
  });

  // ---------- 元素 ----------
  const meng_kwEl = document.getElementById('meng_user_kw');
  const meng_searchEl = document.getElementById('meng_user_search');
  const meng_addEl = document.getElementById('meng_user_add');
  const meng_bodyEl = document.getElementById('meng_user_body');
  const meng_pageEl = document.getElementById('meng_user_pagination');
  const meng_totalEl = document.getElementById('meng_user_total');

  const meng_addModalEl = document.getElementById('meng_user_add_modal');
  const meng_addCloseEl = document.getElementById('meng_user_add_close');
  const meng_addCancelEl = document.getElementById('meng_user_add_cancel');
  const meng_addSaveEl = document.getElementById('meng_user_add_save');
  const meng_addF = {
    username: document.getElementById('meng_user_add_username'),
    nickname: document.getElementById('meng_user_add_nickname'),
    password: document.getElementById('meng_user_add_password'),
    phone: document.getElementById('meng_user_add_phone'),
    role: document.getElementById('meng_user_add_role')
  };

  const meng_editModalEl = document.getElementById('meng_user_edit_modal');
  const meng_editTitleEl = document.getElementById('meng_user_edit_title');
  const meng_editCloseEl = document.getElementById('meng_user_edit_close');
  const meng_editCancelEl = document.getElementById('meng_user_edit_cancel');
  const meng_editSaveEl = document.getElementById('meng_user_edit_save');
  const meng_editF = {
    nickname: document.getElementById('meng_user_edit_nickname'),
    phone: document.getElementById('meng_user_edit_phone'),
    role: document.getElementById('meng_user_edit_role'),
    password: document.getElementById('meng_user_edit_password')
  };

  const meng_size = 8;
  let meng_page = 1;
  let meng_kw = '';
  let meng_editId = 0;
  let meng_list = [];

  // ---------- 列表 ----------
  async function meng_loadList() {
    meng_bodyEl.innerHTML = '<tr><td colspan="7"><div class="meng_loading">加载中…</div></td></tr>';
    const meng_url = '/admin/users?kw=' + encodeURIComponent(meng_kw) + '&page=' + meng_page + '&size=' + meng_size;
    const meng_json = await meng_api(meng_url);
    console.log('[MENG][admin] 用户列表接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_bodyEl.innerHTML = '<tr><td colspan="7"><div class="meng_empty">数据加载失败：' + meng_admEsc(meng_json.msg) + '</div></td></tr>';
      meng_totalEl.textContent = '共 0 条';
      meng_pageEl.innerHTML = '';
      meng_toast(meng_json.msg || '用户列表加载失败');
      console.error('[MENG][admin] 用户列表加载失败：', meng_json.msg);
      return;
    }

    const meng_data = meng_json.data || {};
    meng_list = meng_data.meng_list || [];
    const meng_total = Number(meng_data.meng_total) || 0;
    meng_totalEl.textContent = '共 ' + meng_total + ' 条';
    meng_renderRows(meng_list);
    meng_renderPagination(meng_total);
  }

  function meng_renderRows(meng_rows) {
    if (!meng_rows.length) {
      meng_bodyEl.innerHTML = '<tr><td colspan="7"><div class="meng_empty">暂无用户数据</div></td></tr>';
      return;
    }
    meng_bodyEl.innerHTML = meng_rows
      .map((meng_row) => {
        const meng_isAdmin = meng_row.meng_role === 'admin';
        return `<tr>
          <td><img class="meng_avatar" src="${meng_admImg(meng_row.meng_avatar)}" alt="${meng_admEsc(meng_row.meng_nickname)}" /></td>
          <td>${meng_admEsc(meng_row.meng_username)}</td>
          <td>${meng_admEsc(meng_row.meng_nickname)}</td>
          <td>${meng_admEsc(meng_row.meng_phone || '—')}</td>
          <td><span class="meng_badge${meng_isAdmin ? '' : ' meng_badge-off'}">${meng_isAdmin ? '管理员' : '普通用户'}</span></td>
          <td style="white-space: nowrap;">${meng_formatDate(meng_row.meng_create_time, true)}</td>
          <td>
            <div class="meng_table-actions">
              <button type="button" data-meng-action="edit" data-meng-id="${meng_row.meng_id}">编辑</button>
              <button type="button" class="meng_danger" data-meng-action="remove" data-meng-id="${meng_row.meng_id}">删除</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');
  }

  function meng_renderPagination(meng_total) {
    const meng_pages = Math.max(1, Math.ceil(meng_total / meng_size));
    let meng_html = `<button type="button" data-meng-page="${meng_page - 1}"${meng_page <= 1 ? ' disabled' : ''}>上一页</button>`;
    for (let meng_i = 1; meng_i <= meng_pages; meng_i++) {
      meng_html += `<button type="button" data-meng-page="${meng_i}"${meng_i === meng_page ? ' class="meng_active"' : ''}>${meng_i}</button>`;
    }
    meng_html += `<button type="button" data-meng-page="${meng_page + 1}"${meng_page >= meng_pages ? ' disabled' : ''}>下一页</button>`;
    meng_html += `<span style="font-size: 13px; color: #6b5a4d;">第 ${meng_page} / ${meng_pages} 页</span>`;
    meng_pageEl.innerHTML = meng_html;
  }

  // ---------- 新增用户 ----------
  function meng_openAddModal() {
    meng_addF.username.value = '';
    meng_addF.nickname.value = '';
    meng_addF.password.value = '';
    meng_addF.phone.value = '';
    meng_addF.role.value = 'user';
    meng_addModalEl.classList.add('meng_show');
  }

  function meng_closeAddModal() {
    meng_addModalEl.classList.remove('meng_show');
  }

  async function meng_saveAdd() {
    const meng_username = meng_addF.username.value.trim();
    const meng_password = meng_addF.password.value.trim();
    const meng_nickname = meng_addF.nickname.value.trim();

    if (!/^[a-zA-Z][a-zA-Z0-9_]{2,15}$/.test(meng_username)) {
      meng_toast('用户名需字母开头，3-16 位字母数字下划线');
      meng_addF.username.focus();
      return;
    }
    if (meng_password.length < 6) {
      meng_toast('密码至少 6 位');
      meng_addF.password.focus();
      return;
    }

    meng_addSaveEl.disabled = true;
    const meng_json = await meng_api('/admin/users/add', {
      method: 'POST',
      body: JSON.stringify({
        meng_username,
        meng_nickname: meng_nickname || meng_username,
        meng_password,
        meng_phone: meng_addF.phone.value.trim(),
        meng_role: meng_addF.role.value
      })
    });
    meng_addSaveEl.disabled = false;
    console.log('[MENG][admin] 用户新增接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '新增用户失败');
      console.error('[MENG][admin] 用户新增失败：', meng_json.msg);
      return;
    }

    meng_closeAddModal();
    meng_toast('用户新增成功');
    meng_page = 1;
    meng_loadList();
  }

  // ---------- 编辑用户 ----------
  function meng_openEditModal(meng_row) {
    meng_editId = Number(meng_row.meng_id);
    meng_editTitleEl.textContent = '编辑用户：' + meng_row.meng_username;
    meng_editF.nickname.value = meng_row.meng_nickname || '';
    meng_editF.phone.value = meng_row.meng_phone || '';
    meng_editF.role.value = meng_row.meng_role === 'admin' ? 'admin' : 'user';
    meng_editF.password.value = '';
    meng_editModalEl.classList.add('meng_show');
  }

  function meng_closeEditModal() {
    meng_editModalEl.classList.remove('meng_show');
    meng_editId = 0;
  }

  async function meng_saveEdit() {
    const meng_nickname = meng_editF.nickname.value.trim();
    const meng_password = meng_editF.password.value.trim();

    if (!meng_nickname) {
      meng_toast('请填写昵称');
      meng_editF.nickname.focus();
      return;
    }
    if (meng_password && meng_password.length < 6) {
      meng_toast('新密码至少 6 位');
      meng_editF.password.focus();
      return;
    }

    meng_editSaveEl.disabled = true;
    const meng_json = await meng_api('/admin/users/' + meng_editId, {
      method: 'PUT',
      body: JSON.stringify({
        meng_nickname,
        meng_phone: meng_editF.phone.value.trim(),
        meng_role: meng_editF.role.value,
        meng_password
      })
    });
    meng_editSaveEl.disabled = false;
    console.log('[MENG][admin] 用户修改接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '修改用户失败');
      console.error('[MENG][admin] 用户修改失败：', meng_json.msg);
      return;
    }

    meng_closeEditModal();
    meng_toast('用户修改成功');
    meng_loadList();
  }

  // ---------- 删除用户 ----------
  async function meng_removeUser(meng_userId) {
    if (meng_userId === Number(meng_user.meng_id)) {
      meng_toast('不能删除当前登录账号');
      console.error('[MENG][admin] 删除用户被拦截：不能删除当前登录账号');
      return;
    }
    const meng_hit = meng_list.find((meng_row) => Number(meng_row.meng_id) === meng_userId);
    const meng_name = meng_hit ? meng_hit.meng_username : '该用户';
    if (!window.confirm('确定删除用户「' + meng_name + '」吗？删除后不可恢复。')) return;

    const meng_json = await meng_api('/admin/users/' + meng_userId, { method: 'DELETE' });
    console.log('[MENG][admin] 用户删除接口返回：', meng_json);
    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '删除失败');
      console.error('[MENG][admin] 用户删除失败：', meng_json.msg);
      return;
    }
    meng_toast('用户已删除');
    meng_loadList();
  }

  // ---------- 事件绑定 ----------
  meng_searchEl.addEventListener('click', () => {
    meng_kw = meng_kwEl.value.trim();
    meng_page = 1;
    meng_loadList();
  });

  meng_kwEl.addEventListener('keydown', (meng_event) => {
    if (meng_event.key === 'Enter') {
      meng_kw = meng_kwEl.value.trim();
      meng_page = 1;
      meng_loadList();
    }
  });

  meng_addEl.addEventListener('click', meng_openAddModal);
  meng_addCloseEl.addEventListener('click', meng_closeAddModal);
  meng_addCancelEl.addEventListener('click', meng_closeAddModal);
  meng_addSaveEl.addEventListener('click', meng_saveAdd);

  meng_editCloseEl.addEventListener('click', meng_closeEditModal);
  meng_editCancelEl.addEventListener('click', meng_closeEditModal);
  meng_editSaveEl.addEventListener('click', meng_saveEdit);

  meng_addModalEl.addEventListener('click', (meng_event) => {
    if (meng_event.target === meng_addModalEl) meng_closeAddModal();
  });
  meng_editModalEl.addEventListener('click', (meng_event) => {
    if (meng_event.target === meng_editModalEl) meng_closeEditModal();
  });

  meng_pageEl.addEventListener('click', (meng_event) => {
    const meng_target = meng_event.target.closest('button[data-meng-page]');
    if (!meng_target || meng_target.disabled) return;
    const meng_next = Number(meng_target.getAttribute('data-meng-page'));
    if (!meng_next || meng_next === meng_page) return;
    meng_page = meng_next;
    meng_loadList();
  });

  meng_bodyEl.addEventListener('click', (meng_event) => {
    const meng_target = meng_event.target.closest('button[data-meng-action]');
    if (!meng_target) return;
    const meng_userId = Number(meng_target.getAttribute('data-meng-id'));
    if (meng_target.getAttribute('data-meng-action') === 'edit') {
      const meng_hit = meng_list.find((meng_row) => Number(meng_row.meng_id) === meng_userId);
      if (meng_hit) meng_openEditModal(meng_hit);
    } else {
      meng_removeUser(meng_userId);
    }
  });

  // ---------- 初始化 ----------
  meng_loadList();
})();
