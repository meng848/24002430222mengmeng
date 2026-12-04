/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台菜谱管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除
 */
(function () {
  function meng_admImg(meng_src) {
    if (!meng_src) return '../images/meng_recipe_1.svg';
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
  const meng_kwEl = document.getElementById('meng_recipe_kw');
  const meng_searchEl = document.getElementById('meng_recipe_search');
  const meng_addEl = document.getElementById('meng_recipe_add');
  const meng_bodyEl = document.getElementById('meng_recipe_body');
  const meng_pageEl = document.getElementById('meng_recipe_pagination');
  const meng_totalEl = document.getElementById('meng_recipe_total');

  const meng_modalEl = document.getElementById('meng_recipe_modal');
  const meng_modalTitleEl = document.getElementById('meng_recipe_modal_title');
  const meng_modalCloseEl = document.getElementById('meng_recipe_modal_close');
  const meng_cancelEl = document.getElementById('meng_recipe_cancel');
  const meng_saveEl = document.getElementById('meng_recipe_save');
  const meng_catSelectEl = document.getElementById('meng_recipe_f_category');

  const meng_f = {
    title: document.getElementById('meng_recipe_f_title'),
    cover: document.getElementById('meng_recipe_f_cover'),
    intro: document.getElementById('meng_recipe_f_intro'),
    ingredients: document.getElementById('meng_recipe_f_ingredients'),
    steps: document.getElementById('meng_recipe_f_steps'),
    prep: document.getElementById('meng_recipe_f_prep'),
    cook: document.getElementById('meng_recipe_f_cook'),
    difficulty: document.getElementById('meng_recipe_f_difficulty'),
    flavor: document.getElementById('meng_recipe_f_flavor'),
    status: document.getElementById('meng_recipe_f_status')
  };

  const meng_size = 8;
  let meng_page = 1;
  let meng_kw = '';
  let meng_editId = 0;

  // ---------- 分类下拉 ----------
  async function meng_loadCategories() {
    const meng_json = await meng_api('/categories/list');
    console.log('[MENG][admin] 分类下拉数据：', meng_json);
    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '分类数据加载失败');
      console.error('[MENG][admin] 分类数据加载失败：', meng_json.msg);
      return;
    }
    const meng_list = (meng_json.data && meng_json.data.meng_list) || [];
    meng_catSelectEl.innerHTML = meng_list
      .map((meng_item) => `<option value="${meng_item.meng_id}">${meng_admEsc(meng_item.meng_name)}</option>`)
      .join('');
  }

  // ---------- 列表 ----------
  async function meng_loadList() {
    meng_bodyEl.innerHTML = '<tr><td colspan="10"><div class="meng_loading">加载中…</div></td></tr>';
    const meng_url = '/admin/recipes?kw=' + encodeURIComponent(meng_kw) + '&page=' + meng_page + '&size=' + meng_size;
    const meng_json = await meng_api(meng_url);
    console.log('[MENG][admin] 菜谱列表接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_bodyEl.innerHTML = '<tr><td colspan="10"><div class="meng_empty">数据加载失败：' + meng_admEsc(meng_json.msg) + '</div></td></tr>';
      meng_totalEl.textContent = '共 0 条';
      meng_pageEl.innerHTML = '';
      meng_toast(meng_json.msg || '菜谱列表加载失败');
      console.error('[MENG][admin] 菜谱列表加载失败：', meng_json.msg);
      return;
    }

    const meng_data = meng_json.data || {};
    const meng_list = meng_data.meng_list || [];
    const meng_total = Number(meng_data.meng_total) || 0;
    meng_totalEl.textContent = '共 ' + meng_total + ' 条';
    meng_renderRows(meng_list);
    meng_renderPagination(meng_total);
  }

  function meng_renderRows(meng_list) {
    if (!meng_list.length) {
      meng_bodyEl.innerHTML = '<tr><td colspan="10"><div class="meng_empty">暂无菜谱数据</div></td></tr>';
      return;
    }
    meng_bodyEl.innerHTML = meng_list
      .map((meng_row) => {
        const meng_online = Number(meng_row.meng_status) === 1;
        const meng_duration = Number(meng_row.meng_prep_minutes || 0) + ' + ' + Number(meng_row.meng_cook_minutes || 0) + ' 分钟';
        return `<tr>
          <td><img src="${meng_admImg(meng_row.meng_cover)}" alt="${meng_admEsc(meng_row.meng_title)}" /></td>
          <td>${meng_admEsc(meng_row.meng_title)}</td>
          <td>${meng_admEsc(meng_row.meng_category_name || '未分类')}</td>
          <td style="white-space: nowrap;">${meng_duration}</td>
          <td>${meng_admEsc(meng_row.meng_difficulty)}</td>
          <td>${meng_admEsc(meng_row.meng_flavor)}</td>
          <td>${Number(meng_row.meng_favorite_count || 0)}</td>
          <td><span class="meng_badge${meng_online ? '' : ' meng_badge-off'}">${meng_online ? '上架' : '下架'}</span></td>
          <td style="white-space: nowrap;">${meng_formatDate(meng_row.meng_publish_time, true)}</td>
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

  // ---------- 弹窗 ----------
  function meng_fillForm(meng_recipe) {
    meng_f.title.value = meng_recipe.meng_title || '';
    meng_f.cover.value = meng_recipe.meng_cover || 'images/meng_recipe_1.svg';
    meng_f.intro.value = meng_recipe.meng_intro || '';
    meng_f.ingredients.value = meng_recipe.meng_ingredients || '';
    meng_f.steps.value = meng_recipe.meng_steps || '';
    meng_f.prep.value = meng_recipe.meng_prep_minutes === undefined ? 10 : meng_recipe.meng_prep_minutes;
    meng_f.cook.value = meng_recipe.meng_cook_minutes === undefined ? 15 : meng_recipe.meng_cook_minutes;
    meng_f.difficulty.value = meng_recipe.meng_difficulty || '简单';
    meng_f.flavor.value = meng_recipe.meng_flavor || '咸香';
    meng_f.status.value = String(Number(meng_recipe.meng_status) === 0 ? 0 : 1);

    const meng_categoryId = String(meng_recipe.meng_category_id || '');
    if (meng_categoryId && !meng_catSelectEl.querySelector('option[value="' + meng_categoryId + '"]')) {
      const meng_option = document.createElement('option');
      meng_option.value = meng_categoryId;
      meng_option.textContent = meng_recipe.meng_category_name || '分类 ' + meng_categoryId;
      meng_catSelectEl.appendChild(meng_option);
    }
    meng_catSelectEl.value = meng_categoryId;
  }

  async function meng_openModal(meng_recipeId) {
    meng_editId = meng_recipeId || 0;
    meng_modalTitleEl.textContent = meng_editId ? '编辑菜谱' : '新增菜谱';

    if (!meng_editId) {
      meng_fillForm({});
    } else {
      // 列表接口不含用料与步骤，编辑时读取详情补齐
      const meng_json = await meng_api('/recipes/detail?id=' + meng_editId);
      console.log('[MENG][admin] 菜谱详情返回：', meng_json);
      if (meng_json.code !== 0) {
        meng_toast(meng_json.msg || '菜谱详情加载失败');
        console.error('[MENG][admin] 菜谱详情加载失败：', meng_json.msg);
        return;
      }
      meng_fillForm(meng_json.data.meng_recipe || {});
    }

    meng_modalEl.classList.add('meng_show');
  }

  function meng_closeModal() {
    meng_modalEl.classList.remove('meng_show');
    meng_editId = 0;
  }

  async function meng_saveRecipe() {
    const meng_title = meng_f.title.value.trim();
    if (!meng_title) {
      meng_toast('请填写菜谱标题');
      meng_f.title.focus();
      return;
    }
    const meng_categoryId = Number(meng_catSelectEl.value);
    if (!meng_categoryId) {
      meng_toast('请选择所属分类');
      return;
    }

    const meng_payload = {
      meng_title,
      meng_category_id: meng_categoryId,
      meng_cover: meng_f.cover.value.trim() || 'images/meng_recipe_1.svg',
      meng_intro: meng_f.intro.value.trim(),
      meng_ingredients: meng_f.ingredients.value.trim(),
      meng_steps: meng_f.steps.value.trim(),
      meng_prep_minutes: Number(meng_f.prep.value) || 0,
      meng_cook_minutes: Number(meng_f.cook.value) || 0,
      meng_difficulty: meng_f.difficulty.value,
      meng_flavor: meng_f.flavor.value.trim() || '咸香',
      meng_status: Number(meng_f.status.value)
    };

    const meng_isEdit = Boolean(meng_editId);
    meng_saveEl.disabled = true;
    const meng_json = meng_isEdit
      ? await meng_api('/admin/recipes/' + meng_editId, { method: 'PUT', body: JSON.stringify(meng_payload) })
      : await meng_api('/admin/recipes/add', { method: 'POST', body: JSON.stringify(meng_payload) });
    meng_saveEl.disabled = false;
    console.log('[MENG][admin] 菜谱保存接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '保存失败');
      console.error('[MENG][admin] 菜谱保存失败：', meng_json.msg);
      return;
    }

    meng_closeModal();
    meng_toast(meng_isEdit ? '菜谱修改成功' : '菜谱新增成功');
    if (!meng_isEdit) meng_page = 1;
    meng_loadList();
  }

  async function meng_removeRecipe(meng_recipeId) {
    if (!window.confirm('确定删除该菜谱吗？删除后不可恢复。')) return;
    const meng_json = await meng_api('/admin/recipes/' + meng_recipeId, { method: 'DELETE' });
    console.log('[MENG][admin] 菜谱删除接口返回：', meng_json);
    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '删除失败');
      console.error('[MENG][admin] 菜谱删除失败：', meng_json.msg);
      return;
    }
    meng_toast('菜谱已删除');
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

  meng_addEl.addEventListener('click', () => meng_openModal(0));
  meng_modalCloseEl.addEventListener('click', meng_closeModal);
  meng_cancelEl.addEventListener('click', meng_closeModal);
  meng_saveEl.addEventListener('click', meng_saveRecipe);

  meng_modalEl.addEventListener('click', (meng_event) => {
    if (meng_event.target === meng_modalEl) meng_closeModal();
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
    const meng_recipeId = Number(meng_target.getAttribute('data-meng-id'));
    if (meng_target.getAttribute('data-meng-action') === 'edit') {
      meng_openModal(meng_recipeId);
    } else {
      meng_removeRecipe(meng_recipeId);
    }
  });

  // ---------- 初始化 ----------
  meng_loadCategories();
  meng_loadList();
})();
