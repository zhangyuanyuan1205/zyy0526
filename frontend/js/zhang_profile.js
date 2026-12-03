/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 我的页面脚本：账号信息、安立方指数圆环、收藏列表、管理端入口
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;

  // 圆环半径与周长（viewBox 160 x 160，r 固定 62）
  const zhang_RING_R = 62;
  const zhang_RING_C = 2 * Math.PI * zhang_RING_R;

  const zhang_profileUser = document.getElementById('zhang_profile_user');
  const zhang_adminCard = document.getElementById('zhang_admin_card');
  const zhang_ringBar = document.getElementById('zhang_ring_bar');
  const zhang_ringScore = document.getElementById('zhang_ring_score');
  const zhang_ringLevel = document.getElementById('zhang_ring_level');
  const zhang_dims = document.getElementById('zhang_dims');
  const zhang_suggest = document.getElementById('zhang_suggest');
  const zhang_favs = document.getElementById('zhang_favs');
  const zhang_favMeta = document.getElementById('zhang_fav_meta');

  /* ===== 用户信息 ===== */
  function zhang_renderUser(zhang_user) {
    const zhang_nickname = zhang_user.nickname || zhang_user.username || '安';
    const zhang_roleText = zhang_user.role === 'admin'
      ? '管理员'
      : (zhang_user.role === 'user' ? '普通用户' : (zhang_user.role || '未知角色'));

    const zhang_meta = [
      { label: '手机号', value: zhang_user.phone || '未填写' },
      { label: '角色', value: zhang_roleText },
      { label: '注册时间', value: zhang_user.createTime || '—' },
      { label: '最近登录', value: zhang_user.lastLogin || '—' }
    ].map((zhang_item) => (
      '<div class="zhang_profile_meta_item">' +
        '<span class="zhang_profile_meta_label">' + zhang_common.zhang_escape(zhang_item.label) + '</span>' +
        '<span class="zhang_profile_meta_value">' + zhang_common.zhang_escape(zhang_item.value) + '</span>' +
      '</div>'
    )).join('');

    zhang_profileUser.innerHTML =
      '<div class="zhang_profile_user_top">' +
        '<span class="zhang_profile_avatar" aria-hidden="true">' + zhang_common.zhang_escape(zhang_nickname.slice(0, 1)) + '</span>' +
        '<div class="zhang_profile_name">' +
          '<h2 class="zhang_profile_nickname">' + zhang_common.zhang_escape(zhang_nickname) + '</h2>' +
          '<span class="zhang_profile_username">@' + zhang_common.zhang_escape(zhang_user.username) + '</span>' +
          '<div class="zhang_profile_badges"><span class="zhang_chip">' + zhang_common.zhang_escape(zhang_roleText) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="zhang_profile_meta">' + zhang_meta + '</div>' +
      '<div class="zhang_profile_user_actions">' +
        '<button class="zhang_btn zhang_btn_danger" id="zhang_profile_logout" type="button">退出登录</button>' +
      '</div>';

    const zhang_logoutBtn = document.getElementById('zhang_profile_logout');
    if (zhang_logoutBtn) {
      zhang_logoutBtn.addEventListener('click', zhang_common.zhang_logout);
    }
  }

  function zhang_renderAdmin(zhang_user) {
    if (zhang_user.role === 'admin') {
      zhang_adminCard.innerHTML =
        '<div class="zhang_section_head">' +
          '<h2 class="zhang_section_title">管理端</h2>' +
          '<span class="zhang_section_meta">已授权</span>' +
        '</div>' +
        '<a class="zhang_profile_admin_link" href="admin/index.html" target="_blank" rel="noopener">' +
          '<span>' +
            '<span class="zhang_profile_admin_title">管理端首页 · 后台仪表盘</span>' +
            '<span class="zhang_profile_admin_desc">用户管理、内容维护与数据统计</span>' +
          '</span>' +
          '<span class="zhang_profile_admin_arrow" aria-hidden="true">→</span>' +
        '</a>';
    } else {
      zhang_adminCard.innerHTML =
        '<div class="zhang_section_head">' +
          '<h2 class="zhang_section_title">管理端</h2>' +
          '<span class="zhang_section_meta">权限校验</span>' +
        '</div>' +
        '<p class="zhang_state" id="zhang_admin_state">当前账号无后台权限</p>';
    }
  }

  async function zhang_loadUser() {
    try {
      const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request('/api/user/info'));
      console.log('[我的] 用户信息：', zhang_data);

      zhang_common.zhang_setUser(zhang_data);
      zhang_common.zhang_renderHeader();
      zhang_common.zhang_renderFooterState();

      zhang_renderUser(zhang_data);
      zhang_renderAdmin(zhang_data);
    } catch (zhang_err) {
      console.error('[我的] 用户信息加载失败：', zhang_err);
      zhang_profileUser.innerHTML =
        '<p class="zhang_state zhang_state_fail">加载账号信息失败：' + zhang_common.zhang_escape(zhang_err.message) + '</p>';
      zhang_adminCard.innerHTML =
        '<div class="zhang_section_head"><h2 class="zhang_section_title">管理端</h2></div>' +
        '<p class="zhang_state zhang_state_fail">权限校验失败，请刷新页面重试</p>';
    }
  }

  /* ===== 安立方指数 ===== */
  function zhang_renderRing(zhang_score, zhang_level) {
    const zhang_safe = Math.max(0, Math.min(100, Number(zhang_score) || 0));

    zhang_ringBar.style.strokeDasharray = zhang_RING_C.toFixed(2);
    zhang_ringBar.style.strokeDashoffset = zhang_RING_C.toFixed(2);
    window.setTimeout(() => {
      zhang_ringBar.style.strokeDashoffset = (zhang_RING_C * (1 - zhang_safe / 100)).toFixed(2);
    }, 80);

    zhang_ringScore.textContent = String(zhang_safe);
    zhang_ringLevel.textContent = zhang_level || '待测算';
  }

  function zhang_renderDims(zhang_details) {
    if (!zhang_details.length) {
      zhang_dims.innerHTML = '<p class="zhang_state">暂无维度数据</p>';
      return;
    }

    zhang_dims.innerHTML = zhang_details.map((zhang_item) => (
      '<div class="zhang_profile_dim">' +
        '<div class="zhang_profile_dim_top">' +
          '<span>' + zhang_common.zhang_escape(zhang_item.name) + '</span>' +
          '<strong>' + zhang_item.score + ' / ' + zhang_item.max + '</strong>' +
        '</div>' +
        '<div class="zhang_profile_bar"><i data-percent="' + (Number(zhang_item.percent) || 0) + '"></i></div>' +
        '<span class="zhang_profile_dim_desc">' + zhang_common.zhang_escape(zhang_item.desc || '') + '</span>' +
      '</div>'
    )).join('');

    const zhang_bars = zhang_dims.querySelectorAll('.zhang_profile_bar i');
    window.setTimeout(() => {
      zhang_bars.forEach((zhang_bar) => {
        zhang_bar.style.width = (Number(zhang_bar.getAttribute('data-percent')) || 0) + '%';
      });
    }, 80);
  }

  function zhang_renderSuggest(zhang_list) {
    if (!zhang_list.length) {
      zhang_suggest.innerHTML = '<li class="zhang_is_ok">各项准备均已达标</li>';
      return;
    }
    zhang_suggest.innerHTML = zhang_list
      .map((zhang_text) => '<li>' + zhang_common.zhang_escape(zhang_text) + '</li>')
      .join('');
  }

  async function zhang_loadIndex() {
    try {
      const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request('/api/user/preparedness'));
      console.log('[我的] 安立方指数：', zhang_data);

      zhang_renderRing(zhang_data.score, zhang_data.level);
      zhang_renderDims(zhang_data.details || []);
      zhang_renderSuggest(zhang_data.suggest || []);
    } catch (zhang_err) {
      console.error('[我的] 指数加载失败：', zhang_err);
      zhang_ringScore.textContent = '--';
      zhang_ringLevel.textContent = '加载失败';
      zhang_dims.innerHTML =
        '<p class="zhang_state zhang_state_fail">指数加载失败：' + zhang_common.zhang_escape(zhang_err.message) + '</p>';
      zhang_suggest.innerHTML = '<li>指标暂不可用，请稍后刷新页面重试。</li>';
    }
  }

  /* ===== 收藏列表 ===== */
  function zhang_formatFavTime(zhang_value) {
    if (!zhang_value) return '时间未知';
    const zhang_date = new Date(zhang_value);
    if (Number.isNaN(zhang_date.getTime())) return String(zhang_value);

    const zhang_pad = (zhang_n) => String(zhang_n).padStart(2, '0');
    return zhang_date.getFullYear() + '-' + zhang_pad(zhang_date.getMonth() + 1) + '-' + zhang_pad(zhang_date.getDate()) +
      ' ' + zhang_pad(zhang_date.getHours()) + ':' + zhang_pad(zhang_date.getMinutes());
  }

  function zhang_renderFavorites() {
    const zhang_list = zhang_common.zhang_getFavorites().filter((zhang_item) => zhang_item.type === 'guide');
    console.log('[我的] 收藏科普：', zhang_list);

    zhang_favMeta.textContent = zhang_list.length + ' 条科普收藏';

    if (!zhang_list.length) {
      zhang_favs.innerHTML = '<div class="zhang_empty">还没有收藏的科普内容，去 <a href="list.html">科普列表</a> 挑选感兴趣的内容吧。</div>';
      return;
    }

    zhang_favs.innerHTML = zhang_list.map((zhang_item) => (
      '<article class="zhang_profile_fav">' +
        '<div class="zhang_profile_fav_body">' +
          '<a class="zhang_profile_fav_title" href="detail.html?id=' + encodeURIComponent(zhang_item.id) + '">' +
            zhang_common.zhang_escape(zhang_item.title || '未命名科普') +
          '</a>' +
          '<div class="zhang_profile_fav_meta">' +
            '<span class="zhang_chip">' + zhang_common.zhang_escape(zhang_item.category || '未分类') + '</span>' +
            '<span>收藏于 ' + zhang_common.zhang_escape(zhang_formatFavTime(zhang_item.time)) + '</span>' +
          '</div>' +
        '</div>' +
        '<button class="zhang_btn zhang_btn_small zhang_btn_danger zhang_fav_remove" type="button" data-id="' +
          zhang_common.zhang_escape(zhang_item.id) + '">移除</button>' +
      '</article>'
    )).join('');
  }

  /* ===== 初始化 ===== */
  document.addEventListener('DOMContentLoaded', () => {
    if (!zhang_common.zhang_requireLogin()) return;

    zhang_favs.addEventListener('click', (zhang_event) => {
      const zhang_btn = zhang_event.target.closest('.zhang_fav_remove');
      if (!zhang_btn) return;
      zhang_common.zhang_removeFavorite('guide', zhang_btn.getAttribute('data-id'));
      zhang_common.zhang_toast('已移除收藏', 'success');
      zhang_renderFavorites();
    });

    zhang_renderFavorites();
    zhang_loadUser();
    zhang_loadIndex();
  });
})();
