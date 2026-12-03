/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 应急科普详情页脚本：按 id 请求详情、正文按换行分段渲染、收藏状态恢复、相关推荐
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;
  const zhang_fallbackImage = 'images/family_emergency_kit.jpg';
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
  const zhang_timeEl = document.getElementById('zhang_detail_time');
  const zhang_viewsEl = document.getElementById('zhang_detail_views');
  const zhang_imageEl = document.getElementById('zhang_detail_image');
  const zhang_summaryEl = document.getElementById('zhang_detail_summary');
  const zhang_bodyEl = document.getElementById('zhang_article_body');
  const zhang_footTimeEl = document.getElementById('zhang_article_foot_time');

  const zhang_favBtn = document.getElementById('zhang_fav_btn');
  const zhang_favText = document.getElementById('zhang_fav_text');

  const zhang_relatedListEl = document.getElementById('zhang_related_list');
  const zhang_relatedCountEl = document.getElementById('zhang_related_count');

  let zhang_current = null;

  /* ===== 收藏状态 ===== */
  function zhang_refreshFav() {
    const zhang_isFav = zhang_common.zhang_isFavorite('guide', zhang_id);
    zhang_favBtn.classList.toggle('zhang_is_active', zhang_isFav);
    zhang_favText.textContent = zhang_isFav ? '已收藏' : '收藏本篇';
    zhang_favBtn.setAttribute('aria-pressed', zhang_isFav ? 'true' : 'false');
  }

  /* ===== 正文分段 ===== */
  function zhang_renderParagraphs(zhang_text) {
    zhang_bodyEl.innerHTML = '';
    const zhang_lines = String(zhang_text || '')
      .split(/\r?\n/)
      .map((zhang_line) => zhang_line.trim())
      .filter((zhang_line) => zhang_line.length > 0);

    if (!zhang_lines.length) {
      const zhang_p = document.createElement('p');
      zhang_p.textContent = '本篇科普暂无正文内容，后续会继续补充。';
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
    zhang_relatedCountEl.textContent = zhang_items.length ? '共 ' + zhang_items.length + ' 篇' : '';

    if (!zhang_items.length) {
      const zhang_empty = document.createElement('div');
      zhang_empty.className = 'zhang_related_empty';
      zhang_empty.textContent = '暂无同分类的其他科普，去看看完整列表吧。';
      zhang_relatedListEl.appendChild(zhang_empty);
      return;
    }

    zhang_items.forEach((zhang_item) => {
      const zhang_card = document.createElement('a');
      zhang_card.className = 'zhang_related_card';
      zhang_card.href = 'detail.html?id=' + encodeURIComponent(zhang_item.id);

      const zhang_img = document.createElement('img');
      zhang_img.className = 'zhang_related_thumb';
      zhang_img.loading = 'lazy';
      zhang_img.alt = zhang_item.title;
      zhang_img.src = zhang_item.image || zhang_fallbackImage;
      zhang_img.addEventListener('error', () => {
        if (zhang_img.src.indexOf(zhang_fallbackImage) === -1) {
          zhang_img.src = zhang_fallbackImage;
        }
      });

      const zhang_body = document.createElement('div');
      zhang_body.className = 'zhang_related_body';

      const zhang_title = document.createElement('h3');
      zhang_title.className = 'zhang_related_title';
      zhang_title.textContent = zhang_item.title;

      const zhang_meta = document.createElement('div');
      zhang_meta.className = 'zhang_related_meta';

      const zhang_chip = document.createElement('span');
      zhang_chip.textContent = zhang_item.category;

      const zhang_time = document.createElement('span');
      zhang_time.textContent = zhang_item.publishTime;

      zhang_meta.appendChild(zhang_chip);
      zhang_meta.appendChild(zhang_time);

      zhang_body.appendChild(zhang_title);
      zhang_body.appendChild(zhang_meta);

      zhang_card.appendChild(zhang_img);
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
    zhang_current = zhang_data;

    zhang_titleEl.textContent = zhang_data.title;
    zhang_categoryEl.textContent = zhang_data.category;
    zhang_timeEl.textContent = '发布时间：' + zhang_data.publishTime;
    zhang_viewsEl.textContent = Number(zhang_data.views || 0).toLocaleString('zh-CN') + ' 浏览';
    zhang_crumbEl.textContent = zhang_data.category + ' · ' + zhang_data.title;

    zhang_imageEl.alt = zhang_data.title + ' 封面';
    zhang_imageEl.src = zhang_data.image || zhang_fallbackImage;
    zhang_imageEl.addEventListener('error', () => {
      if (zhang_imageEl.src.indexOf(zhang_fallbackImage) === -1) {
        zhang_imageEl.src = zhang_fallbackImage;
      }
    });

    zhang_summaryEl.textContent = zhang_data.summary;
    zhang_footTimeEl.textContent = '更新于 ' + zhang_data.publishTime;

    zhang_renderParagraphs(zhang_data.content);
    zhang_renderRelated(zhang_data.related);
    zhang_refreshFav();

    document.title = zhang_data.title + ' · 安立方';

    zhang_loadingEl.hidden = true;
    zhang_errorEl.hidden = true;
    zhang_layoutEl.hidden = false;
  }

  /* ===== 请求详情 ===== */
  async function zhang_loadDetail() {
    if (!zhang_id) {
      console.error('[科普详情] 缺少参数 id，无法请求详情');
      zhang_showError('缺少文章参数 id，请从科普列表页点击进入详情。');
      return;
    }

    zhang_loadingEl.hidden = false;
    zhang_errorEl.hidden = true;
    zhang_layoutEl.hidden = true;

    const zhang_path = '/api/guide/detail?' + zhang_common.zhang_query({ id: zhang_id });

    try {
      const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request(zhang_path));
      console.log('[科普详情] 渲染数据：', zhang_data);
      zhang_renderDetail(zhang_data);
    } catch (zhang_err) {
      console.error('[科普详情] 加载失败：', zhang_err.message);
      zhang_showError(zhang_err.message);
    }
  }

  /* ===== 交互 ===== */
  zhang_favBtn.addEventListener('click', () => {
    if (!zhang_current) return;
    const zhang_isFav = zhang_common.zhang_toggleFavorite({
      type: 'guide',
      id: zhang_current.id,
      title: zhang_current.title,
      category: zhang_current.category
    });
    zhang_refreshFav();
    zhang_common.zhang_toast(zhang_isFav ? '已收藏本篇科普' : '已取消收藏', zhang_isFav ? 'success' : '');
    console.log('[科普详情] 收藏状态变更：' + (zhang_isFav ? '已收藏' : '已取消') + '，文章 id=' + zhang_current.id);
  });

  zhang_retryEl.addEventListener('click', zhang_loadDetail);

  /* ===== 初始化 ===== */
  zhang_loadDetail();
})();
