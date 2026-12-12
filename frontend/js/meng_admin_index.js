/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 后台仪表盘：统计卡片 + 各分类菜谱柱状图 + 近 7 天新增菜谱折线图 + 分类菜谱占比环形图 + 最新菜谱列表
 */
(function () {
  function meng_admImg(meng_src, meng_fallback) {
    if (!meng_src) return meng_fallback;
    return /^https?:\/\//i.test(meng_src) ? meng_src : '../' + meng_src.replace(/^\.?\//, '');
  }

  // ---------- 鉴权 ----------
  const meng_user = meng_getUser();
  if (!meng_getToken() || !meng_user || meng_user.meng_role !== 'admin') {
    location.href = 'login.html';
    return;
  }

  // 顶部账号信息
  const meng_nickEl = document.getElementById('meng_admin_nickname');
  const meng_avatarEl = document.getElementById('meng_admin_avatar');
  if (meng_nickEl) meng_nickEl.textContent = meng_user.meng_nickname || meng_user.meng_username;
  if (meng_avatarEl) meng_avatarEl.src = meng_admImg(meng_user.meng_avatar, '../images/meng_avatar_1.svg');

  // 退出登录
  const meng_logoutEl = document.getElementById('meng_admin_logout');
  if (meng_logoutEl) {
    meng_logoutEl.addEventListener('click', (meng_event) => {
      meng_event.preventDefault();
      meng_clearLogin();
      location.href = 'login.html';
    });
  }

  // ---------- 图表初始化（本地 ECharts） ----------
  if (typeof echarts === 'undefined') {
    console.error('[MENG][admin] ECharts 未加载，请检查 ../js/vendor/echarts.min.js');
    meng_toast('图表库加载失败');
    return;
  }

  const meng_chartCategory = echarts.init(document.getElementById('meng_chart_category'));
  const meng_chartRecent = echarts.init(document.getElementById('meng_chart_recent'));
  const meng_chartDonut = echarts.init(document.getElementById('meng_chart_donut'));

  window.addEventListener('resize', () => {
    meng_chartCategory.resize();
    meng_chartRecent.resize();
    meng_chartDonut.resize();
  });

  // 环形图 / 最新菜谱色块配色（橙、绿、蓝、紫、青、黄、红、棕）
  const meng_DASH_COLORS = ['#ff6b1a', '#22b573', '#2f6fdb', '#7b5cf0', '#13b5b1', '#f2b00f', '#e5342c', '#8b5e3c'];

  const meng_AXIS_LABEL = { color: '#8a8a8a', fontSize: 11 };
  const meng_SPLIT_LINE = { lineStyle: { color: '#f2f2f2' } };

  // ① 各分类菜谱数量（柱状图，橙红渐变）
  const meng_catBarOption = (meng_items) => ({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 34, right: 8, top: 18, bottom: 44 },
    xAxis: {
      type: 'category',
      data: meng_items.map((meng_item) => meng_item.meng_name),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#ececec' } },
      axisLabel: {
        color: '#8a8a8a',
        fontSize: 10,
        interval: 0,
        rotate: 45,
        margin: 6,
        formatter: (meng_value) => (meng_value && meng_value.length > 5 ? meng_value.slice(0, 5) + '…' : meng_value)
      }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: meng_AXIS_LABEL,
      splitLine: meng_SPLIT_LINE
    },
    series: [
      {
        name: '菜谱数量',
        type: 'bar',
        barMaxWidth: 26,
        data: meng_items.map((meng_item) => Number(meng_item.meng_count) || 0),
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#ff9a4d' },
            { offset: 1, color: '#ff4d1a' }
          ])
        }
      }
    ]
  });

  // ② 近 7 天新增菜谱（绿色折线 + 浅绿渐变面积）
  const meng_recentLineOption = (meng_items) => ({
    tooltip: { trigger: 'axis' },
    grid: { left: 38, right: 14, top: 18, bottom: 26 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: meng_items.map((meng_item) => meng_item.meng_date),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#ececec' } },
      axisLabel: meng_AXIS_LABEL
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: meng_AXIS_LABEL,
      splitLine: meng_SPLIT_LINE
    },
    series: [
      {
        name: '新增菜谱',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        data: meng_items.map((meng_item) => Number(meng_item.meng_count) || 0),
        lineStyle: { width: 2.5, color: '#22b573' },
        itemStyle: { color: '#22b573', borderColor: '#fff', borderWidth: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(34, 181, 115, 0.26)' },
            { offset: 1, color: 'rgba(34, 181, 115, 0.02)' }
          ])
        }
      }
    ]
  });

  // ③ 分类菜谱占比（环形图，图例在下方两行小方块）
  const meng_donutOption = (meng_items) => ({
    color: meng_DASH_COLORS,
    tooltip: {
      trigger: 'item',
      formatter: (meng_params) => `${meng_params.name} ${meng_params.value}（${meng_params.percent}%）`
    },
    legend: {
      bottom: 0,
      left: 'center',
      icon: 'rect',
      itemWidth: 9,
      itemHeight: 9,
      itemGap: 8,
      textStyle: { fontSize: 12, color: '#6b5a4d' }
    },
    series: [
      {
        name: '分类菜谱占比',
        type: 'pie',
        radius: ['52%', '76%'],
        center: ['50%', '38%'],
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        data: meng_items.map((meng_item) => ({
          name: meng_item.meng_name,
          value: Number(meng_item.meng_count) || 0
        }))
      }
    ]
  });

  // ---------- 最新菜谱列表辅助 ----------
  const meng_dashState = { meng_total: null, meng_coverage: null };

  function meng_escape(meng_value) {
    const meng_map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(meng_value == null ? '' : meng_value).replace(/[&<>"']/g, (meng_ch) => meng_map[meng_ch]);
  }

  // 取发布时间中的 MM-DD（直接截取字符串，避免时区偏移）
  function meng_mmdd(meng_value) {
    if (!meng_value) return '—';
    const meng_hit = String(meng_value).match(/(\d{4})-(\d{2})-(\d{2})/);
    return meng_hit ? `${meng_hit[2]}-${meng_hit[3]}` : String(meng_value).slice(0, 10);
  }

  function meng_renderLatestMeta() {
    const meng_metaEl = document.getElementById('meng_latest_meta');
    if (!meng_metaEl) return;
    if (meng_dashState.meng_total === null || meng_dashState.meng_coverage === null) return;
    meng_metaEl.textContent = `当前共 ${meng_dashState.meng_total} 道 · 收藏覆盖率 ${meng_dashState.meng_coverage}%`;
  }

  // ---------- 统计接口 ----------
  async function meng_loadStat() {
    meng_chartCategory.showLoading({ text: '加载中', color: '#ff6b1a', textColor: '#6b5a4d' });
    meng_chartRecent.showLoading({ text: '加载中', color: '#ff6b1a', textColor: '#6b5a4d' });
    meng_chartDonut.showLoading({ text: '加载中', color: '#ff6b1a', textColor: '#6b5a4d' });

    const meng_json = await meng_api('/admin/stat/overview');
    console.log('[MENG][admin] 统计接口返回：', meng_json);

    meng_chartCategory.hideLoading();
    meng_chartRecent.hideLoading();
    meng_chartDonut.hideLoading();

    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '统计数据加载失败');
      console.error('[MENG][admin] 统计数据加载失败：', meng_json.msg);
      return;
    }

    const meng_data = meng_json.data || {};
    const meng_totals = meng_data.meng_totals || {};

    document.getElementById('meng_stat_recipe').textContent = meng_totals.meng_recipe_total || 0;
    document.getElementById('meng_stat_user').textContent = meng_totals.meng_user_total || 0;
    document.getElementById('meng_stat_category').textContent = meng_totals.meng_category_total || 0;
    document.getElementById('meng_stat_favorite').textContent = meng_totals.meng_favorite_total || 0;

    // 菜谱收藏覆盖率 = 被收藏菜谱数 / 菜谱总数
    const meng_recipeTotal = Number(meng_totals.meng_recipe_total) || 0;
    const meng_favoredTotal = Number(meng_totals.meng_favored_recipe_total) || 0;
    meng_dashState.meng_coverage = meng_recipeTotal ? Math.round((meng_favoredTotal / meng_recipeTotal) * 100) : 0;

    const meng_coverageEl = document.getElementById('meng_stat_coverage');
    if (meng_coverageEl) meng_coverageEl.textContent = `菜谱收藏覆盖率 ${meng_dashState.meng_coverage}%`;

    // ① 各分类菜谱数量（柱状图）
    const meng_catStat = meng_data.meng_category_stat || [];
    meng_chartCategory.setOption(meng_catBarOption(meng_catStat));

    // ② 近 7 天新增菜谱（折线图）
    meng_chartRecent.setOption(meng_recentLineOption(meng_data.meng_recent_stat || []));

    // ③ 分类菜谱占比（环形图）
    meng_chartDonut.setOption(meng_donutOption(meng_catStat));

    meng_renderLatestMeta();
  }

  // ---------- 最新菜谱列表 ----------
  async function meng_loadLatestRecipes() {
    const meng_listEl = document.getElementById('meng_latest_list');
    if (!meng_listEl) return;

    const meng_json = await meng_api('/admin/recipes?page=1&size=8');
    console.log('[MENG][admin] 最新菜谱接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_listEl.innerHTML = '<div class="meng_dash-latest-empty">最新菜谱加载失败</div>';
      console.error('[MENG][admin] 最新菜谱加载失败：', meng_json.msg);
      return;
    }

    const meng_data = meng_json.data || {};
    const meng_rows = meng_data.meng_list || [];

    meng_dashState.meng_total = Number(meng_data.meng_total) || meng_rows.length;
    meng_renderLatestMeta();

    if (!meng_rows.length) {
      meng_listEl.innerHTML = '<div class="meng_dash-latest-empty">暂无菜谱数据</div>';
      return;
    }

    meng_listEl.innerHTML = meng_rows
      .map((meng_row, meng_index) => {
        const meng_online = Number(meng_row.meng_status) === 1;
        const meng_color = meng_DASH_COLORS[meng_index % meng_DASH_COLORS.length];
        return `
        <a class="meng_dash-latest-row" href="recipe.html">
          <span class="meng_dash-latest-dot" style="background:${meng_color}"></span>
          <span class="meng_dash-latest-title">${meng_escape(meng_row.meng_title)}</span>
          <span class="meng_dash-badge${meng_online ? '' : ' meng_dash-badge-off'}">${meng_online ? '已发布' : '已下架'} · ${meng_mmdd(meng_row.meng_publish_time)}</span>
        </a>`;
      })
      .join('');
  }

  // ---------- 数据库概览（管理端仪表盘） ----------
  async function meng_loadDbOverview() {
    const meng_infoEl = document.getElementById('meng_db_overview_info');
    const meng_gridEl = document.getElementById('meng_db_overview_grid');
    if (!meng_infoEl || !meng_gridEl) return;

    const meng_json = await meng_api('/admin/db/overview');
    console.log('[MENG][admin] 数据库概览接口返回：', meng_json);

    if (meng_json.code !== 0) {
      meng_infoEl.textContent = '数据库概览加载失败：' + (meng_json.msg || '未知错误');
      console.error('[MENG][admin] 数据库概览加载失败：', meng_json.msg);
      return;
    }

    const meng_data = meng_json.data || {};
    const meng_tables = meng_data.meng_tables || [];

    meng_infoEl.textContent = `数据库：${meng_data.meng_database}（MySQL ${meng_data.meng_version}）｜连接账号：${meng_data.meng_user}@${meng_data.meng_host}｜共 ${meng_data.meng_table_count} 张表、${meng_data.meng_row_total} 条记录`;

    meng_gridEl.innerHTML = meng_tables
      .map(
        (meng_row) => `
        <div class="meng_db-table-card">
          <strong>${meng_row.meng_rows}</strong>
          <span>${meng_row.meng_table}</span>
        </div>`
      )
      .join('');
  }

  meng_loadStat();
  meng_loadLatestRecipes();
  meng_loadDbOverview();
})();
