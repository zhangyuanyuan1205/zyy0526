/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 全站公共脚本：接口请求封装、登录态渲染、Toast 提示、分页组件、收藏（localStorage）
 */
(function () {
  'use strict';

  // 直接用 file:// 打开页面时，接口固定指向本地后端
  const zhang_apiBase = window.location.protocol === 'file:' ? 'http://localhost:9526' : '';
  const zhang_TOKEN_KEY = 'zhang_token';
  const zhang_USER_KEY = 'zhang_user';
  const zhang_FAV_KEY = 'zhang_favorites';

  /* ===== 登录态存取 ===== */
  function zhang_getToken() {
    return localStorage.getItem(zhang_TOKEN_KEY) || '';
  }

  function zhang_setAuth(zhang_token, zhang_user) {
    localStorage.setItem(zhang_TOKEN_KEY, zhang_token);
    localStorage.setItem(zhang_USER_KEY, JSON.stringify(zhang_user));
  }

  function zhang_clearAuth() {
    localStorage.removeItem(zhang_TOKEN_KEY);
    localStorage.removeItem(zhang_USER_KEY);
  }

  function zhang_getUser() {
    try {
      return JSON.parse(localStorage.getItem(zhang_USER_KEY) || 'null');
    } catch (zhang_err) {
      return null;
    }
  }

  function zhang_setUser(zhang_user) {
    localStorage.setItem(zhang_USER_KEY, JSON.stringify(zhang_user));
  }

  // 是否在 admin 子目录
  function zhang_isAdminPage() {
    return /\/admin\//.test(window.location.pathname);
  }

  function zhang_loginUrl(zhang_redirect) {
    const zhang_prefix = zhang_isAdminPage() ? '../' : '';
    const zhang_target = zhang_redirect || (window.location.pathname.split('/').pop() + window.location.search);
    return zhang_prefix + 'login.html?redirect=' + encodeURIComponent(zhang_target);
  }

  /* ===== 统一请求 ===== */
  async function zhang_request(zhang_path, zhang_options) {
    const zhang_opt = zhang_options || {};
    const zhang_headers = { 'Content-Type': 'application/json' };
    const zhang_token = zhang_getToken();
    if (zhang_token) {
      zhang_headers.Authorization = 'Bearer ' + zhang_token;
    }

    let zhang_response;
    try {
      zhang_response = await fetch(zhang_apiBase + zhang_path, {
        method: zhang_opt.method || 'GET',
        headers: zhang_headers,
        body: zhang_opt.body === undefined ? undefined : JSON.stringify(zhang_opt.body)
      });
    } catch (zhang_err) {
      console.error('[接口] ' + zhang_path + ' 网络请求失败：', zhang_err);
      throw new Error('无法连接后端服务，请确认已在 9526 端口启动后端');
    }

    let zhang_result;
    try {
      zhang_result = await zhang_response.json();
    } catch (zhang_err) {
      console.error('[接口] ' + zhang_path + ' 返回格式异常，HTTP ' + zhang_response.status);
      throw new Error('接口返回格式异常（HTTP ' + zhang_response.status + '）');
    }

    console.log('[接口] ' + (zhang_opt.method || 'GET') + ' ' + zhang_path + ' 返回：', zhang_result);

    if (zhang_result.code === 401) {
      zhang_clearAuth();
      if (!/login\.html$/.test(window.location.pathname)) {
        window.location.href = zhang_loginUrl();
      }
    }
    return zhang_result;
  }

  // 校验 code === 0，直接返回 data
  function zhang_ensureOk(zhang_result) {
    if (!zhang_result || zhang_result.code !== 0) {
      throw new Error((zhang_result && zhang_result.msg) || '请求失败');
    }
    return zhang_result.data;
  }

  /* ===== 页头 / 页脚渲染 ===== */
  function zhang_renderHeader(zhang_current) {
    const zhang_el = document.getElementById('zhang_head_user');
    if (zhang_el) {
      const zhang_user = zhang_getUser();
      if (zhang_getToken() && zhang_user) {
        zhang_el.innerHTML =
          '<a class="zhang_user_chip" href="' + (zhang_isAdminPage() ? '../profile.html' : 'profile.html') + '">' +
          '<span class="zhang_avatar">' + zhang_escape((zhang_user.nickname || zhang_user.username || '安').slice(0, 1)) + '</span>' +
          zhang_escape(zhang_user.nickname || zhang_user.username) + '</a>' +
          '<button class="zhang_link_btn" type="button" id="zhang_logout_btn">退出</button>';
        const zhang_logoutBtn = document.getElementById('zhang_logout_btn');
        if (zhang_logoutBtn) {
          zhang_logoutBtn.addEventListener('click', zhang_logout);
        }
      } else {
        zhang_el.innerHTML =
          '<a class="zhang_btn zhang_btn_small zhang_btn_ghost" href="' + (zhang_isAdminPage() ? '../login.html' : 'login.html') + '">登录</a>' +
          '<a class="zhang_btn zhang_btn_small zhang_btn_primary" href="' + (zhang_isAdminPage() ? '../register.html' : 'register.html') + '">注册</a>';
      }
    }

    // 当前页高亮
    const zhang_links = document.querySelectorAll('.zhang_nav_links a');
    const zhang_file = zhang_current || window.location.pathname.split('/').pop() || 'index.html';
    zhang_links.forEach((zhang_a) => {
      if (zhang_a.getAttribute('href') === zhang_file) {
        zhang_a.classList.add('zhang_is_active');
      }
    });
  }

  function zhang_renderFooterState() {
    const zhang_el = document.getElementById('zhang_footer_user');
    if (!zhang_el) return;
    const zhang_user = zhang_getUser();
    zhang_el.textContent = zhang_getToken() && zhang_user
      ? '已登录：' + (zhang_user.nickname || zhang_user.username)
      : '未登录 · 登录后可记录安立方指数';
  }

  // 拉取最新用户信息，保持登录态与昵称同步
  async function zhang_refreshUser() {
    if (!zhang_getToken()) return null;
    try {
      const zhang_data = zhang_ensureOk(await zhang_request('/api/user/info'));
      zhang_setUser(zhang_data);
      zhang_renderHeader();
      zhang_renderFooterState();
      return zhang_data;
    } catch (zhang_err) {
      console.error('[登录态] 刷新失败：', zhang_err.message);
      return null;
    }
  }

  async function zhang_logout() {
    try {
      await zhang_request('/api/user/logout', { method: 'POST' });
    } catch (zhang_err) {
      console.warn('[退出登录] 接口调用失败，仍清除本地登录态：', zhang_err.message);
    }
    zhang_clearAuth();
    zhang_toast('已退出登录', 'success');
    window.setTimeout(() => {
      window.location.href = zhang_isAdminPage() ? '../index.html' : 'index.html';
    }, 500);
  }

  // 需要登录的页面调用；未登录则跳转登录页
  function zhang_requireLogin() {
    if (!zhang_getToken()) {
      window.location.href = zhang_loginUrl();
      return false;
    }
    return true;
  }

  /* ===== Toast ===== */
  function zhang_toast(zhang_msg, zhang_type) {
    let zhang_wrap = document.querySelector('.zhang_toast_wrap');
    if (!zhang_wrap) {
      zhang_wrap = document.createElement('div');
      zhang_wrap.className = 'zhang_toast_wrap';
      document.body.appendChild(zhang_wrap);
    }
    const zhang_item = document.createElement('div');
    zhang_item.className = 'zhang_toast' + (zhang_type ? ' zhang_toast_' + zhang_type : '');
    zhang_item.textContent = zhang_msg;
    zhang_wrap.appendChild(zhang_item);
    window.setTimeout(() => {
      zhang_item.remove();
    }, 2600);
  }

  /* ===== 工具函数 ===== */
  function zhang_escape(zhang_text) {
    return String(zhang_text === undefined || zhang_text === null ? '' : zhang_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function zhang_debounce(zhang_fn, zhang_delay) {
    let zhang_timer = 0;
    return function () {
      const zhang_args = arguments;
      const zhang_self = this;
      window.clearTimeout(zhang_timer);
      zhang_timer = window.setTimeout(() => zhang_fn.apply(zhang_self, zhang_args), zhang_delay || 300);
    };
  }

  function zhang_query(zhang_obj) {
    return Object.keys(zhang_obj)
      .filter((zhang_key) => zhang_obj[zhang_key] !== undefined && zhang_obj[zhang_key] !== null && zhang_obj[zhang_key] !== '')
      .map((zhang_key) => encodeURIComponent(zhang_key) + '=' + encodeURIComponent(zhang_obj[zhang_key]))
      .join('&');
  }

  // 简易分页组件
  function zhang_pager(zhang_el, zhang_page, zhang_pages, zhang_onChange) {
    if (!zhang_el) return;
    zhang_el.innerHTML = '';
    if (!zhang_pages || zhang_pages <= 1) return;

    const zhang_prev = document.createElement('button');
    zhang_prev.type = 'button';
    zhang_prev.textContent = '上一页';
    zhang_prev.disabled = zhang_page <= 1;
    zhang_prev.addEventListener('click', () => zhang_onChange(zhang_page - 1));
    zhang_el.appendChild(zhang_prev);

    const zhang_start = Math.max(1, zhang_page - 2);
    const zhang_end = Math.min(zhang_pages, zhang_start + 4);
    for (let zhang_i = zhang_start; zhang_i <= zhang_end; zhang_i += 1) {
      const zhang_btn = document.createElement('button');
      zhang_btn.type = 'button';
      zhang_btn.textContent = String(zhang_i);
      if (zhang_i === zhang_page) zhang_btn.classList.add('zhang_is_active');
      zhang_btn.addEventListener('click', () => zhang_onChange(zhang_i));
      zhang_el.appendChild(zhang_btn);
    }

    const zhang_next = document.createElement('button');
    zhang_next.type = 'button';
    zhang_next.textContent = '下一页';
    zhang_next.disabled = zhang_page >= zhang_pages;
    zhang_next.addEventListener('click', () => zhang_onChange(zhang_page + 1));
    zhang_el.appendChild(zhang_next);

    const zhang_info = document.createElement('span');
    zhang_info.className = 'zhang_pager_info';
    zhang_info.textContent = '第 ' + zhang_page + ' / ' + zhang_pages + ' 页';
    zhang_el.appendChild(zhang_info);
  }

  /* ===== 收藏（localStorage） ===== */
  function zhang_getFavorites() {
    try {
      const zhang_list = JSON.parse(localStorage.getItem(zhang_FAV_KEY) || '[]');
      return Array.isArray(zhang_list) ? zhang_list : [];
    } catch (zhang_err) {
      return [];
    }
  }

  function zhang_isFavorite(zhang_type, zhang_id) {
    return zhang_getFavorites().some((zhang_item) => zhang_item.type === zhang_type && String(zhang_item.id) === String(zhang_id));
  }

  function zhang_toggleFavorite(zhang_item) {
    const zhang_list = zhang_getFavorites();
    const zhang_index = zhang_list.findIndex((zhang_fav) => zhang_fav.type === zhang_item.type && String(zhang_fav.id) === String(zhang_item.id));
    if (zhang_index >= 0) {
      zhang_list.splice(zhang_index, 1);
      localStorage.setItem(zhang_FAV_KEY, JSON.stringify(zhang_list));
      return false;
    }
    zhang_list.unshift({
      type: zhang_item.type,
      id: zhang_item.id,
      title: zhang_item.title,
      category: zhang_item.category || '',
      time: new Date().toISOString()
    });
    localStorage.setItem(zhang_FAV_KEY, JSON.stringify(zhang_list.slice(0, 30)));
    return true;
  }

  function zhang_removeFavorite(zhang_type, zhang_id) {
    const zhang_list = zhang_getFavorites().filter((zhang_item) => !(zhang_item.type === zhang_type && String(zhang_item.id) === String(zhang_id)));
    localStorage.setItem(zhang_FAV_KEY, JSON.stringify(zhang_list));
  }

  // 页面载入即渲染页头与页脚登录态
  document.addEventListener('DOMContentLoaded', () => {
    zhang_renderHeader();
    zhang_renderFooterState();
    zhang_refreshUser();
  });

  window.zhang_common = {
    zhang_apiBase,
    zhang_getToken,
    zhang_setAuth,
    zhang_clearAuth,
    zhang_getUser,
    zhang_setUser,
    zhang_request,
    zhang_ensureOk,
    zhang_renderHeader,
    zhang_renderFooterState,
    zhang_refreshUser,
    zhang_logout,
    zhang_requireLogin,
    zhang_loginUrl,
    zhang_toast,
    zhang_escape,
    zhang_debounce,
    zhang_query,
    zhang_pager,
    zhang_getFavorites,
    zhang_isFavorite,
    zhang_toggleFavorite,
    zhang_removeFavorite
  };
})();
