/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 * 首页逻辑：轮播、今日推荐七列网格、热门分类、精选菜谱、地方风味 Tab、站点统计、canvas 漂浮粒子背景
 */
(function () {
  const meng_CATEGORY_ICONS = ['steak', 'salad', 'cake', 'coffee', 'chili', 'soup', 'plate', 'pan'];

  // 今日推荐静态兜底数据：接口不可用时保证首屏仍是完整的两行卡片
  const meng_TODAY_FALLBACK = [
    { meng_title: '香煎西冷牛排配芦笋', meng_cover: 'images/meng_recipe_1.jpg' },
    { meng_title: '黑椒牛柳意面', meng_cover: 'images/meng_recipe_2.jpg' },
    { meng_title: '迷迭香烤牛排配时蔬', meng_cover: 'images/meng_recipe_3.jpg' },
    { meng_title: '牛油果鸡胸沙拉', meng_cover: 'images/meng_recipe_4.jpg' },
    { meng_title: '藜麦时蔬沙拉', meng_cover: 'images/meng_recipe_5.jpg' },
    { meng_title: '轻乳酪芝士蛋糕', meng_cover: 'images/meng_recipe_6.jpg' },
    { meng_title: '玛格丽特披萨', meng_cover: 'images/meng_recipe_7.jpg' },
    { meng_title: '手冲黑咖啡', meng_cover: 'images/meng_recipe_8.jpg' },
    { meng_title: '焦糖拿铁', meng_cover: 'images/meng_recipe_9.jpg' },
    { meng_title: '麻婆豆腐', meng_cover: 'images/meng_recipe_10.jpg' },
    { meng_title: '白切鸡', meng_cover: 'images/meng_recipe_11.jpg' },
    { meng_title: '蒜香西兰花小炒', meng_cover: 'images/meng_recipe_12.jpg' }
  ];

  // 转义接口文本，避免直接拼进 HTML 造成结构破坏
  function meng_escape(meng_value) {
    return String(meng_value === null || meng_value === undefined ? '' : meng_value).replace(/[&<>"']/g, (meng_char) => {
      const meng_map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return meng_map[meng_char];
    });
  }

  // 单张菜谱卡片
  function meng_recipeCard(meng_recipe) {
    const meng_totalMinutes = Number(meng_recipe.meng_prep_minutes || 0) + Number(meng_recipe.meng_cook_minutes || 0);
    const meng_cover = meng_img(meng_recipe.meng_cover);
    return `
      <article class="meng_card meng_recipe-card" data-meng-id="${meng_recipe.meng_id}">
        <div class="meng_recipe-cover">
          <img src="${meng_escape(meng_cover)}" alt="${meng_escape(meng_recipe.meng_title)}" loading="lazy" />
          <span class="meng_recipe-tag">${meng_escape(meng_recipe.meng_category_name || '家常')}</span>
        </div>
        <div class="meng_recipe-body">
          <h3 class="meng_recipe-title">${meng_escape(meng_recipe.meng_title)}</h3>
          <p class="meng_recipe-intro">${meng_escape(meng_recipe.meng_intro || '这道菜暂无简介，点开看看具体做法。')}</p>
          <div class="meng_recipe-meta">
            <span>${meng_icon('clock')}${meng_totalMinutes} 分钟</span>
            <span>${meng_escape(meng_recipe.meng_difficulty || '简单')}</span>
            <button class="meng_fav-btn" type="button" data-meng-recipe="${meng_recipe.meng_id}" title="收藏这道菜">
              ${meng_icon('heart')}<span>${Number(meng_recipe.meng_favorite_count || 0)}</span>
            </button>
          </div>
        </div>
      </article>`;
  }

  // 三列菜谱网格
  function meng_recipeGrid(meng_list) {
    return '<div class="meng_grid-3">' + meng_list.map(meng_recipeCard).join('') + '</div>';
  }

  // ---------------- 今日推荐（七列 × 两行） ----------------
  function meng_todayCard(meng_item) {
    return `
      <a class="meng_today-card" href="detail.html?id=${meng_item.meng_id}">
        <img src="${meng_escape(meng_item.meng_cover)}" alt="${meng_escape(meng_item.meng_title)}" loading="lazy" />
        <h3 class="meng_today-title">${meng_escape(meng_item.meng_title)}</h3>
      </a>`;
  }

  function meng_renderToday(meng_res) {
    const meng_box = document.getElementById('meng_today_grid');
    if (!meng_box) return;

    let meng_cards = [];
    if (meng_res && meng_res.code === 0) {
      const meng_list = (meng_res.data && meng_res.data.meng_list) || [];
      console.log('[MENG] 今日推荐接口数据：', meng_list);
      meng_cards = meng_list.slice(0, 14).map((meng_row) => ({
        meng_id: meng_row.meng_id,
        meng_title: meng_row.meng_title,
        meng_cover: meng_img(meng_row.meng_cover)
      }));
    } else {
      // 接口失败（如数据库未启动）或返回空列表时，退回本地静态数据
      console.error('[MENG] 今日推荐接口不可用，使用本地兜底数据：', meng_res && meng_res.msg);
    }

    // 仅当没有任何真实数据时才用兜底数据补齐两行，避免与接口数据重复
    if (meng_cards.length === 0) {
      for (let meng_i = 0; meng_i < 14; meng_i += 1) {
        const meng_fbIndex = meng_i % meng_TODAY_FALLBACK.length;
        const meng_fb = meng_TODAY_FALLBACK[meng_fbIndex];
        meng_cards.push({ meng_id: meng_fbIndex + 1, meng_title: meng_fb.meng_title, meng_cover: meng_fb.meng_cover });
      }
    }

    meng_box.innerHTML = '<div class="meng_today-grid">' + meng_cards.map(meng_todayCard).join('') + '</div>';
  }

  // 卡片整卡跳转 + 收藏按钮阻止冒泡（统一委托，避免重复绑定）
  function meng_handleClick(meng_event) {
    const meng_favBtn = meng_event.target.closest('.meng_fav-btn');
    if (meng_favBtn) {
      meng_event.preventDefault();
      meng_event.stopPropagation();
      meng_toggleFavorite(Number(meng_favBtn.dataset.mengRecipe), meng_favBtn);
      return;
    }
    const meng_card = meng_event.target.closest('.meng_recipe-card');
    if (meng_card) {
      location.href = 'detail.html?id=' + meng_card.dataset.mengId;
    }
  }

  // ---------------- 轮播 ----------------
  function meng_initBanner() {
    const meng_banner = document.getElementById('meng_banner');
    const meng_track = document.getElementById('meng_banner_track');
    if (!meng_banner || !meng_track) return;

    const meng_dots = Array.prototype.slice.call(document.querySelectorAll('#meng_banner_dots .meng_banner-dot'));
    const meng_count = meng_track.children.length;
    let meng_index = 0;
    let meng_timer = null;
    let meng_hover = false;

    function meng_goTo(meng_target) {
      meng_index = ((meng_target % meng_count) + meng_count) % meng_count;
      meng_track.style.transform = 'translateX(-' + meng_index * 100 + '%)';
      meng_dots.forEach((meng_dot, meng_dotIndex) => {
        meng_dot.classList.toggle('meng_active', meng_dotIndex === meng_index);
      });
    }

    function meng_stop() {
      if (meng_timer) {
        clearInterval(meng_timer);
        meng_timer = null;
      }
    }

    function meng_start() {
      meng_stop();
      meng_timer = setInterval(() => meng_goTo(meng_index + 1), 4500);
    }

    document.getElementById('meng_banner_prev').addEventListener('click', () => {
      meng_goTo(meng_index - 1);
      meng_start();
    });

    document.getElementById('meng_banner_next').addEventListener('click', () => {
      meng_goTo(meng_index + 1);
      meng_start();
    });

    meng_dots.forEach((meng_dot, meng_dotIndex) => {
      meng_dot.addEventListener('click', () => {
        meng_goTo(meng_dotIndex);
        meng_start();
      });
    });

    meng_banner.addEventListener('mouseenter', () => {
      meng_hover = true;
      meng_stop();
    });

    meng_banner.addEventListener('mouseleave', () => {
      meng_hover = false;
      if (!document.hidden) meng_start();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        meng_stop();
      } else if (!meng_hover) {
        meng_start();
      }
    });

    meng_goTo(0);
    meng_start();
  }

  // ---------------- 热门分类 ----------------
  async function meng_loadCategories() {
    const meng_box = document.getElementById('meng_category_box');
    if (!meng_box) return [];
    const meng_res = await meng_api('/categories/list');
    if (meng_res.code !== 0) {
      console.error('[MENG] 分类接口返回失败：', meng_res.msg);
      meng_box.innerHTML = '<div class="meng_empty">分类加载失败：' + meng_escape(meng_res.msg) + '</div>';
      return [];
    }
    const meng_list = (meng_res.data && meng_res.data.meng_list) || [];
    console.log('[MENG] 分类列表数据：', meng_list);
    if (!meng_list.length) {
      meng_box.innerHTML = '<div class="meng_empty">暂无分类数据</div>';
      return [];
    }
    meng_box.innerHTML =
      '<div class="meng_category-list">' +
      meng_list
        .slice(0, 8)
        .map((meng_item, meng_itemIndex) => `
          <a class="meng_category-item" href="list.html?categoryId=${meng_item.meng_id}">
            ${meng_icon(meng_CATEGORY_ICONS[meng_itemIndex % meng_CATEGORY_ICONS.length])}
            <strong>${meng_escape(meng_item.meng_name)}</strong>
            <span>${Number(meng_item.meng_recipe_count || 0)} 道菜谱</span>
          </a>`)
        .join('') +
      '</div>';
    return meng_list;
  }

  // ---------------- 精选菜谱 ----------------
  function meng_renderFeatured(meng_res) {
    const meng_box = document.getElementById('meng_featured_box');
    if (!meng_box) return;
    if (meng_res.code !== 0) {
      console.error('[MENG] 精选菜谱接口返回失败：', meng_res.msg);
      meng_box.innerHTML = '<div class="meng_empty">精选菜谱加载失败：' + meng_escape(meng_res.msg) + '</div>';
      return;
    }
    const meng_list = (meng_res.data && meng_res.data.meng_list) || [];
    console.log('[MENG] 精选菜谱数据：', meng_list);
    if (!meng_list.length) {
      meng_box.innerHTML = '<div class="meng_empty">暂无上架菜谱</div>';
      return;
    }
    meng_box.innerHTML = meng_recipeGrid(meng_list.slice(0, 6));
  }

  // ---------------- 站点统计 ----------------
  function meng_renderStats(meng_allRes, meng_categories) {
    function meng_setText(meng_id, meng_value) {
      const meng_el = document.getElementById(meng_id);
      if (meng_el) meng_el.textContent = meng_value;
    }

    if (meng_categories.length) meng_setText('meng_stat_categories', meng_categories.length);

    if (meng_allRes.code !== 0) {
      console.error('[MENG] 统计数据接口返回失败：', meng_allRes.msg);
      return;
    }
    const meng_list = (meng_allRes.data && meng_allRes.data.meng_list) || [];
    if (!meng_list.length) {
      console.error('[MENG] 统计数据为空，无法计算统计指标');
      return;
    }
    const meng_totalMinutes = meng_list.reduce(
      (meng_sum, meng_row) => meng_sum + Number(meng_row.meng_prep_minutes || 0) + Number(meng_row.meng_cook_minutes || 0),
      0
    );
    const meng_avgMinutes = Math.round(meng_totalMinutes / meng_list.length);
    const meng_favTotal = meng_list.reduce((meng_sum, meng_row) => meng_sum + Number(meng_row.meng_favorite_count || 0), 0);

    meng_setText('meng_stat_recipes', Number(meng_allRes.data.meng_total || meng_list.length));
    meng_setText('meng_stat_minutes', meng_avgMinutes);
    meng_setText('meng_stat_favs', meng_favTotal);
    console.log('[MENG] 首页统计：', { meng_total: meng_list.length, meng_avgMinutes, meng_favTotal });
  }

  // ---------------- 地方风味 Tab ----------------
  async function meng_loadFlavorTabs(meng_allRes) {
    const meng_tabs = Array.prototype.slice.call(document.querySelectorAll('#meng_flavor_tabs .meng_tab'));
    const meng_panels = Array.prototype.slice.call(document.querySelectorAll('#meng_flavor_panels .meng_tab-panel'));
    const meng_allList = (meng_allRes.code === 0 && meng_allRes.data && meng_allRes.data.meng_list) || [];

    await Promise.all(
      meng_panels.map(async (meng_panel, meng_panelIndex) => {
        const meng_categoryId = Number(meng_panel.dataset.mengCategory);
        const meng_res = await meng_api('/recipes/list?categoryId=' + meng_categoryId + '&size=3');
        if (meng_res.code !== 0) {
          console.error('[MENG] 分类 ' + meng_categoryId + ' 菜谱接口返回失败：', meng_res.msg);
          meng_panel.innerHTML = '<div class="meng_empty">菜谱加载失败：' + meng_escape(meng_res.msg) + '</div>';
          return;
        }
        const meng_list = ((meng_res.data && meng_res.data.meng_list) || []).slice();
        console.log('[MENG] 地方风味分类 ' + meng_categoryId + ' 菜谱：', meng_list);

        if (!meng_list.length) {
          meng_panel.innerHTML = '<div class="meng_empty">该分类暂无上架菜谱</div>';
          return;
        }

        // 该分类上架菜谱不足 3 道时，用列表接口返回的其它真实菜谱补位，保持三列网格完整
        if (meng_list.length < 3 && meng_allList.length) {
          const meng_usedIds = meng_list.map((meng_row) => meng_row.meng_id);
          for (let meng_step = 0; meng_step < meng_allList.length && meng_list.length < 3; meng_step += 1) {
            const meng_row = meng_allList[(meng_panelIndex * 3 + meng_step) % meng_allList.length];
            if (meng_usedIds.indexOf(meng_row.meng_id) !== -1) continue;
            meng_list.push(meng_row);
            meng_usedIds.push(meng_row.meng_id);
          }
          console.log('[MENG] 分类 ' + meng_categoryId + ' 菜谱不足 3 道，已补充其它菜谱：', meng_list.map((meng_row) => meng_row.meng_title));
        }

        meng_panel.innerHTML = meng_recipeGrid(meng_list.slice(0, 3));
      })
    );

    meng_tabs.forEach((meng_tab, meng_tabIndex) => {
      meng_tab.addEventListener('click', () => {
        meng_tabs.forEach((meng_other, meng_otherIndex) => {
          meng_other.classList.toggle('meng_active', meng_otherIndex === meng_tabIndex);
        });
        meng_panels.forEach((meng_panel, meng_panelIndex) => {
          meng_panel.classList.toggle('meng_active', meng_panelIndex === meng_tabIndex);
        });
      });
    });
  }

  // ---------------- canvas 漂浮粒子背景 ----------------
  function meng_initCanvas() {
    const meng_canvas = document.getElementById('meng_canvas');
    if (!meng_canvas) return;
    const meng_ctx = meng_canvas.getContext('2d');
    if (!meng_ctx) return;

    const meng_COLORS = ['232, 93, 58', '242, 174, 61', '255, 176, 112', '200, 71, 31'];
    const meng_COUNT = 60;
    let meng_width = 0;
    let meng_height = 0;
    let meng_particles = [];
    let meng_frame = null;

    function meng_createParticle() {
      return {
        meng_x: Math.random() * meng_width,
        meng_y: Math.random() * meng_height,
        meng_r: 1.5 + Math.random() * 4,
        meng_speed: 0.15 + Math.random() * 0.45,
        meng_drift: (Math.random() - 0.5) * 0.28,
        meng_alpha: 0.15 + Math.random() * 0.35,
        meng_color: meng_COLORS[Math.floor(Math.random() * meng_COLORS.length)]
      };
    }

    function meng_resize() {
      meng_width = meng_canvas.width = window.innerWidth;
      meng_height = meng_canvas.height = window.innerHeight;
      meng_particles = Array.from({ length: meng_COUNT }, meng_createParticle);
    }

    function meng_draw() {
      meng_ctx.clearRect(0, 0, meng_width, meng_height);
      meng_particles.forEach((meng_particle) => {
        meng_particle.meng_y -= meng_particle.meng_speed;
        meng_particle.meng_x += meng_particle.meng_drift;
        if (meng_particle.meng_y < -12) {
          meng_particle.meng_y = meng_height + 12;
          meng_particle.meng_x = Math.random() * meng_width;
        }
        if (meng_particle.meng_x < -12) meng_particle.meng_x = meng_width + 12;
        if (meng_particle.meng_x > meng_width + 12) meng_particle.meng_x = -12;

        meng_ctx.beginPath();
        meng_ctx.fillStyle = 'rgba(' + meng_particle.meng_color + ', ' + meng_particle.meng_alpha + ')';
        meng_ctx.arc(meng_particle.meng_x, meng_particle.meng_y, meng_particle.meng_r, 0, Math.PI * 2);
        meng_ctx.fill();
      });
      meng_frame = requestAnimationFrame(meng_draw);
    }

    function meng_stop() {
      if (meng_frame) {
        cancelAnimationFrame(meng_frame);
        meng_frame = null;
      }
    }

    meng_resize();
    meng_draw();

    window.addEventListener('resize', () => {
      meng_resize();
      if (!meng_frame && !document.hidden) meng_draw();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        meng_stop();
      } else if (!meng_frame) {
        meng_draw();
      }
    });
  }

  // ---------------- 初始化 ----------------
  async function meng_init() {
    meng_initBanner();
    meng_initCanvas();
    document.addEventListener('click', meng_handleClick);

    const meng_results = await Promise.all([
      meng_loadCategories(),
      meng_api('/recipes/list?page=1&size=6'),
      meng_api('/recipes/list?page=1&size=12'),
      meng_api('/recipes/list?page=1&size=14')
    ]);

    meng_renderToday(meng_results[3]);
    meng_renderFeatured(meng_results[1]);
    meng_renderStats(meng_results[2], meng_results[0]);
    await meng_loadFlavorTabs(meng_results[2]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', meng_init);
  } else {
    meng_init();
  }
})();
