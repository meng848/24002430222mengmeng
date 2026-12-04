/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台分类管理：列表（前端名称过滤 + 前端分页）/ 新增 / 编辑 / 删除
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
  const meng_kwEl = document.getElementById('meng_category_kw');
  const meng_searchEl = document.getElementById('meng_category_search');
  const meng_addEl = document.getElementById('meng_category_add');
  const meng_bodyEl = document.getElementById('meng_category_body');
  const meng_pageEl = document.getElementById('meng_category_pagination');
  const meng_totalEl = document.getElementById('meng_category_total');

  const meng_modalEl = document.getElementById('meng_category_modal');
  const meng_modalTitleEl = document.getElementById('meng_category_modal_title');
  const meng_modalCloseEl = document.getElementById('meng_category_modal_close');
  const meng_cancelEl = document.getElementById('meng_category_cancel');
  const meng_saveEl = document.getElementById('meng_category_save');

  const meng_f = {
    name: document.getElementById('meng_category_f_name'),
    icon: document.getElementById('meng_category_f_icon'),
    desc: document.getElementById('meng_category_f_desc'),
    sort: document.getElementById('meng_category_f_sort')
  };

  const meng_size = 8;
  let meng_page = 1;
  let meng_kw = '';
  let meng_editId = 0;
  let meng_all = [];
  let meng_view = [];

  // ---------- 列表 ----------
  async function meng_loadList() {
    meng_bodyEl.innerHTML = '<tr><td colspan="6"><div class="meng_loading">加载中…</div></td></tr>';
    const meng_json = await meng_api('/admin/categories');
    console.log('[MENG][admin] 分类列表接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_bodyEl.innerHTML = '<tr><td colspan="6"><div class="meng_empty">数据加载失败：' + meng_admEsc(meng_json.msg) + '</div></td></tr>';
      meng_totalEl.textContent = '共 0 条';
      meng_pageEl.innerHTML = '';
      meng_toast(meng_json.msg || '分类列表加载失败');
      console.error('[MENG][admin] 分类列表加载失败：', meng_json.msg);
      return;
    }

    meng_all = (meng_json.data && meng_json.data.meng_list) || [];
    meng_applyFilter();
  }

  function meng_applyFilter() {
    const meng_keyword = meng_kw.toLowerCase();
    meng_view = meng_keyword
      ? meng_all.filter((meng_item) => String(meng_item.meng_name || '').toLowerCase().includes(meng_keyword))
      : meng_all.slice();

    const meng_pages = Math.max(1, Math.ceil(meng_view.length / meng_size));
    if (meng_page > meng_pages) meng_page = meng_pages;

    meng_totalEl.textContent = '共 ' + meng_view.length + ' 条';
    const meng_start = (meng_page - 1) * meng_size;
    meng_renderRows(meng_view.slice(meng_start, meng_start + meng_size));
    meng_renderPagination(meng_view.length);
  }

  function meng_renderRows(meng_list) {
    if (!meng_list.length) {
      meng_bodyEl.innerHTML = '<tr><td colspan="6"><div class="meng_empty">暂无分类数据</div></td></tr>';
      return;
    }
    meng_bodyEl.innerHTML = meng_list
      .map((meng_row) => `<tr>
        <td>${meng_admEsc(meng_row.meng_name)}</td>
        <td><span class="meng_badge">${meng_admEsc(meng_row.meng_icon)}</span></td>
        <td>${meng_admEsc(meng_row.meng_desc)}</td>
        <td>${Number(meng_row.meng_sort || 0)}</td>
        <td>${Number(meng_row.meng_recipe_count || 0)}</td>
        <td>
          <div class="meng_table-actions">
            <button type="button" data-meng-action="edit" data-meng-id="${meng_row.meng_id}">编辑</button>
            <button type="button" class="meng_danger" data-meng-action="remove" data-meng-id="${meng_row.meng_id}">删除</button>
          </div>
        </td>
      </tr>`)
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

  // ---------- 弹窗 ----------
  function meng_openModal(meng_row) {
    meng_editId = meng_row ? Number(meng_row.meng_id) : 0;
    meng_modalTitleEl.textContent = meng_editId ? '编辑分类' : '新增分类';
    meng_f.name.value = meng_row ? meng_row.meng_name || '' : '';
    meng_f.icon.value = meng_row ? meng_row.meng_icon || '' : 'meng_icon_home';
    meng_f.desc.value = meng_row ? meng_row.meng_desc || '' : '';
    meng_f.sort.value = meng_row ? Number(meng_row.meng_sort || 0) : meng_all.length + 1;
    meng_modalEl.classList.add('meng_show');
  }

  function meng_closeModal() {
    meng_modalEl.classList.remove('meng_show');
    meng_editId = 0;
  }

  async function meng_saveCategory() {
    const meng_name = meng_f.name.value.trim();
    if (!meng_name) {
      meng_toast('请填写分类名称');
      meng_f.name.focus();
      return;
    }

    const meng_payload = {
      meng_name,
      meng_icon: meng_f.icon.value.trim() || 'meng_icon_home',
      meng_desc: meng_f.desc.value.trim(),
      meng_sort: Number(meng_f.sort.value) || 0
    };

    const meng_isEdit = Boolean(meng_editId);
    meng_saveEl.disabled = true;
    const meng_json = meng_isEdit
      ? await meng_api('/admin/categories/' + meng_editId, { method: 'PUT', body: JSON.stringify(meng_payload) })
      : await meng_api('/admin/categories/add', { method: 'POST', body: JSON.stringify(meng_payload) });
    meng_saveEl.disabled = false;
    console.log('[MENG][admin] 分类保存接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '保存失败');
      console.error('[MENG][admin] 分类保存失败：', meng_json.msg);
      return;
    }

    meng_closeModal();
    meng_toast(meng_isEdit ? '分类修改成功' : '分类新增成功');
    if (!meng_isEdit) meng_page = 1;
    meng_loadList();
  }

  async function meng_removeCategory(meng_categoryId) {
    const meng_hit = meng_all.find((meng_item) => Number(meng_item.meng_id) === meng_categoryId);
    const meng_name = meng_hit ? meng_hit.meng_name : '该分类';
    if (!window.confirm('确定删除分类「' + meng_name + '」吗？删除后不可恢复。')) return;

    const meng_json = await meng_api('/admin/categories/' + meng_categoryId, { method: 'DELETE' });
    console.log('[MENG][admin] 分类删除接口返回：', meng_json);
    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '删除失败');
      console.error('[MENG][admin] 分类删除失败：', meng_json.msg);
      return;
    }
    meng_toast('分类已删除');
    meng_loadList();
  }

  // ---------- 事件绑定 ----------
  meng_searchEl.addEventListener('click', () => {
    meng_kw = meng_kwEl.value.trim();
    meng_page = 1;
    meng_applyFilter();
  });

  meng_kwEl.addEventListener('keydown', (meng_event) => {
    if (meng_event.key === 'Enter') {
      meng_kw = meng_kwEl.value.trim();
      meng_page = 1;
      meng_applyFilter();
    }
  });

  meng_addEl.addEventListener('click', () => meng_openModal(null));
  meng_modalCloseEl.addEventListener('click', meng_closeModal);
  meng_cancelEl.addEventListener('click', meng_closeModal);
  meng_saveEl.addEventListener('click', meng_saveCategory);

  meng_modalEl.addEventListener('click', (meng_event) => {
    if (meng_event.target === meng_modalEl) meng_closeModal();
  });

  meng_pageEl.addEventListener('click', (meng_event) => {
    const meng_target = meng_event.target.closest('button[data-meng-page]');
    if (!meng_target || meng_target.disabled) return;
    const meng_next = Number(meng_target.getAttribute('data-meng-page'));
    if (!meng_next || meng_next === meng_page) return;
    meng_page = meng_next;
    meng_applyFilter();
  });

  meng_bodyEl.addEventListener('click', (meng_event) => {
    const meng_target = meng_event.target.closest('button[data-meng-action]');
    if (!meng_target) return;
    const meng_categoryId = Number(meng_target.getAttribute('data-meng-id'));
    if (meng_target.getAttribute('data-meng-action') === 'edit') {
      const meng_hit = meng_all.find((meng_item) => Number(meng_item.meng_id) === meng_categoryId);
      if (meng_hit) meng_openModal(meng_hit);
    } else {
      meng_removeCategory(meng_categoryId);
    }
  });

  // ---------- 初始化 ----------
  meng_loadList();
})();
