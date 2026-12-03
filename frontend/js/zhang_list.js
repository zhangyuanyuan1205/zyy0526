/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 应急科普列表页脚本：分类 tab、关键词搜索（防抖 300ms / 回车）、分页、URL 参数回填
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;
  const zhang_fallbackImage = 'images/family_emergency_kit.jpg';

  const zhang_tabsEl = document.getElementById('zhang_tabs');
  const zhang_searchForm = document.getElementById('zhang_search_form');
  const zhang_kwInput = document.getElementById('zhang_kw_input');
  const zhang_listEl = document.getElementById('zhang_list');
  const zhang_metaEl = document.getElementById('zhang_list_meta');
  const zhang_emptyEl = document.getElementById('zhang_empty');
  const zhang_pagerEl = document.getElementById('zhang_pager');
  const zhang_retryEl = document.getElementById('zhang_retry');

  const zhang_search = new URLSearchParams(window.location.search);
  const zhang_state = {
    category: String(zhang_search.get('category') || '').trim(),
    kw: String(zhang_search.get('kw') || '').trim(),
    page: Math.max(1, parseInt(zhang_search.get('page'), 10) || 1),
    size: 9
  };

  // 分类列表（由接口动态生成），首项为“全部”
  let zhang_categories = [];
  // 请求序号：连续搜索时丢弃过期响应，避免旧结果覆盖新结果
  let zhang_seq = 0;

  zhang_kwInput.value = zhang_state.kw;

  /* ===== URL 同步 ===== */
  function zhang_syncUrl() {
    const zhang_query = zhang_common.zhang_query({
      category: zhang_state.category,
      kw: zhang_state.kw,
      page: zhang_state.page
    });
    const zhang_url = 'list.html' + (zhang_query ? '?' + zhang_query : '');
    try {
      window.history.replaceState(null, '', zhang_url);
    } catch (zhang_err) {
      console.warn('[科普列表] 浏览器未允许修改地址栏参数：', zhang_err.message);
    }
  }

  /* ===== 分类 tab ===== */
  function zhang_renderTabs() {
    zhang_tabsEl.innerHTML = '';

    const zhang_allTab = document.createElement('button');
    zhang_allTab.type = 'button';
    zhang_allTab.className = 'zhang_tab' + (zhang_state.category ? '' : ' zhang_is_active');
    zhang_allTab.textContent = '全部';
    zhang_allTab.setAttribute('role', 'tab');
    zhang_allTab.setAttribute('aria-selected', zhang_state.category ? 'false' : 'true');
    zhang_allTab.addEventListener('click', () => zhang_changeCategory(''));
    zhang_tabsEl.appendChild(zhang_allTab);

    zhang_categories.forEach((zhang_item) => {
      const zhang_isActive = zhang_state.category === zhang_item.category;
      const zhang_tab = document.createElement('button');
      zhang_tab.type = 'button';
      zhang_tab.className = 'zhang_tab' + (zhang_isActive ? ' zhang_is_active' : '');
      zhang_tab.setAttribute('role', 'tab');
      zhang_tab.setAttribute('aria-selected', zhang_isActive ? 'true' : 'false');

      const zhang_name = document.createElement('span');
      zhang_name.textContent = zhang_item.category;
      zhang_tab.appendChild(zhang_name);

      if (zhang_item.count !== null && zhang_item.count !== undefined) {
        const zhang_num = document.createElement('span');
        zhang_num.className = 'zhang_list_tab_num';
        zhang_num.textContent = String(zhang_item.count);
        zhang_tab.appendChild(zhang_num);
      }

      zhang_tab.addEventListener('click', () => zhang_changeCategory(zhang_item.category));
      zhang_tabsEl.appendChild(zhang_tab);
    });
  }

  function zhang_changeCategory(zhang_category) {
    if (zhang_state.category === zhang_category && !zhang_state.kw) return;
    zhang_state.category = zhang_category;
    // 搜索接口不接收分类参数，切换分类时清空关键词，避免结果与 tab 不一致
    if (zhang_state.kw) {
      zhang_state.kw = '';
      zhang_kwInput.value = '';
    }
    zhang_state.page = 1;
    zhang_syncUrl();
    zhang_renderTabs();
    zhang_loadList();
  }

  async function zhang_loadCategories() {
    try {
      const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request('/api/guide/categories'));
      zhang_categories = (zhang_data.list || []).map((zhang_item) => ({
        category: zhang_item.category,
        count: Number(zhang_item.count)
      }));
      console.log('[科普列表] 分类加载成功：', zhang_categories);
    } catch (zhang_err) {
      console.error('[科普列表] 分类加载失败：', zhang_err.message);
      zhang_categories = [];
    }

    // URL 中的分类若不在接口结果里，补一个 tab 以便用户知道当前筛选条件
    if (zhang_state.category && !zhang_categories.some((zhang_item) => zhang_item.category === zhang_state.category)) {
      zhang_categories.unshift({ category: zhang_state.category, count: null });
    }

    zhang_renderTabs();
  }

  /* ===== 卡片 ===== */
  function zhang_createCard(zhang_item) {
    const zhang_card = document.createElement('a');
    zhang_card.className = 'zhang_card zhang_card_hover zhang_guide_card';
    zhang_card.href = 'detail.html?id=' + encodeURIComponent(zhang_item.id);

    const zhang_coverWrap = document.createElement('div');
    zhang_coverWrap.className = 'zhang_guide_cover_wrap';

    const zhang_cover = document.createElement('img');
    zhang_cover.className = 'zhang_guide_cover';
    zhang_cover.loading = 'lazy';
    zhang_cover.alt = zhang_item.title;
    zhang_cover.src = zhang_item.image || zhang_fallbackImage;
    zhang_cover.addEventListener('error', () => {
      if (zhang_cover.src.indexOf(zhang_fallbackImage) === -1) {
        console.error('[科普列表] 封面加载失败，已使用默认图：' + (zhang_item.image || '空路径'));
        zhang_cover.src = zhang_fallbackImage;
      }
    });
    zhang_coverWrap.appendChild(zhang_cover);

    const zhang_body = document.createElement('div');
    zhang_body.className = 'zhang_guide_body';

    const zhang_top = document.createElement('div');
    zhang_top.className = 'zhang_guide_top';

    const zhang_chip = document.createElement('span');
    zhang_chip.className = 'zhang_chip';
    zhang_chip.textContent = zhang_item.category;

    const zhang_views = document.createElement('span');
    zhang_views.className = 'zhang_list_views';
    zhang_views.textContent = Number(zhang_item.views || 0).toLocaleString('zh-CN') + ' 浏览';

    zhang_top.appendChild(zhang_chip);
    zhang_top.appendChild(zhang_views);

    const zhang_title = document.createElement('h2');
    zhang_title.className = 'zhang_guide_title';
    zhang_title.textContent = zhang_item.title;

    const zhang_summary = document.createElement('p');
    zhang_summary.className = 'zhang_guide_summary';
    zhang_summary.textContent = zhang_item.summary;

    const zhang_meta = document.createElement('div');
    zhang_meta.className = 'zhang_guide_meta';

    const zhang_time = document.createElement('span');
    zhang_time.textContent = zhang_item.publishTime;

    const zhang_more = document.createElement('span');
    zhang_more.className = 'zhang_list_more';
    zhang_more.textContent = '查看详情 →';

    zhang_meta.appendChild(zhang_time);
    zhang_meta.appendChild(zhang_more);

    zhang_body.appendChild(zhang_top);
    zhang_body.appendChild(zhang_title);
    zhang_body.appendChild(zhang_summary);
    zhang_body.appendChild(zhang_meta);

    zhang_card.appendChild(zhang_coverWrap);
    zhang_card.appendChild(zhang_body);
    return zhang_card;
  }

  /* ===== 列表请求 ===== */
  async function zhang_loadList() {
    zhang_listEl.innerHTML = '';
    zhang_emptyEl.hidden = true;
    zhang_retryEl.hidden = true;
    zhang_pagerEl.innerHTML = '';
    zhang_metaEl.className = 'zhang_list_meta';
    zhang_metaEl.textContent = '正在加载科普文章…';

    const zhang_path = zhang_state.kw
      ? '/api/guide/search?' + zhang_common.zhang_query({ kw: zhang_state.kw, page: zhang_state.page, size: zhang_state.size })
      : '/api/guide/list?' + zhang_common.zhang_query({ page: zhang_state.page, size: zhang_state.size, category: zhang_state.category });

    const zhang_thisSeq = ++zhang_seq;

    try {
      const zhang_result = await zhang_common.zhang_request(zhang_path);
      if (zhang_thisSeq !== zhang_seq) return;
      const zhang_data = zhang_common.zhang_ensureOk(zhang_result);
      const zhang_items = zhang_data.list || [];
      const zhang_pages = Number(zhang_data.pages) || 0;

      // 页码越界时回退到最后一页，避免出现空白页
      if (!zhang_items.length && zhang_pages > 0 && zhang_state.page > zhang_pages) {
        zhang_state.page = zhang_pages;
        zhang_syncUrl();
        zhang_loadList();
        return;
      }

      const zhang_metaParts = ['共 ' + zhang_data.total + ' 篇'];
      if (zhang_state.category) zhang_metaParts.push('分类：' + zhang_state.category);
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
        zhang_loadList();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (zhang_err) {
      if (zhang_thisSeq !== zhang_seq) return;
      console.error('[科普列表] 加载失败：', zhang_err.message);
      zhang_metaEl.className = 'zhang_list_meta zhang_list_meta_fail';
      zhang_metaEl.textContent = '加载失败：' + zhang_err.message;
      zhang_retryEl.hidden = false;
    }
  }

  /* ===== 关键词搜索 ===== */
  function zhang_applyKeyword(zhang_value) {
    const zhang_kw = String(zhang_value || '').trim();
    if (zhang_kw === zhang_state.kw) return;
    zhang_state.kw = zhang_kw;
    zhang_state.page = 1;
    zhang_syncUrl();
    zhang_loadList();
  }

  const zhang_debouncedSearch = zhang_common.zhang_debounce(() => {
    zhang_applyKeyword(zhang_kwInput.value);
  }, 300);

  zhang_kwInput.addEventListener('input', zhang_debouncedSearch);

  zhang_searchForm.addEventListener('submit', (zhang_event) => {
    zhang_event.preventDefault();
    zhang_applyKeyword(zhang_kwInput.value);
  });

  zhang_retryEl.addEventListener('click', zhang_loadList);

  /* ===== 初始化 ===== */
  zhang_loadCategories();
  zhang_loadList();
})();
