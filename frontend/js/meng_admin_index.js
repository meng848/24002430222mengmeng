/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 后台仪表盘：统计卡片 + 各分类菜谱柱状图 + 近 7 天新增菜谱折线图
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

  window.addEventListener('resize', () => {
    meng_chartCategory.resize();
    meng_chartRecent.resize();
  });

  const meng_catBarOption = (meng_names, meng_counts) => ({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 48, right: 24, top: 24, bottom: 64 },
    xAxis: {
      type: 'category',
      data: meng_names,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#eadccb' } },
      axisLabel: { color: '#6b5a4d', fontSize: 12, interval: 0, rotate: 24 }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisLabel: { color: '#6b5a4d', fontSize: 12 },
      splitLine: { lineStyle: { color: '#f2e7d9' } }
    },
    series: [
      {
        name: '菜谱数量',
        type: 'bar',
        barMaxWidth: 42,
        data: meng_counts,
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#f2ae3d' },
            { offset: 1, color: '#e85d3a' }
          ])
        }
      }
    ]
  });

  const meng_recentLineOption = (meng_dates, meng_counts) => ({
    tooltip: { trigger: 'axis' },
    grid: { left: 48, right: 24, top: 24, bottom: 40 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: meng_dates,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#eadccb' } },
      axisLabel: { color: '#6b5a4d', fontSize: 12 }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisLabel: { color: '#6b5a4d', fontSize: 12 },
      splitLine: { lineStyle: { color: '#f2e7d9' } }
    },
    series: [
      {
        name: '新增菜谱',
        type: 'line',
        smooth: true,
        symbolSize: 8,
        data: meng_counts,
        lineStyle: { width: 3, color: '#e85d3a' },
        itemStyle: { color: '#e85d3a', borderColor: '#fff', borderWidth: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(232, 93, 58, 0.34)' },
            { offset: 1, color: 'rgba(242, 174, 61, 0.03)' }
          ])
        }
      }
    ]
  });

  // ---------- 统计接口 ----------
  async function meng_loadStat() {
    meng_chartCategory.showLoading({ text: '加载中', color: '#e85d3a', textColor: '#6b5a4d' });
    meng_chartRecent.showLoading({ text: '加载中', color: '#e85d3a', textColor: '#6b5a4d' });

    const meng_json = await meng_api('/admin/stat/overview');
    console.log('[MENG][admin] 统计接口返回：', meng_json);

    meng_chartCategory.hideLoading();
    meng_chartRecent.hideLoading();

    if (meng_json.code !== 0) {
      meng_toast(meng_json.msg || '统计数据加载失败');
      console.error('[MENG][admin] 统计数据加载失败：', meng_json.msg);
      return;
    }

    const meng_data = meng_json.data || {};
    const meng_totals = meng_data.meng_totals || {};

    document.getElementById('meng_stat_recipe').textContent = meng_totals.meng_recipe_total || 0;
    document.getElementById('meng_stat_category').textContent = meng_totals.meng_category_total || 0;
    document.getElementById('meng_stat_user').textContent = meng_totals.meng_user_total || 0;
    document.getElementById('meng_stat_favorite').textContent = meng_totals.meng_favorite_total || 0;

    // ① 各分类菜谱数量（柱状图）
    const meng_catStat = meng_data.meng_category_stat || [];
    const meng_catNames = meng_catStat.map((meng_item) => meng_item.meng_name);
    const meng_catCounts = meng_catStat.map((meng_item) => Number(meng_item.meng_count) || 0);
    meng_chartCategory.setOption(meng_catBarOption(meng_catNames, meng_catCounts));

    // ② 近 7 天新增菜谱（折线图）
    const meng_recentStat = meng_data.meng_recent_stat || [];
    const meng_recentDates = meng_recentStat.map((meng_item) => meng_item.meng_date);
    const meng_recentCounts = meng_recentStat.map((meng_item) => Number(meng_item.meng_count) || 0);
    meng_chartRecent.setOption(meng_recentLineOption(meng_recentDates, meng_recentCounts));
  }

  meng_loadStat();
})();
