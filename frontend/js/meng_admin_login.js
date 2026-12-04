/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 管理端登录：非空校验 + 登录接口调用 + 管理员角色校验
 */
(function () {
  const meng_form = document.getElementById('meng_login_form');
  const meng_usernameEl = document.getElementById('meng_login_username');
  const meng_passwordEl = document.getElementById('meng_login_password');
  const meng_errorEl = document.getElementById('meng_login_error');
  const meng_submitEl = document.getElementById('meng_login_submit');

  if (!meng_form || !meng_usernameEl || !meng_passwordEl) return;

  function meng_showError(meng_text) {
    meng_errorEl.textContent = meng_text || '';
    if (meng_text) console.error('[MENG][admin] 登录失败：', meng_text);
  }

  // 已是管理员登录态则直接进入仪表盘
  const meng_loginUser = meng_getUser();
  if (meng_getToken() && meng_loginUser && meng_loginUser.meng_role === 'admin') {
    console.log('[MENG][admin] 已有管理员登录态，跳转仪表盘', meng_loginUser);
    location.href = 'index.html';
    return;
  }

  meng_form.addEventListener('submit', async (meng_event) => {
    meng_event.preventDefault();

    const meng_username = meng_usernameEl.value.trim();
    const meng_password = meng_passwordEl.value.trim();
    meng_usernameEl.classList.toggle('meng_invalid', !meng_username);
    meng_passwordEl.classList.toggle('meng_invalid', !meng_password);

    if (!meng_username || !meng_password) {
      meng_showError('请输入账号和密码');
      meng_toast('请输入账号和密码');
      return;
    }

    meng_showError('');
    meng_submitEl.disabled = true;
    meng_submitEl.textContent = '登录中…';

    const meng_json = await meng_api('/user/login', {
      method: 'POST',
      body: JSON.stringify({ meng_username, meng_password })
    });
    console.log('[MENG][admin] 登录接口返回：', meng_json);

    meng_submitEl.disabled = false;
    meng_submitEl.textContent = '登录管理后台';

    if (meng_json.code !== 0) {
      const meng_msg = meng_json.msg || '登录失败，请稍后重试';
      meng_showError(meng_msg);
      meng_toast(meng_msg);
      return;
    }

    const meng_user = (meng_json.data && meng_json.data.meng_user) || {};
    if (meng_user.meng_role !== 'admin') {
      meng_clearLogin();
      meng_showError('该账号无管理权限');
      meng_toast('该账号无管理权限');
      return;
    }

    meng_setLogin(meng_json.data.meng_token, meng_user);
    meng_toast('登录成功');
    location.href = 'index.html';
  });
})();
