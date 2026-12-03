/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 应急资讯详情页脚本：按 id 请求详情、正文按换行分段渲染、展示来源与浏览量、相关推荐
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;
  const zhang_params = new URLSearchParams(window.location.search);
  const zhang_id = String(zhang_params.get('id') || '').trim();

  const zhang_loadingEl = document.getElementById('zhang_detail_loading');
  const zhang_errorEl = document.getElementById('zhang_detail_error');
  const zhang_errorText = document.getElementById('zhang_error_text');
  const zhang_layoutEl = document.getElementById('zhang_detail_layout');
  const zhang_retryEl = document.getElementById('zhang_error_retry');
  const zhang_crumbEl = document.getElementById('zhang_crumb_now');

  const zhang_titleEl = document.getElementById('zhang_detail_title');
  const zhang_categoryEl = document.getElementById('zhang_detail_category');
  const zhang_sourceEl = document.getElementById('zhang_detail_source');
  const zhang_timeEl = document.getElementById('zhang_detail_time');
  const zhang_viewsEl = document.getElementById('zhang_detail_views');
  const zhang_summaryEl = document.getElementById('zhang_detail_summary');
  const zhang_bodyEl = document.getElementById('zhang_article_body');
  const zhang_footTimeEl = document.getElementById('zhang_article_foot_time');

  const zhang_relatedListEl = document.getElementById('zhang_related_list');
  const zhang_relatedCountEl = document.getElementById('zhang_related_count');

  /* ===== 正文分段 ===== */
  function zhang_renderParagraphs(zhang_text) {
    zhang_bodyEl.innerHTML = '';
    const zhang_lines = String(zhang_text || '')
      .split(/\r?\n/)
      .map((zhang_line) => zhang_line.trim())
      .filter((zhang_line) => zhang_line.length > 0);

    if (!zhang_lines.length) {
      const zhang_p = document.createElement('p');
      zhang_p.textContent = '本篇资讯暂无正文内容，请稍后刷新重试。';
      zhang_bodyEl.appendChild(zhang_p);
      return;
    }

    zhang_lines.forEach((zhang_line) => {
      const zhang_p = document.createElement('p');
      zhang_p.textContent = zhang_line;
      zhang_bodyEl.appendChild(zhang_p);
    });
  }

  /* ===== 相关推荐 ===== */
  function zhang_renderRelated(zhang_list) {
    zhang_relatedListEl.innerHTML = '';
    const zhang_items = Array.isArray(zhang_list) ? zhang_list : [];
    zhang_relatedCountEl.textContent = zhang_items.length ? '共 ' + zhang_items.length + ' 条' : '';

    if (!zhang_items.length) {
      const zhang_empty = document.createElement('div');
      zhang_empty.className = 'zhang_related_empty';
      zhang_empty.textContent = '暂无同分类的其他资讯，去看看完整列表吧。';
      zhang_relatedListEl.appendChild(zhang_empty);
      return;
    }

    zhang_items.forEach((zhang_item) => {
      const zhang_card = document.createElement('a');
      zhang_card.className = 'zhang_related_card';
      zhang_card.href = 'news_detail.html?id=' + encodeURIComponent(zhang_item.id);

      const zhang_body = document.createElement('div');
      zhang_body.className = 'zhang_related_body';

      const zhang_title = document.createElement('h3');
      zhang_title.className = 'zhang_related_title';
      zhang_title.textContent = zhang_item.title;

      const zhang_meta = document.createElement('div');
      zhang_meta.className = 'zhang_related_meta';

      const zhang_chip = document.createElement('span');
      zhang_chip.textContent = zhang_item.category;

      const zhang_source = document.createElement('span');
      zhang_source.textContent = zhang_item.source;

      const zhang_time = document.createElement('span');
      zhang_time.textContent = zhang_item.publishTime;

      zhang_meta.appendChild(zhang_chip);
      zhang_meta.appendChild(zhang_source);
      zhang_meta.appendChild(zhang_time);

      zhang_body.appendChild(zhang_title);
      zhang_body.appendChild(zhang_meta);
      zhang_card.appendChild(zhang_body);
      zhang_relatedListEl.appendChild(zhang_card);
    });
  }

  /* ===== 错误态 ===== */
  function zhang_showError(zhang_msg) {
    zhang_loadingEl.hidden = true;
    zhang_layoutEl.hidden = true;
    zhang_errorEl.hidden = false;
    zhang_errorText.textContent = zhang_msg;
    zhang_crumbEl.textContent = '内容不可用';
  }

  /* ===== 渲染详情 ===== */
  function zhang_renderDetail(zhang_data) {
    zhang_titleEl.textContent = zhang_data.title;
    zhang_categoryEl.textContent = zhang_data.category;
    zhang_sourceEl.textContent = '来源：' + zhang_data.source;
    zhang_timeEl.textContent = '发布时间：' + zhang_data.publishTime;
    zhang_viewsEl.textContent = Number(zhang_data.views || 0).toLocaleString('zh-CN') + ' 浏览';
    zhang_crumbEl.textContent = zhang_data.category + ' · ' + zhang_data.title;

    zhang_summaryEl.textContent = zhang_data.summary;
    zhang_footTimeEl.textContent = '发布于 ' + zhang_data.publishTime;

    zhang_renderParagraphs(zhang_data.content);
    zhang_renderRelated(zhang_data.related);

    document.title = zhang_data.title + ' · 安立方';

    zhang_loadingEl.hidden = true;
    zhang_errorEl.hidden = true;
    zhang_layoutEl.hidden = false;
  }

  /* ===== 请求详情 ===== */
  async function zhang_loadDetail() {
    if (!zhang_id) {
      console.error('[资讯详情] 缺少参数 id，无法请求详情');
      zhang_showError('缺少资讯参数 id，请从资讯列表页点击进入详情。');
      return;
    }

    zhang_loadingEl.hidden = false;
    zhang_errorEl.hidden = true;
    zhang_layoutEl.hidden = true;

    const zhang_path = '/api/news/detail?' + zhang_common.zhang_query({ id: zhang_id });

    try {
      const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request(zhang_path));
      console.log('[资讯详情] 渲染数据：', zhang_data);
      zhang_renderDetail(zhang_data);
    } catch (zhang_err) {
      console.error('[资讯详情] 加载失败：', zhang_err.message);
      zhang_showError(zhang_err.message);
    }
  }

  zhang_retryEl.addEventListener('click', zhang_loadDetail);

  /* ===== 初始化 ===== */
  zhang_loadDetail();
})();
