/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 首页 canvas 背景动画：漂浮粒子 + 连点成线
 */
(function () {
  const meng_canvas = document.getElementById('meng_canvas');
  if (!meng_canvas) return;

  const meng_ctx = meng_canvas.getContext('2d');
  let meng_width = 0;
  let meng_height = 0;
  let meng_dpr = Math.min(window.devicePixelRatio || 1, 2);
  let meng_particles = [];
  let meng_raf = null;
  const meng_mouse = { x: -9999, y: -9999 };

  // 粒子数量随屏幕宽度自适应
  function meng_particleCount() {
    return Math.min(110, Math.max(38, Math.floor(meng_width / 16)));
  }

  function meng_resize() {
    meng_width = window.innerWidth;
    meng_height = window.innerHeight;
    meng_canvas.width = meng_width * meng_dpr;
    meng_canvas.height = meng_height * meng_dpr;
    meng_ctx.setTransform(meng_dpr, 0, 0, meng_dpr, 0, 0);

    const meng_count = meng_particleCount();
    meng_particles = [];
    for (let meng_i = 0; meng_i < meng_count; meng_i++) {
      meng_particles.push({
        x: Math.random() * meng_width,
        y: Math.random() * meng_height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.8 + 0.9
      });
    }
  }

  function meng_draw() {
    meng_ctx.clearRect(0, 0, meng_width, meng_height);

    // 粒子
    meng_particles.forEach((meng_p) => {
      meng_p.x += meng_p.vx;
      meng_p.y += meng_p.vy;

      if (meng_p.x < -20) meng_p.x = meng_width + 20;
      if (meng_p.x > meng_width + 20) meng_p.x = -20;
      if (meng_p.y < -20) meng_p.y = meng_height + 20;
      if (meng_p.y > meng_height + 20) meng_p.y = -20;

      meng_ctx.beginPath();
      meng_ctx.arc(meng_p.x, meng_p.y, meng_p.r, 0, Math.PI * 2);
      meng_ctx.fillStyle = 'rgba(140, 190, 255, 0.75)';
      meng_ctx.fill();
    });

    // 连点成线
    for (let meng_i = 0; meng_i < meng_particles.length; meng_i++) {
      const meng_a = meng_particles[meng_i];
      for (let meng_j = meng_i + 1; meng_j < meng_particles.length; meng_j++) {
        const meng_b = meng_particles[meng_j];
        const meng_dx = meng_a.x - meng_b.x;
        const meng_dy = meng_a.y - meng_b.y;
        const meng_dist = Math.hypot(meng_dx, meng_dy);

        if (meng_dist < 132) {
          meng_ctx.beginPath();
          meng_ctx.moveTo(meng_a.x, meng_a.y);
          meng_ctx.lineTo(meng_b.x, meng_b.y);
          meng_ctx.strokeStyle = `rgba(91, 140, 255, ${0.28 * (1 - meng_dist / 132)})`;
          meng_ctx.lineWidth = 1;
          meng_ctx.stroke();
        }
      }

      // 鼠标附近的粒子高亮
      const meng_mdist = Math.hypot(meng_a.x - meng_mouse.x, meng_a.y - meng_mouse.y);
      if (meng_mdist < 170) {
        meng_ctx.beginPath();
        meng_ctx.moveTo(meng_a.x, meng_a.y);
        meng_ctx.lineTo(meng_mouse.x, meng_mouse.y);
        meng_ctx.strokeStyle = `rgba(34, 211, 238, ${0.32 * (1 - meng_mdist / 170)})`;
        meng_ctx.lineWidth = 1;
        meng_ctx.stroke();
      }
    }

    meng_raf = requestAnimationFrame(meng_draw);
  }

  window.addEventListener('resize', meng_resize);
  window.addEventListener('mousemove', (meng_event) => {
    meng_mouse.x = meng_event.clientX;
    meng_mouse.y = meng_event.clientY;
  });
  window.addEventListener('mouseout', () => {
    meng_mouse.x = -9999;
    meng_mouse.y = -9999;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(meng_raf);
    } else {
      meng_raf = requestAnimationFrame(meng_draw);
    }
  });

  meng_resize();
  meng_draw();
})();
