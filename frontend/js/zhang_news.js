/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 应急资讯列表页脚本：搜索（防抖 300ms / 回车）、分页、卡片点击进入 news_detail.html
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;

  const zhang_totalEl = document.getElementById('zhang_news_total');
  const zhang_metaEl = document.getElementById('zhang_news_meta');
  const zhang_searchForm = document.getElementById('zhang_search_form');
  const zhang_kwInput = document.getElementById('zhang_kw_input');
  const zhang_listEl = document.getElementById('zhang_news_list');
  const zhang_emptyEl = document.getElementById('zhang_empty');
  const zhang_pagerEl = document.getElementById('zhang_pager');
  const zhang_retryEl = document.getElementById('zhang_retry');

  const zhang_search = new URLSearchParams(window.location.search);
  const zhang_state = {
    kw: String(zhang_search.get('kw') || '').trim(),
    page: Math.max(1, parseInt(zhang_search.get('page'), 10) || 1),
    size: 8
  };

  // 请求序号：连续搜索时丢弃过期响应，避免旧结果覆盖新结果
  let zhang_seq = 0;

  zhang_kwInput.value = zhang_state.kw;

  /* ===== URL 同步 ===== */
  function zhang_syncUrl() {
    const zhang_query = zhang_common.zhang_query({ kw: zhang_state.kw, page: zhang_state.page });
    const zhang_url = 'news.html' + (zhang_query ? '?' + zhang_query : '');
    try {
      window.history.replaceState(null, '', zhang_url);
    } catch (zhang_err) {
      console.warn('[资讯列表] 浏览器未允许修改地址栏参数：', zhang_err.message);
    }
  }

  /* ===== 卡片 ===== */
  function zhang_createCard(zhang_item) {
    const zhang_card = document.createElement('a');
    zhang_card.className = 'zhang_news_item';
    zhang_card.href = 'news_detail.html?id=' + encodeURIComponent(zhang_item.id);

    const zhang_top = document.createElement('div');
    zhang_top.className = 'zhang_news_top';

    const zhang_chip = document.createElement('span');
    zhang_chip.className = 'zhang_chip';
    zhang_chip.textContent = zhang_item.category;

    const zhang_views = document.createElement('span');
    zhang_views.className = 'zhang_news_views';
    zhang_views.textContent = Number(zhang_item.views || 0).toLocaleString('zh-CN') + ' 阅读';

    zhang_top.appendChild(zhang_chip);
    zhang_top.appendChild(zhang_views);

    const zhang_title = document.createElement('h2');
    zhang_title.className = 'zhang_news_title';
    zhang_title.textContent = zhang_item.title;

    const zhang_summary = document.createElement('p');
    zhang_summary.className = 'zhang_news_summary';
    zhang_summary.textContent = zhang_item.summary;

    const zhang_meta = document.createElement('div');
    zhang_meta.className = 'zhang_news_meta';

    const zhang_metaLeft = document.createElement('div');
    zhang_metaLeft.className = 'zhang_news_meta_left';

    const zhang_source = document.createElement('span');
    zhang_source.textContent = '来源：' + zhang_item.source;

    const zhang_time = document.createElement('span');
    zhang_time.textContent = '发布时间：' + zhang_item.publishTime;

    zhang_metaLeft.appendChild(zhang_source);
    zhang_metaLeft.appendChild(zhang_time);

    const zhang_more = document.createElement('span');
    zhang_more.className = 'zhang_news_more';
    zhang_more.textContent = '阅读全文 →';

    zhang_meta.appendChild(zhang_metaLeft);
    zhang_meta.appendChild(zhang_more);

    zhang_card.appendChild(zhang_top);
    zhang_card.appendChild(zhang_title);
    zhang_card.appendChild(zhang_summary);
    zhang_card.appendChild(zhang_meta);
    return zhang_card;
  }

  /* ===== 列表请求 ===== */
  async function zhang_loadNews() {
    zhang_listEl.innerHTML = '';
    zhang_emptyEl.hidden = true;
    zhang_retryEl.hidden = true;
    zhang_pagerEl.innerHTML = '';
    zhang_metaEl.className = 'zhang_news_meta_line';
    zhang_metaEl.textContent = '正在加载资讯…';

    const zhang_path = zhang_state.kw
      ? '/api/news/search?' + zhang_common.zhang_query({ kw: zhang_state.kw, page: zhang_state.page, size: zhang_state.size })
      : '/api/news/list?' + zhang_common.zhang_query({ page: zhang_state.page, size: zhang_state.size });

    const zhang_thisSeq = ++zhang_seq;

    try {
      const zhang_result = await zhang_common.zhang_request(zhang_path);
      if (zhang_thisSeq !== zhang_seq) return;
      const zhang_data = zhang_common.zhang_ensureOk(zhang_result);
      const zhang_items = zhang_data.list || [];
      const zhang_pages = Number(zhang_data.pages) || 0;

      // 页码越界时回退到最后一页
      if (!zhang_items.length && zhang_pages > 0 && zhang_state.page > zhang_pages) {
        zhang_state.page = zhang_pages;
        zhang_syncUrl();
        zhang_loadNews();
        return;
      }

      zhang_totalEl.textContent = String(zhang_data.total);

      const zhang_metaParts = ['共 ' + zhang_data.total + ' 条资讯'];
      if (zhang_state.kw) zhang_metaParts.push('关键词：' + zhang_state.kw);
      if (zhang_pages > 0) zhang_metaParts.push('第 ' + zhang_data.page + ' / ' + zhang_pages + ' 页');
      zhang_metaEl.textContent = zhang_metaParts.join(' · ');

      if (!zhang_items.length) {
        zhang_emptyEl.hidden = false;
        return;
      }

      zhang_items.forEach((zhang_item) => {
        zhang_listEl.appendChild(zhang_createCard(zhang_item));
      });

      zhang_common.zhang_pager(zhang_pagerEl, Number(zhang_data.page) || 1, zhang_pages, (zhang_page) => {
        zhang_state.page = zhang_page;
        zhang_syncUrl();
        zhang_loadNews();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (zhang_err) {
      if (zhang_thisSeq !== zhang_seq) return;
      console.error('[资讯列表] 加载失败：', zhang_err.message);
      zhang_metaEl.className = 'zhang_news_meta_line zhang_news_meta_fail';
      zhang_metaEl.textContent = '加载失败：' + zhang_err.message + '。请确认后端服务（9526）与 MySQL 正常。';
      zhang_retryEl.hidden = false;
    }
  }

  /* ===== 搜索 ===== */
  function zhang_applyKeyword(zhang_value) {
    const zhang_kw = String(zhang_value || '').trim();
    if (zhang_kw === zhang_state.kw) return;
    zhang_state.kw = zhang_kw;
    zhang_state.page = 1;
    zhang_syncUrl();
    zhang_loadNews();
  }

  const zhang_debouncedSearch = zhang_common.zhang_debounce(() => {
    zhang_applyKeyword(zhang_kwInput.value);
  }, 300);

  zhang_kwInput.addEventListener('input', zhang_debouncedSearch);

  zhang_searchForm.addEventListener('submit', (zhang_event) => {
    zhang_event.preventDefault();
    zhang_applyKeyword(zhang_kwInput.value);
  });

  zhang_retryEl.addEventListener('click', zhang_loadNews);

  /* ===== 初始化 ===== */
  zhang_loadNews();
})();
