/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 注册页脚本：正则校验、密码强度、注册接口、成功后跳转登录
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;
  const zhang_form = document.getElementById('zhang_register_form');
  const zhang_username = document.getElementById('zhang_reg_username');
  const zhang_nickname = document.getElementById('zhang_reg_nickname');
  const zhang_phone = document.getElementById('zhang_reg_phone');
  const zhang_password = document.getElementById('zhang_reg_password');
  const zhang_confirm = document.getElementById('zhang_reg_confirm');
  const zhang_agree = document.getElementById('zhang_reg_agree');
  const zhang_alert = document.getElementById('zhang_reg_alert');
  const zhang_submit = document.getElementById('zhang_reg_submit');
  const zhang_strengthBar = document.getElementById('zhang_strength_bar');
  const zhang_strengthText = document.getElementById('zhang_strength_text');

  const zhang_USERNAME_RE = /^[A-Za-z][A-Za-z0-9_]{3,19}$/;
  const zhang_PHONE_RE = /^1[3-9]\d{9}$/;

  // 密码显隐
  document.getElementById('zhang_reg_pwd_toggle').addEventListener('click', function () {
    const zhang_isPwd = zhang_password.type === 'password';
    zhang_password.type = zhang_isPwd ? 'text' : 'password';
    this.innerHTML = zhang_isPwd
      ? '<span class="zhang_iconfont zhang_icon_eye_off" aria-hidden="true"></span>'
      : '<span class="zhang_iconfont zhang_icon_eye" aria-hidden="true"></span>';
  });

  // 密码强度：长度 + 字符种类
  function zhang_updateStrength() {
    const zhang_value = zhang_password.value;
    let zhang_types = 0;
    if (/[a-z]/.test(zhang_value)) zhang_types += 1;
    if (/[A-Z]/.test(zhang_value)) zhang_types += 1;
    if (/\d/.test(zhang_value)) zhang_types += 1;
    if (/[^A-Za-z0-9]/.test(zhang_value)) zhang_types += 1;

    let zhang_level = 0;
    if (zhang_value.length > 0) zhang_level = 1;
    if (zhang_value.length >= 8 && zhang_types >= 2) zhang_level = 2;
    if (zhang_value.length >= 10 && zhang_types >= 3) zhang_level = 3;

    const zhang_percent = [0, 34, 67, 100][zhang_level];
    const zhang_colors = ['#ff6b6b', '#ff6b6b', '#ffb454', '#2ee6c5'];
    const zhang_texts = ['未输入', '偏弱', '中等', '较强'];

    zhang_strengthBar.style.width = zhang_percent + '%';
    zhang_strengthBar.style.background = zhang_colors[zhang_level];
    zhang_strengthText.textContent = zhang_texts[zhang_level];
  }

  zhang_password.addEventListener('input', zhang_updateStrength);

  function zhang_showAlert(zhang_msg, zhang_isError) {
    zhang_alert.hidden = false;
    zhang_alert.className = 'zhang_alert ' + (zhang_isError ? 'zhang_alert_error' : 'zhang_alert_success');
    zhang_alert.textContent = zhang_msg;
  }

  function zhang_clearErrors() {
    ['zhang_reg_username_error', 'zhang_reg_nickname_error', 'zhang_reg_phone_error',
      'zhang_reg_password_error', 'zhang_reg_confirm_error'].forEach((zhang_id) => {
      document.getElementById(zhang_id).textContent = '';
    });
    zhang_alert.hidden = true;
  }

  zhang_form.addEventListener('submit', async function (zhang_event) {
    zhang_event.preventDefault();
    zhang_clearErrors();

    const zhang_usernameValue = zhang_username.value.trim();
    const zhang_nicknameValue = zhang_nickname.value.trim();
    const zhang_phoneValue = zhang_phone.value.trim();
    const zhang_passwordValue = zhang_password.value;
    const zhang_confirmValue = zhang_confirm.value;

    let zhang_hasError = false;
    if (!zhang_USERNAME_RE.test(zhang_usernameValue)) {
      document.getElementById('zhang_reg_username_error').textContent = '需以字母开头，4-20 位字母、数字或下划线';
      zhang_hasError = true;
    }
    if (zhang_nicknameValue.length > 32) {
      document.getElementById('zhang_reg_nickname_error').textContent = '昵称不能超过 32 个字符';
      zhang_hasError = true;
    }
    if (!zhang_PHONE_RE.test(zhang_phoneValue)) {
      document.getElementById('zhang_reg_phone_error').textContent = '请输入正确的 11 位手机号';
      zhang_hasError = true;
    }
    if (zhang_passwordValue.length < 6 || zhang_passwordValue.length > 20 || /\s/.test(zhang_passwordValue)) {
      document.getElementById('zhang_reg_password_error').textContent = '密码需为 6-20 位且不含空格';
      zhang_hasError = true;
    }
    if (zhang_confirmValue !== zhang_passwordValue) {
      document.getElementById('zhang_reg_confirm_error').textContent = '两次输入的密码不一致';
      zhang_hasError = true;
    }
    if (!zhang_agree.checked) {
      zhang_showAlert('请先阅读并同意《安立方用户使用说明》', true);
      zhang_hasError = true;
    }
    if (zhang_hasError) return;

    zhang_submit.disabled = true;
    zhang_submit.textContent = '注册中…';

    try {
      const zhang_result = await zhang_common.zhang_request('/api/user/register', {
        method: 'POST',
        body: {
          username: zhang_usernameValue,
          nickname: zhang_nicknameValue,
          phone: zhang_phoneValue,
          password: zhang_passwordValue
        }
      });

      if (zhang_result.code !== 0) {
        zhang_showAlert(zhang_result.msg || '注册失败', true);
        return;
      }

      zhang_showAlert('注册成功，即将跳转到登录页…', false);
      window.setTimeout(() => {
        window.location.href = 'login.html?username=' + encodeURIComponent(zhang_usernameValue);
      }, 800);
    } catch (zhang_err) {
      console.error('[注册] 失败：', zhang_err);
      zhang_showAlert(zhang_err.message, true);
    } finally {
      zhang_submit.disabled = false;
      zhang_submit.textContent = '注册账号';
    }
  });
})();
