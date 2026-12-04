/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 注册页逻辑：表单正则校验（含两次密码一致）+ 调用 /api/user/register
 */
(function () {
  const meng_USERNAME_REG = /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/;
  const meng_PHONE_REG = /^1[3-9]\d{9}$/;
  const meng_PASSWORD_MIN = 6;
  const meng_PASSWORD_MAX = 20;

  const meng_form = document.getElementById('meng_register_form');
  const meng_usernameInput = document.getElementById('meng_username');
  const meng_nicknameInput = document.getElementById('meng_nickname');
  const meng_phoneInput = document.getElementById('meng_phone');
  const meng_passwordInput = document.getElementById('meng_password');
  const meng_confirmInput = document.getElementById('meng_password_confirm');
  const meng_submitBtn = document.getElementById('meng_register_submit');
  const meng_tipEl = document.getElementById('meng_register_tip');

  function meng_showTip(meng_text, meng_isOk) {
    meng_tipEl.textContent = meng_text;
    meng_tipEl.className = 'meng_form-tip meng_show ' + (meng_isOk ? 'meng_ok' : 'meng_err');
  }

  function meng_hideTip() {
    meng_tipEl.className = 'meng_form-tip';
    meng_tipEl.textContent = '';
  }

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

  function meng_validateNickname() {
    const meng_value = meng_nicknameInput.value.trim();
    let meng_msg = '';
    if (!meng_value) {
      meng_msg = '请输入昵称';
    } else if (meng_value.length < 2 || meng_value.length > 16) {
      meng_msg = '昵称长度需为 2-16 个字符';
    }
    meng_setFieldError(meng_nicknameInput, 'meng_nickname_error', meng_msg);
    return !meng_msg;
  }

  // 手机号选填，填了才校验
  function meng_validatePhone() {
    const meng_value = meng_phoneInput.value.trim();
    let meng_msg = '';
    if (meng_value && !meng_PHONE_REG.test(meng_value)) {
      meng_msg = '手机号需为 1[3-9] 开头的 11 位数字';
    }
    meng_setFieldError(meng_phoneInput, 'meng_phone_error', meng_msg);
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

  function meng_validateConfirm() {
    const meng_value = meng_confirmInput.value;
    let meng_msg = '';
    if (!meng_value) {
      meng_msg = '请再次输入密码';
    } else if (meng_value !== meng_passwordInput.value) {
      meng_msg = '两次输入的密码不一致';
    }
    meng_setFieldError(meng_confirmInput, 'meng_password_confirm_error', meng_msg);
    return !meng_msg;
  }

  // 输入时即时清除错误状态
  [
    [meng_usernameInput, meng_validateUsername],
    [meng_nicknameInput, meng_validateNickname],
    [meng_phoneInput, meng_validatePhone],
    [meng_passwordInput, meng_validatePassword],
    [meng_confirmInput, meng_validateConfirm]
  ].forEach(([meng_input, meng_validator]) => {
    meng_input.addEventListener('input', () => {
      if (meng_input.classList.contains('meng_invalid')) meng_validator();
      meng_hideTip();
    });
  });

  meng_form.addEventListener('submit', async (meng_event) => {
    meng_event.preventDefault();
    const meng_checks = [
      meng_validateUsername(),
      meng_validateNickname(),
      meng_validatePhone(),
      meng_validatePassword(),
      meng_validateConfirm()
    ];
    if (meng_checks.includes(false)) {
      meng_showTip('请先修正表单中的错误', false);
      return;
    }

    meng_submitBtn.disabled = true;
    meng_submitBtn.textContent = '注册中…';
    meng_showTip('正在提交注册信息，请稍候…', true);

    const meng_json = await meng_api('/user/register', {
      method: 'POST',
      body: JSON.stringify({
        meng_username: meng_usernameInput.value.trim(),
        meng_password: meng_passwordInput.value,
        meng_phone: meng_phoneInput.value.trim(),
        meng_nickname: meng_nicknameInput.value.trim()
      })
    });

    if (meng_json.code === 0) {
      console.log('[MENG][register] 注册成功', meng_json.data);
      meng_showTip('注册成功，2 秒后前往登录页…', true);
      setTimeout(() => {
        location.href = 'login.html';
      }, 2000);
      return;
    }

    console.error('[MENG][register] 注册失败', meng_json);
    meng_submitBtn.disabled = false;
    meng_submitBtn.textContent = '注册';
    meng_showTip(meng_json.msg || '注册失败，请稍后重试', false);
  });
})();
