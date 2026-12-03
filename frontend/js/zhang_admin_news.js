/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 资讯管理脚本：列表分页搜索、新增 / 编辑 / 删除资讯
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;
  const zhang_admin = window.zhang_admin;

  const zhang_newsBody = document.getElementById('zhang_news_body');
  const zhang_newsPager = document.getElementById('zhang_news_pager');
  const zhang_newsMeta = document.getElementById('zhang_news_meta');
  const zhang_searchForm = document.getElementById('zhang_news_search_form');
  const zhang_searchBtn = zhang_searchForm.querySelector('button');
  const zhang_kwInput = document.getElementById('zhang_news_kw');
  const zhang_addBtn = document.getElementById('zhang_news_add');

  const zhang_modalTitle = document.getElementById('zhang_news_modal_title');
  const zhang_form = document.getElementById('zhang_news_form');
  const zhang_saveBtn = document.getElementById('zhang_news_save');
  const zhang_titleInput = document.getElementById('zhang_news_title');
  const zhang_categoryInput = document.getElementById('zhang_news_category');
  const zhang_sourceInput = document.getElementById('zhang_news_source');
  const zhang_summaryInput = document.getElementById('zhang_news_summary');
  const zhang_contentInput = document.getElementById('zhang_news_content');
  const zhang_publishInput = document.getElementById('zhang_news_publish');

  const zhang_state = { page: 1, size: 8, kw: '', total: 0, pages: 0, list: [], editingId: 0 };

  /* ===== 工具 ===== */
  function zhang_pad(zhang_n) {
    return String(zhang_n).padStart(2, '0');
  }

  // 当前时间 → datetime-local 值
  function zhang_nowInput() {
    const zhang_d = new Date();
    return zhang_d.getFullYear() + '-' + zhang_pad(zhang_d.getMonth() + 1) + '-' + zhang_pad(zhang_d.getDate()) +
      'T' + zhang_pad(zhang_d.getHours()) + ':' + zhang_pad(zhang_d.getMinutes());
  }

  // "2026-12-03 10:30:00" → "2026-12-03T10:30"
  function zhang_toInputTime(zhang_text) {
    if (!zhang_text) return '';
    return String(zhang_text).replace(' ', 'T').slice(0, 16);
  }

  function zhang_setFieldError(zhang_id, zhang_msg) {
    const zhang_el = document.getElementById(zhang_id);
    if (zhang_el) zhang_el.textContent = zhang_msg || '';
  }

  function zhang_clearErrors() {
    ['zhang_news_title_error', 'zhang_news_category_error', 'zhang_news_source_error',
      'zhang_news_summary_error', 'zhang_news_content_error', 'zhang_news_publish_error'
    ].forEach((zhang_id) => zhang_setFieldError(zhang_id, ''));
  }

  /* ===== 列表渲染 ===== */
  function zhang_renderRows(zhang_list) {
    zhang_newsBody.innerHTML = '';

    if (!zhang_list.length) {
      const zhang_tr = document.createElement('tr');
      const zhang_td = document.createElement('td');
      zhang_td.colSpan = 7;
      zhang_td.className = 'zhang_admin_table_body_empty';
      zhang_td.textContent = zhang_state.kw
        ? '没有匹配「' + zhang_state.kw + '」的资讯，换个关键词试试'
        : '暂无资讯数据，点击右上角「新增资讯」创建第一条';
      zhang_tr.appendChild(zhang_td);
      zhang_newsBody.appendChild(zhang_tr);
      return;
    }

    zhang_list.forEach((zhang_item) => {
      const zhang_tr = document.createElement('tr');

      const zhang_tdId = document.createElement('td');
      zhang_tdId.textContent = '#' + zhang_item.id;

      const zhang_tdTitle = document.createElement('td');
      zhang_tdTitle.className = 'zhang_admin_cell_clip';
      zhang_tdTitle.title = zhang_item.title;
      zhang_tdTitle.textContent = zhang_item.title;

      const zhang_tdCat = document.createElement('td');
      const zhang_chip = document.createElement('span');
      zhang_chip.className = 'zhang_chip';
      zhang_chip.textContent = zhang_item.category || '未分类';
      zhang_tdCat.appendChild(zhang_chip);

      const zhang_tdSource = document.createElement('td');
      zhang_tdSource.className = 'zhang_text_dim';
      zhang_tdSource.textContent = zhang_item.source || '—';

      const zhang_tdViews = document.createElement('td');
      zhang_tdViews.textContent = Number(zhang_item.views || 0).toLocaleString('zh-CN');

      const zhang_tdTime = document.createElement('td');
      zhang_tdTime.className = 'zhang_text_dim';
      zhang_tdTime.textContent = zhang_item.publishTime || '—';

      const zhang_tdOps = document.createElement('td');
      const zhang_ops = document.createElement('div');
      zhang_ops.className = 'zhang_admin_ops';

      const zhang_editBtn = document.createElement('button');
      zhang_editBtn.type = 'button';
      zhang_editBtn.className = 'zhang_admin_op';
      zhang_editBtn.textContent = '编辑';
      zhang_editBtn.addEventListener('click', () => zhang_openEdit(zhang_item, zhang_editBtn));

      const zhang_delBtn = document.createElement('button');
      zhang_delBtn.type = 'button';
      zhang_delBtn.className = 'zhang_admin_op zhang_admin_op_danger';
      zhang_delBtn.textContent = '删除';
      zhang_delBtn.addEventListener('click', () => zhang_deleteItem(zhang_item, zhang_delBtn));

      zhang_ops.appendChild(zhang_editBtn);
      zhang_ops.appendChild(zhang_delBtn);
      zhang_tdOps.appendChild(zhang_ops);

      zhang_tr.appendChild(zhang_tdId);
      zhang_tr.appendChild(zhang_tdTitle);
      zhang_tr.appendChild(zhang_tdCat);
      zhang_tr.appendChild(zhang_tdSource);
      zhang_tr.appendChild(zhang_tdViews);
      zhang_tr.appendChild(zhang_tdTime);
      zhang_tr.appendChild(zhang_tdOps);
      zhang_newsBody.appendChild(zhang_tr);
    });
  }

  /* ===== 加载列表 ===== */
  async function zhang_loadList() {
    zhang_newsBody.innerHTML = '<tr><td colspan="7" class="zhang_admin_table_loading">正在加载资讯…</td></tr>';
    zhang_newsMeta.textContent = '正在加载…';
    zhang_admin.zhang_btnLoading(zhang_searchBtn, true, '搜索中…');

    const zhang_url = '/api/admin/news?page=' + zhang_state.page + '&size=' + zhang_state.size +
      (zhang_state.kw ? '&kw=' + encodeURIComponent(zhang_state.kw) : '');

    try {
      const zhang_data = await zhang_admin.zhang_req(zhang_url);
      console.log('[资讯管理] 列表数据：', zhang_data);

      zhang_state.list = zhang_data.list || [];
      zhang_state.total = Number(zhang_data.total || 0);
      zhang_state.pages = Number(zhang_data.pages || 0);
      zhang_state.page = Number(zhang_data.page || zhang_state.page);

      zhang_newsMeta.textContent = '共 ' + zhang_state.total + ' 条资讯' +
        (zhang_state.kw ? ' · 关键词「' + zhang_state.kw + '」' : '') +
        (zhang_state.pages ? ' · 第 ' + zhang_state.page + ' / ' + zhang_state.pages + ' 页' : '');

      zhang_renderRows(zhang_state.list);
      zhang_admin.zhang_fillPager(zhang_newsPager, zhang_state.page, zhang_state.pages, (zhang_page) => {
        zhang_state.page = zhang_page;
        zhang_loadList();
      });
    } catch (zhang_err) {
      console.error('[资讯管理] 列表加载失败：', zhang_err);
      zhang_newsMeta.textContent = '加载失败';
      zhang_newsBody.innerHTML = '<tr><td colspan="7" class="zhang_admin_table_body_empty">加载失败：' +
        zhang_common.zhang_escape(zhang_err.message) + '</td></tr>';
      zhang_newsPager.innerHTML = '';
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
    zhang_modalTitle.textContent = '新增资讯';
    zhang_publishInput.value = zhang_nowInput();
    zhang_contentInput.placeholder = '请输入正文内容';
    zhang_admin.zhang_openModal('zhang_news_modal');
  }

  /* ===== 编辑（列表不含正文，需按 id 拉取详情回填） ===== */
  async function zhang_openEdit(zhang_item, zhang_btn) {
    zhang_state.editingId = zhang_item.id;
    zhang_form.reset();
    zhang_clearErrors();

    zhang_titleInput.value = zhang_item.title || '';
    zhang_categoryInput.value = zhang_item.category || '';
    zhang_sourceInput.value = zhang_item.source || '';
    zhang_summaryInput.value = zhang_item.summary || '';
    zhang_contentInput.value = '';
    zhang_contentInput.placeholder = '正在加载正文…';
    zhang_publishInput.value = zhang_toInputTime(zhang_item.publishTime);
    zhang_modalTitle.textContent = '编辑资讯 #' + zhang_item.id;

    zhang_admin.zhang_openModal('zhang_news_modal');
    zhang_admin.zhang_btnLoading(zhang_saveBtn, true, '加载正文…');
    zhang_admin.zhang_btnLoading(zhang_btn, true, '加载中…');

    try {
      const zhang_detail = await zhang_admin.zhang_req('/api/news/detail?id=' + zhang_item.id);
      console.log('[资讯管理] 详情数据：', zhang_detail);
      zhang_contentInput.value = zhang_detail.content || '';
      if (zhang_detail.publishTime) zhang_publishInput.value = zhang_toInputTime(zhang_detail.publishTime);
    } catch (zhang_err) {
      console.error('[资讯管理] 详情加载失败：', zhang_err);
      zhang_common.zhang_toast('正文加载失败：' + zhang_err.message, 'error');
    } finally {
      zhang_contentInput.placeholder = '请输入正文内容';
      zhang_admin.zhang_btnLoading(zhang_saveBtn, false);
      zhang_admin.zhang_btnLoading(zhang_btn, false);
    }
  }

  /* ===== 保存（新增 / 编辑） ===== */
  async function zhang_submit(zhang_event) {
    zhang_event.preventDefault();
    zhang_clearErrors();

    const zhang_title = zhang_titleInput.value.trim();
    const zhang_category = zhang_categoryInput.value.trim();
    const zhang_source = zhang_sourceInput.value.trim();
    const zhang_summary = zhang_summaryInput.value.trim();
    const zhang_content = zhang_contentInput.value.trim();
    const zhang_publishTime = zhang_publishInput.value;

    let zhang_hasError = false;
    if (!zhang_title) {
      zhang_setFieldError('zhang_news_title_error', '标题不能为空');
      zhang_hasError = true;
    }
    if (!zhang_category) {
      zhang_setFieldError('zhang_news_category_error', '分类不能为空');
      zhang_hasError = true;
    }
    if (!zhang_summary) {
      zhang_setFieldError('zhang_news_summary_error', '摘要不能为空');
      zhang_hasError = true;
    }
    if (!zhang_content) {
      zhang_setFieldError('zhang_news_content_error', '正文不能为空');
      zhang_hasError = true;
    }
    if (zhang_hasError) {
      console.error('[资讯管理] 表单校验未通过');
      zhang_common.zhang_toast('请完善表单必填项', 'error');
      return;
    }

    const zhang_isEdit = zhang_state.editingId > 0;
    const zhang_body = {
      title: zhang_title,
      category: zhang_category,
      source: zhang_source || '安立方编辑部',
      summary: zhang_summary,
      content: zhang_content,
      publishTime: zhang_publishTime
    };
    console.log('[资讯管理] 提交数据：', zhang_body);

    zhang_admin.zhang_btnLoading(zhang_saveBtn, true, zhang_isEdit ? '保存中…' : '提交中…');
    try {
      await zhang_admin.zhang_req(
        zhang_isEdit ? '/api/admin/news/' + zhang_state.editingId : '/api/admin/news',
        { method: zhang_isEdit ? 'PUT' : 'POST', body: zhang_body }
      );
      zhang_common.zhang_toast(zhang_isEdit ? '资讯更新成功' : '资讯新增成功', 'success');
      zhang_admin.zhang_closeModal('zhang_news_modal');
      if (!zhang_isEdit) zhang_state.page = 1;
      await zhang_loadList();
    } catch (zhang_err) {
      console.error('[资讯管理] 保存失败：', zhang_err);
      zhang_common.zhang_toast('保存失败：' + zhang_err.message, 'error');
    } finally {
      zhang_admin.zhang_btnLoading(zhang_saveBtn, false);
    }
  }

  /* ===== 删除 ===== */
  async function zhang_deleteItem(zhang_item, zhang_btn) {
    const zhang_ok = await zhang_admin.zhang_confirm('确定删除资讯《' + zhang_item.title + '》吗？删除后不可恢复。', '删除');
    if (!zhang_ok) {
      console.log('[资讯管理] 已取消删除 #' + zhang_item.id);
      return;
    }

    zhang_admin.zhang_btnLoading(zhang_btn, true, '删除中…');
    try {
      await zhang_admin.zhang_req('/api/admin/news/' + zhang_item.id, { method: 'DELETE' });
      zhang_common.zhang_toast('已删除资讯 #' + zhang_item.id, 'success');
      if (zhang_state.page > 1 && zhang_state.list.length === 1) zhang_state.page -= 1;
      await zhang_loadList();
    } catch (zhang_err) {
      console.error('[资讯管理] 删除失败：', zhang_err);
      zhang_common.zhang_toast('删除失败：' + zhang_err.message, 'error');
      zhang_admin.zhang_btnLoading(zhang_btn, false);
    }
  }

  /* ===== 初始化 ===== */
  document.addEventListener('DOMContentLoaded', async () => {
    const zhang_user = await zhang_admin.zhang_guard();
    if (!zhang_user) return;

    zhang_admin.zhang_sideActive('news.html', zhang_user);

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
