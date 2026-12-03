/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录页脚本：Canvas 图形验证码、表单校验、登录接口、?redirect= 回跳
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;
  const zhang_form = document.getElementById('zhang_login_form');
  const zhang_username = document.getElementById('zhang_username');
  const zhang_password = document.getElementById('zhang_password');
  const zhang_captchaInput = document.getElementById('zhang_captcha_input');
  const zhang_captchaCanvas = document.getElementById('zhang_captcha_canvas');
  const zhang_alert = document.getElementById('zhang_login_alert');
  const zhang_submit = document.getElementById('zhang_login_submit');

  const zhang_CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXY3456789';
  let zhang_captchaCode = '';

  // ===== 图形验证码 =====
  function zhang_drawCaptcha() {
    const zhang_ctx = zhang_captchaCanvas.getContext('2d');
    const zhang_width = zhang_captchaCanvas.width;
    const zhang_height = zhang_captchaCanvas.height;

    zhang_ctx.clearRect(0, 0, zhang_width, zhang_height);
    const zhang_gradient = zhang_ctx.createLinearGradient(0, 0, zhang_width, zhang_height);
    zhang_gradient.addColorStop(0, '#0b1c2d');
    zhang_gradient.addColorStop(1, '#0e2a30');
    zhang_ctx.fillStyle = zhang_gradient;
    zhang_ctx.fillRect(0, 0, zhang_width, zhang_height);

    // 干扰线
    for (let zhang_i = 0; zhang_i < 4; zhang_i += 1) {
      zhang_ctx.strokeStyle = 'rgba(147, 168, 192, ' + (0.15 + Math.random() * 0.2) + ')';
      zhang_ctx.lineWidth = 1;
      zhang_ctx.beginPath();
      zhang_ctx.moveTo(Math.random() * zhang_width, Math.random() * zhang_height);
      zhang_ctx.lineTo(Math.random() * zhang_width, Math.random() * zhang_height);
      zhang_ctx.stroke();
    }

    // 4 位字符
    zhang_captchaCode = '';
    for (let zhang_i = 0; zhang_i < 4; zhang_i += 1) {
      const zhang_char = zhang_CAPTCHA_CHARS.charAt(Math.floor(Math.random() * zhang_CAPTCHA_CHARS.length));
      zhang_captchaCode += zhang_char;
      zhang_ctx.save();
      zhang_ctx.translate(20 + zhang_i * 27, 28 + (Math.random() - 0.5) * 8);
      zhang_ctx.rotate((Math.random() - 0.5) * 0.5);
      zhang_ctx.font = 'bold ' + (22 + Math.random() * 4) + 'px "Segoe UI", sans-serif';
      zhang_ctx.fillStyle = ['#ffb454', '#2ee6c5', '#7abaff', '#e9f2ff'][zhang_i % 4];
      zhang_ctx.fillText(zhang_char, 0, 0);
      zhang_ctx.restore();
    }

    // 干扰点
    for (let zhang_i = 0; zhang_i < 26; zhang_i += 1) {
      zhang_ctx.fillStyle = 'rgba(233, 242, 255, ' + (0.1 + Math.random() * 0.35) + ')';
      zhang_ctx.beginPath();
      zhang_ctx.arc(Math.random() * zhang_width, Math.random() * zhang_height, Math.random() * 1.6, 0, Math.PI * 2);
      zhang_ctx.fill();
    }

    console.log('[验证码] 已刷新（页面内不打印明文，保证安全性）');
  }

  zhang_captchaCanvas.addEventListener('click', () => {
    zhang_drawCaptcha();
    zhang_captchaInput.value = '';
    document.getElementById('zhang_captcha_error').textContent = '';
  });

  // ===== 密码显隐 =====
  document.getElementById('zhang_pwd_toggle').addEventListener('click', function () {
    const zhang_isPwd = zhang_password.type === 'password';
    zhang_password.type = zhang_isPwd ? 'text' : 'password';
    this.innerHTML = zhang_isPwd
      ? '<span class="zhang_iconfont zhang_icon_eye_off" aria-hidden="true"></span>'
      : '<span class="zhang_iconfont zhang_icon_eye" aria-hidden="true"></span>';
  });

  // ===== 提示 =====
  function zhang_showAlert(zhang_msg, zhang_isError) {
    zhang_alert.hidden = false;
    zhang_alert.className = 'zhang_alert ' + (zhang_isError ? 'zhang_alert_error' : 'zhang_alert_success');
    zhang_alert.textContent = zhang_msg;
  }

  function zhang_clearErrors() {
    ['zhang_username_error', 'zhang_password_error', 'zhang_captcha_error'].forEach((zhang_id) => {
      document.getElementById(zhang_id).textContent = '';
    });
    zhang_alert.hidden = true;
  }

  // ===== 登录 =====
  zhang_form.addEventListener('submit', async function (zhang_event) {
    zhang_event.preventDefault();
    zhang_clearErrors();

    const zhang_usernameValue = zhang_username.value.trim();
    const zhang_passwordValue = zhang_password.value;
    const zhang_captchaValue = zhang_captchaInput.value.trim().toUpperCase();

    let zhang_hasError = false;
    if (!/^[A-Za-z][A-Za-z0-9_]{3,19}$/.test(zhang_usernameValue)) {
      document.getElementById('zhang_username_error').textContent = '用户名需以字母开头，4-20 位字母、数字或下划线';
      zhang_hasError = true;
    }
    if (zhang_passwordValue.length < 6) {
      document.getElementById('zhang_password_error').textContent = '密码至少 6 位';
      zhang_hasError = true;
    }
    if (zhang_captchaValue.length !== 4 || zhang_captchaValue !== zhang_captchaCode) {
      document.getElementById('zhang_captcha_error').textContent = '验证码不正确，请重新输入或点击图片刷新';
      zhang_hasError = true;
      zhang_drawCaptcha();
    }
    if (zhang_hasError) return;

    zhang_submit.disabled = true;
    zhang_submit.textContent = '登录中…';

    try {
      const zhang_result = await zhang_common.zhang_request('/api/user/login', {
        method: 'POST',
        body: { username: zhang_usernameValue, password: zhang_passwordValue }
      });

      if (zhang_result.code !== 0) {
        zhang_showAlert(zhang_result.msg || '登录失败', true);
        zhang_drawCaptcha();
        zhang_captchaInput.value = '';
        return;
      }

      zhang_common.zhang_setAuth(zhang_result.data.token, zhang_result.data.user);
      zhang_showAlert('登录成功，正在跳转…', false);

      // 只允许站内相对路径回跳，避免开放重定向
      const zhang_params = new URLSearchParams(window.location.search);
      let zhang_redirect = zhang_params.get('redirect') || 'index.html';
      if (/^(https?:)?\/\//i.test(zhang_redirect)) zhang_redirect = 'index.html';

      window.setTimeout(() => {
        window.location.href = zhang_redirect;
      }, 600);
    } catch (zhang_err) {
      console.error('[登录] 失败：', zhang_err);
      zhang_showAlert(zhang_err.message, true);
    } finally {
      zhang_submit.disabled = false;
      zhang_submit.textContent = '登录';
    }
  });

  // ===== 初始化 =====
  zhang_drawCaptcha();

  // 从注册页带过来的用户名自动填充
  const zhang_prefill = new URLSearchParams(window.location.search).get('username');
  if (zhang_prefill) {
    zhang_username.value = zhang_prefill;
    zhang_password.focus();
  }
})();
