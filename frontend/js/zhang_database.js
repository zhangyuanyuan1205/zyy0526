/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接页脚本：提交账号密码 → 调用 /api/db/test → 展示成功或错误提示
 */
(function () {
  'use strict';

  const zhang_form = document.getElementById('zhang_db_form');
  const zhang_userInput = document.getElementById('zhang_user');
  const zhang_passwordInput = document.getElementById('zhang_password');
  const zhang_pwdToggle = document.getElementById('zhang_pwd_toggle');
  const zhang_submitBtn = document.getElementById('zhang_submit');
  const zhang_resultBox = document.getElementById('zhang_result');
  const zhang_resultMsg = document.getElementById('zhang_result_msg');
  const zhang_resultList = document.getElementById('zhang_result_list');

  // 直接用 file:// 打开本页时，相对路径接口不可用，固定指向本地后端
  const zhang_apiBase = window.location.protocol === 'file:' ? 'http://localhost:9526' : '';

  // 统一的结果提示区渲染
  function zhang_showResult(zhang_type, zhang_msg, zhang_items) {
    zhang_resultBox.className = 'zhang_result zhang_result_show zhang_result_' + zhang_type;
    zhang_resultMsg.textContent = zhang_msg;
    zhang_resultList.innerHTML = '';

    (zhang_items || []).forEach((zhang_text) => {
      const zhang_li = document.createElement('li');
      zhang_li.textContent = zhang_text;
      zhang_resultList.appendChild(zhang_li);
    });
  }

  function zhang_setLoading(zhang_loading) {
    zhang_submitBtn.disabled = zhang_loading;
    zhang_submitBtn.textContent = zhang_loading ? '连接中…' : '连接数据库';
  }

  async function zhang_connect(zhang_event) {
    zhang_event.preventDefault();

    const zhang_user = zhang_userInput.value.trim();
    const zhang_password = zhang_passwordInput.value;

    if (!zhang_user || !zhang_password) {
      console.error('[数据库连接] 校验未通过：用户名或密码为空');
      zhang_showResult('fail', '用户名和密码不能为空，请填写后再试', []);
      (zhang_user ? zhang_passwordInput : zhang_userInput).focus();
      return;
    }

    zhang_setLoading(true);
    zhang_showResult('pending', '正在连接 MySQL 数据库…', []);

    try {
      const zhang_response = await fetch(zhang_apiBase + '/api/db/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: zhang_user, password: zhang_password })
      });
      const zhang_result = await zhang_response.json();

      if (zhang_result.code === 0) {
        console.log('[接口] POST /api/db/test 连接成功：', zhang_result);
        zhang_showResult('ok', zhang_result.msg, [
          '主机：' + zhang_result.data.host,
          '账号：' + zhang_result.data.user,
          'MySQL 版本：' + zhang_result.data.version,
          '可见数据库数量：' + zhang_result.data.databaseCount + ' 个',
          '项目库 ' + zhang_result.data.projectDatabase + '：' +
            (zhang_result.data.projectDatabaseExists ? '已存在' : '尚未创建')
        ]);
      } else {
        console.error('[接口] POST /api/db/test 连接失败：', zhang_result);
        zhang_showResult(
          'fail',
          zhang_result.msg,
          zhang_result.data && zhang_result.data.errorCode ? ['错误码：' + zhang_result.data.errorCode] : []
        );
      }
    } catch (zhang_err) {
      console.error('[接口] POST /api/db/test 请求异常：', zhang_err);
      zhang_showResult('fail', '请求失败：无法连接后端服务，请确认服务已在 9526 端口启动', []);
    } finally {
      zhang_setLoading(false);
    }
  }

  // 密码显示 / 隐藏
  zhang_pwdToggle.addEventListener('click', () => {
    const zhang_visible = zhang_passwordInput.type === 'text';
    zhang_passwordInput.type = zhang_visible ? 'password' : 'text';
    zhang_pwdToggle.textContent = zhang_visible ? '显示' : '隐藏';
    zhang_passwordInput.focus();
  });

  zhang_form.addEventListener('submit', zhang_connect);
})();
