/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户管理脚本：列表分页搜索、新增 / 编辑 / 删除用户
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;
  const zhang_admin = window.zhang_admin;

  const zhang_userBody = document.getElementById('zhang_user_body');
  const zhang_userPager = document.getElementById('zhang_user_pager');
  const zhang_userMeta = document.getElementById('zhang_user_meta');
  const zhang_searchForm = document.getElementById('zhang_user_search_form');
  const zhang_searchBtn = zhang_searchForm.querySelector('button');
  const zhang_kwInput = document.getElementById('zhang_user_kw');
  const zhang_addBtn = document.getElementById('zhang_user_add');

  const zhang_modalTitle = document.getElementById('zhang_user_modal_title');
  const zhang_form = document.getElementById('zhang_user_form');
  const zhang_saveBtn = document.getElementById('zhang_user_save');
  const zhang_usernameInput = document.getElementById('zhang_user_username');
  const zhang_nicknameInput = document.getElementById('zhang_user_nickname');
  const zhang_phoneInput = document.getElementById('zhang_user_phone');
  const zhang_roleInput = document.getElementById('zhang_user_role');
  const zhang_statusInput = document.getElementById('zhang_user_status');
  const zhang_statusField = document.getElementById('zhang_user_status_field');
  const zhang_passwordInput = document.getElementById('zhang_user_password');
  const zhang_passwordHint = document.getElementById('zhang_user_password_hint');
  const zhang_usernameHint = document.getElementById('zhang_user_username_hint');

  const zhang_state = { page: 1, size: 8, kw: '', total: 0, pages: 0, list: [], editingId: 0 };

  /* ===== 工具 ===== */
  function zhang_setFieldError(zhang_id, zhang_msg) {
    const zhang_el = document.getElementById(zhang_id);
    if (zhang_el) zhang_el.textContent = zhang_msg || '';
  }

  function zhang_clearErrors() {
    ['zhang_user_username_error', 'zhang_user_nickname_error', 'zhang_user_phone_error',
      'zhang_user_role_error', 'zhang_user_status_error', 'zhang_user_password_error'
    ].forEach((zhang_id) => zhang_setFieldError(zhang_id, ''));
  }

  function zhang_roleText(zhang_role) {
    return zhang_role === 'admin' ? '管理员' : '普通用户';
  }

  /* ===== 列表渲染 ===== */
  function zhang_renderRows(zhang_list) {
    zhang_userBody.innerHTML = '';

    if (!zhang_list.length) {
      const zhang_tr = document.createElement('tr');
      const zhang_td = document.createElement('td');
      zhang_td.colSpan = 9;
      zhang_td.className = 'zhang_admin_table_body_empty';
      zhang_td.textContent = zhang_state.kw
        ? '没有匹配「' + zhang_state.kw + '」的用户，换个关键词试试'
        : '暂无用户数据';
      zhang_tr.appendChild(zhang_td);
      zhang_userBody.appendChild(zhang_tr);
      return;
    }

    const zhang_me = zhang_common.zhang_getUser() || {};

    zhang_list.forEach((zhang_item) => {
      const zhang_tr = document.createElement('tr');

      const zhang_tdId = document.createElement('td');
      zhang_tdId.textContent = '#' + zhang_item.id;

      const zhang_tdUsername = document.createElement('td');
      zhang_tdUsername.textContent = zhang_item.username;
      if (String(zhang_item.id) === String(zhang_me.id)) {
        const zhang_self = document.createElement('span');
        zhang_self.className = 'zhang_chip zhang_chip_accent';
        zhang_self.textContent = '当前账号';
        zhang_tdUsername.appendChild(document.createTextNode(' '));
        zhang_tdUsername.appendChild(zhang_self);
      }

      const zhang_tdNickname = document.createElement('td');
      zhang_tdNickname.textContent = zhang_item.nickname || '—';

      const zhang_tdPhone = document.createElement('td');
      zhang_tdPhone.className = 'zhang_text_dim';
      zhang_tdPhone.textContent = zhang_item.phone || '—';

      const zhang_tdRole = document.createElement('td');
      const zhang_roleBadge = document.createElement('span');
      zhang_roleBadge.className = 'zhang_admin_badge' + (zhang_item.role === 'admin' ? ' zhang_admin_badge_admin' : '');
      zhang_roleBadge.textContent = zhang_roleText(zhang_item.role);
      zhang_tdRole.appendChild(zhang_roleBadge);

      const zhang_tdStatus = document.createElement('td');
      const zhang_statusBadge = document.createElement('span');
      const zhang_enabled = Number(zhang_item.status) === 1;
      zhang_statusBadge.className = 'zhang_admin_badge ' + (zhang_enabled ? 'zhang_admin_badge_on' : 'zhang_admin_badge_off');
      zhang_statusBadge.innerHTML = '<i class="zhang_dot ' + (zhang_enabled ? '' : 'zhang_dot_off') + '" aria-hidden="true"></i>' +
        (zhang_enabled ? '启用' : '禁用');
      zhang_tdStatus.appendChild(zhang_statusBadge);

      const zhang_tdCreate = document.createElement('td');
      zhang_tdCreate.className = 'zhang_text_dim';
      zhang_tdCreate.textContent = zhang_item.createTime || '—';

      const zhang_tdLogin = document.createElement('td');
      zhang_tdLogin.className = 'zhang_text_dim';
      zhang_tdLogin.textContent = zhang_item.lastLogin || '从未登录';

      const zhang_tdOps = document.createElement('td');
      const zhang_ops = document.createElement('div');
      zhang_ops.className = 'zhang_admin_ops';

      const zhang_editBtn = document.createElement('button');
      zhang_editBtn.type = 'button';
      zhang_editBtn.className = 'zhang_admin_op';
      zhang_editBtn.textContent = '编辑';
      zhang_editBtn.addEventListener('click', () => zhang_openEdit(zhang_item));

      const zhang_delBtn = document.createElement('button');
      zhang_delBtn.type = 'button';
      zhang_delBtn.className = 'zhang_admin_op zhang_admin_op_danger';
      zhang_delBtn.textContent = '删除';
      zhang_delBtn.addEventListener('click', () => zhang_deleteItem(zhang_item, zhang_delBtn));

      zhang_ops.appendChild(zhang_editBtn);
      zhang_ops.appendChild(zhang_delBtn);
      zhang_tdOps.appendChild(zhang_ops);

      zhang_tr.appendChild(zhang_tdId);
      zhang_tr.appendChild(zhang_tdUsername);
      zhang_tr.appendChild(zhang_tdNickname);
      zhang_tr.appendChild(zhang_tdPhone);
      zhang_tr.appendChild(zhang_tdRole);
      zhang_tr.appendChild(zhang_tdStatus);
      zhang_tr.appendChild(zhang_tdCreate);
      zhang_tr.appendChild(zhang_tdLogin);
      zhang_tr.appendChild(zhang_tdOps);
      zhang_userBody.appendChild(zhang_tr);
    });
  }

  /* ===== 加载列表 ===== */
  async function zhang_loadList() {
    zhang_userBody.innerHTML = '<tr><td colspan="9" class="zhang_admin_table_loading">正在加载用户…</td></tr>';
    zhang_userMeta.textContent = '正在加载…';
    zhang_admin.zhang_btnLoading(zhang_searchBtn, true, '搜索中…');

    const zhang_url = '/api/admin/user?page=' + zhang_state.page + '&size=' + zhang_state.size +
      (zhang_state.kw ? '&kw=' + encodeURIComponent(zhang_state.kw) : '');

    try {
      const zhang_data = await zhang_admin.zhang_req(zhang_url);
      console.log('[用户管理] 列表数据：', zhang_data);

      zhang_state.list = zhang_data.list || [];
      zhang_state.total = Number(zhang_data.total || 0);
      zhang_state.pages = Number(zhang_data.pages || 0);
      zhang_state.page = Number(zhang_data.page || zhang_state.page);

      zhang_userMeta.textContent = '共 ' + zhang_state.total + ' 位用户' +
        (zhang_state.kw ? ' · 关键词「' + zhang_state.kw + '」' : '') +
        (zhang_state.pages ? ' · 第 ' + zhang_state.page + ' / ' + zhang_state.pages + ' 页' : '');

      zhang_renderRows(zhang_state.list);
      zhang_admin.zhang_fillPager(zhang_userPager, zhang_state.page, zhang_state.pages, (zhang_page) => {
        zhang_state.page = zhang_page;
        zhang_loadList();
      });
    } catch (zhang_err) {
      console.error('[用户管理] 列表加载失败：', zhang_err);
      zhang_userMeta.textContent = '加载失败';
      zhang_userBody.innerHTML = '<tr><td colspan="9" class="zhang_admin_table_body_empty">加载失败：' +
        zhang_common.zhang_escape(zhang_err.message) + '</td></tr>';
      zhang_userPager.innerHTML = '';
      zhang_common.zhang_toast('列表加载失败：' + zhang_err.message, 'error');
    } finally {
      zhang_admin.zhang_btnLoading(zhang_searchBtn, false);
    }
  }

  /* ===== 新增 ===== */
  function zhang_openCreate() {
    zhang_state.editingId = 0;
    zhang_form.reset();
    zhang_clearErrors();

    zhang_modalTitle.textContent = '新增用户';
    zhang_usernameInput.disabled = false;
    zhang_usernameInput.classList.remove('zhang_admin_readonly');
    zhang_usernameHint.hidden = false;
    zhang_statusField.hidden = true;
    zhang_passwordInput.placeholder = '6-20 位';
    zhang_passwordHint.textContent = '新增用户必须设置 6-20 位密码';
    zhang_admin.zhang_openModal('zhang_user_modal');
  }

  /* ===== 编辑 ===== */
  function zhang_openEdit(zhang_item) {
    zhang_state.editingId = zhang_item.id;
    zhang_form.reset();
    zhang_clearErrors();

    zhang_modalTitle.textContent = '编辑用户 #' + zhang_item.id;
    zhang_usernameInput.value = zhang_item.username || '';
    zhang_usernameInput.disabled = true;
    zhang_usernameInput.classList.add('zhang_admin_readonly');
    zhang_usernameHint.hidden = true;
    zhang_nicknameInput.value = zhang_item.nickname || '';
    zhang_phoneInput.value = zhang_item.phone || '';
    zhang_roleInput.value = zhang_item.role === 'admin' ? 'admin' : 'user';
    zhang_statusField.hidden = false;
    zhang_statusInput.value = Number(zhang_item.status) === 1 ? '1' : '0';
    zhang_passwordInput.value = '';
    zhang_passwordInput.placeholder = '留空表示不修改';
    zhang_passwordHint.textContent = '留空则保留原密码，填写则按新密码覆盖';

    zhang_admin.zhang_openModal('zhang_user_modal');
    zhang_admin.zhang_btnLoading(zhang_saveBtn, false);
  }

  /* ===== 保存（新增 / 编辑） ===== */
  async function zhang_submit(zhang_event) {
    zhang_event.preventDefault();
    zhang_clearErrors();

    const zhang_isEdit = zhang_state.editingId > 0;
    const zhang_username = zhang_usernameInput.value.trim();
    const zhang_nickname = zhang_nicknameInput.value.trim();
    const zhang_phone = zhang_phoneInput.value.trim();
    const zhang_role = zhang_roleInput.value === 'admin' ? 'admin' : 'user';
    const zhang_status = Number(zhang_statusInput.value) === 1 ? 1 : 0;
    const zhang_password = zhang_passwordInput.value;

    let zhang_hasError = false;
    if (!zhang_isEdit && !/^[A-Za-z][A-Za-z0-9_]{3,19}$/.test(zhang_username)) {
      zhang_setFieldError('zhang_user_username_error', '用户名需以字母开头，4-20 位字母、数字或下划线');
      zhang_hasError = true;
    }
    if (zhang_phone && !/^1[3-9]\d{9}$/.test(zhang_phone)) {
      zhang_setFieldError('zhang_user_phone_error', '手机号格式不正确（11 位，1 开头）');
      zhang_hasError = true;
    }
    if (!zhang_isEdit && (zhang_password.length < 6 || zhang_password.length > 20)) {
      zhang_setFieldError('zhang_user_password_error', '密码长度需为 6-20 位');
      zhang_hasError = true;
    }
    if (zhang_isEdit && zhang_password && (zhang_password.length < 6 || zhang_password.length > 20)) {
      zhang_setFieldError('zhang_user_password_error', '密码长度需为 6-20 位');
      zhang_hasError = true;
    }
    if (zhang_hasError) {
      console.error('[用户管理] 表单校验未通过');
      zhang_common.zhang_toast('请检查表单填写', 'error');
      return;
    }

    const zhang_body = zhang_isEdit
      ? { nickname: zhang_nickname, phone: zhang_phone, role: zhang_role, status: zhang_status }
      : { username: zhang_username, password: zhang_password, nickname: zhang_nickname, phone: zhang_phone, role: zhang_role };
    if (zhang_isEdit && zhang_password) zhang_body.password = zhang_password;

    console.log('[用户管理] 提交数据：', zhang_body);

    zhang_admin.zhang_btnLoading(zhang_saveBtn, true, zhang_isEdit ? '保存中…' : '提交中…');
    try {
      await zhang_admin.zhang_req(
        zhang_isEdit ? '/api/admin/user/' + zhang_state.editingId : '/api/admin/user',
        { method: zhang_isEdit ? 'PUT' : 'POST', body: zhang_body }
      );
      zhang_common.zhang_toast(zhang_isEdit ? '用户更新成功' : '用户新增成功', 'success');
      zhang_admin.zhang_closeModal('zhang_user_modal');
      if (!zhang_isEdit) zhang_state.page = 1;
      await zhang_loadList();
    } catch (zhang_err) {
      console.error('[用户管理] 保存失败：', zhang_err);
      zhang_common.zhang_toast('保存失败：' + zhang_err.message, 'error');
    } finally {
      zhang_admin.zhang_btnLoading(zhang_saveBtn, false);
    }
  }

  /* ===== 删除 ===== */
  async function zhang_deleteItem(zhang_item, zhang_btn) {
    const zhang_me = zhang_common.zhang_getUser() || {};
    if (String(zhang_item.id) === String(zhang_me.id)) {
      console.error('[用户管理] 不能删除当前登录账号：', zhang_item);
      zhang_common.zhang_toast('不能删除当前登录的管理员账号', 'error');
      return;
    }

    const zhang_ok = await zhang_admin.zhang_confirm('确定删除用户「' + zhang_item.username + '」吗？删除后不可恢复。', '删除');
    if (!zhang_ok) {
      console.log('[用户管理] 已取消删除 #' + zhang_item.id);
      return;
    }

    zhang_admin.zhang_btnLoading(zhang_btn, true, '删除中…');
    try {
      await zhang_admin.zhang_req('/api/admin/user/' + zhang_item.id, { method: 'DELETE' });
      zhang_common.zhang_toast('已删除用户「' + zhang_item.username + '」', 'success');
      if (zhang_state.page > 1 && zhang_state.list.length === 1) zhang_state.page -= 1;
      await zhang_loadList();
    } catch (zhang_err) {
      console.error('[用户管理] 删除失败：', zhang_err);
      zhang_common.zhang_toast('删除失败：' + zhang_err.message, 'error');
      zhang_admin.zhang_btnLoading(zhang_btn, false);
    }
  }

  /* ===== 初始化 ===== */
  document.addEventListener('DOMContentLoaded', async () => {
    const zhang_user = await zhang_admin.zhang_guard();
    if (!zhang_user) return;

    zhang_admin.zhang_sideActive('user.html', zhang_user);

    zhang_searchForm.addEventListener('submit', (zhang_event) => {
      zhang_event.preventDefault();
      zhang_state.kw = zhang_kwInput.value.trim();
      zhang_state.page = 1;
      zhang_loadList();
    });

    zhang_addBtn.addEventListener('click', zhang_openCreate);
    zhang_form.addEventListener('submit', zhang_submit);

    await zhang_loadList();
  });
})();
