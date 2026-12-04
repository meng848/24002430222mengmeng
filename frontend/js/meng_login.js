/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 登录页逻辑：前端正则校验 + 调用 /api/user/login + 登录态跳转
 */
(function () {
  const meng_USERNAME_REG = /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/;
  const meng_PASSWORD_MIN = 6;
  const meng_PASSWORD_MAX = 20;

  const meng_form = document.getElementById('meng_login_form');
  const meng_usernameInput = document.getElementById('meng_username');
  const meng_passwordInput = document.getElementById('meng_password');
  const meng_submitBtn = document.getElementById('meng_login_submit');
  const meng_tipEl = document.getElementById('meng_login_tip');

  // 登录成功后的跳转地址（?redirect=xxx，默认首页）
  function meng_getRedirect() {
    const meng_redirect = new URLSearchParams(location.search).get('redirect');
    return meng_redirect || 'index.html';
  }

  // 提示区：成功为 meng_ok，失败为 meng_err
  function meng_showTip(meng_text, meng_isOk) {
    meng_tipEl.textContent = meng_text;
    meng_tipEl.className = 'meng_form-tip meng_show ' + (meng_isOk ? 'meng_ok' : 'meng_err');
  }

  function meng_hideTip() {
    meng_tipEl.className = 'meng_form-tip';
    meng_tipEl.textContent = '';
  }

  // 单项错误展示：给输入框加 meng_invalid，并在 .meng_error-text 中提示
  function meng_setFieldError(meng_input, meng_elId, meng_msg) {
    const meng_el = document.getElementById(meng_elId);
    meng_input.classList.toggle('meng_invalid', Boolean(meng_msg));
    meng_el.textContent = meng_msg || '';
  }

  function meng_validateUsername() {
    const meng_value = meng_usernameInput.value.trim();
    let meng_msg = '';
    if (!meng_value) {
      meng_msg = '请输入用户名';
    } else if (!meng_USERNAME_REG.test(meng_value)) {
      meng_msg = '用户名需以字母开头，3-16 位字母、数字或下划线';
    }
    meng_setFieldError(meng_usernameInput, 'meng_username_error', meng_msg);
    return !meng_msg;
  }

  function meng_validatePassword() {
    const meng_value = meng_passwordInput.value;
    let meng_msg = '';
    if (!meng_value) {
      meng_msg = '请输入密码';
    } else if (meng_value.length < meng_PASSWORD_MIN || meng_value.length > meng_PASSWORD_MAX) {
      meng_msg = '密码长度需为 6-20 位';
    }
    meng_setFieldError(meng_passwordInput, 'meng_password_error', meng_msg);
    return !meng_msg;
  }

  // 输入时即时清除错误状态
  meng_usernameInput.addEventListener('input', () => {
    if (meng_usernameInput.classList.contains('meng_invalid')) meng_validateUsername();
    meng_hideTip();
  });
  meng_passwordInput.addEventListener('input', () => {
    if (meng_passwordInput.classList.contains('meng_invalid')) meng_validatePassword();
    meng_hideTip();
  });

  meng_form.addEventListener('submit', async (meng_event) => {
    meng_event.preventDefault();
    const meng_okUsername = meng_validateUsername();
    const meng_okPassword = meng_validatePassword();
    if (!meng_okUsername || !meng_okPassword) {
      meng_showTip('请先修正表单中的错误', false);
      return;
    }

    meng_submitBtn.disabled = true;
    meng_submitBtn.textContent = '登录中…';
    meng_showTip('正在验证账号，请稍候…', true);

    const meng_json = await meng_api('/user/login', {
      method: 'POST',
      body: JSON.stringify({
        meng_username: meng_usernameInput.value.trim(),
        meng_password: meng_passwordInput.value
      })
    });

    meng_submitBtn.disabled = false;
    meng_submitBtn.textContent = '登录';

    if (meng_json.code === 0 && meng_json.data) {
      const meng_user = meng_json.data.meng_user || {};
      meng_setLogin(meng_json.data.meng_token, meng_user);
      const meng_isAdmin = meng_user.meng_role === 'admin';
      console.log('[MENG][login] 登录成功', meng_user);
      meng_showTip((meng_isAdmin ? '管理员登录成功' : '登录成功') + '，正在跳转…', true);
      setTimeout(() => {
        location.href = meng_getRedirect();
      }, 900);
    } else {
      console.error('[MENG][login] 登录失败', meng_json);
      meng_showTip(meng_json.msg || '登录失败，请稍后重试', false);
    }
  });

  // 已登录用户访问登录页：给出提示并自动返回
  document.addEventListener('DOMContentLoaded', () => {
    const meng_user = meng_getUser();
    if (meng_getToken() && meng_user) {
      meng_showTip('您已登录：' + (meng_user.meng_nickname || meng_user.meng_username) + '，即将返回…', true);
      setTimeout(() => {
        location.href = meng_getRedirect();
      }, 2000);
    }
    // 「去注册」链接保留 redirect 参数
    const meng_registerLink = document.getElementById('meng_register_link');
    const meng_redirect = new URLSearchParams(location.search).get('redirect');
    if (meng_registerLink && meng_redirect) {
      meng_registerLink.href = 'register.html?redirect=' + encodeURIComponent(meng_redirect);
    }
  });
})();
