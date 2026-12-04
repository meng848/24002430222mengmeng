/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 关于页：分类卡片渲染、目录锚点平滑滚动、滚动高亮
 */
(function (meng_window) {
  // 8 个分类方向（图标取自本地 sprite）
  const meng_CATS = [
    { meng_icon: 'steak', meng_name: '牛排肉食', meng_desc: '厚切牛排、猪排这类硬菜，关键在解冻、静置与表面焦化。' },
    { meng_icon: 'salad', meng_name: '轻食沙拉', meng_desc: '鸡胸、牛油果、藜麦的组合，主打低脂饱腹与快速出餐。' },
    { meng_icon: 'cake', meng_name: '甜品烘焙', meng_desc: '蛋糕、布丁、挞类按克计量，烤箱温度与时间写清楚。' },
    { meng_icon: 'coffee', meng_name: '咖啡饮品', meng_desc: '手冲、拿铁、冷萃，以及适合搭配咖啡的自制糖浆。' },
    { meng_icon: 'chili', meng_name: '川菜', meng_desc: '麻辣鲜香，豆瓣酱与花椒的下锅顺序决定味道层次。' },
    { meng_icon: 'soup', meng_name: '粤菜', meng_desc: '清而不淡，讲究原味与火候，蒸、炖、白切为主。' },
    { meng_icon: 'plate', meng_name: '西餐', meng_desc: '意面、披萨、浓汤，家用平底锅与烤箱都能复刻。' },
    { meng_icon: 'pan', meng_name: '家常小炒', meng_desc: '十分钟上桌的下饭菜，锅气来自热锅冷油与快速翻炒。' }
  ];

  // 渲染分类卡片
  function meng_renderCats() {
    const meng_box = document.getElementById('meng_about_cat_list');
    if (!meng_box) return;
    meng_box.innerHTML = meng_CATS.map((meng_cat) => `
      <article class="meng_card meng_about-cat">
        <div class="meng_about-cat-icon">${meng_icon(meng_cat.meng_icon)}</div>
        <h3>${meng_cat.meng_name}</h3>
        <p>${meng_cat.meng_desc}</p>
      </article>`).join('');
    console.log('[MENG] 关于页分类数据', meng_CATS);
  }

  // 联系方式卡片标题图标
  function meng_renderContactIcons() {
    const meng_map = {
      meng_about_mail_icon: 'comment',
      meng_about_post_icon: 'plus',
      meng_about_coop_icon: 'star'
    };
    Object.keys(meng_map).forEach((meng_id) => {
      const meng_el = document.getElementById(meng_id);
      if (meng_el) meng_el.innerHTML = meng_icon(meng_map[meng_id]) + '<span>' + meng_el.textContent + '</span>';
    });
  }

  // 目录锚点：平滑滚动 + 高亮
  function meng_initAnchors() {
    const meng_nav = document.getElementById('meng_about_nav');
    if (!meng_nav) return;
    const meng_links = Array.from(meng_nav.querySelectorAll('a'));

    meng_links.forEach((meng_link) => {
      meng_link.addEventListener('click', (meng_event) => {
        const meng_id = meng_link.getAttribute('href').slice(1);
        const meng_target = document.getElementById(meng_id);
        if (!meng_target) return;
        meng_event.preventDefault();
        meng_target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        meng_links.forEach((meng_item) => meng_item.classList.toggle('meng_active', meng_item === meng_link));
      });
    });

    // 滚动监听：视口中最近的版块对应目录高亮
    window.addEventListener('scroll', () => {
      let meng_current = meng_links[0];
      meng_links.forEach((meng_link) => {
        const meng_target = document.getElementById(meng_link.getAttribute('href').slice(1));
        if (meng_target && meng_target.getBoundingClientRect().top <= 140) meng_current = meng_link;
      });
      meng_links.forEach((meng_item) => meng_item.classList.toggle('meng_active', meng_item === meng_current));
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    meng_renderCats();
    meng_renderContactIcons();
    meng_initAnchors();
    console.log('[MENG] 关于页初始化完成，无后端接口依赖（静态内容）');
  });
})(window);
