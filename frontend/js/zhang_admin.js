/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理公共脚本：管理员登录拦截、接口请求、弹窗、自绘确认框、分页、侧边栏
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;

  /* ===== 路径与跳转 ===== */
  function zhang_currentFile() {
    return window.location.pathname.split('/').pop() || 'index.html';
  }

  // 登录后需要回跳的后台页面，形如 admin/news.html
  function zhang_adminRedirect() {
    return 'admin/' + zhang_currentFile() + window.location.search;
  }

  function zhang_toLogin() {
    window.location.replace('../login.html?redirect=' + encodeURIComponent(zhang_adminRedirect()));
  }

  /* ===== 权限拦截提示 ===== */
  function zhang_showDeny(zhang_msg, zhang_backUrl) {
    let zhang_box = document.getElementById('zhang_admin_deny');
    if (!zhang_box) {
      zhang_box = document.createElement('div');
      zhang_box.id = 'zhang_admin_deny';
      zhang_box.className = 'zhang_admin_deny';
      document.body.appendChild(zhang_box);
    }

    zhang_box.innerHTML =
      '<div class="zhang_admin_deny_card">' +
      '<div class="zhang_admin_deny_mark" aria-hidden="true">!</div>' +
      '<h2 class="zhang_admin_deny_title">仅管理员可访问</h2>' +
      '<p class="zhang_admin_deny_text">' + zhang_common.zhang_escape(zhang_msg) + '</p>' +
      '<button class="zhang_btn zhang_btn_small zhang_btn_primary" type="button" id="zhang_admin_deny_back">返回个人中心</button>' +
      '</div>';
    zhang_box.hidden = false;

    const zhang_backBtn = document.getElementById('zhang_admin_deny_back');
    if (zhang_backBtn) {
      zhang_backBtn.addEventListener('click', () => {
        window.location.href = zhang_backUrl || '../profile.html';
      });
    }
    if (zhang_backUrl) {
      console.warn('[后台] ' + zhang_msg + '，即将跳转 ' + zhang_backUrl);
      window.setTimeout(() => {
        window.location.href = zhang_backUrl;
      }, 1600);
    }
  }

  /* ===== 管理员登录拦截 ===== */
  async function zhang_guard() {
    if (!zhang_common.zhang_getToken()) {
      console.warn('[后台] 未检测到登录令牌，跳转登录页');
      zhang_toLogin();
      return null;
    }

    let zhang_result;
    try {
      zhang_result = await zhang_common.zhang_request('/api/user/info');
    } catch (zhang_err) {
      console.error('[后台] 校验登录态失败：', zhang_err);
      zhang_showDeny('登录状态校验失败：' + zhang_err.message);
      return null;
    }

    if (!zhang_result || zhang_result.code !== 0) {
      console.error('[后台] 获取当前用户失败：', zhang_result);
      if (zhang_result && zhang_result.code === 401) {
        // 覆盖公共脚本的默认回跳地址，确保登录后回到后台页面
        zhang_toLogin();
      } else if (zhang_result && zhang_result.code === 403) {
        zhang_common.zhang_clearAuth();
        zhang_showDeny(zhang_result.msg || '该账号已被禁用');
      } else {
        zhang_showDeny((zhang_result && zhang_result.msg) || '无法获取当前登录用户');
      }
      return null;
    }

    const zhang_user = zhang_result.data || null;
    zhang_common.zhang_setUser(zhang_user);

    if (!zhang_user || zhang_user.role !== 'admin') {
      const zhang_name = (zhang_user && (zhang_user.nickname || zhang_user.username)) || '当前账号';
      zhang_showDeny('「' + zhang_name + '」不是管理员账号，正在返回个人中心…', '../profile.html');
      return null;
    }

    console.log('[后台] 管理员身份校验通过：', zhang_user);
    return zhang_user;
  }

  /* ===== 统一请求（code !== 0 抛错） ===== */
  async function zhang_req(zhang_path, zhang_options) {
    let zhang_result;
    try {
      zhang_result = await zhang_common.zhang_request(zhang_path, zhang_options);
    } catch (zhang_err) {
      console.error('[后台接口] ' + zhang_path + ' 请求异常：', zhang_err);
      throw zhang_err;
    }

    if (!zhang_result || zhang_result.code !== 0) {
      const zhang_msg = (zhang_result && zhang_result.msg) || '请求失败';
      console.error('[后台接口] ' + zhang_path + ' 返回错误：', zhang_result);
      if (zhang_result && zhang_result.code === 401) {
        zhang_toLogin();
      } else if (zhang_result && zhang_result.code === 403) {
        zhang_showDeny(zhang_msg);
      }
      throw new Error(zhang_msg);
    }

    return zhang_result.data;
  }

  /* ===== 弹窗 ===== */
  function zhang_openModal(zhang_id) {
    const zhang_mask = document.getElementById(zhang_id);
    if (!zhang_mask) return;
    zhang_mask.classList.add('zhang_is_open');
    const zhang_first = zhang_mask.querySelector('input:not([disabled]), select, textarea');
    if (zhang_first) {
      window.setTimeout(() => zhang_first.focus(), 60);
    }
  }

  function zhang_closeModal(zhang_id) {
    const zhang_mask = document.getElementById(zhang_id);
    if (zhang_mask) zhang_mask.classList.remove('zhang_is_open');
  }

  /* ===== 自绘确认框 ===== */
  function zhang_confirm(zhang_msg, zhang_okText) {
    return new Promise((zhang_resolve) => {
      let zhang_mask = document.getElementById('zhang_admin_confirm');
      if (!zhang_mask) {
        zhang_mask = document.createElement('div');
        zhang_mask.id = 'zhang_admin_confirm';
        zhang_mask.className = 'zhang_admin_confirm_mask';
        zhang_mask.innerHTML =
          '<div class="zhang_admin_confirm" role="dialog" aria-modal="true" aria-labelledby="zhang_admin_confirm_title">' +
          '<h3 class="zhang_admin_confirm_title" id="zhang_admin_confirm_title">操作确认</h3>' +
          '<p class="zhang_admin_confirm_text" id="zhang_admin_confirm_text"></p>' +
          '<div class="zhang_modal_actions">' +
          '<button class="zhang_btn zhang_btn_small zhang_btn_ghost" type="button" id="zhang_admin_confirm_cancel">取消</button>' +
          '<button class="zhang_btn zhang_btn_small zhang_btn_danger" type="button" id="zhang_admin_confirm_ok">确定</button>' +
          '</div></div>';
        document.body.appendChild(zhang_mask);
      }

      const zhang_textEl = document.getElementById('zhang_admin_confirm_text');
      const zhang_okBtn = document.getElementById('zhang_admin_confirm_ok');
      const zhang_cancelBtn = document.getElementById('zhang_admin_confirm_cancel');

      zhang_textEl.textContent = zhang_msg || '确定执行该操作吗？';
      zhang_okBtn.textContent = zhang_okText || '确定';

      function zhang_finish(zhang_ok) {
        zhang_mask.classList.remove('zhang_is_open');
        document.removeEventListener('keydown', zhang_onKey);
        zhang_okBtn.onclick = null;
        zhang_cancelBtn.onclick = null;
        zhang_mask.onclick = null;
        zhang_resolve(zhang_ok);
      }

      function zhang_onKey(zhang_event) {
        if (zhang_event.key === 'Escape') zhang_finish(false);
      }

      zhang_okBtn.onclick = () => zhang_finish(true);
      zhang_cancelBtn.onclick = () => zhang_finish(false);
      zhang_mask.onclick = (zhang_event) => {
        if (zhang_event.target === zhang_mask) zhang_finish(false);
      };
      document.addEventListener('keydown', zhang_onKey);

      zhang_mask.classList.add('zhang_is_open');
      console.log('[后台] 确认框：' + zhang_textEl.textContent);
    });
  }

  /* ===== 按钮加载态 ===== */
  function zhang_btnLoading(zhang_btn, zhang_loading, zhang_text) {
    if (!zhang_btn) return;
    if (!zhang_btn.getAttribute('data-zhang-text')) {
      zhang_btn.setAttribute('data-zhang-text', zhang_btn.textContent);
    }
    if (zhang_loading) {
      zhang_btn.disabled = true;
      zhang_btn.textContent = zhang_text || '处理中…';
    } else {
      zhang_btn.disabled = false;
      zhang_btn.textContent = zhang_btn.getAttribute('data-zhang-text');
    }
  }

  /* ===== 分页 ===== */
  function zhang_fillPager(zhang_el, zhang_page, zhang_pages, zhang_onChange) {
    if (!zhang_el) return;
    zhang_common.zhang_pager(zhang_el, zhang_page, zhang_pages, zhang_onChange);
  }

  /* ===== 侧边栏：高亮 + 当前管理员 ===== */
  function zhang_sideActive(zhang_file, zhang_user) {
    const zhang_menu = document.getElementById('zhang_admin_menu');
    if (zhang_menu) {
      zhang_menu.querySelectorAll('a').forEach((zhang_a) => {
        if (zhang_a.getAttribute('href') === zhang_file) {
          zhang_a.classList.add('zhang_is_active');
        } else {
          zhang_a.classList.remove('zhang_is_active');
        }
      });
    }

    const zhang_box = document.getElementById('zhang_admin_side_user');
    if (!zhang_box) return;

    const zhang_me = zhang_user || zhang_common.zhang_getUser() || {};
    const zhang_name = zhang_me.nickname || zhang_me.username || '管理员';
    zhang_box.innerHTML =
      '<span class="zhang_avatar">' + zhang_common.zhang_escape(String(zhang_name).slice(0, 1)) + '</span>' +
      '<span class="zhang_admin_side_name">' + zhang_common.zhang_escape(zhang_name) +
      '<small>管理员 · ' + zhang_common.zhang_escape(zhang_me.username || '') + '</small></span>' +
      '<button class="zhang_link_btn" type="button" id="zhang_admin_logout">退出</button>';

    const zhang_logoutBtn = document.getElementById('zhang_admin_logout');
    if (zhang_logoutBtn) {
      zhang_logoutBtn.addEventListener('click', () => {
        console.log('[后台] 管理员主动退出登录');
        zhang_common.zhang_logout();
      });
    }
  }

  /* ===== 弹窗通用关闭行为 ===== */
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.zhang_modal_mask').forEach((zhang_mask) => {
      zhang_mask.addEventListener('click', (zhang_event) => {
        if (zhang_event.target === zhang_mask) {
          zhang_mask.classList.remove('zhang_is_open');
        }
      });
      zhang_mask.querySelectorAll('[data-zhang-close]').forEach((zhang_btn) => {
        zhang_btn.addEventListener('click', () => {
          zhang_closeModal(zhang_btn.getAttribute('data-zhang-close'));
        });
      });
    });

    document.addEventListener('keydown', (zhang_event) => {
      if (zhang_event.key !== 'Escape') return;
      document.querySelectorAll('.zhang_modal_mask.zhang_is_open').forEach((zhang_mask) => {
        zhang_mask.classList.remove('zhang_is_open');
      });
    });
  });

  window.zhang_admin = {
    zhang_guard,
    zhang_req,
    zhang_openModal,
    zhang_closeModal,
    zhang_confirm,
    zhang_fillPager,
    zhang_sideActive,
    zhang_btnLoading,
    zhang_showDeny,
    zhang_toLogin
  };
})();
