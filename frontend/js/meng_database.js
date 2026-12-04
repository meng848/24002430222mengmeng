/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试页逻辑：调用 POST /api/db/test
 */
(function () {
  const meng_form = document.getElementById('meng_db_form');
  const meng_userEl = document.getElementById('meng_user');
  const meng_passEl = document.getElementById('meng_password');
  const meng_submitBtn = document.getElementById('meng_submit');
  const meng_msgEl = document.getElementById('meng_msg');
  const meng_resultEl = document.getElementById('meng_result');

  function meng_showTip(meng_type, meng_text) {
    meng_msgEl.className = 'meng_form-tip meng_show ' + (meng_type === 'ok' ? 'meng_ok' : 'meng_err');
    meng_msgEl.textContent = meng_text;
  }

  meng_form.addEventListener('submit', async (meng_event) => {
    meng_event.preventDefault();
    const meng_user = meng_userEl.value.trim();
    const meng_password = meng_passEl.value;

    if (!meng_user) {
      meng_showTip('err', '请输入数据库用户名');
      return;
    }

    meng_submitBtn.disabled = true;
    meng_submitBtn.textContent = '连接中…';
    meng_resultEl.textContent = '';

    try {
      const meng_json = await meng_api('/db/test', {
        method: 'POST',
        body: JSON.stringify({ meng_user, meng_password })
      });
      console.log('[MENG] POST /api/db/test 返回：', meng_json);

      if (meng_json.code === 0) {
        meng_showTip(
          'ok',
          `连接成功！MySQL 版本 ${meng_json.data.meng_server_version}，数据库 ${meng_json.data.meng_database}，meng_ 前缀数据表 ${meng_json.data.meng_table_count} 张。`
        );
      } else {
        meng_showTip('err', meng_json.msg);
      }
      meng_resultEl.textContent = JSON.stringify(meng_json, null, 2);
    } catch (meng_err) {
      console.error('[MENG] 数据库测试请求失败：', meng_err);
      meng_showTip('err', '请求失败：' + meng_err.message);
    } finally {
      meng_submitBtn.disabled = false;
      meng_submitBtn.textContent = '测试连接';
    }
  });
})();
