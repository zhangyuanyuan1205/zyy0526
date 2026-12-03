/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台仪表盘脚本：请求统计概览，渲染统计卡片、ECharts 饼图 / 柱状图与最近用户表格
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;
  const zhang_admin = window.zhang_admin;

  const zhang_COLOR_TEXT = '#93a8c0';
  const zhang_COLOR_LINE = 'rgba(126, 168, 208, 0.18)';
  const zhang_COLOR_PIE = ['#ffb454', '#2ee6c5', '#7abaff', '#ff8f6b', '#a78bfa', '#f472b6', '#4ade80'];

  let zhang_guideChart = null;
  let zhang_scoreChart = null;

  const zhang_refreshBtn = document.getElementById('zhang_admin_refresh');
  const zhang_recentBody = document.getElementById('zhang_admin_recent_body');
  const zhang_guideMeta = document.getElementById('zhang_admin_guide_meta');
  const zhang_scoreMeta = document.getElementById('zhang_admin_score_meta');
  const zhang_recentMeta = document.getElementById('zhang_admin_recent_meta');

  /* ===== 统计卡片 ===== */
  function zhang_fillStats(zhang_totals, zhang_average) {
    document.getElementById('zhang_admin_stat_news').textContent = Number(zhang_totals.news || 0).toLocaleString('zh-CN');
    document.getElementById('zhang_admin_stat_guide').textContent = Number(zhang_totals.guide || 0).toLocaleString('zh-CN');
    document.getElementById('zhang_admin_stat_gallery').textContent = Number(zhang_totals.gallery || 0).toLocaleString('zh-CN');
    document.getElementById('zhang_admin_stat_user').textContent = Number(zhang_totals.user || 0).toLocaleString('zh-CN');
    document.getElementById('zhang_admin_stat_score').textContent = Number(zhang_average || 0).toFixed(1);
  }

  /* ===== 最近用户表格 ===== */
  function zhang_fillRecentUsers(zhang_list) {
    zhang_recentBody.innerHTML = '';
    const zhang_items = zhang_list || [];
    zhang_recentMeta.textContent = '共 ' + zhang_items.length + ' 位用户';

    if (!zhang_items.length) {
      const zhang_tr = document.createElement('tr');
      zhang_tr.innerHTML = '<td colspan="5" class="zhang_admin_table_body_empty">暂无用户数据</td>';
      zhang_recentBody.appendChild(zhang_tr);
      return;
    }

    zhang_items.forEach((zhang_item) => {
      const zhang_tr = document.createElement('tr');

      const zhang_tdId = document.createElement('td');
      zhang_tdId.textContent = '#' + zhang_item.id;

      const zhang_tdName = document.createElement('td');
      zhang_tdName.textContent = zhang_item.username;

      const zhang_tdNick = document.createElement('td');
      zhang_tdNick.textContent = zhang_item.nickname || '—';

      const zhang_tdRole = document.createElement('td');
      const zhang_badge = document.createElement('span');
      zhang_badge.className = 'zhang_admin_badge' + (zhang_item.role === 'admin' ? ' zhang_admin_badge_admin' : '');
      zhang_badge.textContent = zhang_item.role === 'admin' ? '管理员' : '普通用户';
      zhang_tdRole.appendChild(zhang_badge);

      const zhang_tdLogin = document.createElement('td');
      zhang_tdLogin.className = 'zhang_text_dim';
      zhang_tdLogin.textContent = zhang_item.lastLogin || '从未登录';

      zhang_tr.appendChild(zhang_tdId);
      zhang_tr.appendChild(zhang_tdName);
      zhang_tr.appendChild(zhang_tdNick);
      zhang_tr.appendChild(zhang_tdRole);
      zhang_tr.appendChild(zhang_tdLogin);
      zhang_recentBody.appendChild(zhang_tr);
    });
  }

  /* ===== 饼图：科普分类 ===== */
  function zhang_renderGuideChart(zhang_categories) {
    const zhang_dom = document.getElementById('zhang_admin_guide_chart');
    if (!zhang_dom) return;
    if (typeof echarts === 'undefined') {
      zhang_dom.innerHTML = '<p class="zhang_state zhang_state_fail">ECharts 资源未加载，请检查 js/echarts.min.js</p>';
      zhang_guideMeta.textContent = '图表不可用';
      return;
    }

    const zhang_data = zhang_categories || [];
    const zhang_total = zhang_data.reduce((zhang_sum, zhang_item) => zhang_sum + Number(zhang_item.value || 0), 0);
    zhang_guideMeta.textContent = zhang_data.length
      ? zhang_data.length + ' 个分类 · 共 ' + zhang_total + ' 篇'
      : '暂无数据';

    if (!zhang_guideChart) zhang_guideChart = echarts.init(zhang_dom);

    zhang_guideChart.setOption({
      color: zhang_COLOR_PIE,
      title: zhang_data.length ? undefined : {
        text: '暂无科普分类数据',
        left: 'center',
        top: 'middle',
        textStyle: { color: zhang_COLOR_TEXT, fontSize: 13, fontWeight: 'normal' }
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}：{c} 篇（{d}%）'
      },
      legend: {
        bottom: 0,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: zhang_COLOR_TEXT, fontSize: 12 }
      },
      series: [{
        name: '科普分类',
        type: 'pie',
        radius: ['44%', '68%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#0a1624', borderWidth: 2 },
        label: { color: zhang_COLOR_TEXT, fontSize: 11.5, formatter: '{b}\n{c} 篇' },
        labelLine: { lineStyle: { color: 'rgba(126, 168, 208, 0.4)' } },
        data: zhang_data
      }]
    }, true);
    zhang_guideChart.resize();
  }

  /* ===== 柱状图：指数区间 ===== */
  function zhang_renderScoreChart(zhang_distribution) {
    const zhang_dom = document.getElementById('zhang_admin_score_chart');
    if (!zhang_dom) return;
    if (typeof echarts === 'undefined') {
      zhang_dom.innerHTML = '<p class="zhang_state zhang_state_fail">ECharts 资源未加载，请检查 js/echarts.min.js</p>';
      zhang_scoreMeta.textContent = '图表不可用';
      return;
    }

    const zhang_data = zhang_distribution || [];
    const zhang_total = zhang_data.reduce((zhang_sum, zhang_item) => zhang_sum + Number(zhang_item.count || 0), 0);
    zhang_scoreMeta.textContent = zhang_total ? '覆盖 ' + zhang_total + ' 位用户' : '暂无数据';

    if (!zhang_scoreChart) zhang_scoreChart = echarts.init(zhang_dom);

    zhang_scoreChart.setOption({
      title: zhang_total ? undefined : {
        text: '暂无用户指数数据',
        left: 'center',
        top: 'middle',
        textStyle: { color: zhang_COLOR_TEXT, fontSize: 13, fontWeight: 'normal' }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: '{b}<br/>人数：{c}'
      },
      grid: { left: 46, right: 20, top: 26, bottom: 38 },
      xAxis: {
        type: 'category',
        data: zhang_data.map((zhang_item) => zhang_item.range),
        axisLine: { lineStyle: { color: zhang_COLOR_LINE } },
        axisTick: { show: false },
        axisLabel: { color: zhang_COLOR_TEXT, fontSize: 11.5, interval: 0 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLine: { show: false },
        axisLabel: { color: zhang_COLOR_TEXT, fontSize: 11.5 },
        splitLine: { lineStyle: { color: 'rgba(126, 168, 208, 0.1)' } }
      },
      series: [{
        name: '用户人数',
        type: 'bar',
        barWidth: 34,
        data: zhang_data.map((zhang_item) => Number(zhang_item.count || 0)),
        itemStyle: {
          borderRadius: [7, 7, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#ffd08a' },
            { offset: 1, color: 'rgba(255, 180, 84, 0.25)' }
          ])
        },
        label: { show: true, position: 'top', color: zhang_COLOR_TEXT, fontSize: 11.5 }
      }]
    }, true);
    zhang_scoreChart.resize();
  }

  /* ===== 加载统计 ===== */
  async function zhang_loadOverview() {
    zhang_admin.zhang_btnLoading(zhang_refreshBtn, true, '加载中…');
    try {
      const zhang_data = await zhang_admin.zhang_req('/api/admin/stat/overview');
      console.log('[仪表盘] 统计数据：', zhang_data);

      zhang_fillStats(zhang_data.totals || {}, (zhang_data.score && zhang_data.score.average) || 0);
      zhang_renderGuideChart(zhang_data.guideCategories);
      zhang_renderScoreChart(zhang_data.score && zhang_data.score.distribution);
      zhang_fillRecentUsers(zhang_data.recentUsers);
    } catch (zhang_err) {
      console.error('[仪表盘] 加载失败：', zhang_err);
      zhang_common.zhang_toast('加载失败：' + zhang_err.message, 'error');
      zhang_recentBody.innerHTML = '<tr><td colspan="5" class="zhang_admin_table_body_empty">加载失败：' +
        zhang_common.zhang_escape(zhang_err.message) + '</td></tr>';
      zhang_guideMeta.textContent = '加载失败';
      zhang_scoreMeta.textContent = '加载失败';
      zhang_recentMeta.textContent = '加载失败';
    } finally {
      zhang_admin.zhang_btnLoading(zhang_refreshBtn, false);
    }
  }

  /* ===== 初始化 ===== */
  document.addEventListener('DOMContentLoaded', async () => {
    const zhang_user = await zhang_admin.zhang_guard();
    if (!zhang_user) return;

    zhang_admin.zhang_sideActive('index.html', zhang_user);
    await zhang_loadOverview();

    zhang_refreshBtn.addEventListener('click', zhang_loadOverview);

    window.addEventListener('resize', zhang_common.zhang_debounce(() => {
      if (zhang_guideChart) zhang_guideChart.resize();
      if (zhang_scoreChart) zhang_scoreChart.resize();
    }, 160));
  });
})();
