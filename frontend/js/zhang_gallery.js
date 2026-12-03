/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 图文列表页脚本：请求 /api/gallery，展示接口链接与图文内容
 */
(function () {
  'use strict';

  const zhang_apiUrl = document.getElementById('zhang_api_url');
  const zhang_apiMeta = document.getElementById('zhang_api_meta');
  const zhang_state = document.getElementById('zhang_state');
  const zhang_retry = document.getElementById('zhang_retry');
  const zhang_gallery = document.getElementById('zhang_gallery');

  // 直接用 file:// 打开本页时，相对路径会指向 file:///api/gallery，因此固定指向本地后端
  const zhang_apiBase = window.location.protocol === 'file:' ? 'http://localhost:9526' : '';

  zhang_apiUrl.textContent = zhang_apiBase + '/api/gallery';
  zhang_apiUrl.href = zhang_apiBase + '/api/gallery';

  // 单张图文卡片
  function zhang_createCard(zhang_item) {
    const zhang_card = document.createElement('article');
    zhang_card.className = 'zhang_card';

    const zhang_figure = document.createElement('figure');
    zhang_figure.className = 'zhang_card_figure';

    const zhang_img = document.createElement('img');
    zhang_img.className = 'zhang_card_img';
    zhang_img.src = zhang_item.image;
    zhang_img.alt = zhang_item.title;
    zhang_img.loading = 'lazy';
    zhang_img.addEventListener('error', () => {
      console.error('[图文列表] 图片加载失败：', zhang_item.image);
    });
    zhang_figure.appendChild(zhang_img);

    const zhang_body = document.createElement('div');
    zhang_body.className = 'zhang_card_body';

    const zhang_chip = document.createElement('span');
    zhang_chip.className = 'zhang_chip';
    zhang_chip.textContent = zhang_item.category;

    const zhang_title = document.createElement('h2');
    zhang_title.className = 'zhang_card_title';
    zhang_title.textContent = zhang_item.title;

    const zhang_desc = document.createElement('p');
    zhang_desc.className = 'zhang_card_desc';
    zhang_desc.textContent = zhang_item.desc;

    zhang_body.appendChild(zhang_chip);
    zhang_body.appendChild(zhang_title);
    zhang_body.appendChild(zhang_desc);

    zhang_card.appendChild(zhang_figure);
    zhang_card.appendChild(zhang_body);
    return zhang_card;
  }

  function zhang_setState(zhang_text, zhang_isFail) {
    zhang_state.textContent = zhang_text;
    zhang_state.className = zhang_isFail ? 'zhang_state zhang_state_fail' : 'zhang_state';
    zhang_state.hidden = false;
  }

  async function zhang_loadGallery() {
    zhang_gallery.innerHTML = '';
    zhang_retry.hidden = true;
    zhang_setState('正在加载图文…', false);
    zhang_apiMeta.className = 'zhang_api_meta';
    zhang_apiMeta.textContent = '正在请求接口…';

    const zhang_startAt = performance.now();

    try {
      const zhang_response = await fetch(zhang_apiBase + '/api/gallery');
      const zhang_result = await zhang_response.json();
      console.log('[接口] GET /api/gallery 返回：', zhang_result);

      if (zhang_result.code !== 0) {
        throw new Error(zhang_result.msg);
      }

      const zhang_items = zhang_result.data.list || [];
      zhang_apiMeta.className = 'zhang_api_meta zhang_api_meta_ok';
      zhang_apiMeta.textContent = '接口返回 code=' + zhang_result.code + ' · 共 ' + zhang_result.data.total +
        ' 条数据 · 耗时 ' + Math.round(performance.now() - zhang_startAt) + ' ms' + (zhang_apiBase ? ' · 本地文件打开，接口指向 9526' : '');

      if (!zhang_items.length) {
        zhang_setState('接口调用成功，但数据表 zhang_gallery 中暂无图文', false);
        return;
      }

      zhang_items.forEach((zhang_item) => {
        zhang_gallery.appendChild(zhang_createCard(zhang_item));
      });
      zhang_state.hidden = true;
    } catch (zhang_err) {
      console.error('[接口] GET /api/gallery 请求失败：', zhang_err);
      zhang_apiMeta.className = 'zhang_api_meta zhang_api_meta_fail';
      zhang_apiMeta.textContent = '接口请求失败';
      zhang_setState('加载失败：' + zhang_err.message + '。请确认后端服务（9526）与 MySQL 正常。', true);
      zhang_retry.hidden = false;
    }
  }

  zhang_retry.addEventListener('click', zhang_loadGallery);
  zhang_loadGallery();
})();
