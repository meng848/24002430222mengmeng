/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试页逻辑：调用 POST /api/db/test
 */
(function () {
  const meng_form = document.getElementById('meng_db_form');
  const meng_userEl = document.getElementById('meng_user');
  const meng_passEl = document.getElementById('meng_password');
  const meng_submitBtn = document.getElementById('meng_submit');
  const meng_msgEl = document.getElementById('meng_msg');
  const meng_resultEl = document.getElementById('meng_result');
  const meng_apiLink = document.getElementById('meng_db_api');
  const meng_apiText = meng_apiLink ? meng_apiLink.textContent.trim() : '/api/db/test';

  const meng_apiUrl = window.location.origin + meng_apiText;

  function meng_showMsg(meng_type, meng_text) {
    meng_msgEl.className = 'meng_msg meng_show ' + meng_type;
    meng_msgEl.textContent = meng_text;
  }

  meng_form.addEventListener('submit', async (meng_event) => {
    meng_event.preventDefault();

    const meng_user = meng_userEl.value.trim();
    const meng_password = meng_passEl.value;

    if (!meng_user) {
      meng_showMsg('meng_error', '请输入数据库用户名');
      return;
    }

    meng_submitBtn.disabled = true;
    meng_submitBtn.textContent = '连接中…';
    meng_showMsg('meng_loading', '正在连接 MySQL，请稍候…');
    meng_resultEl.textContent = '';

    try {
      const meng_res = await fetch(meng_apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meng_user, meng_password })
      });
      const meng_data = await meng_res.json();
      console.log('[MENG] POST /api/db/test 返回：', meng_data);

      if (meng_data.code === 0) {
        meng_showMsg(
          'meng_success',
          `连接成功！MySQL 版本 ${meng_data.data.meng_server_version}，数据库 ${meng_data.data.meng_database}，已存在 meng_ 前缀数据表 ${meng_data.data.meng_table_count} 张。`
        );
      } else {
        meng_showMsg('meng_error', meng_data.msg);
      }
      meng_resultEl.textContent = JSON.stringify(meng_data, null, 2);
    } catch (meng_err) {
      console.error('[MENG] 数据库测试请求失败：', meng_err);
      meng_showMsg('meng_error', '请求失败：' + meng_err.message + '（请确认后端已启动，端口 222）');
    } finally {
      meng_submitBtn.disabled = false;
      meng_submitBtn.textContent = '测试连接';
    }
  });
})();
